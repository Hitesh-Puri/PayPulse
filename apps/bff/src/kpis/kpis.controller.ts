import { BadRequestException, Controller, Get, Query } from "@nestjs/common";
import { KpisService } from "./kpis.service";
import type { CurrencyCode, KpiSummary } from "../domain/models";

const CURRENCIES: CurrencyCode[] = ["JPY", "USD", "INR", "EUR"];

@Controller("kpis")
export class KpisController {
  constructor(private readonly service: KpisService) {}

  // GET /kpis?currency=USD&days=14
  @Get()
  summary(
    @Query("currency") currency: string = "USD",
    @Query("days") days?: string,
  ): Promise<KpiSummary> {
    if (!CURRENCIES.includes(currency as CurrencyCode)) {
      throw new BadRequestException(`Unsupported currency: ${currency}`);
    }
    const parsedDays = days ? Math.min(90, Math.max(1, Number(days))) : 14;
    return this.service.summary(currency as CurrencyCode, parsedDays);
  }
}
