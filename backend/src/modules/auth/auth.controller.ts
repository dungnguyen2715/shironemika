import {
  Body,
  Controller,
  Get,
  Post,
  Query,
  Req,
  Res,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { ApiBadRequestResponse, ApiCookieAuth, ApiOperation, ApiQuery, ApiTags, ApiUnauthorizedResponse } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { Request, Response } from 'express';
import { AccessTokenGuard, AuthenticatedRequest, CurrentUser, RequestActor } from '../../common/auth';
import { AuthService } from './auth.service';
import { LoginDto, RegisterDto } from './auth.dto';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('register')
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @ApiOperation({ summary: 'Register an email/password customer account' })
  @ApiBadRequestResponse({ description: 'The registration payload failed validation.' })
  @ApiUnauthorizedResponse({ description: 'Registration is unavailable or the account is not eligible.' })
  async register(@Body() input: RegisterDto, @Res({ passthrough: true }) response: Response) {
    return { data: await this.auth.register(input, response) };
  }

  @Post('login')
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @ApiOperation({ summary: 'Sign in with email and password' })
  @ApiUnauthorizedResponse({ description: 'The email/password pair is invalid or the account is disabled.' })
  async login(@Body() input: LoginDto, @Res({ passthrough: true }) response: Response) {
    return { data: await this.auth.login(input, response) };
  }

  @Get('google')
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @ApiOperation({ summary: 'Begin Google OIDC login' })
  async googleStart(@Res() response: Response) {
    try {
      response.redirect(302, await this.auth.beginGoogle(response));
    } catch (error) {
      if (error instanceof UnauthorizedException) throw error;
      const failure = this.auth.getGoogleFailureRedirect();
      response.redirect(302, failure);
    }
  }

  @Get('google/callback')
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  @ApiOperation({ summary: 'Complete Google OIDC login' })
  @ApiQuery({ name: 'code', required: true, description: 'Authorization code returned by Google.' })
  @ApiQuery({ name: 'state', required: true, description: 'OAuth state value issued by this API.' })
  async googleCallback(
    @Req() request: Request,
    @Query('code') code: string | undefined,
    @Query('state') state: string | undefined,
    @Res() response: Response,
  ) {
    try {
      if (!code || !state) throw new UnauthorizedException('OAUTH_CALLBACK_INVALID');
      await this.auth.finishGoogle(code, state, request.cookies as Record<string, string | undefined>, response);
      response.redirect(302, this.auth.getGoogleSuccessRedirect());
    } catch {
      response.redirect(302, this.auth.getGoogleFailureRedirect());
    }
  }

  @Post('refresh')
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @ApiOperation({ summary: 'Rotate the refresh token session' })
  @ApiUnauthorizedResponse({ description: 'The refresh cookie is missing, expired, or revoked.' })
  async refresh(@Req() request: AuthenticatedRequest, @Res({ passthrough: true }) response: Response) {
    return { data: await this.auth.refresh(request.cookies?.mika_refresh, response) };
  }

  @Post('logout')
  @UseGuards(AccessTokenGuard)
  @ApiCookieAuth('mika_access')
  @ApiOperation({ summary: 'Revoke this session and clear cookies' })
  @ApiUnauthorizedResponse({ description: 'An authenticated session is required.' })
  async logout(@CurrentUser() actor: RequestActor, @Res({ passthrough: true }) response: Response) {
    await this.auth.logout(actor.id, actor.sessionId, response);
    return { data: { status: 'logged_out' } };
  }

  @Get('me')
  @UseGuards(AccessTokenGuard)
  @ApiCookieAuth('mika_access')
  @ApiOperation({ summary: 'Read the current account profile' })
  @ApiUnauthorizedResponse({ description: 'An authenticated session is required.' })
  me(@CurrentUser() actor: RequestActor) {
    return { data: { id: actor.id, name: actor.name, email: actor.email, role: actor.role } };
  }
}
