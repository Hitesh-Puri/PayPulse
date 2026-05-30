import { Injectable } from "@nestjs/common";

interface Entry<T> {
  value: T;
  expiresAt: number;
}

/**
 * Minimal TTL cache. In production this would be Redis; the interface is kept
 * tiny so it can be swapped without touching callers.
 */
@Injectable()
export class CacheService {
  private readonly store = new Map<string, Entry<unknown>>();

  get<T>(key: string): T | undefined {
    const entry = this.store.get(key);
    if (!entry) return undefined;
    if (entry.expiresAt < Date.now()) {
      this.store.delete(key);
      return undefined;
    }
    return entry.value as T;
  }

  set<T>(key: string, value: T, ttlMs: number): void {
    this.store.set(key, { value, expiresAt: Date.now() + ttlMs });
  }

  /** Read-through helper: returns cached value or computes, caches, and returns. */
  async wrap<T>(key: string, ttlMs: number, factory: () => Promise<T> | T): Promise<T> {
    const cached = this.get<T>(key);
    if (cached !== undefined) return cached;
    const value = await factory();
    this.set(key, value, ttlMs);
    return value;
  }

  invalidate(prefix: string): void {
    for (const key of this.store.keys()) {
      if (key.startsWith(prefix)) this.store.delete(key);
    }
  }
}
