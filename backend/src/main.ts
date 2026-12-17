import { ConfigService } from '@nestjs/config';
import { createNestApplication } from './create-app';

async function bootstrap(): Promise<void> {
  const app = await createNestApplication();
  const config = app.get(ConfigService);
  await app.listen(config.get<number>('PORT', 3001), '0.0.0.0');
}

void bootstrap();
