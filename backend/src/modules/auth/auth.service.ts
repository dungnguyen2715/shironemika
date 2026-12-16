import { randomBytes, createHash, timingSafeEqual } from 'node:crypto';
import {
  ConflictException,
  Injectable,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/mongoose';
import { OAuth2Client } from 'google-auth-library';
import { Model, Types } from 'mongoose';
import { User, Session } from '../../database/schemas';
import { LoginDto, RegisterDto } from './auth.dto';
import { Response } from 'express';
import { cookiePolicy } from '../../common/cookies';

export interface SafeUser {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: 'customer' | 'admin';
  createdAt?: Date;
}

@Injectable()
export class AuthService {
  private readonly refreshSecret: string;

  constructor(
    @InjectModel(User.name) private readonly users: Model<User>,
    @InjectModel(Session.name) private readonly sessions: Model<Session>,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
  ) {
    this.refreshSecret = this.config.getOrThrow<string>('JWT_REFRESH_SECRET');
  }

  safeUser(user: User & { _id?: Types.ObjectId }): SafeUser {
    return {
      id: user._id?.toString() ?? (user as unknown as { id: string }).id,
      name: user.name,
      email: user.email,
      ...(user.phone ? { phone: user.phone } : {}),
      role: user.role,
      ...('createdAt' in user ? { createdAt: (user as User & { createdAt?: Date }).createdAt } : {}),
    };
  }

  async register(input: RegisterDto, response: Response): Promise<SafeUser> {
    const email = input.email.trim().toLowerCase();
    if (await this.users.exists({ email })) throw new ConflictException('EMAIL_ALREADY_REGISTERED');
    const passwordHash = await this.hashPassword(input.password);
    const user = await this.users.create({
      name: input.name.trim(),
      email,
      phone: input.phone?.trim(),
      passwordHash,
      role: 'customer',
      status: 'active',
    });
    await this.issueSession(user, response);
    return this.safeUser(user);
  }

  async login(input: LoginDto, response: Response): Promise<SafeUser> {
    const user = await this.users.findOne({ email: input.email.trim().toLowerCase() }).select('+passwordHash');
    const valid = user?.passwordHash ? await this.comparePassword(input.password, user.passwordHash) : false;
    if (!user || !valid || user.status !== 'active') throw new UnauthorizedException('INVALID_CREDENTIALS');
    await this.issueSession(user, response);
    return this.safeUser(user);
  }

  async logout(actorId: string, sessionId: string | undefined, response: Response): Promise<void> {
    if (sessionId && Types.ObjectId.isValid(sessionId)) {
      await this.sessions.updateOne({ _id: sessionId, userId: actorId, revokedAt: null }, { $set: { revokedAt: new Date() } });
    }
    this.clearSessionCookies(response);
  }

  async refresh(rawCookie: string | undefined, response: Response): Promise<SafeUser> {
    const [sessionId, rawToken, extra] = rawCookie?.split('.') ?? [];
    if (!sessionId || !rawToken || extra || !Types.ObjectId.isValid(sessionId)) {
      this.clearSessionCookies(response);
      throw new UnauthorizedException('AUTH_REQUIRED');
    }
    const session = await this.sessions.findById(sessionId).select('+refreshTokenHash');
    const submittedHash = this.hashRefreshToken(rawToken);
    if (!session || session.revokedAt || session.expiresAt <= new Date() || !this.constantTimeEqual(submittedHash, session.refreshTokenHash)) {
      if (session && !session.revokedAt) await this.sessions.updateOne({ _id: session._id }, { $set: { revokedAt: new Date() } });
      this.clearSessionCookies(response);
      throw new UnauthorizedException('AUTH_REQUIRED');
    }
    const user = await this.users.findById(session.userId);
    if (!user || user.status !== 'active') {
      await this.sessions.updateOne({ _id: session._id }, { $set: { revokedAt: new Date() } });
      this.clearSessionCookies(response);
      throw new UnauthorizedException('AUTH_REQUIRED');
    }
    const nextToken = randomBytes(48).toString('base64url');
    session.refreshTokenHash = this.hashRefreshToken(nextToken);
    session.expiresAt = this.refreshExpiry();
    session.lastUsedAt = new Date();
    await session.save();
    await this.setSessionCookies(user, session._id.toString(), nextToken, response);
    return this.safeUser(user);
  }

  async beginGoogle(response: Response): Promise<string> {
    const client = this.googleClient();
    const state = randomBytes(32).toString('base64url');
    const nonce = randomBytes(32).toString('base64url');
    const cookieOptions = this.shortOAuthCookieOptions();
    response.cookie('mika_oauth_state', state, { ...cookieOptions, path: '/api/v1/auth/google/callback' });
    response.cookie('mika_oauth_nonce', nonce, { ...cookieOptions, path: '/api/v1/auth/google/callback' });
    return client.generateAuthUrl({
      response_type: 'code',
      scope: ['openid', 'email', 'profile'],
      state,
      nonce,
      prompt: 'select_account',
    });
  }

  async finishGoogle(code: string, returnedState: string, cookies: Record<string, string | undefined>, response: Response): Promise<SafeUser> {
    const state = cookies.mika_oauth_state;
    const nonce = cookies.mika_oauth_nonce;
    if (!state || !nonce || !this.constantTimeEqual(state, returnedState)) {
      this.clearOAuthCookies(response);
      throw new UnauthorizedException('OAUTH_STATE_INVALID');
    }
    try {
      const client = this.googleClient();
      const { tokens } = await client.getToken(code);
      if (!tokens.id_token) throw new UnauthorizedException('GOOGLE_ID_TOKEN_MISSING');
      const ticket = await client.verifyIdToken({ idToken: tokens.id_token, audience: this.config.getOrThrow<string>('GOOGLE_CLIENT_ID') });
      const payload = ticket.getPayload();
      if (!payload?.sub || !payload.email || payload.email_verified !== true || payload.nonce !== nonce) {
        throw new UnauthorizedException('GOOGLE_IDENTITY_INVALID');
      }

      const email = payload.email.toLowerCase();
      const adminEmails = (this.config.get<string>('ADMIN_EMAILS') ?? '').split(',').map((v) => v.trim().toLowerCase()).filter(Boolean);
      let user = await this.users.findOne({ googleSubject: payload.sub });
      if (!user) {
        user = await this.users.findOne({ email });
        if (user?.googleSubject && user.googleSubject !== payload.sub) throw new ConflictException('GOOGLE_ACCOUNT_CONFLICT');
        if (user) {
          user.googleSubject = payload.sub;
          user.name = payload.name?.trim() || user.name;
          user.role = adminEmails.includes(email) ? 'admin' : user.role;
          await user.save();
        } else {
          user = await this.users.create({
            name: payload.name?.trim() || email.split('@')[0],
            email,
            googleSubject: payload.sub,
            role: adminEmails.includes(email) ? 'admin' : 'customer',
            status: 'active',
          });
        }
      }
      if (user.status !== 'active') throw new UnauthorizedException('ACCOUNT_DISABLED');
      if (adminEmails.includes(email) && user.role !== 'admin') {
        user.role = 'admin';
        await user.save();
      }
      await this.issueSession(user, response);
      return this.safeUser(user);
    } finally {
      this.clearOAuthCookies(response);
    }
  }

  getGoogleSuccessRedirect(): string {
    return this.config.get<string>('GOOGLE_SUCCESS_REDIRECT', 'http://localhost:5173/account');
  }

  getGoogleFailureRedirect(): string {
    return this.config.get<string>('GOOGLE_FAILURE_REDIRECT', 'http://localhost:5173/account?authError=google');
  }

  private googleClient(): OAuth2Client {
    const clientId = this.config.get<string>('GOOGLE_CLIENT_ID');
    const clientSecret = this.config.get<string>('GOOGLE_CLIENT_SECRET');
    const callbackUrl = this.config.get<string>('GOOGLE_CALLBACK_URL');
    if (!clientId || !clientSecret || !callbackUrl) throw new ServiceUnavailableException('GOOGLE_AUTH_NOT_CONFIGURED');
    return new OAuth2Client(clientId, clientSecret, callbackUrl);
  }

  private async issueSession(user: User & { _id: Types.ObjectId }, response: Response): Promise<void> {
    const sessionId = new Types.ObjectId();
    const rawToken = randomBytes(48).toString('base64url');
    await this.sessions.create({
      _id: sessionId,
      userId: user._id,
      refreshTokenHash: this.hashRefreshToken(rawToken),
      expiresAt: this.refreshExpiry(),
      lastUsedAt: new Date(),
    });
    await this.setSessionCookies(user, sessionId.toString(), rawToken, response);
  }

  private async setSessionCookies(user: User & { _id: Types.ObjectId }, sessionId: string, rawRefresh: string, response: Response): Promise<void> {
    const accessToken = await this.jwt.signAsync({ sub: user._id.toString(), sid: sessionId });
    const accessMinutes = Number(this.config.get('ACCESS_TOKEN_MINUTES', 15));
    const refreshDays = Number(this.config.get('REFRESH_TOKEN_DAYS', 14));
    const base = { httpOnly: true, ...cookiePolicy(this.config) };
    response.cookie('mika_access', accessToken, { ...base, path: '/api/v1', maxAge: accessMinutes * 60_000 });
    response.cookie('mika_refresh', `${sessionId}.${rawRefresh}`, { ...base, path: '/api/v1/auth', maxAge: refreshDays * 86_400_000 });
  }

  private clearSessionCookies(response: Response): void {
    const base = { httpOnly: true, ...cookiePolicy(this.config) };
    response.clearCookie('mika_access', { ...base, path: '/api/v1' });
    response.clearCookie('mika_refresh', { ...base, path: '/api/v1/auth' });
  }

  private shortOAuthCookieOptions() {
    return { httpOnly: true, ...cookiePolicy(this.config), maxAge: 600_000 };
  }

  private clearOAuthCookies(response: Response): void {
    const options = { httpOnly: true, ...cookiePolicy(this.config), path: '/api/v1/auth/google/callback' };
    response.clearCookie('mika_oauth_state', options);
    response.clearCookie('mika_oauth_nonce', options);
  }

  private refreshExpiry(): Date {
    const days = Number(this.config.get('REFRESH_TOKEN_DAYS', 14));
    return new Date(Date.now() + days * 86_400_000);
  }

  private hashRefreshToken(token: string): string {
    return createHash('sha256').update(`${this.refreshSecret}:${token}`).digest('hex');
  }

  private constantTimeEqual(left: string, right: string | undefined): boolean {
    if (!right) return false;
    const a = Buffer.from(left);
    const b = Buffer.from(right);
    return a.length === b.length && timingSafeEqual(a, b);
  }

  private async hashPassword(password: string): Promise<string> {
    const bcrypt = await import('bcryptjs');
    return bcrypt.hash(password, 12);
  }

  private async comparePassword(password: string, hash: string): Promise<boolean> {
    const bcrypt = await import('bcryptjs');
    return bcrypt.compare(password, hash);
  }
}
