import { Global, Module } from "@nestjs/common";
import { CacheService } from "./cache.service";
import { MockProvider } from "../domain/mock-data";

@Global()
@Module({
  providers: [CacheService, MockProvider],
  exports: [CacheService, MockProvider],
})
export class CommonModule {}
