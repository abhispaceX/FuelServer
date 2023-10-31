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
        }
        catch (err) {
            serverLogger_1.serverLogger.error(`Failed to create Redis client: ${err}`);
            throw err;
        }
        this.client.on("error", (err) => {
            serverLogger_1.serverLogger.error(`Redis error: ${err}`);
        });
        this.client.on("connect", () => {
            serverLogger_1.serverLogger.info("Successfully connected to Redis");
        });
        this.client.on("reconnecting", () => {
            serverLogger_1.serverLogger.info("Reconnecting to Redis");
        });
        this.client.on("end", () => {
            serverLogger_1.serverLogger.info("Disconnected from Redis");
        });
        this.client.on("warning", (warning) => {
            serverLogger_1.serverLogger.warn(`Redis warning: ${warning}`);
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
    async addToCache(key, score, value, expireInSeconds) {
        if (!this.client.isOpen && !this.client.isReady) {
            serverLogger_1.serverLogger.error("Redis client is closed. Cannot add to cache.");
            throw new Error("Redis client is closed");
        }
        try {
            await this.client.zAdd(key, { score: score, value: value });
            if (expireInSeconds)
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
     * Connects to the Redis server.
     *
     * @throws Will throw an error if the connection fails.
     */
    async connect() {
        return new Promise((resolve, reject) => {
            try {
                this.client.connect();
                this.client.on("ready", () => {
                    serverLogger_1.serverLogger.info("Client is ready to execute commands...");
                    resolve();
                });
            }
            catch (err) {
                serverLogger_1.serverLogger.error(`Failed to connect to Redis: ${err}`);
                reject(err);
            }
        });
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoicmVkaXNDYWNoZUhhbmRsZXIuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvbWlkZGxld2FyZS9jYWNoaW5nL3JlZGlzQ2FjaGVIYW5kbGVyLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQSw2Q0FBK0I7QUFJL0IseURBQXNEO0FBUXRELE1BQU0sVUFBVTtJQUNQLE1BQU0sQ0FBTTtJQUVwQjs7Ozs7T0FLRztJQUVILFlBQVksT0FBMkI7UUFDdEMsSUFBSTtZQUNILElBQUksQ0FBQyxNQUFNLEdBQUcsS0FBSyxDQUFDLFlBQVksQ0FBQyxPQUFPLENBQUMsQ0FBQztTQUMxQztRQUFDLE9BQU8sR0FBRyxFQUFFO1lBQ2IsMkJBQVksQ0FBQyxLQUFLLENBQUMsa0NBQWtDLEdBQUcsRUFBRSxDQUFDLENBQUM7WUFDNUQsTUFBTSxHQUFHLENBQUM7U0FDVjtRQUVELElBQUksQ0FBQyxNQUFNLENBQUMsRUFBRSxDQUFDLE9BQU8sRUFBRSxDQUFDLEdBQVUsRUFBRSxFQUFFO1lBQ3RDLDJCQUFZLENBQUMsS0FBSyxDQUFDLGdCQUFnQixHQUFHLEVBQUUsQ0FBQyxDQUFDO1FBQzNDLENBQUMsQ0FBQyxDQUFDO1FBRUgsSUFBSSxDQUFDLE1BQU0sQ0FBQyxFQUFFLENBQUMsU0FBUyxFQUFFLEdBQUcsRUFBRTtZQUM5QiwyQkFBWSxDQUFDLElBQUksQ0FBQyxpQ0FBaUMsQ0FBQyxDQUFDO1FBQ3RELENBQUMsQ0FBQyxDQUFDO1FBRUgsSUFBSSxDQUFDLE1BQU0sQ0FBQyxFQUFFLENBQUMsY0FBYyxFQUFFLEdBQUcsRUFBRTtZQUNuQywyQkFBWSxDQUFDLElBQUksQ0FBQyx1QkFBdUIsQ0FBQyxDQUFDO1FBQzVDLENBQUMsQ0FBQyxDQUFDO1FBRUgsSUFBSSxDQUFDLE1BQU0sQ0FBQyxFQUFFLENBQUMsS0FBSyxFQUFFLEdBQUcsRUFBRTtZQUMxQiwyQkFBWSxDQUFDLElBQUksQ0FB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