import app from './app';
import { env } from './config/env';
import { connectDatabase } from './config/db';

async function bootstrap(): Promise<void> {
  await connectDatabase();

  app.listen(env.port, '0.0.0.0', () => {
    console.log(`ThreadLine API listening on port ${env.port}`);
  });
}

bootstrap().catch((error) => {
  console.error('Failed to start ThreadLine API:', error);
  process.exit(1);
});
