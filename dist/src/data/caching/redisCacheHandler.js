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
const serverLogger_1 = require("../../middleware/logger/serverLogger");
class RedisCache {
    client;
    /**
     * Creates a RedisCache instance.
     *
     * @param options - The Redis client options.
     * @throws Will throw an error if Redis client fails to create.
     */
    constructor(options, client) {
        try {
            if (client)
                this.client = client;
            else {
                this.client = redis.createClient(options);
            }
            this.client.setMaxListeners(100);
            this.client.on("error", (err) => {
                serverLogger_1.serverLogger.error(`Redis error: ${err}`);
                throw err;
            });
            this.client.on("connect", () => {
                serverLogger_1.serverLogger.info("Successfully connected to Redis.");
            });
            this.client.on("reconnecting", () => {
                serverLogger_1.serverLogger.info("Reconnecting to Redis...");
            });
            this.client.on("end", () => {
                serverLogger_1.serverLogger.info("Disconnected from Redis...");
            });
            this.client.on("warning", (warning) => {
                serverLogger_1.serverLogger.warn(`Redis warning: ${warning}`);
            });
        }
        catch (err) {
            if (this.client)
                this.client.quit();
            serverLogger_1.serverLogger.error(`Failed to create Redis client: ${err}`);
        }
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
    async addToCache(key, score, value, expireInSeconds = 60 * 60) {
        try {
            if (!this.client)
                throw new Error("Invalid Redis Client, Redis Operation could not happen.");
            if (!this.client.isOpen && !this.client.isReady) {
                serverLogger_1.serverLogger.error("Redis client is closed. Cannot add to cache.");
                throw new Error("Redis client is closed");
            }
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
        try {
            if (!this.client)
                throw new Error("Invalid Redis Client, Redis Operation could not happen.");
            if (!this.client.isOpen && !this.client.isReady) {
                serverLogger_1.serverLogger.error("Redis client is closed. Cannot add to cache.");
                throw new Error("Redis client is closed");
            }
            if (key) {
                const data = await this.client.zRange(key, min, max);
                await this.client.expire(key, 60 * 60);
                return data;
            }
            else {
                return [];
            }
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
    async evictCache(key, maxSize = 5) {
        try {
            if (!this.client)
                throw new Error("Invalid Redis Client, Redis Operation could not happen.");
            if (!this.client.isOpen && !this.client.isReady) {
                serverLogger_1.serverLogger.error("Redis client is closed. Cannot add to cache.");
                throw new Error("Redis client is closed");
            }
            const currentSize = await this.client.zRange(key, 0, -1);
            if (currentSize.length >= maxSize) {
                await this.client.zRemRangeByRank(key, 0, currentSize.length);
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
                if (!this.client)
                    throw new Error("Invalid Redis Client, Redis Operation could not happen.");
                this.client.connect();
                this.client.on("ready", () => {
                    serverLogger_1.serverLogger.info("Redis Client is ready to execute commands...");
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
        if (!this.client)
            throw new Error("Invalid Redis Client, Redis Operation could not happen.");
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoicmVkaXNDYWNoZUhhbmRsZXIuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvZGF0YS9jYWNoaW5nL3JlZGlzQ2FjaGVIYW5kbGVyLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQSw2Q0FBK0I7QUFHL0IsdUVBQW9FO0FBUXBFLE1BQU0sVUFBVTtJQUNSLE1BQU0sQ0FBeUM7SUFFdEQ7Ozs7O09BS0c7SUFFSCxZQUFZLE9BQWlDLEVBQUUsTUFBbUM7UUFDakYsSUFBSSxDQUFDO1lBQ0osSUFBRyxNQUFNO2dCQUFFLElBQUksQ0FBQyxNQUFNLEdBQUcsTUFBTSxDQUFDO2lCQUMzQixDQUFDO2dCQUNMLElBQUksQ0FBQyxNQUFNLEdBQUcsS0FBSyxDQUFDLFlBQVksQ0FBQyxPQUFPLENBQUMsQ0FBQztZQUMzQyxDQUFDO1lBQ0QsSUFBSSxDQUFDLE1BQU0sQ0FBQyxlQUFlLENBQUMsR0FBRyxDQUFDLENBQUM7WUFFakMsSUFBSSxDQUFDLE1BQU0sQ0FBQyxFQUFFLENBQUMsT0FBTyxFQUFFLENBQUMsR0FBVSxFQUFFLEVBQUU7Z0JBQ3RDLDJCQUFZLENBQUMsS0FBSyxDQUFDLGdCQUFnQixHQUFHLEVBQUUsQ0FBQyxDQUFDO2dCQUMxQyxNQUFNLEdBQUcsQ0FBQztZQUNYLENBQUMsQ0FBQyxDQUFDO1lBRUgsSUFBSSxDQUFDLE1BQU0sQ0FBQyxFQUFFLENBQUMsU0FBUyxFQUFFLEdBQUcsRUFBRTtnQkFDOUIsMkJBQVksQ0FBQyxJQUFJLENBQUMsa0NBQWtDLENBQUMsQ0FBQztZQUN2RCxDQUFDLENBQUMsQ0FBQztZQUVILElBQUksQ0FBQyxNQUFNLENBQUMsRUFBRSxDQUFDLGNBQWMsRUFBRSxHQUFHLEVBQUU7Z0JBQ25DLDJCQUFZLENBQUMsSUFBSSxDQUFDLDBCQUEwQixDQUFDLENBQUM7WUFDL0MsQ0FBQyxDQUFDLENBQUM7WUFFSCxJQUFJLENBQUMsTUFBTSxDQUFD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