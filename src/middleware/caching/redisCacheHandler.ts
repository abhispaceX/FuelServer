import * as redis from "redis";

import { RedisClientOptions } from "redis";
import { serverLogger } from "../logger/serverLogger";

interface ICacheData {
	key: string;
	score: number;
	value: string;
}

class RedisCache {
	public client: redis.RedisClientType<any> | undefined;

	/**
	 * Creates a RedisCache instance.
	 *
	 * @param options - The Redis client options.
	 * @throws Will throw an error if Redis client fails to create.
	 */

	constructor(options: RedisClientOptions | any, client?: redis.RedisClientType<any>) {
		try {
			if(client) this.client = client;
			else {
				this.client = redis.createClient(options);
			}
			this.client.setMaxListeners(100);

			this.client.on("error", (err: Error) => {
				serverLogger.error(`Redis error: ${err}`);
				throw err;
			});
	
			this.client.on("connect", () => {
				serverLogger.info("Successfully connected to Redis.");
			});
	
			this.client.on("reconnecting", () => {
				serverLogger.info("Reconnecting to Redis...");
			});
	
			this.client.on("end", () => {
				serverLogger.info("Disconnected from Redis...");
			});
	
			this.client.on("warning", (warning: any) => {
				serverLogger.warn(`Redis warning: ${warning}`);
			});
			
		} catch (err) {
			if(this.client) this.client.quit();
			serverLogger.error(`Failed to create Redis client: ${err}`);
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
	public async addToCache(key: string, score: number, value: string, expireInSeconds: number = 60*60): Promise<void> {
		try {
			if(!this.client) throw new Error("Invalid Redis Client, Redis Operation could not happen.")
			if (!this.client.isOpen && !this.client.isReady) {
				serverLogger.error("Redis client is closed. Cannot add to cache.");
				throw new Error("Redis client is closed");
			}
			await this.evictCache(key);
			await this.client.zAdd(key, { score: score, value: value });
			await this.client.expire(key, expireInSeconds);
		} catch (err) {
			serverLogger.error(`Failed to add to cache: ${err}`);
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
	public async getFromCache(key: string, min: number, max: number): Promise<string[]> {
		try {
			if(!this.client) throw new Error("Invalid Redis Client, Redis Operation could not happen.")
			if (!this.client.isOpen && !this.client.isReady) {
				serverLogger.error("Redis client is closed. Cannot add to cache.");
				throw new Error("Redis client is closed");
			}
			const data = await this.client.zRange(key, min, max);
			await this.client.expire(key, 60*60);
			return data;
		} catch (err) {
			serverLogger.error(`Failed to get from cache: ${err}`);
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
	public async evictCache(key: string, maxSize: number = 5): Promise<void> {
		try {
			if(!this.client) throw new Error("Invalid Redis Client, Redis Operation could not happen.")
			if (!this.client.isOpen && !this.client.isReady) {
				serverLogger.error("Redis client is closed. Cannot add to cache.");
				throw new Error("Redis client is closed");
			}
			const currentSize = await this.client.zRange(key, 0, -1);

			if (currentSize.length >= maxSize) {
				await this.client.zRemRangeByRank(key, 5, currentSize.length);
			}
		} catch (err) {
			serverLogger.error(`Failed to evict from cache: ${err}`);
			throw err;
		}
	}

	/**
	 * Connects to the Redis server.
	 *
	 * @throws Will throw an error if the connection fails.
	 */
	public async connect(): Promise<void> {
		return new Promise<void>((resolve, reject) => {
			try {
				if(!this.client) throw new Error("Invalid Redis Client, Redis Operation could not happen.")
				this.client.connect();
				this.client.on("ready", () => {
					serverLogger.info("Redis Client is ready to execute commands...");
					resolve();
				});
		
			} catch (err) {
				serverLogger.error(`Failed to connect to Redis: ${err}`);
				reject(err);
			}
		});
	}

	/**
	 * Disconnects the Redis client.
	 *
	 * @throws Will throw an error if disconnection fails.
	 */
	public disconnect(): void {
		if(!this.client) throw new Error("Invalid Redis Client, Redis Operation could not happen.")
		if (!this.client.isOpen && !this.client.isReady) {
			try {
				this.client.quit();
			} catch (err) {
				serverLogger.error(`Failed to disconnect from Redis: ${err}`);
				throw err;
			}
		}
	}
}

export default RedisCache;
