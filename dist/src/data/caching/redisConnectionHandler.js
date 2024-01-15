"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.drainRedisPool = exports.createRedisPool = exports.redisPool = void 0;
const generic_pool_1 = require("generic-pool");
const redisCacheHandler_1 = __importDefault(require("./redisCacheHandler")); // Assume RedisCache class is in the same directory
const serverLogger_1 = require("../../middleware/logger/serverLogger");
/**
 * Represents a Redis client connection pool.
 * @typedef {Object} RedisPool
 * @property {function} acquire - Acquires a Redis client from the pool.
 * @property {function} release - Releases a Redis client back to the pool.
 * @property {function} drain - Drains all active connections in the pool.
 * @property {function} clear - Clears the connection pool, removing all idle connections.
 */
exports.redisPool = createRedisPool({
    max: 10, // Maximum number of clients in the pool
    min: 2, // Minimum number of clients in the pool
});
/**
 * Create a Redis connection pool.
 * @function
 * @param {Options} options - Options for configuring the connection pool.
 * @returns {RedisPool} - Redis connection pool.
 */
function createRedisPool(options) {
    serverLogger_1.serverLogger.info(`Instantiating Redis Connection Pool...`);
    return (0, generic_pool_1.createPool)({
        create: async () => {
            let redisOptions = process.env.REDIS_HOST && process.env.REDIS_PWD && process.env.REDIS_PORT && process.env.NODE_ENV === "production"
                ? {
                    password: process.env.REDIS_PWD,
                    socket: {
                        host: process.env.REDIS_HOST,
                        port: process.env.REDIS_PORT,
                    },
                }
                : { url: process.env.REDIS_URL || "redis://localhost:6379" };
            let redisModule = new redisCacheHandler_1.default(redisOptions);
            const redisClient = redisModule.client;
            await redisModule.connect();
            return redisClient;
        },
        destroy: (client) => {
            // Close the Redis client when it's not needed anymore
            return client.quit();
        },
        ...options,
    });
}
exports.createRedisPool = createRedisPool;
/**
 * Shutdown the Redis connection pool.
 * @async
 * @function
 * @returns {Promise<void>}
 */
async function drainRedisPool() {
    serverLogger_1.serverLogger.info("Draining Redis Connection Pool...");
    await exports.redisPool.drain();
    await exports.redisPool.clear();
}
exports.drainRedisPool = drainRedisPool;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoicmVkaXNDb25uZWN0aW9uSGFuZGxlci5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9kYXRhL2NhY2hpbmcvcmVkaXNDb25uZWN0aW9uSGFuZGxlci50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7Ozs7QUFBQSwrQ0FBeUQ7QUFHekQsNEVBQTZDLENBQUMsbURBQW1EO0FBQ2pHLHVFQUFvRTtBQUVwRTs7Ozs7OztHQU9HO0FBRVUsUUFBQSxTQUFTLEdBQUcsZUFBZSxDQUFDO0lBQ3hDLEdBQUcsRUFBRSxFQUFFLEVBQUUsd0NBQXdDO0lBQ2pELEdBQUcsRUFBRSxDQUFDLEVBQUUsd0NBQXdDO0NBQ2hELENBQUMsQ0FBQztBQUVIOzs7OztHQUtHO0FBQ0gsU0FBZ0IsZUFBZSxDQUFDLE9BQWdCO0lBQy9DLDJCQUFZLENBQUMsSUFBSSxDQUFDLHdDQUF3QyxDQUFDLENBQUM7SUFDNUQsT0FBTyxJQUFBLHlCQUFVLEVBQUM7UUFDakIsTUFBTSxFQUFFLEtBQUssSUFBSSxFQUFFO1lBQ2xCLElBQUksWUFBWSxHQUNmLE9BQU8sQ0FBQyxHQUFHLENBQUMsVUFBVSxJQUFJLE9BQU8sQ0FBQyxHQUFHLENBQUMsU0FBUyxJQUFJLE9BQU8sQ0FBQyxHQUFHLENBQUMsVUFBVSxJQUFJLE9BQU8sQ0FBQyxHQUFHLENBQUMsUUFBUSxLQUFLLFlBQVk7Z0JBQ2pILENBQUMsQ0FBQztvQkFDQSxRQUFRLEVBQUUsT0FBTyxDQUFDLEdBQUcsQ0FBQyxTQUFTO29CQUMvQixNQUFNLEVBQUU7d0JBQ1AsSUFBSSxFQUFFLE9BQU8sQ0FBQyxHQUFHLENBQUMsVUFBVTt3QkFDNUIsSUFBSSxFQUFFLE9BQU8sQ0FBQyxHQUFHLENBQUMsVUFBVTtxQkFDNUI7aUJBQ0E7Z0JBQ0gsQ0FBQyxDQUFDLEVBQUMsR0FBRyxFQUFFLE9BQU8sQ0FBQyxHQUFHLENBQUMsU0FBUyxJQUFJLHdCQUF3QixFQUFDLENBQUM7WUFDN0QsSUFBSSxXQUFXLEdBQUcsSUFBSSwyQkFBVSxDQUFDLFlBQWtDLENBQUMsQ0FBQztZQUNyRSxNQUFNLFdBQVcsR0FBRyxXQUFXLENBQUMsTUFBTSxDQUFDO1lBQ3ZDLE1BQU0sV0FBVyxDQUFDLE9BQU8sRUFBRSxDQUFDO1lBQzVCLE9BQU8sV0FBVyxDQUFDO1FBQ3BCLENBQUM7UUFDRCxPQUFPLEVBQUUsQ0FBQyxNQUF1QixFQUFnQixFQUFFO1lBQ2xELHNEQUFzRDtZQUN0RCxPQUFPLE1BQU0sQ0FBQyxJQUFJLEVBQUUsQ0FBQztRQUN0QixDQUFDO1FBQ0QsR0FBRyxPQUFPO0tBQ1YsQ0FBQyxDQUFDO0FBQ0osQ0FBQztBQXpCRCwwQ0F5QkM7QUFFRDs7Ozs7R0FLRztBQUNJLEtBQUssVUFBVSxjQUFjO0lBQ25DLDJCQUFZLENBQUMsSUFBSSxDQUFDLG1DQUFtQyxDQUFDLENBQUM7SUFDdkQsTUFBTSxpQkFBUyxDQUFDLEtBQUssRUFBRSxDQUFDO0lBQ3hCLE1BQU0saUJBQVMsQ0FBQyxLQUFLLEVBQUUsQ0FBQztBQUN6QixDQUFDO0FBSkQsd0NBSUMifQ==