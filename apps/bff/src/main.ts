import "reflect-metadata";
import { Logger, ValidationPipe } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import * as Sentry from "@sentry/node";
import { AppModule } from "./app.module";

async function bootstrap(): Promise<void> {
  const dsn = process.env.SENTRY_DSN;
  if (dsn) {
    Sentry.init({
      dsn,
      environment: process.env.NODE_ENV ?? "development",
      tracesSampleRate: Number(process.env.SENTRY_TRACES_SAMPLE_RATE ?? 0.2),
    });
  }

  const app = await NestFactory.create(AppModule, { bufferLogs: true });

  app.setGlobalPrefix("api", { exclude: ["health"] });
  app.useGlobalPipes(
    new ValidationPipe({ transform: true, whitelist: true, forbidNonWhitelisted: false }),
  );

  app.enableCors({
    origin: (process.env.CORS_ORIGIN ?? "http://localhost:9000").split(","),
    exposedHeaders: ["x-request-id"],
  });

  const port = Number(process.env.PORT ?? 4000);
  await app.listen(port);
  Logger.log(`PayPulse BFF listening on http://localhost:${port}/api`, "Bootstrap");
}

void bootstrap();
