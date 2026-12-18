/// <reference types="@cloudflare/workers-types" />

import { DurableObject } from 'cloudflare:workers';
import { handleAsNodeRequest } from 'cloudflare:node';
import type { INestApplication } from '@nestjs/common';
import { createNestApplication } from '../dist/src/create-app.js';
import { NotificationsService } from '../dist/src/modules/notifications/notifications.service.js';
import { OrdersService } from '../dist/src/modules/orders/orders.service.js';
import { YouTubeSchedulerService } from '../dist/src/modules/stream/youtube-scheduler.service.js';

const API_OBJECT_NAME = 'api-production';
const API_PORT = 3001;

// Node HTTP servers registered with listen() can outlive a Durable Object
// instance while its Worker isolate remains alive. Keep one Nest server per
// isolate so a rehydrated object does not try to bind API_PORT a second time.
let applicationPromise: Promise<INestApplication> | undefined;

export class ApiApplication extends DurableObject<Env> {

  async fetch(request: Request): Promise<Response> {
    const app = await this.getApplication();
    const response = await handleAsNodeRequest(API_PORT, request);

    if (request.method === 'POST' && new URL(request.url).pathname.endsWith('/api/v1/orders/checkout')) {
      this.ctx.waitUntil(this.scheduleNextOrderExpiry(app.get(OrdersService)).catch((error) => {
        console.error('Could not schedule order expiration alarm.', error);
      }));
    }

    return response;
  }

  async alarm(): Promise<void> {
    const app = await this.getApplication();
    const orders = app.get(OrdersService);
    await orders.expireUnpaidOrders();
    await this.scheduleNextOrderExpiry(orders);
  }

  async runScheduledTasks(): Promise<void> {
    const app = await this.getApplication();
    await Promise.all([
      app.get(NotificationsService).flushPending(),
      app.get(YouTubeSchedulerService).runDueTasks(),
    ]);
  }

  private getApplication(): Promise<INestApplication> {
    if (!applicationPromise) {
      applicationPromise = this.startApplication().catch((error) => {
        applicationPromise = undefined;
        throw error;
      });
    }
    return applicationPromise;
  }

  private async startApplication(): Promise<INestApplication> {
    const app = await createNestApplication();
    await app.listen(API_PORT);

    const orders = app.get(OrdersService);
    await orders.expireUnpaidOrders();
    await this.scheduleNextOrderExpiry(orders);
    return app;
  }

  private async scheduleNextOrderExpiry(orders: OrdersService): Promise<void> {
    const nextExpiry = await orders.getNextPendingOrderExpiry();
    if (!nextExpiry) {
      await this.ctx.storage.deleteAlarm();
      return;
    }

    const requestedTime = nextExpiry.getTime();
    const alarmTime = requestedTime > Date.now() ? requestedTime : Date.now() + 30_000;
    await this.ctx.storage.setAlarm(alarmTime);
  }
}

function getApi(env: Env): DurableObjectStub<ApiApplication> {
  const id = env.API_APPLICATION.idFromName(API_OBJECT_NAME);
  return env.API_APPLICATION.get(id);
}

export default {
  fetch(request: Request, env: Env): Promise<Response> {
    return getApi(env).fetch(request);
  },

  scheduled(_controller: ScheduledController, env: Env, context: ExecutionContext): void {
    context.waitUntil(getApi(env).runScheduledTasks());
  },
};
