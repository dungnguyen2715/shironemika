import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

@Catch()
export class ApiExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(ApiExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const context = host.switchToHttp();
    const response = context.getResponse<Response>();
    const request = context.getRequest<Request & { requestId?: string }>();
    const status = exception instanceof HttpException ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;
    const raw = exception instanceof HttpException ? exception.getResponse() : undefined;
    const body = typeof raw === 'string' ? { message: raw } : (raw as Record<string, unknown> | undefined);
    const message = Array.isArray(body?.message)
      ? 'Request validation failed.'
      : typeof body?.message === 'string'
        ? body.message
        : 'Unexpected server error.';
    const code = typeof body?.message === 'string' && /^[A-Z0-9_]+$/.test(body.message)
      ? body.message
      : status === 400
        ? 'VALIDATION_FAILED'
        : status === 401
          ? 'AUTH_REQUIRED'
          : status === 403
            ? 'FORBIDDEN'
            : status === 404
              ? 'NOT_FOUND'
              : status === 409
                ? 'CONFLICT'
                : status === 429
                  ? 'RATE_LIMITED'
                  : status >= 500
                    ? 'INTERNAL_ERROR'
                    : 'REQUEST_FAILED';
    if (status >= 500) {
      const name = exception instanceof Error ? exception.name : 'UnknownError';
      const stackFrames = exception instanceof Error ? exception.stack?.split('\n').slice(1).join('\n') : undefined;
      this.logger.error(`Unhandled request ${request.requestId ?? 'unavailable'} (${name})`, stackFrames);
    }
    response.status(status).json({
      error: {
        code,
        message: status >= 500 ? 'Unexpected server error.' : message,
        ...(Array.isArray(body?.message) ? { details: body.message } : {}),
        requestId: request.requestId ?? 'unavailable',
      },
    });
  }
}
