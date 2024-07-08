import * as redis from "redis";
import { RedisClientOptions } from "redis";
declare class RedisCache {
    client: redis.RedisClientType<any> | undefined;
    /**
     * Creates a RedisCache instance.
     *
     * @param options - The Redis client options.
     * @throws Will throw an error if Redis client fails to create.
     */
    constructor(options: RedisClientOptions | any, client?: redis.RedisClientType<any>);
    /**
     * Adds data to the cache.
     *
     * @param key - The key for the cache.
     * @param score - The score for sorting in the Redis set.
     * @param value - The value to be stored.
     * @param expireInSeconds - Optional expiration time in seconds.
     * @throws Will throw an error if adding to cache fails.
     */
    addToCache(key: string, score: number, value: string, expireInSeconds?: number): Promise<void>;
    /**
     * Retrieves data from the cache.
     *
     * @param key - The key for the cache.
     * @param min - The minimum range for zRange.
     * @param max - The maximum range for zRange.
     * @returns An array of strings retrieved from the cache.
     * @throws Will throw an error if retrieval from cache fails.
     */
    getFromCache(key: string, min: number, max: number): Promise<string[]>;
    /**
     * Evicts data from the cache based on the given eviction policy.
     *
     * @param key - The key for the cache.
     * @param maxSize - The maximum size for the cache.
     * @param policy - The eviction policy ("LRU" or "LFU").
     * @throws Will throw an error if eviction fails.
     */
    evictCache(key: string, maxSize?: number): Promise<void>;
    /**
     * Connects to the Redis server.
     *
     * @throws Will throw an error if the connection fails.
     */
    connect(): Promise<void>;
    /**
     * Disconnects the Redis client.
     *
     * @throws Will throw an error if disconnection fails.
     */
    disconnect(): void;
    private parseRedisInfo;
}
export default RedisCache;
