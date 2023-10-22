"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.cacheMiddleware = void 0;
const redisCacheHandler_1 = __importDefault(require("./redisCacheHandler")); // Assume RedisCache class is in the same directory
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
        const key = req.originalUrl || req.url;
        const score = Date.now();
        // Cache-Aside:
        // Checks the cache first, and if the data is not there, it fetches from the data store.
        // Once fetched, it's placed into the cache for subsequent requests.
        if (strategy === "CacheAside" || !strategy) {
            const cachedData = await redisModule.getFromCache(key, 0, -1);
            if (cachedData) {
                res.json(cachedData);
            }
            else {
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
                res.json(cachedData);
            }
            else {
                const cachedData = await fetchFn();
                await redisModule.addToCache(key, score, JSON.stringify(cachedData));
                res.json(cachedData);
            }
        }
        else {
            next();
        }
    };
}
exports.cacheMiddleware = cacheMiddleware;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoibXctY2FjaGUuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvbWlkZGxld2FyZS9jYWNoaW5nL213LWNhY2hlLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7Ozs7OztBQUVBLDRFQUE2QyxDQUFDLG1EQUFtRDtBQUtqRzs7Ozs7O0dBTUc7QUFDSCxTQUFnQixlQUFlLENBQzlCLFFBQWlCLEVBQ2pCLE9BQXVCLEVBQ3ZCLE9BQXVCO0lBRXZCLE1BQU0sT0FBTyxHQUFHO1FBQ2YsR0FBRyxFQUFFLE9BQU8sQ0FBQyxHQUFHLENBQUMsU0FBUyxJQUFJLHdCQUF3QjtLQUN0RCxDQUFDO0lBQ0YsTUFBTSxXQUFXLEdBQUcsSUFBSSwyQkFBVSxDQUFDLE9BQU8sQ0FBQyxDQUFDO0lBQzVDLE9BQU8sS0FBSyxFQUFFLEdBQVksRUFBRSxHQUFhLEVBQUUsSUFBa0IsRUFBRSxFQUFFO1FBQ2hFLE1BQU0sR0FBRyxHQUFHLEdBQUcsQ0FBQyxXQUFXLElBQUksR0FBRyxDQUFDLEdBQUcsQ0FBQztRQUN2QyxNQUFNLEtBQUssR0FBRyxJQUFJLENBQUMsR0FBRyxFQUFFLENBQUM7UUFDekIsZUFBZTtRQUNmLHdGQUF3RjtRQUN4RixvRUFBb0U7UUFDcEUsSUFBSSxRQUFRLEtBQUssWUFBWSxJQUFJLENBQUMsUUFBUSxFQUFFO1lBQzNDLE1BQU0sVUFBVSxHQUFHLE1BQU0sV0FBVyxDQUFDLFlBQVksQ0FBQyxHQUFHLEVBQUUsQ0FBQyxFQUFFLENBQUMsQ0FBQyxDQUFDLENBQUM7WUFDOUQsSUFBSSxVQUFVLEVBQUU7Z0JBQ2YsR0FBRyxDQUFDLElBQUksQ0FBQyxVQUFVLENBQUMsQ0FBQzthQUNyQjtpQkFBTTtnQkFDTixHQUFHLENBQUMsTUFBTSxDQUFDLFFBQVEsR0FBRyxHQUFHLENBQUM7Z0JBQzFCLElBQUksRUFBRSxDQUFDO2FBQ1A7U0FDRDtRQUNELGlCQUFpQjtRQUNqQiw4RUFBOEU7YUFDekUsSUFBSSxRQUFRLEtBQUssY0FBYyxJQUFJLE9BQU8sRUFBRTtZQUNoRCxNQUFNLElBQUksR0FBRyxHQUFHLENBQUMsSUFBSSxDQUFDO1lBQ3RCLE1BQU0sVUFBVSxHQUFHLE1BQU0sT0FBTyxDQUFDLElBQUksQ0FBQyxDQUFDO1lBQ3ZDLE1BQU0sV0FBVyxDQUFDLFVBQVUsQ0FBQyxHQUFHLEVBQUUsS0FBSyxFQUFFLElBQUksQ0FBQyxTQUFTLENBQUMsVUFBVSxDQUFDLENBQUMsQ0FBQztZQUNyRSxHQUFHLENBQUMsSUFBSSxDQUFDLFVBQVUsQ0FBQyxDQUFDO1NBQ3JCO1FBQ0QsZ0JBQWdCO1FBQ2hCLDZFQUE2RTthQUN4RSxJQUFJLFFBQVEsS0FBSyxhQUFhLElBQUksT0FBTyxFQUFFO1lBQy9DLE1BQU0sVUFBVSxHQUFHLE1BQU0sV0FBVyxDQUFDLFlBQVksQ0FBQyxHQUFHLEVBQUUsQ0FBQyxFQUFFLENBQUMsQ0FBQyxDQUFDLENBQUM7WUFDOUQsSUFBSSxVQUFVLEVBQUU7Z0JBQ2YsR0FBRyxDQUFDLElBQUksQ0FBQyxVQUFVLENBQUMsQ0FBQzthQUNyQjtpQkFDSTtnQkFDSixNQUFNLFVBQVUsR0FBRyxNQUFNLE9BQU8sRUFBRSxDQUFDO2dCQUNuQyxNQUFNLFdBQVcsQ0FBQyxVQUFVLENBQUMsR0FBRyxFQUFFLEtBQUssRUFBRSxJQUFJLENBQUMsU0FBUyxDQUFDLFVBQVUsQ0FBQyxDQUFDLENBQUM7Z0JBQ3JFLEdBQUcsQ0FBQyxJQUFJLENBQUMsVUFBVSxDQUFDLENBQUM7YUFDckI7U0FDRDthQUFNO1lBQ04sSUFBSSxFQUFFLENBQUM7U0FDUDtJQUNGLENBQUMsQ0FBQztBQUNILENBQUM7QUFoREQsMENBZ0RDIn0=