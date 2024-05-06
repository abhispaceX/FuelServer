"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.extendResponseJSON = void 0;
/**
 * Middleware function to extend the Express Response object.
 * @param {Request} req - The Express Request object.
 * @param {Response} res - The Express Response object.
 * @param {NextFunction} next - The next middleware function.
 */
const extendResponseJSON = (req, res, next) => {
    const excludedRoutes = ["/hooks/ask/skills/handler"];
    if (excludedRoutes.includes(req.path)) {
        return next(); // Skip this middleware for excluded routes
    }
    else {
        // Store original res.json and res.status functions
        const originalJson = res.json.bind(res);
        /**
         * Custom JSON sender method.
         *
         * @param {number} statusCode - HTTP status code.
         * @param {object} response - Data to be sent in response.
         */
        res.customJson = function (statusCode, response) {
            // Create a timestamp in UTC
            const timestamp = new Date().toUTCString();
            const message = () => {
                if (response.message)
                    return response.message;
                else if (response.error)
                    return response.error.stack;
                else if (statusCode === 409 && !response.message)
                    return "DB Duplication Error";
                else if (statusCode === 422 && !response.message)
                    return "Invalid Request Format";
                else
                    return null;
            };
            // Combine all data into a single payload
            const payload = {
                ...response,
                status: statusCode,
                customStatus: response.status,
                timestamp,
                cache: response.cache || false,
                error: { ...response.error, stack: response.error?.stack, message: response.error?.message } || null,
                message: message(),
            };
            // Use the original res.json method to send the response
            originalJson(payload);
        };
        /**
         * Override res.json method.
         *
         * @param {object} data - Data to be sent in response.
         * @returns {Response} - The modified Response object.
         */
        res.json = function (response) {
            const currentStatusCode = res.statusCode || 200;
            res.customJson(currentStatusCode, response);
            return res;
        };
        // Move to the next middleware
        next();
    }
};
exports.extendResponseJSON = extendResponseJSON;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoibXctcmVzcG9uc2UuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvbWlkZGxld2FyZS9jb21tdW5pY2F0aW9uL213LXJlc3BvbnNlLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQVdBOzs7OztHQUtHO0FBQ0ksTUFBTSxrQkFBa0IsR0FBRyxDQUFDLEdBQVksRUFBRSxHQUFhLEVBQUUsSUFBa0IsRUFBUSxFQUFFO0lBQzNGLE1BQU0sY0FBYyxHQUFHLENBQUMsMkJBQTJCLENBQUMsQ0FBQztJQUNyRCxJQUFJLGNBQWMsQ0FBQyxRQUFRLENBQUMsR0FBRyxDQUFDLElBQUksQ0FBQyxFQUFFLENBQUM7UUFDdkMsT0FBTyxJQUFJLEVBQUUsQ0FBQyxDQUFDLDJDQUEyQztJQUMzRCxDQUFDO1NBQU0sQ0FBQztRQUNQLG1EQUFtRDtRQUNuRCxNQUFNLFlBQVksR0FBRyxHQUFHLENBQUMsSUFBSSxDQUFDLElBQUksQ0FBQyxHQUFHLENBQUMsQ0FBQztRQUV4Qzs7Ozs7V0FLRztRQUNILEdBQUcsQ0FBQyxVQUFVLEdBQUcsVUFBVSxVQUFrQixFQUFFLFFBQXdGO1lBQ3RJLDRCQUE0QjtZQUM1QixNQUFNLFNBQVMsR0FBRyxJQUFJLElBQUksRUFBRSxDQUFDLFdBQVcsRUFBRSxDQUFDO1lBQzNDLE1BQU0sT0FBTyxHQUFHLEdBQUcsRUFBRTtnQkFDcEIsSUFBSSxRQUFRLENBQUMsT0FBTztvQkFBRSxPQUFPLFFBQVEsQ0FBQyxPQUFPLENBQUM7cUJBQ3pDLElBQUksUUFBUSxDQUFDLEtBQUs7b0JBQUUsT0FBTyxRQUFRLENBQUMsS0FBSyxDQUFDLEtBQUssQ0FBQztxQkFDaEQsSUFBSSxVQUFVLEtBQUssR0FBRyxJQUFJLENBQUMsUUFBUSxDQUFDLE9BQU87b0JBQUUsT0FBTyxzQkFBc0IsQ0FBQztxQkFDM0UsSUFBSSxVQUFVLEtBQUssR0FBRyxJQUFJLENBQUMsUUFBUSxDQUFDLE9BQU87b0JBQUUsT0FBTyx3QkFBd0IsQ0FBQzs7b0JBQzdFLE9BQU8sSUFBSSxDQUFDO1lBQ2xCLENBQUMsQ0FBQztZQUNGLHlDQUF5QztZQUN6QyxNQUFNLE9BQU8sR0FBRztnQkFDZixHQUFHLFFBQVE7Z0JBQ1gsTUFBTSxFQUFFLFVBQVU7Z0JBQ2xCLFlBQVksRUFBRSxRQUFRLENBQUMsTUFBTTtnQkFDN0IsU0FBUztnQkFDVCxLQUFLLEVBQUUsUUFBUSxDQUFDLEtBQUssSUFBSSxLQUFLO2dCQUM5QixLQUFLLEVBQUUsRUFBRSxHQUFHLFFBQVEsQ0FBQyxLQUFLLEVBQUUsS0FBSyxFQUFFLFFBQVEsQ0FBQyxLQUFLLEVBQUUsS0FBSyxFQUFFLE9BQU8sRUFBRSxRQUFRLENBQUMsS0FBSyxFQUFFLE9BQU8sRUFBRSxJQUFJLElBQUk7Z0JBQ3BHLE9BQU8sRUFBRSxPQUFPLEVBQUU7YUFDbEIsQ0FBQztZQUVGLHdEQUF3RDtZQUN4RCxZQUFZLENBQUMsT0FBTyxDQUFDLENBQUM7UUFDdkIsQ0FBQyxDQUFDO1FBRUY7Ozs7O1dBS0c7UUFDSCxHQUFHLENBQUMsSUFBSSxHQUFHLFVBQVUsUUFBeUU7WUFDN0YsTUFBTSxpQkFBaUIsR0FBRyxHQUFHLENBQUMsVUFBVSxJQUFJLEdBQUcsQ0FBQztZQUNoRCxHQUFHLENBQUMsVUFBVSxDQUFDLGlCQUFpQixFQUFFLFFBQVEsQ0FBQyxDQUFDO1lBQzVDLE9BQU8sR0FBRyxDQUFDO1FBQ1osQ0FBQyxDQUFDO1FBRUYsOEJBQThCO1FBQzlCLElBQUksRUFBRSxDQUFDO0lBQ1IsQ0FBQztBQUNGLENBQUMsQ0FBQztBQXREVyxRQUFBLGtCQUFrQixzQkFzRDdCIn0=