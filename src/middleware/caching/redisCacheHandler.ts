import * as redis from "redis";

import { RedisClientOptions } from "redis";
import { serverLogger } from "../logger/serverLogger";

interface ICacheData {
	key: string;
	score: number;
	value: string;
}

class RedisCache {
	public client: any;

	/**
	 * Creates a RedisCache instance.
	 *
	 * @param options - The Redis client options.
	 * @throws Will throw an error if Redis client fails to create.
	 */

	constructor(options: RedisClientOptions, client?: redis.RedisClientType<any>) {
		try {
			if(client) this.client = client;
			else {
				this.client = redis.createClient(options);
			}

			this.client.setMaxListeners(11);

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
			this.client.quit();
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
	public async addToCache(key: string, score: number, value: string, expireInSeconds?: number): Promise<void> {
		try {
			if (!this.client.isOpen && !this.client.isReady) {
				serverLogger.error("Redis client is closed. Cannot add to cache.");
				throw new Error("Redis client is closed");
			}
			await this.client.zAdd(key, { score: score, value: value });
			if (expireInSeconds) await this.client.expire(key, expireInSeconds);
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
			if (!this.client.isOpen && !this.client.isReady) {
				serverLogger.error("Redis client is closed. Cannot add to cache.");
				throw new Error("Redis client is closed");
			}
			const data = await this.client.zRange(key, min, max);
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
	public async evictCache(key: string, maxSize: number, policy: "LRU" | "LFU" = "LRU"): Promise<void> {
		try {
			if (!this.client.isOpen && !this.client.isReady) {
				serverLogger.error("Redis client is closed. Cannot add to cache.");
				throw new Error("Redis client is closed");
			}
			const currentSize = await this.client.zRange(key, 0, -1);

			if (currentSize.length >= maxSize) {
				if (policy === "LRU") {
					await this.client.zRemRangeByRank(key, 0, 0);
				} else if (policy === "LFU") {
					await this.client.zRemRangeByRank(key, 0, 0);
				}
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
