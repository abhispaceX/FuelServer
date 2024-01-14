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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoibXctY2FjaGUuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvZGF0YS9jYWNoaW5nL213LWNhY2hlLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7Ozs7OztBQUVBLDRFQUE2QyxDQUFDLG1EQUFtRDtBQUVqRyxxRUFBcUQ7QUFDckQsdUVBQW9FO0FBS3BFOzs7Ozs7R0FNRztBQUNILFNBQWdCLFVBQVUsQ0FBQyxRQUF3QixFQUFFLEdBQVksRUFBRSxPQUF1QixFQUFFLE9BQXVCO0lBQ2xILE9BQU8sS0FBSyxFQUFFLEdBQVksRUFBRSxHQUFhLEVBQUUsSUFBa0IsRUFBRSxFQUFFO1FBQ2hFLElBQUk7WUFDSCxJQUFJLE9BQU8sR0FDVixPQUFPLENBQUMsR0FBRyxDQUFDLFVBQVUsSUFBSSxPQUFPLENBQUMsR0FBRyxDQUFDLFNBQVMsSUFBSSxPQUFPLENBQUMsR0FBRyxDQUFDLFVBQVUsSUFBSSxPQUFPLENBQUMsR0FBRyxDQUFDLFFBQVEsS0FBSyxZQUFZO2dCQUNqSCxDQUFDLENBQUM7b0JBQ0EsUUFBUSxFQUFFLE9BQU8sQ0FBQyxHQUFHLENBQUMsU0FBUztvQkFDL0IsTUFBTSxFQUFFO3dCQUNQLElBQUksRUFBRSxPQUFPLENBQUMsR0FBRyxDQUFDLFVBQVU7d0JBQzVCLElBQUksRUFBRSxPQUFPLENBQUMsR0FBRyxDQUFDLFVBQVU7cUJBQzVCO2lCQUNBO2dCQUNILENBQUMsQ0FBQyxFQUFDLEdBQUcsRUFBRSxPQUFPLENBQUMsR0FBRyxDQUFDLFNBQVMsSUFBSSx3QkFBd0IsRUFBQyxDQUFDO1lBQzdELElBQUksV0FBVyxHQUFHLE1BQU0sa0NBQVMsQ0FBQyxPQUFPLEVBQUUsQ0FBQztZQUM1QyxJQUFJLFdBQVcsR0FBRyxJQUFJLDJCQUFVLENBQUMsT0FBNkIsRUFBRSxXQUFXLENBQUMsQ0FBQztZQUM3RSxNQUFNLElBQUksR0FBVyxHQUFHLElBQUksSUFBSSxDQUFDLFNBQVMsQ0FBQyxFQUFFLEdBQUcsRUFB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