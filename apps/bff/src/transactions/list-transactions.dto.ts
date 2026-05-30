import { Type } from "class-transformer";
import { IsIn, IsInt, IsOptional, IsString, Max, Min } from "class-validator";
import type { CurrencyCode, TxnStatus } from "../domain/models";

const STATUSES: TxnStatus[] = ["pending", "succeeded", "failed", "refunded", "disputed"];
const CURRENCIES: CurrencyCode[] = ["JPY", "USD", "INR", "EUR"];

export class ListTransactionsDto {
  @IsOptional()
  @IsString()
  cursor?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit = 25;

  @IsOptional()
  @IsIn(STATUSES)
  status?: TxnStatus;

  @IsOptional()
  @IsIn(CURRENCIES)
  currency?: CurrencyCode;

  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsString()
  from?: string;

  @IsOptional()
  @IsString()
  to?: string;
}
