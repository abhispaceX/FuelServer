import express, { NextFunction, Request, Response } from "express";

import RedisCache from "./redisCacheHandler"; // Assume RedisCache class is in the same directory
import { RedisClientOptions } from "redis";
import { redisPool } from "./redisConnectionHandler";
import { serverLogger } from "../logger/serverLogger";

type CacheStrategy = "CacheAside" | "WriteThrough" | "ReadThrough";
type FetchFunction = () => Promise<any>;
type WriteFunction = (data: any) => Promise<any>;
/**
 * Middleware function for various caching strategies.
 * @param {string} strategy [strategy='CacheAside'] - Caching strategy to use (default is 'CacheAside')
 * @param {FetchFunction} fetchFn [fetchFn] - Optional custom data fetching function
 * @param {WriteFunction} writeFn [writeFn] - Optional custom data writing function
 * @returns {Function} Express middleware function
 */
export function cacheRoute(strategy?: CacheStrategy, key?: string, fetchFn?: FetchFunction, writeFn?: WriteFunction) {
	return async (req: Request, res: Response, next: NextFunction) => {
		try {
			let options =
				process.env.REDIS_HOST && process.env.REDIS_PWD && process.env.REDIS_PORT && process.env.NODE_ENV === "production"
					? {
							password: process.env.REDIS_PWD,
							socket: {
								host: process.env.REDIS_HOST,
								port: process.env.REDIS_PORT,
							},
					  }
					: {url: process.env.REDIS_URL || "redis://localhost:6379"};
			let redisClient = await redisPool.acquire();
			let redisModule = new RedisCache(options as RedisClientOptions, redisClient);
			const _key: string = key || JSON.stringify({ url: req.originalUrl || req.url, body: req.body });
			const score = Date.now();
			// Cache-Aside:
			// Checks the cache first, and if the data is not there, it fetches from the data store.
			// Once fetched, it's placed into the cache for subsequent requests.
			if (strategy === "CacheAside" || !strategy) {
				const cachedData = await redisModule.getFromCache(_key, 0, -1);
				if (cachedData.length > 0) {
					res.json({ data: JSON.parse(cachedData[0]), cache: true });
				} else {
					res.locals.cacheModule = redisModule;
					res.locals.cacheKey = _key;
					next();
				}
			}
			// Write-Through:
			// Writes data directly into the cache and the backing store at the same time.
			else if (strategy === "WriteThrough" && writeFn) {
				const data = req.body;
				const cachedData = await writeFn(data);
				await redisModule.addToCache(_key, score, JSON.stringify(cachedData), 60 * 60 * 12);
				res.json({ data: JSON.parse(cachedData[0]), cache: true });
			}
			// Read-Through:
			// Populates a cache as a side effect of read operations from the data store.
			else if (strategy === "ReadThrough" && fetchFn) {
				const cachedData = await redisModule.getFromCache(_key, 0, -1);
				if (cachedData) {
					res.json({ data: JSON.parse(cachedData[0]), cache: true });
				} else {
					const cachedData = await fetchFn();
					await redisModule.addToCache(_key, score, JSON.stringify(cachedData), 60 * 60 * 12);
					res.locals.cacheModule = redisModule;
					res.locals.cacheKey = key;
					next();
				}
			} else {
				next();
			}
			redisPool.release(redisClient);
		} catch (err) {
			serverLogger.error(err);
			next();
		}
	};
}

export async function handleCacheData(
	strategy: "Write" | "Read" | "Delete" | "ReadHistory",
	set: { key: string; data?: any }[],
	expireInSeconds?: number
) {
	try {
		let options =
			process.env.REDIS_HOST && process.env.REDIS_PWD && process.env.REDIS_PORT && process.env.NODE_ENV === "production"
				? {
						password: process.env.REDIS_PWD,
						socket: {
							host: process.env.REDIS_HOST,
							port: process.env.REDIS_PORT,
						},
				  }
				: {url: process.env.REDIS_URL || "redis://localhost:6379"};
		let redisClient = await redisPool.acquire();
		let redisModule = new RedisCache(options as RedisClientOptions, redisClient);
		const score = Date.now();
		// Read:
		// Reads Cache to see if data is available
		if (strategy === "Read") {
			return Promise.all(
				set.map(async ({ key, data }) => {
					const cachedData = await redisModule.getFromCache(key, -1, -1);
					await redisPool.release(redisClient);
					if (cachedData.length > 0) {
						return JSON.parse(cachedData[0]);
					} else {
						return null;
					}
				})
			);
		} else if (strategy === "ReadHistory") {
			return Promise.all(
				set.map(async ({ key, data }) => {
					const cachedData = await redisModule.getFromCache(key, 0, 20);
					await redisPool.release(redisClient);
					if (cachedData.length > 0) {
						return JSON.parse(cachedData[0]);
					} else {
						return null;
					}
				})
			);
		}
		// Write:
		// Writes data directly into the cache.
		else if (strategy === "Write") {
			set.map(async ({ key, data }) => {
				let stringifiedData = JSON.stringify(data);
				const cachedData = await redisModule.getFromCache(key, -1, -1);
				if (cachedData.length === 0) redisModule.addToCache(key, score, JSON.stringify(data), expireInSeconds);
				else {
					let modCachedData = removeField(JSON.parse(cachedData[0]), "updatedAt");
					let modData = removeField(JSON.parse(stringifiedData), "updatedAt");
					if (JSON.stringify(modCachedData) !== JSON.stringify(modData)) {
						redisModule.addToCache(key, score, JSON.stringify(data), expireInSeconds);
					}
				}
			});
		} else if (strategy === "Delete") {
			set.map(async ({ key, data }) => {
				redisModule.evictCache(key, 0);
			});
		}
		await redisPool.release(redisClient);
	} catch (err) {
		serverLogger.error(err);
		throw err;
	}
}

function removeField(obj: any, fieldName: string) {
	for (const key in obj) {
		if (obj[key] !== null && typeof obj[key] === "object") {
			// If the current property is an object (including arrays), recursively call the function
			removeField(obj[key], fieldName);
		} else if (key === fieldName) {
			// If the property is 'updatedAt', remove it
			delete obj[key];
		}
	}
	return obj;
}
