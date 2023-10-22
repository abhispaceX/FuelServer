"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
Object.defineProperty(exports, "__esModule", { value: true });
const redis = __importStar(require("redis"));
const util_1 = require("util");
/**
 * @class RedisCache
 * @description A class that provides methods for connecting to Redis and implementing caching operations
 */
class RedisCache {
    client;
    zaddAsync;
    zremrangebyrankAsync;
    zrangeAsync;
    /**
     * @constructor
     * @param {RedisClientOptions} options - The Redis client options
     */
    constructor(options) {
        this.client = redis.createClient(options);
        this.client.on('connect', () => {
            console.log('Connected to Redis');
        });
        this.client.on('error', (err) => {
            console.error(`Redis error: ${err}`);
        });
        this.zaddAsync = (0, util_1.promisify)(this.client.zAdd).bind(this.client);
        this.zremrangebyrankAsync = (0, util_1.promisify)(this.client.zRemRangeByRank).bind(this.client);
        this.zrangeAsync = (0, util_1.promisify)(this.client.zRange).bind(this.client);
    }
    /**
     * @method addToCache
     * @description Adds data to the cache using a sorted set
     * @param {ICacheData} data - The data to add to the cache
     */
    async addToCache(key, score, value) {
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
    async getFromCache(key, min, max) {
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
    async evictCache(key, maxSize, policy = 'LRU') {
        const currentSize = await this.zrangeAsync(key, 0, -1);
        if (currentSize.length >= maxSize) {
            if (policy === 'LRU') {
                // Remove the least recently used item
                await this.zremrangebyrankAsync(key, 0, 0);
            }
            else if (policy === 'LFU') {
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
    disconnect() {
        this.client.quit();
    }
}
exports.default = RedisCache;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoicmVkaXNDYWNoZUhhbmRsZXIuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvbWlkZGxld2FyZS9jYWNoaW5nL3JlZGlzQ2FjaGVIYW5kbGVyLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQSw2Q0FBK0I7QUFHL0IsK0JBQWlDO0FBUWpDOzs7R0FHRztBQUNILE1BQU0sVUFBVTtJQUNOLE1BQU0sQ0FBTTtJQUNaLFNBQVMsQ0FBaUU7SUFDMUUsb0JBQW9CLENBQWdFO0lBQ3BGLFdBQVcsQ0FBa0U7SUFFckY7OztPQUdHO0lBQ0gsWUFBWSxPQUEyQjtRQUNyQyxJQUFJLENBQUMsTUFBTSxHQUFHLEtBQUssQ0FBQyxZQUFZLENBQUMsT0FBTyxDQUFDLENBQUM7UUFFMUMsSUFBSSxDQUFDLE1BQU0sQ0FBQyxFQUFFLENBQUMsU0FBUyxFQUFFLEdBQUcsRUFBRTtZQUM3QixPQUFPLENBQUMsR0FBRyxDQUFDLG9CQUFvQixDQUFDLENBQUM7UUFDcEMsQ0FBQyxDQUFDLENBQUM7UUFFSCxJQUFJLENBQUMsTUFBTSxDQUFDLEVBQUUsQ0FBQyxPQUFPLEVBQUUsQ0FBQyxHQUFVLEVBQUUsRUFBRTtZQUNyQyxPQUFPLENBQUMsS0FBSyxDQUFDLGdCQUFnQixHQUFHLEVBQUUsQ0FBQyxDQUFDO1FBQ3ZDLENBQUMsQ0FBQyxDQUFDO1FBRUgsSUFBSSxDQUFDLFNBQVMsR0FBRyxJQUFBLGdCQUFTLEVBQUMsSUFBSSxDQUFDLE1BQU0sQ0FBQyxJQUFJLENBQUMsQ0FBQyxJQUFJLENBQUMsSUFBSSxDQUFDLE1BQU0sQ0FBQyxDQUFDO1FBQy9ELElBQUksQ0FBQyxvQkFBb0IsR0FBRyxJQUFBLGdCQUFTLEVBQUMsSUFBSSxDQUFDLE1BQU0sQ0FBQyxlQUFlLENBQUMsQ0FBQyxJQUFJLENBQUMsSUFBSSxDQUFDLE1BQU0sQ0FBQyxDQUFDO1FBQ3JGLElBQUksQ0FBQyxXQUFXLEdBQUcsSUFBQSxnQkFBUyxFQUFDLElBQUksQ0FBQyxNQUFNLENBQUMsTUFBTSxDQUFDLENBQUMsSUFBSSxDQUFDLElBQUksQ0FBQyxNQUFNLENBQUMsQ0FBQztJQUNyRSxDQUFDO0lBRUQ7Ozs7T0FJRztJQUNJLEtBQUssQ0FBQyxVQUFVLENBQUMsR0FBVyxFQUFFLEtBQWEsRUFBRSxLQUFhO1FBQy9ELE1BQU0sSUFBSSxDQUFDLFNBQVMsQ0FBQyxHQUFHLEVBQUUsS0FBSyxFQUFFLEtBQUssQ0FBQyxDQUFDO0lBQzFDLENBQUM7SUFFRDs7Ozs7OztPQU9HO0lBQ0ksS0FBSyxDQUFDLFlBQVksQ0FBQyxHQUFXLEVBQUUsR0FBVyxFQUFFLEdBQVc7UUFDN0QsTUFBTSxJQUFJLEdBQUcsTUFBTSxJQUFJLENBQUMsV0FBVyxDQUFDLEdBQUcsRUFBRSxHQUFHLEVBQUUsR0FBRyxDQUFDLENBQUM7UUFDbkQsT0FBTyxJQUFJLENBQUM7SUFDZCxDQUFDO0lBRUQ7Ozs7OztPQU1HO0lBQ0ksS0FBSyxDQUFDLFVBQVUsQ0FBQyxHQUFXLEVBQUUsT0FBZSxFQUFFLFNBQXdCLEtBQUs7UUFDakYsTUFBTSxXQUFXLEdBQUcsTUFBTSxJQUFJLENBQUMsV0FBVyxDQUFDLEdBQUcsRUFBRSxDQUFDLEVBQUUsQ0FBQyxDQUFDLENBQUMsQ0FBQztRQUV2RCxJQUFJLFdBQVcsQ0FBQyxNQUFNLElBQUksT0FBTyxFQUFFO1lBQ2pDLElBQUksTUFBTSxLQUFLLEtBQUssRUFBRTtnQkFDcEIsc0NBQXNDO2dCQUN0QyxNQUFNLElBQUksQ0FBQyxvQkFBb0IsQ0FBQyxHQUFHLEVBQUUsQ0FBQyxFQUFFLENBQUMsQ0FBQyxDQUFDO2FBQzVDO2lCQUFNLElBQUksTUFBTSxLQUFLLEtBQUssRUFBRTtnQkFDM0Isd0RBQXdEO2dCQUN4RCx3Q0FBd0M7Z0JBQ3hDLE1BQU0sSUFBSSxDQUFDLG9CQUFvQixDQUFDLEdBQUcsRUFBRSxDQUFDLEVBQUUsQ0FBQyxDQUFDLENBQUM7YUFDNUM7U0FDRjtJQUNILENBQUM7SUFFRDs7O09BR0c7SUFDSSxVQUFVO1FBQ2YsSUFBSSxDQUFDLE1BQU0sQ0FBQyxJQUFJLEVBQUUsQ0FBQztJQUNyQixDQUFDO0NBQ0Y7QUFFRCxrQkFBZSxVQUFVLENBQUMifQ==