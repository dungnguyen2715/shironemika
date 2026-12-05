import 'reflect-metadata';
import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { OpenApiModule } from '../dist/src/openapi.module.js';

const scriptDirectory = dirname(fileURLToPath(import.meta.url));
const outputPath = resolve(scriptDirectory, '../openapi.json');
const app = await NestFactory.create(OpenApiModule, { logger: false, abortOnError: false });

try {
  app.setGlobalPrefix('api/v1');
  await app.init();

  const config = new DocumentBuilder()
    .setTitle('Shirone Mika API')
    .setDescription([
      'REST API for the Shirone Mika website and merchandise workflow.',
      '',
      'Browser sessions use HttpOnly cookies. Admin operations require an authenticated admin account.',
      'Checkout totals and inventory are calculated by the server. A buyer payment submission does not mark an order as paid.',
    ].join('\n'))
    .setVersion('1.0.0')
    .addCookieAuth('mika_access', { type: 'apiKey', in: 'cookie', name: 'mika_access' }, 'mika_access')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  await writeFile(outputPath, `${JSON.stringify(document, null, 2)}\n`, 'utf8');
  const operationCount = Object.values(document.paths).reduce(
    (total, pathItem) => total + Object.keys(pathItem).filter((method) => method !== 'parameters').length,
    0,
  );
  process.stdout.write(`Wrote ${outputPath} (${operationCount} operations).\n`);
} finally {
  await app.close();
}
