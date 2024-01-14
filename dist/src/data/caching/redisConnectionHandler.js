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
    max: 10,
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoicmVkaXNDb25uZWN0aW9uSGFuZGxlci5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9kYXRhL2NhY2hpbmcvcmVkaXNDb25uZWN0aW9uSGFuZGxlci50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7Ozs7QUFBQSwrQ0FBeUQ7QUFHekQsNEVBQTZDLENBQUMsbURBQW1EO0FBQ2pHLHVFQUFvRTtBQUVwRTs7Ozs7OztHQU9HO0FBRVUsUUFBQSxTQUFTLEdBQUcsZUFBZSxDQUFDO0lBQ3hDLEdBQUcsRUFBRSxFQUFFO0lBQ1AsR0FBRyxFQUFFLENBQUMsRUFBRSx3Q0FBd0M7Q0FDaEQsQ0FBQyxDQUFDO0FBRUg7Ozs7O0dBS0c7QUFDSCxTQUFnQixlQUFlLENBQUMsT0FBZ0I7SUFDL0MsMkJBQVksQ0FBQyxJQUFJLENBQUMsd0NBQXdDLENBQUMsQ0FBQztJQUM1RCxPQUFPLElBQUEseUJBQVUsRUFBQztRQUNqQixNQUFNLEVBQUUsS0FBSyxJQUFJLEVBQUU7WUFDbEIsSUFBSSxZQUFZLEdBQ2YsT0FBTyxDQUFDLEdBQUcsQ0FBQyxVQUFVLElBQUksT0FBTyxDQUFDLEdBQUcsQ0FBQyxTQUFTLElBQUksT0FBTyxDQUFDLEdBQUcsQ0FBQyxVQUFVLElBQUksT0FBTyxDQUFDLEdBQUcsQ0FBQyxRQUFRLEtBQUssWUFBWTtnQkFDakgsQ0FBQyxDQUFDO29CQUNBLFFBQVEsRUFBRSxPQUFPLENBQUMsR0FBRyxDQUFDLFNBQVM7b0JBQy9CLE1BQU0sRUFBRTt3QkFDUCxJQUFJLEVBQUUsT0FBTyxDQUFDLEdBQUcsQ0FBQyxVQUFVO3dCQUM1QixJQUFJLEVBQUUsT0FBTyxDQUFDLEdBQUcsQ0FBQyxVQUFVO3FCQUM1QjtpQkFDQTtnQkFDSCxDQUFDLENBQUMsRUFBQyxHQUFHLEVBQUUsT0FBTyxDQUFDLEdBQUcsQ0FBQyxTQUFTLElBQUksd0JBQXdCLEVBQUMsQ0FBQztZQUM3RCxJQUFJLFdBQVcsR0FBRyxJQUFJLDJCQUFVLENBQUMsWUFBa0MsQ0FBQyxDQUFDO1lBQ3JFLE1BQU0sV0FBVyxHQUFHLFdBQVcsQ0FBQyxNQUFNLENBQUM7WUFDdkMsTUFBTSxXQUFXLENBQUMsT0FBTyxFQUFFLENBQUM7WUFDNUIsT0FBTyxXQUFXLENBQUM7UUFDcEIsQ0FBQztRQUNELE9BQU8sRUFBRSxDQUFDLE1BQXVCLEVBQWdCLEVBQUU7WUFDbEQsc0RBQXNEO1lBQ3RELE9BQU8sTUFBTSxDQUFDLElBQUksRUFBRSxDQUFDO1FBQ3RCLENBQUM7UUFDRCxHQUFHLE9BQU87S0FDVixDQUFDLENBQUM7QUFDSixDQUFDO0FBekJELDBDQXlCQztBQUVEOzs7OztHQUtHO0FBQ0ksS0FBSyxVQUFVLGNBQWM7SUFDbkMsMkJBQVksQ0FBQyxJQUFJLENBQUMsbUNBQW1DLENBQUMsQ0FBQztJQUN2RCxNQUFNLGlCQUFTLENBQUMsS0FBSyxFQUFFLENBQUM7SUFDeEIsTUFBTSxpQkFBUyxDQUFDLEtBQUssRUFBRSxDQUFDO0FBQ3pCLENBQUM7QUFKRCx3Q0FJQyJ9