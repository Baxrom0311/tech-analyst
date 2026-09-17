import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { WsAdapter } from '@nestjs/platform-ws';
import { Logger } from '@nestjs/common';

// BigInt JSON serialization support
(BigInt.prototype as any).toJSON = function () {
  return Number(this);
};

async function bootstrap() {
  const logger = new Logger('RealTeachBootstrap');
  const app = await NestFactory.create(AppModule);

  // Enable WebSocket Adapter for raw high-speed binary streams (INMO Air 3)
  app.useWebSocketAdapter(new WsAdapter(app));

  // Enable CORS for Professor Web Dashboard
  app.enableCors({
    origin: '*',
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
  });

  const port = process.env.PORT || 4000;
  await app.listen(port);
  logger.log(`🚀 RealTeach Central Ingestion Gateway is running on: http://localhost:${port}`);
  logger.log(`👓 INMO Air 3 WebSocket Stream Endpoint: ws://localhost:${port}/glasses/stream`);
}

bootstrap();
