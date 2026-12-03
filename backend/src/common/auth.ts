import {
  CanActivate,
  createParamDecorator,
  ExecutionContext,
  Injectable,
  SetMetadata,
  UnauthorizedException,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/mongoose';
import { Request } from 'express';
import { Model, Types } from 'mongoose';
import { Session, User } from '../database/schemas';

export interface RequestActor {
  id: string;
  email: string;
  name: string;
  role: 'customer' | 'admin';
  sessionId?: string;
}

export type AuthenticatedRequest = Request & { user?: RequestActor; requestId?: string };
export const CurrentUser = createParamDecorator(
  (_data: unknown, context: ExecutionContext): RequestActor | undefined =>
    context.switchToHttp().getRequest<AuthenticatedRequest>().user,
);
export const ROLES_KEY = 'required-roles';
export const Roles = (...roles: Array<'customer' | 'admin'>) => SetMetadata(ROLES_KEY, roles);

@Injectable()
export class AccessTokenGuard implements CanActivate {
  constructor(
    private readonly jwt: JwtService,
    @InjectModel(User.name) private readonly users: Model<User>,
    @InjectModel(Session.name) private readonly sessions: Model<Session>,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const cookieToken = request.cookies?.mika_access as string | undefined;
    const header = request.headers.authorization;
    const bearerToken = header?.startsWith('Bearer ') ? header.slice(7) : undefined;
    const token = cookieToken || bearerToken;
    if (!token) throw new UnauthorizedException('AUTH_REQUIRED');
    try {
      const payload = await this.jwt.verifyAsync<{ sub: string; sid?: string }>(token);
      if (!Types.ObjectId.isValid(payload.sub) || !payload.sid || !Types.ObjectId.isValid(payload.sid)) throw new Error('invalid subject or session');
      const [user, session] = await Promise.all([
        this.users.findById(payload.sub).select('name email role status').lean(),
        this.sessions.findOne({ _id: payload.sid, userId: payload.sub, revokedAt: null, expiresAt: { $gt: new Date() } }).lean(),
      ]);
      if (!user || user.status !== 'active' || !session) throw new Error('inactive user or session');
      request.user = {
        id: user._id.toString(),
        email: user.email,
        name: user.name,
        role: user.role,
        sessionId: payload.sid,
      };
      return true;
    } catch {
      throw new UnauthorizedException('AUTH_REQUIRED');
    }
  }
}

@Injectable()
export class OptionalAccessTokenGuard extends AccessTokenGuard {
  constructor(jwt: JwtService, @InjectModel(User.name) users: Model<User>, @InjectModel(Session.name) sessions: Model<Session>) { super(jwt, users, sessions); }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    try {
      return await super.canActivate(context);
    } catch {
      context.switchToHttp().getRequest<AuthenticatedRequest>().user = undefined;
      return true;
    }
  }
}

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const roles = this.reflector.getAllAndOverride<Array<'customer' | 'admin'>>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!roles?.length) return true;
    const actor = context.switchToHttp().getRequest<AuthenticatedRequest>().user;
    if (!actor) throw new UnauthorizedException('AUTH_REQUIRED');
    if (!roles.includes(actor.role)) throw new ForbiddenException('FORBIDDEN');
    return true;
  }
}
