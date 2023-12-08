import express, { NextFunction, Request, Response } from "express";

import RedisCache from "./redisCacheHandler"; // Assume RedisCache class is in the same directory
import { redisPool } from "./redisConnectionHandler";
import { serverLogger } from "../logger/serverLogger";

type FetchFunction = () => Promise<any>;
type WriteFunction = (data: any) => Promise<any>;
/**
 * Middleware function for various caching strategies.
 * @param {string} strategy [strategy='CacheAside'] - Caching strategy to use (default is 'CacheAside')
 * @param {FetchFunction} fetchFn [fetchFn] - Optional custom data fetching function
 * @param {WriteFunction} writeFn [writeFn] - Optional custom data writing function
 * @returns {Function} Express middleware function
 */
export function cacheMiddleware(
	strategy?: string,
	fetchFn?: FetchFunction,
	writeFn?: WriteFunction
) {
	return async (req: Request, res: Response, next: NextFunction) => {
		try {
			const options = {
				url: process.env.REDIS_URL || "redis://localhost:6379",
			};
			let redisClient = await redisPool.acquire();
			let redisModule = new RedisCache(options, redisClient);
			const key = JSON.stringify({url: req.originalUrl || req.url, body: req.body})
			const score = Date.now();
			// Cache-Aside:
			// Checks the cache first, and if the data is not there, it fetches from the data store.
			// Once fetched, it's placed into the cache for subsequent requests.
			if (strategy === "CacheAside" || !strategy) {
				const cachedData = await redisModule.getFromCache(key, 0, -1);
				if (cachedData.length > 0) {
					redisModule.disconnect();
					res.json({data: JSON.parse(cachedData[0]), cache: true});
				} else {
					res.locals.cacheModule = redisModule;
					res.locals.cacheKey = key;
					next();
				}
			}
			// Write-Through:
			// Writes data directly into the cache and the backing store at the same time.
			else if (strategy === "WriteThrough" && writeFn) {
				const data = req.body;
				const cachedData = await writeFn(data);
				await redisModule.addToCache(key, score, JSON.stringify(cachedData));
				redisModule.disconnect();
				res.json({data: JSON.parse(cachedData[0]), cache: true});
			}
			// Read-Through:
			// Populates a cache as a side effect of read operations from the data store.
			else if (strategy === "ReadThrough" && fetchFn) {
				const cachedData = await redisModule.getFromCache(key, 0, -1);
				if (cachedData) {
					redisModule.disconnect();
					res.json({data: JSON.parse(cachedData[0]), cache: true});
				} 
				else {
					const cachedData = await fetchFn();
					await redisModule.addToCache(key, score, JSON.stringify(cachedData));
					res.locals.cacheModule = redisModule;
					res.locals.cacheKey = key;
					next();
				}
			} else {
				next();
			}
		}
		catch(err) {
			serverLogger.error(err);
			next();
		}
	};
}
