"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.handleCacheData = exports.cacheRoute = void 0;
const redisCacheHandler_1 = __importDefault(require("./redisCacheHandler")); // Assume RedisCache class is in the same directory
const redisConnectionHandler_1 = require("./redisConnectionHandler");
const serverLogger_1 = require("../../middleware/logger/serverLogger");
/**
 * Middleware function for various caching strategies.
 * @param {string} strategy [strategy='CacheAside'] - Caching strategy to use (default is 'CacheAside')
 * @param {FetchFunction} fetchFn [fetchFn] - Optional custom data fetching function
 * @param {WriteFunction} writeFn [writeFn] - Optional custom data writing function
 * @returns {Function} Express middleware function
 */
function cacheRoute(strategy, key, fetchFn, writeFn) {
    return async (req, res, next) => {
        try {
            let options = process.env.REDIS_HOST && process.env.REDIS_PWD && process.env.REDIS_PORT && process.env.NODE_ENV === "production"
                ? {
                    password: process.env.REDIS_PWD,
                    socket: {
                        host: process.env.REDIS_HOST,
                        port: process.env.REDIS_PORT,
                    },
                }
                : { url: process.env.REDIS_URL || "redis://localhost:6379" };
            let redisClient = await redisConnectionHandler_1.redisPool.acquire();
            let redisModule = new redisCacheHandler_1.default(options, redisClient);
            const _key = key || JSON.stringify({ url: req.originalUrl || req.url, body: req.body });
            const score = Date.now();
            // Cache-Aside:
            // Checks the cache first, and if the data is not there, it fetches from the data store.
            // Once fetched, it's placed into the cache for subsequent requests.
            if (strategy === "CacheAside" || !strategy) {
                const cachedData = await redisModule.getFromCache(_key, 0, -1);
                if (cachedData && cachedData.length > 0) {
                    res.json({ data: JSON.parse(cachedData[0]), cache: true });
                }
                else {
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
                await redisModule.addToCache(_key, score, JSON.stringify(cachedData), 60 * 60);
                res.json({ data: JSON.parse(cachedData[0]), cache: true });
            }
            // Read-Through:
            // Populates a cache as a side effect of read operations from the data store.
            else if (strategy === "ReadThrough" && fetchFn) {
                const cachedData = await redisModule.getFromCache(_key, 0, -1);
                if (cachedData) {
                    res.json({ data: JSON.parse(cachedData[0]), cache: true });
                }
                else {
                    const cachedData = await fetchFn();
                    await redisModule.addToCache(_key, score, JSON.stringify(cachedData), 60 * 60);
                    res.locals.cacheModule = redisModule;
                    res.locals.cacheKey = key;
                    next();
                }
            }
            else {
                next();
            }
            redisConnectionHandler_1.redisPool.release(redisClient);
        }
        catch (err) {
            serverLogger_1.serverLogger.error(err);
            next();
        }
    };
}
exports.cacheRoute = cacheRoute;
async function handleCacheData(strategy, set, expireInSeconds) {
    try {
        let options = process.env.REDIS_HOST && process.env.REDIS_PWD && process.env.REDIS_PORT && process.env.NODE_ENV === "production"
            ? {
                password: process.env.REDIS_PWD,
                socket: {
                    host: process.env.REDIS_HOST,
                    port: process.env.REDIS_PORT,
                },
            }
            : { url: process.env.REDIS_URL || "redis://localhost:6379" };
        let redisClient = await redisConnectionHandler_1.redisPool.acquire();
        let redisModule = new redisCacheHandler_1.default(options, redisClient);
        const score = Date.now();
        // Read:
        // Reads Cache to see if data is available
        if (strategy === "Read") {
            return Promise.all(set.map(async ({ key, data }) => {
                const cachedData = await redisModule.getFromCache(key, -1, -1);
                await redisConnectionHandler_1.redisPool.release(redisClient);
                if (cachedData && cachedData.length > 0) {
                    return JSON.parse(cachedData[0]);
                }
                else {
                    return null;
                }
            }));
        }
        else if (strategy === "ReadHistory") {
            return Promise.all(set.map(async ({ key, data }) => {
                const cachedData = await redisModule.getFromCache(key, 0, 5);
                await redisConnectionHandler_1.redisPool.release(redisClient);
                if (cachedData && cachedData.length > 0) {
                    return JSON.parse(cachedData[0]);
                }
                else {
                    return null;
                }
            }));
        }
        // Write:
        // Writes data directly into the cache.
        else if (strategy === "Write") {
            set.map(async ({ key, data }) => {
                let stringifiedData = JSON.stringify(data);
                const cachedData = await redisModule.getFromCache(key, -1, -1);
                if ((cachedData && cachedData.length === 0) || !cachedData)
                    redisModule.addToCache(key, score, stringifiedData, expireInSeconds);
                else {
                    let modCachedData = removeField(JSON.parse(cachedData[0]), "updatedAt");
                    let modData = removeField(JSON.parse(stringifiedData), "updatedAt");
                    if (JSON.stringify(modCachedData) !== JSON.stringify(modData)) {
                        redisModule.evictCache(key, 0);
                        redisModule.addToCache(key, score, stringifiedData, expireInSeconds);
                    }
                }
            });
        }
        else if (strategy === "Delete") {
            set.map(async ({ key, data }) => {
                redisModule.evictCache(key, 0);
            });
        }
        await redisConnectionHandler_1.redisPool.release(redisClient);
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        throw err;
    }
}
exports.handleCacheData = handleCacheData;
function removeField(obj, fieldName) {
    for (const key in obj) {
        if (obj[key] !== null && typeof obj[key] === "object") {
            // If the current property is an object (including arrays), recursively call the function
            removeField(obj[key], fieldName);
        }
        else if (key === fieldName) {
            // If the property is 'updatedAt', remove it
            delete obj[key];
        }
    }
    return obj;
}
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoibXctY2FjaGUuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvZGF0YS9jYWNoaW5nL213LWNhY2hlLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7Ozs7OztBQUVBLDRFQUE2QyxDQUFDLG1EQUFtRDtBQUVqRyxxRUFBcUQ7QUFDckQsdUVBQW9FO0FBS3BFOzs7Ozs7R0FNRztBQUNILFNBQWdCLFVBQVUsQ0FBQyxRQUF3QixFQUFFLEdBQVksRUFBRSxPQUF1QixFQUFFLE9BQXVCO0lBQ2xILE9BQU8sS0FBSyxFQUFFLEdBQVksRUFBRSxHQUFhLEVBQUUsSUFBa0IsRUFBRSxFQUFFO1FBQ2hFLElBQUksQ0FBQztZQUNKLElBQUksT0FBTyxHQUNWLE9BQU8sQ0FBQyxHQUFHLENBQUMsVUFBVSxJQUFJLE9BQU8sQ0FBQyxHQUFHLENBQUMsU0FBUyxJQUFJLE9BQU8sQ0FBQyxHQUFHLENBQUMsVUFBVSxJQUFJLE9BQU8sQ0FBQyxHQUFHLENBQUMsUUFBUSxLQUFLLFlBQVk7Z0JBQ2pILENBQUMsQ0FBQztvQkFDQSxRQUFRLEVBQUUsT0FBTyxDQUFDLEdBQUcsQ0FBQyxTQUFTO29CQUMvQixNQUFNLEVBQUU7d0JBQ1AsSUFBSSxFQUFFLE9BQU8sQ0FBQyxHQUFHLENBQUMsVUFBVTt3QkFDNUIsSUFBSSxFQUFFLE9BQU8sQ0FBQyxHQUFHLENBQUMsVUFBVTtxQkFDNUI7aUJBQ0E7Z0JBQ0gsQ0FBQyxDQUFDLEVBQUUsR0FBRyxFQUFFLE9BQU8sQ0FBQyxHQUFHLENBQUMsU0FBUyxJQUFJLHdCQUF3QixFQUFFLENBQUM7WUFDL0QsSUFBSSxXQUFXLEdBQUcsTUFBTSxrQ0FBUyxDQUFDLE9BQU8sRUFBRSxDQUFDO1lBQzVDLElBQUksV0FBVyxHQUFHLElBQUksMkJBQVUsQ0FBQyxPQUE2QixFQUFFLFdBQVcsQ0FBQyxDQUFDO1lBQzdFLE1BQU0sSUFBSSxHQUFXLEdBQUcsSUFBSSxJQUFJLENBQUMsU0FBUyxDQUFDLEVBQUUsR0FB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