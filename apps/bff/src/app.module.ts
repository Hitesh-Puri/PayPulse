import { MiddlewareConsumer, Module, NestModule } from "@nestjs/common";
import { CommonModule } from "./common/common.module";
import { RequestIdMiddleware } from "./common/request-id.middleware";
import { HealthController } from "./health/health.controller";
import { TransactionsModule } from "./transactions/transactions.module";
import { KpisModule } from "./kpis/kpis.module";
import { PayoutsModule } from "./payouts/payouts.module";

@Module({
  imports: [CommonModule, TransactionsModule, KpisModule, PayoutsModule],
  controllers: [HealthController],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(RequestIdMiddleware).forRoutes("*");
  }
}
