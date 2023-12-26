import { Options, Pool, createPool } from "generic-pool";

import RedisCache from "./redisCacheHandler"; // Assume RedisCache class is in the same directory
import RedisClient from "@redis/client/dist/lib/client";
import { RedisClientType } from "@redis/client";
import { serverLogger } from "../logger/serverLogger";

/**
 * Represents a Redis client connection pool.
 * @typedef {Object} RedisPool
 * @property {function} acquire - Acquires a Redis client from the pool.
 * @property {function} release - Releases a Redis client back to the pool.
 * @property {function} drain - Drains all active connections in the pool.
 * @property {function} clear - Clears the connection pool, removing all idle connections.
 */

export const redisPool = createRedisPool({
	max: 10, // Maximum number of clients in the pool
	min: 2, // Minimum number of clients in the pool
});

/**
 * Create a Redis connection pool.
 * @function
 * @param {Options} options - Options for configuring the connection pool.
 * @returns {RedisPool} - Redis connection pool.
 */
export function createRedisPool(options: Options): Pool<RedisClientType> {
	serverLogger.info(`Instantiating Redis Connection Pool...`)
	return createPool({
		create: async () => {
			const redisOptions = {
				url: process.env.REDIS_URL || "redis://localhost:6379",
			};
			let redisModule = new RedisCache(redisOptions);
			const redisClient = redisModule.client;
			await redisModule.connect();
			return redisClient;
		},
		destroy: (client: RedisClientType): Promise<any> => {
			// Close the Redis client when it's not needed anymore
			return client.quit();
		},
		...options,
	});
}

/**
 * Shutdown the Redis connection pool.
 * @async
 * @function
 * @returns {Promise<void>}
 */
export async function drainRedisPool(): Promise<void> {
	serverLogger.info('Draining Redis Connection Pool...')
	await redisPool.drain();
	await redisPool.clear();
}