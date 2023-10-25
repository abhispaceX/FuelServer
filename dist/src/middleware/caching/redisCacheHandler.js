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
const serverLogger_1 = require("../logger/serverLogger");
class RedisCache {
    client;
    /**
     * Creates a RedisCache instance.
     *
     * @param options - The Redis client options.
     * @throws Will throw an error if Redis client fails to create.
     */
    constructor(options) {
        try {
            this.client = redis.createClient(options);
            this.client.connect();
        }
        catch (err) {
            serverLogger_1.serverLogger.error(`Failed to create Redis client: ${err}`);
            throw err;
        }
        this.client.on("connect", () => {
            serverLogger_1.serverLogger.info("Connected to Redis");
        });
        this.client.on("error", (err) => {
            serverLogger_1.serverLogger.error(`Redis error: ${err}`);
        });
    }
    /**
     * Adds data to the cache.
     *
     * @param key - The key for the cache.
     * @param score - The score for sorting in the Redis set.
     * @param value - The value to be stored.
     * @param expireInSeconds - Optional expiration time in seconds.
     * @throws Will throw an error if adding to cache fails.
     */
    async addToCache(key, score, value, expireInSeconds = 30) {
        if (!this.client.isOpen && !this.client.isReady) {
            serverLogger_1.serverLogger.error("Redis client is closed. Cannot add to cache.");
            throw new Error("Redis client is closed");
        }
        try {
            await this.client.zAdd(key, { score: score, value: value });
            await this.client.expire(key, expireInSeconds);
        }
        catch (err) {
            serverLogger_1.serverLogger.error(`Failed to add to cache: ${err}`);
            throw err;
        }
    }
    /**
     * Retrieves data from the cache.
     *
     * @param key - The key for the cache.
     * @param min - The minimum range for zRange.
     * @param max - The maximum range for zRange.
     * @returns An array of strings retrieved from the cache.
     * @throws Will throw an error if retrieval from cache fails.
     */
    async getFromCache(key, min, max) {
        if (!this.client.isOpen && !this.client.isReady) {
            serverLogger_1.serverLogger.error("Redis client is closed. Cannot add to cache.");
            throw new Error("Redis client is closed");
        }
        try {
            const data = await this.client.zRange(key, min, max);
            return data;
        }
        catch (err) {
            serverLogger_1.serverLogger.error(`Failed to get from cache: ${err}`);
            throw err;
        }
    }
    /**
     * Evicts data from the cache based on the given eviction policy.
     *
     * @param key - The key for the cache.
     * @param maxSize - The maximum size for the cache.
     * @param policy - The eviction policy ("LRU" or "LFU").
     * @throws Will throw an error if eviction fails.
     */
    async evictCache(key, maxSize, policy = "LRU") {
        if (!this.client.isOpen && !this.client.isReady) {
            serverLogger_1.serverLogger.error("Redis client is closed. Cannot add to cache.");
            throw new Error("Redis client is closed");
        }
        try {
            const currentSize = await this.client.zRange(key, 0, -1);
            if (currentSize.length >= maxSize) {
                if (policy === "LRU") {
                    await this.client.zRemRangeByRank(key, 0, 0);
                }
                else if (policy === "LFU") {
                    await this.client.zRemRangeByRank(key, 0, 0);
                }
            }
        }
        catch (err) {
            serverLogger_1.serverLogger.error(`Failed to evict from cache: ${err}`);
            throw err;
        }
    }
    /**
     * Disconnects the Redis client.
     *
     * @throws Will throw an error if disconnection fails.
     */
    disconnect() {
        if (!this.client.isOpen && !this.client.isReady) {
            try {
                this.client.quit();
            }
            catch (err) {
                serverLogger_1.serverLogger.error(`Failed to disconnect from Redis: ${err}`);
                throw err;
            }
        }
    }
}
exports.default = RedisCache;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoicmVkaXNDYWNoZUhhbmRsZXIuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvbWlkZGxld2FyZS9jYWNoaW5nL3JlZGlzQ2FjaGVIYW5kbGVyLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQSw2Q0FBK0I7QUFJL0IseURBQXNEO0FBUXRELE1BQU0sVUFBVTtJQUNQLE1BQU0sQ0FBTTtJQUVwQjs7Ozs7T0FLRztJQUVILFlBQVksT0FBMkI7UUFDdEMsSUFBSTtZQUNILElBQUksQ0FBQyxNQUFNLEdBQUcsS0FBSyxDQUFDLFlBQVksQ0FBQyxPQUFPLENBQUMsQ0FBQztZQUMxQyxJQUFJLENBQUMsTUFBTSxDQUFDLE9BQU8sRUFBRSxDQUFDO1NBQ3RCO1FBQUMsT0FBTyxHQUFHLEVBQUU7WUFDYiwyQkFBWSxDQUFDLEtBQUssQ0FBQyxrQ0FBa0MsR0FBRyxFQUFFLENBQUMsQ0FBQztZQUM1RCxNQUFNLEdBQUcsQ0FBQztTQUNWO1FBRUQsSUFBSSxDQUFDLE1BQU0sQ0FBQyxFQUFFLENBQUMsU0FBUyxFQUFFLEdBQUcsRUFBRTtZQUM5QiwyQkFBWSxDQUFDLElBQUksQ0FBQyxvQkFBb0IsQ0FBQyxDQUFDO1FBQ3pDLENBQUMsQ0FBQyxDQUFDO1FBRUgsSUFBSSxDQUFDLE1BQU0sQ0FBQyxFQUFFLENBQUMsT0FBTyxFQUFFLENBQUMsR0FBVSxFQUFFLEVBQUU7WUFDdEMsMkJBQVksQ0FBQyxLQUFLLENBQUMsZ0JBQWdCLEdBQUcsRUFBRSxDQUFDLENBQUM7UUFDM0MsQ0FBQyxDQUFDLENBQUM7SUFDSixDQUFDO0lBRUQ7Ozs7Ozs7O09BUUc7SUFDSSxLQUFLLENBQUMsVUFBVSxDQUFDLEdBQVcsRUFBRSxLQUFhLEVBQUUsS0FBYSxFQUFFLGtCQUEwQixFQUFFO1FBQzlGLElBQUksQ0FBQyxJQUFJLENBQUMsTUFBTSxDQUFDLE1BQU0sSUFBSSxDQUFDLElBQUksQ0FBQyxNQUFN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