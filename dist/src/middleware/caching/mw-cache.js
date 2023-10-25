"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.cacheMiddleware = void 0;
const redisCacheHandler_1 = __importDefault(require("./redisCacheHandler")); // Assume RedisCache class is in the same directory
const serverLogger_1 = require("../logger/serverLogger");
/**
 * Middleware function for various caching strategies.
 * @param {string} strategy [strategy='CacheAside'] - Caching strategy to use (default is 'CacheAside')
 * @param {FetchFunction} fetchFn [fetchFn] - Optional custom data fetching function
 * @param {WriteFunction} writeFn [writeFn] - Optional custom data writing function
 * @returns {Function} Express middleware function
 */
function cacheMiddleware(strategy, fetchFn, writeFn) {
    const options = {
        url: process.env.REDIS_URL || "redis://localhost:6379",
    };
    const redisModule = new redisCacheHandler_1.default(options);
    return async (req, res, next) => {
        try {
            const key = req.originalUrl || req.url;
            const score = Date.now();
            // Cache-Aside:
            // Checks the cache first, and if the data is not there, it fetches from the data store.
            // Once fetched, it's placed into the cache for subsequent requests.
            if (strategy === "CacheAside" || !strategy) {
                const cachedData = await redisModule.getFromCache(key, 0, -1);
                if (cachedData.length > 0) {
                    res.json({ data: JSON.parse(cachedData[0]), cache: true });
                }
                else {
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
                res.json(cachedData);
            }
            // Read-Through:
            // Populates a cache as a side effect of read operations from the data store.
            else if (strategy === "ReadThrough" && fetchFn) {
                const cachedData = await redisModule.getFromCache(key, 0, -1);
                if (cachedData) {
                    res.json({ data: JSON.parse(cachedData[0]), cache: true });
                }
                else {
                    const cachedData = await fetchFn();
                    await redisModule.addToCache(key, score, JSON.stringify(cachedData));
                    res.locals.cacheModule = redisModule;
                    res.locals.cacheKey = key;
                    next();
                    //res.json(cachedData);
                }
            }
            else {
                next();
            }
        }
        catch (err) {
            serverLogger_1.serverLogger.error(err);
            next();
        }
    };
}
exports.cacheMiddleware = cacheMiddleware;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoibXctY2FjaGUuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvbWlkZGxld2FyZS9jYWNoaW5nL213LWNhY2hlLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7Ozs7OztBQUVBLDRFQUE2QyxDQUFDLG1EQUFtRDtBQUNqRyx5REFBc0Q7QUFLdEQ7Ozs7OztHQU1HO0FBQ0gsU0FBZ0IsZUFBZSxDQUM5QixRQUFpQixFQUNqQixPQUF1QixFQUN2QixPQUF1QjtJQUV2QixNQUFNLE9BQU8sR0FBRztRQUNmLEdBQUcsRUFBRSxPQUFPLENBQUMsR0FBRyxDQUFDLFNBQVMsSUFBSSx3QkFBd0I7S0FDdEQsQ0FBQztJQUNGLE1BQU0sV0FBVyxHQUFHLElBQUksMkJBQVUsQ0FBQyxPQUFPLENBQUMsQ0FBQztJQUM1QyxPQUFPLEtBQUssRUFBRSxHQUFZLEVBQUUsR0FBYSxFQUFFLElBQWtCLEVBQUUsRUFBRTtRQUNoRSxJQUFJO1lBQ0gsTUFBTSxHQUFHLEdBQUcsR0FBRyxDQUFDLFdBQVcsSUFBSSxHQUFHLENBQUMsR0FBRyxDQUFDO1lBQ3ZDLE1BQU0sS0FBSyxHQUFHLElBQUksQ0FBQyxHQUFHLEVBQUUsQ0FBQztZQUN6QixlQUFlO1lBQ2Ysd0ZBQXdGO1lBQ3hGLG9FQUFvRTtZQUNwRSxJQUFJLFFBQVEsS0FBSyxZQUFZLElBQUksQ0FBQyxRQUFRLEVBQUU7Z0JBQzNDLE1BQU0sVUFBVSxHQUFHLE1BQU0sV0FBVyxDQUFDLFlBQVksQ0FBQyxHQUFHLEVBQUUsQ0FBQyxFQUFFLENBQUMsQ0FBQyxDQUFDLENBQUM7Z0JBQzlELElBQUksVUFBVSxDQUFDLE1BQU0sR0FBRyxDQUFDLEVBQUU7b0JBQzFCLEdBQUcsQ0FBQyxJQUFJLENBQUMsRUFBQyxJQUFJLEVBQUUsSUFBSSxDQUFDLEtBQUssQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLENBQUMsRUFBRSxLQUFLLEVBQUUsSUFBSSxFQUFDLENBQUMsQ0FBQztpQkFDekQ7cUJBQU07b0JBQ04sR0FBRyxDQUFDLE1BQU0sQ0FBQyxXQUFXLEdBQUcsV0FBVyxDQUFDO29CQUNyQyxHQUFHLENBQUMsTUFBTSxDQUFDLFFBQVEsR0FBRyxHQUFHLENBQUM7b0JBQzFCLElBQUksRUFBRSxDQUFDO2lCQUNQO2FBQ0Q7WUFDRCxpQkFBaUI7WUFDakIsOEVBQThFO2lCQUN6RSxJQUFJLFFBQVEsS0FBSyxjQUFjLElBQUksT0FBTyxFQUFFO2dCQUNoRCxNQUFNLElBQUksR0FBRyxHQUFHLENBQUMsSUFBSSxDQUFDO2dCQUN0QixNQUFNLFVBQVUsR0FBRyxNQUFNLE9BQU8sQ0FBQyxJQUFJLENBQUMsQ0FBQztnQkFDdkMsTUFBTSxXQUFXLENBQUMsVUFBVSxDQUFDLEdBQUcsRUFBRSxLQUFLLEVBQUUsSUFBSSxDQUFDLFNBQVMsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDO2dCQUNyRSxHQUFHLENBQUMsSUFBSSxDQUFDLFVBQVUsQ0FBQyxDQUFDO2FBQ3JCO1lBQ0QsZ0JBQWdCO1lBQ2hCLDZFQUE2RTtpQkFDeEUsSUFBSSxRQUFRLEtBQUssYUFBYSxJQUFJLE9BQU8sRUFBRTtnQkFDL0MsTUFBTSxVQUFVLEdBQUcsTUFBTSxXQUFXLENBQUMsWUFBWSxDQUFDLEdBQUcsRUFBRSxDQUFDLEVBQUUsQ0FBQyxDQUFDLENBQUMsQ0FBQztnQkFDOUQsSUFBSSxVQUFVLEVBQUU7b0JBQ2YsR0FBRyxDQUFDLElBQUksQ0FBQyxFQUFDLElBQUksRUFBRSxJQUFJLENBQUMsS0FBSyxDQUFDLFVBQVUsQ0FBQyxDQUFDLENBQUMsQ0FBQyxFQUFFLEtBQUssRUFBRSxJQUFJLEVBQUMsQ0FBQyxDQUFDO2lCQUN6RDtxQkFDSTtvQkFDSixNQUFNLFVBQVUsR0FBRyxNQUFNLE9BQU8sRUFBRSxDQUFDO29CQUNuQyxNQUFNLFdBQVcsQ0FBQyxVQUFVLENBQUMsR0FBRyxFQUFFLEtBQUssRUFBRSxJQUFJLENBQUMsU0FBUyxDQUFDLFVBQVUsQ0FBQyxDQUFDLENBQUM7b0JBQ3JFLEdBQUcsQ0FBQyxNQUFNLENBQUMsV0FBVyxHQUFHLFdBQVcsQ0FBQztvQkFDckMsR0FBRyxDQUFDLE1BQU0sQ0FBQyxRQUFRLEdBQUcsR0FBRyxDQUFDO29CQUMxQixJQUFJLEVBQUUsQ0FBQztvQkFDUCx1QkFBdUI7aUJBQ3ZCO2FBQ0Q7aUJBQU07Z0JBQ04sSUFBSSxFQUFFLENBQUM7YUFDUDtTQUNEO1FBQ0QsT0FBTSxHQUFHLEVBQUU7WUFDViwyQkFBWSxDQUFDLEtBQUssQ0FBQyxHQUFHLENBQUMsQ0FBQztZQUN4QixJQUFJLEVBQUUsQ0FBQztTQUNQO0lBQ0YsQ0FBQyxDQUFDO0FBQ0gsQ0FBQztBQTFERCwwQ0EwREMifQ==