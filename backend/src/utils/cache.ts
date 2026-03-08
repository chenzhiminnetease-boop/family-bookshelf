import Redis from 'ioredis';
import { config } from '../config/index.js';

class CacheService {
  private client: Redis | null = null;
  private isConnected: boolean = false;

  constructor() {
    try {
      this.client = new Redis({
        host: config.redis.host,
        port: config.redis.port,
        password: config.redis.password,
        db: config.redis.db,
        retryStrategy: (times) => {
          if (times > 3) {
            console.warn('Redis connection failed after 3 retries, continuing without cache');
            return null;
          }
          return Math.min(times * 100, 3000);
        },
      });

      this.client.on('connect', () => {
        this.isConnected = true;
        console.log('✅ Redis connected');
      });

      this.client.on('error', (err) => {
        this.isConnected = false;
        // Silent fail - app works without Redis
        if (config.server.nodeEnv === 'development') {
          console.warn('⚠️ Redis error (non-critical):', err.message);
        }
      });
    } catch (err) {
      console.warn('Redis initialization failed, continuing without cache');
    }
  }

  async get<T>(key: string): Promise<T | null> {
    if (!this.isConnected || !this.client) return null;
    
    try {
      const data = await this.client.get(key);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  }

  async set(key: string, value: unknown, ttl: number = config.redis.ttl.default): Promise<void> {
    if (!this.isConnected || !this.client) return;
    
    try {
      await this.client.setex(key, ttl, JSON.stringify(value));
    } catch {
      // Silent fail
    }
  }

  async del(key: string): Promise<void> {
    if (!this.isConnected || !this.client) return;
    
    try {
      await this.client.del(key);
    } catch {
      // Silent fail
    }
  }

  async delPattern(pattern: string): Promise<void> {
    if (!this.isConnected || !this.client) return;
    
    try {
      const keys = await this.client.keys(pattern);
      if (keys.length > 0) {
        await this.client.del(...keys);
      }
    } catch {
      // Silent fail
    }
  }

  async flush(): Promise<void> {
    if (!this.isConnected || !this.client) return;
    
    try {
      await this.client.flushdb();
    } catch {
      // Silent fail
    }
  }

  generateKey(...parts: (string | number)[]): string {
    return parts.join(':');
  }

  // Family-specific cache keys
  familyBooksKey(familyId: number, page: number, limit: number, status?: string): string {
    return this.generateKey('family', familyId, 'books', page, limit, status || 'all');
  }

  familyStatsKey(familyId: number, period: string): string {
    return this.generateKey('family', familyId, 'stats', period);
  }

  bookReviewsKey(bookId: number, page: number, limit: number): string {
    return this.generateKey('book', bookId, 'reviews', page, limit);
  }
}

export const cache = new CacheService();
export default cache;
