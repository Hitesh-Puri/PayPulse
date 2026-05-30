import { Controller, Get, Headers, Param, Post, Query } from "@nestjs/common";
import { PayoutsService } from "./payouts.service";
import type { Page, Payout } from "../domain/models";

@Controller("payouts")
export class PayoutsController {
  constructor(private readonly service: PayoutsService) {}

  // GET /payouts?cursor=&limit=
  @Get()
  list(@Query("cursor") cursor?: string, @Query("limit") limit?: string): Page<Payout> {
    const parsedLimit = limit ? Math.min(100, Math.max(1, Number(limit))) : 25;
    return this.service.list(cursor, parsedLimit);
  }

  // POST /payouts/:id/retry   (Idempotency-Key header makes retries safe)
  @Post(":id/retry")
  retry(@Param("id") id: string, @Headers("idempotency-key") idempotencyKey?: string): Payout {
    return this.service.retry(id, idempotencyKey);
  }
}
