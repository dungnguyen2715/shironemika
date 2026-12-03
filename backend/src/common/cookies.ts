import { ConfigService } from '@nestjs/config';

export type CookieSameSite = 'strict' | 'lax' | 'none';

export function cookiePolicy(config: ConfigService): { sameSite: CookieSameSite; secure: boolean } {
  const configured = config.get<string>('COOKIE_SAME_SITE', 'lax').toLowerCase();
  const sameSite: CookieSameSite = configured === 'strict' || configured === 'none' ? configured : 'lax';
  const secure = config.get<string>('NODE_ENV') === 'production' || config.get<string>('COOKIE_SECURE') === 'true' || sameSite === 'none';
  return { sameSite, secure };
}
