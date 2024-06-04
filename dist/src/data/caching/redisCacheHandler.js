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
const errorHandler_1 = require("../../middleware/errors/errorHandler");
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
            this.client.setMaxListeners(0);
            this.client.on("error", (err) => {
                serverLogger_1.serverLogger.error(`Redis error: ${err}`);
                throw err;
            });
            this.client.on("connect", () => {
                serverLogger_1.serverLogger.trace("Successfully connected to Redis.");
            });
            this.client.on("reconnecting", () => {
                serverLogger_1.serverLogger.trace("Reconnecting to Redis...");
            });
            this.client.on("end", () => {
                serverLogger_1.serverLogger.trace("Disconnected from Redis...");
            });
            this.client.on("warning", (warning) => {
                serverLogger_1.serverLogger.warn(`Redis warning: ${warning}`);
            });
        }
        catch (err) {
            if (this.client)
                this.client.quit();
            serverLogger_1.serverLogger.fatal(`Failed to create Redis client: ${err}`);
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
                throw new errorHandler_1.ServerError("Invalid Redis Client, Redis Operation could not happen.");
            if (!this.client.isOpen && !this.client.isReady) {
                serverLogger_1.serverLogger.error("Redis client is closed. Cannot add to cache.");
                throw new errorHandler_1.ServerError("Redis client is closed");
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
                throw new errorHandler_1.ServerError("Invalid Redis Client, Redis Operation could not happen.");
            if (!this.client.isOpen && !this.client.isReady) {
                serverLogger_1.serverLogger.error("Redis client is closed. Cannot add to cache.");
                throw new errorHandler_1.ServerError("Redis client is closed");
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
                throw new errorHandler_1.ServerError("Invalid Redis Client, Redis Operation could not happen.");
            if (!this.client.isOpen && !this.client.isReady) {
                serverLogger_1.serverLogger.error("Redis client is closed. Cannot add to cache.");
                throw new errorHandler_1.ServerError("Redis client is closed");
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
                    throw new errorHandler_1.ServerError("Invalid Redis Client, Redis Operation could not happen.");
                this.client.connect();
                this.client.on("ready", async () => {
                    // let info: string = await this!.client!.info('stats');
                    // let parsedInfo = this.parseRedisInfo(info);
                    serverLogger_1.serverLogger.trace("Redis Client is ready to execute commands...");
                    resolve();
                });
            }
            catch (err) {
                (0, errorHandler_1.handleError)({ err: `Failed to connect to Redis: ${err}`, isFatal: true, shouldThrow: false });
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
            throw new errorHandler_1.ServerError("Invalid Redis Client, Redis Operation could not happen.");
        if (!this.client.isOpen && !this.client.isReady) {
            try {
                this.client.quit();
            }
            catch (err) {
                (0, errorHandler_1.handleError)({ err: `Failed to disconnect from Redis: ${err}`, isFatal: true });
                throw err;
            }
        }
    }
    parseRedisInfo(info) {
        // Step 1: Split the string by \r\n
        const lines = info.split('\r\n');
        // Step 2: Filter out empty lines and split into key-value pairs
        const keyValuePairs = lines
            .filter(line => line && line.includes(':'))
            .map(line => {
            const [key, ...valueParts] = line.split(':');
            const value = valueParts.join(':'); // Handle cases where ':' might be in the value
            return { [key.trim()]: value.trim() };
        });
        // Step 3: Convert the key-value pairs array to an object
        const redisInfoObject = Object.assign({}, ...keyValuePairs);
        return redisInfoObject;
    }
}
exports.default = RedisCache;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoicmVkaXNDYWNoZUhhbmRsZXIuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvZGF0YS9jYWNoaW5nL3JlZGlzQ2FjaGVIYW5kbGVyLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQSw2Q0FBK0I7QUFHL0IsdUVBQW9FO0FBQ3BFLHVFQUFnRjtBQVNoRixNQUFNLFVBQVU7SUFDUixNQUFNLENBQXlDO0lBRXREOzs7OztPQUtHO0lBRUgsWUFBWSxPQUFpQyxFQUFFLE1BQW1DO1FBQ2pGLElBQUksQ0FBQztZQUNKLElBQUksTUFBTTtnQkFBRSxJQUFJLENBQUMsTUFBTSxHQUFHLE1BQU0sQ0FBQztpQkFDNUIsQ0FBQztnQkFDTCxJQUFJLENBQUMsTUFBTSxHQUFHLEtBQUssQ0FBQyxZQUFZLENBQUMsT0FBTyxDQUFDLENBQUM7WUFDM0MsQ0FBQztZQUNELElBQUksQ0FBQyxNQUFNLENBQUMsZUFBZSxDQUFDLENBQUMsQ0FBQyxDQUFDO1lBRS9CLElBQUksQ0FBQyxNQUFNLENBQUMsRUFBRSxDQUFDLE9BQU8sRUFBRSxDQUFDLEdBQVUsRUFBRSxFQUFFO2dCQUN0QywyQkFBWSxDQUFDLEtBQUssQ0FBQyxnQkFBZ0IsR0FBRyxFQUFFLENBQUMsQ0FBQztnQkFDMUMsTUFBTSxHQUFHLENBQUM7WUFDWCxDQUFDLENBQUMsQ0FBQztZQUVILElBQUksQ0FBQyxNQUFNLENBQUMsRUFBRSxDQUFDLFNBQVMsRUFBRSxHQUFHLEVBQUU7Z0JBQzlCLDJCQUFZLENBQUMsS0FBSyxDQUFDLGtDQUFrQyxDQUFDLENBQUM7WUFDeEQsQ0FBQyxDQUFDLENBQUM7WUFFSCxJQUFJLENBQUMsTUFBTSxDQUFDLEVBQUUsQ0FBQyxjQUFjLEVBQUUsR0FBRyxFQUFFO2dCQUNuQywyQkFBWSxDQUFDLEtBQUssQ0FBQywwQkFBMEIsQ0FBQyxDQUFDO1lBQ2hELENBQUMsQ0FBQyxDQUFDO1lBRUgsSUFBSSxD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