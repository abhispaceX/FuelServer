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
    // Store original res.json and res.status functions
    const originalJson = res.json.bind(res);
    /**
     * Custom JSON sender method.
     *
     * @param {number} statusCode - HTTP status code.
     * @param {object} data - Data to be sent in response.
     */
    res.customJson = function (statusCode, data) {
        // Create a timestamp in UTC
        const timestamp = new Date().toUTCString();
        // Combine all data into a single payload
        const payload = {
            status: statusCode,
            timestamp,
            ...data,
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
    res.json = function (data) {
        const currentStatusCode = res.statusCode || 200;
        res.customJson(currentStatusCode, data);
        return res;
    };
    // Move to the next middleware
    next();
};
exports.extendResponseJSON = extendResponseJSON;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoibXctcmVzcG9uc2UuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvbWlkZGxld2FyZS9jb21tdW5pY2F0aW9uL213LXJlc3BvbnNlLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQVdBOzs7OztHQUtHO0FBQ0ksTUFBTSxrQkFBa0IsR0FBRyxDQUNqQyxHQUFZLEVBQ1osR0FBYSxFQUNiLElBQWtCLEVBQ1gsRUFBRTtJQUNULG1EQUFtRDtJQUNuRCxNQUFNLFlBQVksR0FBRyxHQUFHLENBQUMsSUFBSSxDQUFDLElBQUksQ0FBQyxHQUFHLENBQUMsQ0FBQztJQUV4Qzs7Ozs7T0FLRztJQUNILEdBQUcsQ0FBQyxVQUFVLEdBQUcsVUFDaEIsVUFBa0IsRUFDbEIsSUFBb0U7UUFFcEUsNEJBQTRCO1FBQzVCLE1BQU0sU0FBUyxHQUFHLElBQUksSUFBSSxFQUFFLENBQUMsV0FBVyxFQUFFLENBQUM7UUFFM0MseUNBQXlDO1FBQ3pDLE1BQU0sT0FBTyxHQUFHO1lBQ2YsTUFBTSxFQUFFLFVBQVU7WUFDbEIsU0FBUztZQUNULEdBQUcsSUFBSTtTQUNQLENBQUM7UUFFRix3REFBd0Q7UUFDeEQsWUFBWSxDQUFDLE9BQU8sQ0FBQyxDQUFDO0lBQ3ZCLENBQUMsQ0FBQztJQUVGOzs7OztPQUtHO0lBQ0gsR0FBRyxDQUFDLElBQUksR0FBRyxVQUFVLElBS3BCO1FBQ0EsTUFBTSxpQkFBaUIsR0FBRyxHQUFHLENBQUMsVUFBVSxJQUFJLEdBQUcsQ0FBQztRQUNoRCxHQUFHLENBQUMsVUFBVSxDQUFDLGlCQUFpQixFQUFFLElBQUksQ0FBQyxDQUFDO1FBQ3hDLE9BQU8sR0FBRyxDQUFDO0lBQ1osQ0FBQyxDQUFDO0lBRUYsOEJBQThCO0lBQzlCLElBQUksRUFBRSxDQUFDO0FBQ1IsQ0FBQyxDQUFDO0FBbkRXLFFBQUEsa0JBQWtCLHNCQW1EN0IifQ==