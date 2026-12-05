import 'reflect-metadata';
import { randomUUID } from 'node:crypto';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import { ValidationPipe } from '@nestjs/common';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import { NextFunction, Request, Response } from 'express';
import { AppModule } from './app.module';
import { ApiExceptionFilter } from './common/api-exception.filter';
import { RequestIdMiddleware } from './common/request-id.middleware';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule, { bodyParser: true });
  const config = app.get(ConfigService);
  const allowedOrigins = (config.get<string>('FRONTEND_ORIGINS') ?? 'http://localhost:5173')
    .split(',').map((origin) => origin.trim()).filter(Boolean);

  app.use(helmet());
  app.use(cookieParser());
  app.enableCors({
    origin: allowedOrigins,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Idempotency-Key', 'X-Guest-Order-Key', 'X-CSRF-Token'],
  });
  app.use((request: Request, response: Response, next: NextFunction) => {
    const method = request.method.toUpperCase();
    if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
      const origin = request.headers.origin;
      if (origin && !allowedOrigins.includes(origin)) {
        response.status(403).json({ error: { code: 'CSRF_FAILED', message: 'Request origin is not allowed.', requestId: randomUUID() } });
        return;
      }
      const hasCookieAuth = Boolean(request.cookies?.mika_access || request.cookies?.mika_refresh ||
        Object.keys(request.cookies ?? {}).some((key) => key.startsWith('guest_order_')));
      if (hasCookieAuth && !origin) {
        response.status(403).json({ error: { code: 'CSRF_FAILED', message: 'Browser origin is required for cookie-authenticated writes.', requestId: randomUUID() } });
        return;
      }
    }
    next();
  });
  const requestIdMiddleware = new RequestIdMiddleware();
  app.use(requestIdMiddleware.use.bind(requestIdMiddleware));
  app.setGlobalPrefix('api/v1');
  app.useGlobalPipes(new ValidationPipe({ transform: true, whitelist: true, forbidNonWhitelisted: true }));
  app.useGlobalFilters(new ApiExceptionFilter());

  if (config.get<string>('SWAGGER_ENABLED', config.get<string>('NODE_ENV') !== 'production' ? 'true' : 'false') === 'true') {
    const swagger = new DocumentBuilder()
      .setTitle('Shirone Mika API')
      .setDescription([
        'Versioned REST API for the Shirone Mika website and merchandise workflow.',
        '',
        'Browser sessions use HttpOnly cookies. Admin operations require an authenticated admin account.',
        'Checkout totals and inventory are calculated by the server. A buyer payment submission does not mark an order as paid.',
      ].join('\n'))
      .setVersion('1.0.0')
      .addCookieAuth('mika_access', { type: 'apiKey', in: 'cookie' }, 'mika_access')
      .build();
    const document = SwaggerModule.createDocument(app, swagger);
    SwaggerModule.setup('docs', app, document, { jsonDocumentUrl: 'docs-json' });
  }

  await app.listen(config.get<number>('PORT', 3001), '0.0.0.0');
}

void bootstrap();
