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
    return async (req, res, next) => {
        try {
            const options = {
                url: process.env.REDIS_URL || "redis://localhost:6379",
            };
            const redisModule = new redisCacheHandler_1.default(options);
            redisModule.connect();
            const key = JSON.stringify({ url: req.originalUrl || req.url, body: req.body });
            const score = Date.now();
            // Cache-Aside:
            // Checks the cache first, and if the data is not there, it fetches from the data store.
            // Once fetched, it's placed into the cache for subsequent requests.
            if (strategy === "CacheAside" || !strategy) {
                const cachedData = await redisModule.getFromCache(key, 0, -1);
                if (cachedData.length > 0) {
                    redisModule.disconnect();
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
                redisModule.disconnect();
                res.json({ data: JSON.parse(cachedData[0]), cache: true });
            }
            // Read-Through:
            // Populates a cache as a side effect of read operations from the data store.
            else if (strategy === "ReadThrough" && fetchFn) {
                const cachedData = await redisModule.getFromCache(key, 0, -1);
                if (cachedData) {
                    redisModule.disconnect();
                    res.json({ data: JSON.parse(cachedData[0]), cache: true });
                }
                else {
                    const cachedData = await fetchFn();
                    await redisModule.addToCache(key, score, JSON.stringify(cachedData));
                    res.locals.cacheModule = redisModule;
                    res.locals.cacheKey = key;
                    next();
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoibXctY2FjaGUuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvbWlkZGxld2FyZS9jYWNoaW5nL213LWNhY2hlLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7Ozs7OztBQUVBLDRFQUE2QyxDQUFDLG1EQUFtRDtBQUNqRyx5REFBc0Q7QUFLdEQ7Ozs7OztHQU1HO0FBQ0gsU0FBZ0IsZUFBZSxDQUM5QixRQUFpQixFQUNqQixPQUF1QixFQUN2QixPQUF1QjtJQUV2QixPQUFPLEtBQUssRUFBRSxHQUFZLEVBQUUsR0FBYSxFQUFFLElBQWtCLEVBQUUsRUFBRTtRQUNoRSxJQUFJO1lBQ0gsTUFBTSxPQUFPLEdBQUc7Z0JBQ2YsR0FBRyxFQUFFLE9BQU8sQ0FBQyxHQUFHLENBQUMsU0FBUyxJQUFJLHdCQUF3QjthQUN0RCxDQUFDO1lBQ0YsTUFBTSxXQUFXLEdBQUcsSUFBSSwyQkFBVSxDQUFDLE9BQU8sQ0FBQyxDQUFDO1lBQzVDLFdBQVcsQ0FBQyxPQUFPLEVBQUUsQ0FBQztZQUN0QixNQUFNLEdBQUcsR0FBRyxJQUFJLENBQUMsU0FBUyxDQUFDLEVBQUMsR0FBRyxFQUFFLEdBQUcsQ0FBQyxXQUFXLElBQUksR0FBRyxDQUFDLEdBQUcsRUFBRSxJQUFJLEVBQUUsR0FBRyxDQUFDLElBQUksRUFBQyxDQUFDLENBQUE7WUFDN0UsTUFBTSxLQUFLLEdBQUcsSUFBSSxDQUFDLEdBQUcsRUFBRSxDQUFDO1lBQ3pCLGVBQWU7WUFDZix3RkFBd0Y7WUFDeEYsb0VBQW9FO1lBQ3BFLElBQUksUUFBUSxLQUFLLFlBQVksSUFBSSxDQUFDLFFBQVEsRUFBRTtnQkFDM0MsTUFBTSxVQUFVLEdBQUcsTUFBTSxXQUFXLENBQUMsWUFBWSxDQUFDLEdBQUcsRUFBRSxDQUFDLEVBQUUsQ0FBQyxDQUFDLENBQUMsQ0FBQztnQkFDOUQsSUFBSSxVQUFVLENBQUMsTUFBTSxHQUFHLENBQUMsRUFBRTtvQkFDMUIsV0FBVyxDQUFDLFVBQVUsRUFBRSxDQUFDO29CQUN6QixHQUFHLENBQUMsSUFBSSxDQUFDLEVBQUMsSUFBSSxFQUFFLElBQUksQ0FBQyxLQUFLLENBQUMsVUFBVSxDQUFDLENBQUMsQ0FBQyxDQUFDLEVBQUUsS0FBSyxFQUFFLElBQUksRUFBQyxDQUFDLENBQUM7aUJBQ3pEO3FCQUFNO29CQUNOLEdBQUcsQ0FBQyxNQUFNLENBQUMsV0FBVyxHQUFHLFdBQVcsQ0FBQztvQkFDckMsR0FBRyxDQUFDLE1BQU0sQ0FBQyxRQUFRLEdBQUcsR0FBRyxDQUFDO29CQUMxQixJQUFJLEVBQUUsQ0FBQztpQkFDUDthQUNEO1lBQ0QsaUJBQWlCO1lBQ2pCLDhFQUE4RTtpQkFDekUsSUFBSSxRQUFRLEtBQUssY0FBYyxJQUFJLE9BQU8sRUFBRTtnQkFDaEQsTUFBTSxJQUFJLEdBQUcsR0FBRyxDQUFDLElBQUksQ0FBQztnQkFDdEIsTUFBTSxVQUFVLEdBQUcsTUFBTSxPQUFPLENBQUMsSUFBSSxDQUFDLENBQUM7Z0JBQ3ZDLE1BQU0sV0FBVyxDQUFDLFVBQVUsQ0FBQyxHQUFHLEVBQUUsS0FBSyxFQUFFLElBQUksQ0FBQyxTQUFTLENBQUMsVUFBVSxDQUFDLENBQUMsQ0FBQztnQkFDckUsV0FBVyxDQUFDLFVBQVUsRUFBRSxDQUFDO2dCQUN6QixHQUFHLENBQUMsSUFBSSxDQUFDLEVBQUMsSUFBSSxFQUFFLElBQUksQ0FBQyxLQUFLLENBQUMsVUFBVSxDQUFDLENBQUMsQ0FBQyxDQUFDLEVBQUUsS0FBSyxFQUFFLElBQUksRUFBQyxDQUFDLENBQUM7YUFDekQ7WUFDRCxnQkFBZ0I7WUFDaEIsNkVBQTZFO2lCQUN4RSxJQUFJLFFBQVEsS0FBSyxhQUFhLElBQUksT0FBTyxFQUFFO2dCQUMvQyxNQUFNLFVBQVUsR0FBRyxNQUFNLFdBQVcsQ0FBQyxZQUFZLENBQUMsR0FBRyxFQUFFLENBQUMsRUFBRSxDQUFDLENBQUMsQ0FBQyxDQUFDO2dCQUM5RCxJQUFJLFVBQVUsRUFBRTtvQkFDZixXQUFXLENBQUMsVUFBVSxFQUFFLENBQUM7b0JBQ3pCLEdBQUcsQ0FBQyxJQUFJLENBQUMsRUFBQyxJQUFJLEVBQUUsSUFBSSxDQUFDLEtBQUssQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLENBQUMsRUFBRSxLQUFLLEVBQUUsSUFBSSxFQUFDLENBQUMsQ0FBQztpQkFDekQ7cUJBQ0k7b0JBQ0osTUFBTSxVQUFVLEdBQUcsTUFBTSxPQUFPLEVBQUUsQ0FBQztvQkFDbkMsTUFBTSxXQUFXLENBQUMsVUFBVSxDQUFDLEdBQUcsRUFBRSxLQUFLLEVBQUUsSUFBSSxDQUFDLFNBQVMsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDO29CQUNyRSxHQUFHLENBQUMsTUFBTSxDQUFDLFdBQVcsR0FBRyxXQUFXLENBQUM7b0JBQ3JDLEdBQUcsQ0FBQyxNQUFNLENBQUMsUUFBUSxHQUFHLEdBQUcsQ0FBQztvQkFDMUIsSUFBSSxFQUFFLENBQUM7aUJBQ1A7YUFDRDtpQkFBTTtnQkFDTixJQUFJLEVBQUUsQ0FBQzthQUNQO1NBQ0Q7UUFDRCxPQUFNLEdBQUcsRUFBRTtZQUNWLDJCQUFZLENBQUMsS0FBSyxDQUFDLEdBQUcsQ0FBQyxDQUFDO1lBQ3hCLElBQUksRUFBRSxDQUFDO1NBQ1A7SUFDRixDQUFDLENBQUM7QUFDSCxDQUFDO0FBN0RELDBDQTZEQyJ9