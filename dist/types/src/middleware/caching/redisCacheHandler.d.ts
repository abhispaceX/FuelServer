import { RedisClientOptions } from 'redis';
/**
 * @class RedisCache
 * @description A class that provides methods for connecting to Redis and implementing caching operations
 */
declare class RedisCache {
    private client;
    private zaddAsync;
    private zremrangebyrankAsync;
    private zrangeAsync;
    /**
     * @constructor
     * @param {RedisClientOptions} options - The Redis client options
     */
    constructor(options: RedisClientOptions);
    /**
     * @method addToCache
     * @description Adds data to the cache using a sorted set
     * @param {ICacheData} data - The data to add to the cache
     */
    addToCache(key: string, score: number, value: string): Promise<void>;
    /**
     * @method getFromCache
     * @description Retrieves data from the cache using a sorted set
     * @param {string} key - The sorted set's key
     * @param {number} min - The minimum score for the range
     * @param {number} max - The maximum score for the range
     * @returns {Promise<string[]>} - A promise that resolves with the data from the cache
     */
    getFromCache(key: string, min: number, max: number): Promise<string[]>;
    /**
     * @method evictCache
     * @description Implements an eviction policy based on either LRU or LFU algorithms
     * @param {string} key - The sorted set's key
     * @param {number} maxSize - The maximum size of the sorted set
     * @param {('LRU'|'LFU')} policy - The eviction policy, either 'LRU' or 'LFU' (default: 'LRU')
     */
    evictCache(key: string, maxSize: number, policy?: 'LRU' | 'LFU'): Promise<void>;
    /**
     * @method disconnect
     * @description Disconnects from the Redis server
     */
    disconnect(): void;
}
export default RedisCache;
