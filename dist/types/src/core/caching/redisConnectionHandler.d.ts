import { Options, Pool } from "generic-pool";
import { RedisClientType } from "@redis/client";
/**
 * Represents a Redis client connection pool.
 * @typedef {Object} RedisPool
 * @property {function} acquire - Acquires a Redis client from the pool.
 * @property {function} release - Releases a Redis client back to the pool.
 * @property {function} drain - Drains all active connections in the pool.
 * @property {function} clear - Clears the connection pool, removing all idle connections.
 */
export declare const redisPool: Pool<RedisClientType | undefined>;
/**
 * Create a Redis connection pool.
 * @function
 * @param {Options} options - Options for configuring the connection pool.
 * @returns {RedisPool} - Redis connection pool.
 */
export declare function createRedisPool(options: Options): Pool<RedisClientType | undefined>;
/**
 * Shutdown the Redis connection pool.
 * @async
 * @function
 * @returns {Promise<void>}
 */
export declare function drainRedisPool(): Promise<void>;
