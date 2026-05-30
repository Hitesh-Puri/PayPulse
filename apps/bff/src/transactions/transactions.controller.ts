import { Controller, Get, Query, Sse } from "@nestjs/common";
import { Observable, interval, map } from "rxjs";
import type { MessageEvent } from "@nestjs/common";
import { TransactionsService } from "./transactions.service";
import { ListTransactionsDto } from "./list-transactions.dto";
import { MockProvider } from "../domain/mock-data";
import type { Page, Transaction } from "../domain/models";

@Controller("transactions")
export class TransactionsController {
  constructor(
    private readonly service: TransactionsService,
    private readonly provider: MockProvider,
  ) {}

  // GET /transactions?cursor=&limit=&status=&currency=&search=&from=&to=
  @Get()
  list(@Query() query: ListTransactionsDto): Promise<Page<Transaction>> {
    return this.service.list(query);
  }

  // GET /transactions/stream  (Server-Sent Events for the real-time feed)
  @Sse("stream")
  stream(): Observable<MessageEvent> {
    return interval(3500).pipe(
      map(() => ({ data: this.provider.generateLiveTransaction() }) as MessageEvent),
    );
  }
}
