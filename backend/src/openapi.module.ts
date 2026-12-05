import { Module } from '@nestjs/common';
import { getConnectionToken, getModelToken } from '@nestjs/mongoose';
import { JwtService } from '@nestjs/jwt';
import { AccessTokenGuard, OptionalAccessTokenGuard, RolesGuard } from './common/auth';
import { Session, User } from './database/schemas';
import { HealthController } from './modules/health/health.controller';
import { AuthController } from './modules/auth/auth.controller';
import { AuthService } from './modules/auth/auth.service';
import { ContentController, AdminContentController } from './modules/content/content.controller';
import { ContentService } from './modules/content/content.service';
import { ProductsController, AdminProductsController } from './modules/products/products.controller';
import { ProductsService } from './modules/products/products.service';
import { OrdersController } from './modules/orders/orders.controller';
import { OrdersService } from './modules/orders/orders.service';
import { PaymentsController } from './modules/payments/payments.controller';
import { PaymentsService } from './modules/payments/payments.service';
import { StreamController } from './modules/stream/stream.controller';
import { StreamService } from './modules/stream/stream.service';
import { AdminController } from './modules/admin/admin.controller';
import { NotificationsController } from './modules/notifications/notifications.controller';
import { NotificationsService } from './modules/notifications/notifications.service';

const emptyService = {};

/**
 * Registers the HTTP controllers without connecting to MongoDB or external providers.
 * Used only by the OpenAPI exporter so the committed spec can be generated offline.
 */
@Module({
  controllers: [
    HealthController,
    AuthController,
    ContentController,
    AdminContentController,
    ProductsController,
    AdminProductsController,
    OrdersController,
    PaymentsController,
    StreamController,
    AdminController,
    NotificationsController,
  ],
  providers: [
    { provide: AuthService, useValue: emptyService },
    { provide: ContentService, useValue: emptyService },
    { provide: ProductsService, useValue: emptyService },
    { provide: OrdersService, useValue: emptyService },
    { provide: PaymentsService, useValue: emptyService },
    { provide: StreamService, useValue: emptyService },
    { provide: NotificationsService, useValue: emptyService },
    { provide: getConnectionToken(), useValue: emptyService },
    { provide: JwtService, useValue: emptyService },
    { provide: getModelToken(User.name), useValue: emptyService },
    { provide: getModelToken(Session.name), useValue: emptyService },
    { provide: AccessTokenGuard, useValue: { canActivate: () => true } },
    { provide: OptionalAccessTokenGuard, useValue: { canActivate: () => true } },
    { provide: RolesGuard, useValue: { canActivate: () => true } },
  ],
})
export class OpenApiModule {}
