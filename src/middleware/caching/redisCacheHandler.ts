import * as redis from 'redis';

import  { RedisClientOptions } from 'redis';
import { promisify } from 'util';

interface ICacheData {
  key: string;
  score: number;
  value: string;
}

/**
 * @class RedisCache
 * @description A class that provides methods for connecting to Redis and implementing caching operations
 */
class RedisCache {
  private client: any;
  private zaddAsync: (key: string, score: number, value: string) => Promise<number>;
  private zremrangebyrankAsync: (key: string, start: number, stop: number) => Promise<number>;
  private zrangeAsync: (key: string, start: number, stop: number) => Promise<string[]>;

  /**
   * @constructor
   * @param {RedisClientOptions} options - The Redis client options
   */
  constructor(options: RedisClientOptions) {
    this.client = redis.createClient(options);

    this.client.on('connect', () => {
      console.log('Connected to Redis');
    });

    this.client.on('error', (err: Error) => {
      console.error(`Redis error: ${err}`);
    });

    this.zaddAsync = promisify(this.client.zAdd).bind(this.client);
    this.zremrangebyrankAsync = promisify(this.client.zRemRangeByRank).bind(this.client);
    this.zrangeAsync = promisify(this.client.zRange).bind(this.client);
  }

  /**
   * @method addToCache
   * @description Adds data to the cache using a sorted set
   * @param {ICacheData} data - The data to add to the cache
   */
  public async addToCache(key: string, score: number, value: string): Promise<void> {
    await this.zaddAsync(key, score, value);
  }

  /**
   * @method getFromCache
   * @description Retrieves data from the cache using a sorted set
   * @param {string} key - The sorted set's key
   * @param {number} min - The minimum score for the range
   * @param {number} max - The maximum score for the range
   * @returns {Promise<string[]>} - A promise that resolves with the data from the cache
   */
  public async getFromCache(key: string, min: number, max: number): Promise<string[]> {
    const data = await this.zrangeAsync(key, min, max);
    return data;
  }

  /**
   * @method evictCache
   * @description Implements an eviction policy based on either LRU or LFU algorithms
   * @param {string} key - The sorted set's key
   * @param {number} maxSize - The maximum size of the sorted set
   * @param {('LRU'|'LFU')} policy - The eviction policy, either 'LRU' or 'LFU' (default: 'LRU')
   */
  public async evictCache(key: string, maxSize: number, policy: 'LRU' | 'LFU' = 'LRU'): Promise<void> {
    const currentSize = await this.zrangeAsync(key, 0, -1);

    if (currentSize.length >= maxSize) {
      if (policy === 'LRU') {
        // Remove the least recently used item
        await this.zremrangebyrankAsync(key, 0, 0);
      } else if (policy === 'LFU') {
        // Assume score is used as the frequency counter for LFU
        // Remove the least frequently used item
        await this.zremrangebyrankAsync(key, 0, 0);
      }
    }
  }

  /**
   * @method disconnect
   * @description Disconnects from the Redis server
   */
  public disconnect(): void {
    this.client.quit();
  }
}

export default RedisCache;