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
     * @param {object} response - Data to be sent in response.
     */
    res.customJson = function (statusCode, response) {
        // Create a timestamp in UTC
        const timestamp = new Date().toUTCString();
        const message = () => {
            if (response.error)
                return response.error.stack;
            else if (response.message)
                return response.message;
            else
                return null;
        };
        // Combine all data into a single payload
        const payload = {
            ...response,
            status: statusCode,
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
};
exports.extendResponseJSON = extendResponseJSON;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoibXctcmVzcG9uc2UuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvbWlkZGxld2FyZS9jb21tdW5pY2F0aW9uL213LXJlc3BvbnNlLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQVdBOzs7OztHQUtHO0FBQ0ksTUFBTSxrQkFBa0IsR0FBRyxDQUNqQyxHQUFZLEVBQ1osR0FBYSxFQUNiLElBQWtCLEVBQ1gsRUFBRTtJQUNULG1EQUFtRDtJQUNuRCxNQUFNLFlBQVksR0FBRyxHQUFHLENBQUMsSUFBSSxDQUFDLElBQUksQ0FBQyxHQUFHLENBQUMsQ0FBQztJQUV4Qzs7Ozs7T0FLRztJQUNILEdBQUcsQ0FBQyxVQUFVLEdBQUcsVUFDaEIsVUFBa0IsRUFDbEIsUUFBd0U7UUFFeEUsNEJBQTRCO1FBQzVCLE1BQU0sU0FBUyxHQUFHLElBQUksSUFBSSxFQUFFLENBQUMsV0FBVyxFQUFFLENBQUM7UUFDM0MsTUFBTSxPQUFPLEdBQUcsR0FBRyxFQUFFO1lBQ3BCLElBQUcsUUFBUSxDQUFDLEtBQUs7Z0JBQUUsT0FBTyxRQUFRLENBQUMsS0FBSyxDQUFDLEtBQUssQ0FBQTtpQkFDekMsSUFBRyxRQUFRLENBQUMsT0FBTztnQkFBRSxPQUFPLFFBQVEsQ0FBQyxPQUFPLENBQUE7O2dCQUM1QyxPQUFPLElBQUksQ0FBQTtRQUNqQixDQUFDLENBQUE7UUFDRCx5Q0FBeUM7UUFDekMsTUFBTSxPQUFPLEdBQUc7WUFDZixHQUFHLFFBQVE7WUFDWCxNQUFNLEVBQUUsVUFBVTtZQUNsQixTQUFTO1lBQ1QsS0FBSyxFQUFFLFFBQVEsQ0FBQyxLQUFLLElBQUksS0FBSztZQUM5QixLQUFLLEVBQUUsRUFBQyxHQUFHLFFBQVEsQ0FBQyxLQUFLLEVBQUUsS0FBSyxFQUFFLFFBQVEsQ0FBQyxLQUFLLEVBQUUsS0FBSyxFQUFFLE9BQU8sRUFBRSxRQUFRLENBQUMsS0FBSyxFQUFFLE9BQU8sRUFBQyxJQUFJLElBQUk7WUFDbEcsT0FBTyxFQUFFLE9BQU8sRUFBRTtTQUNsQixDQUFDO1FBRUYsd0RBQXdEO1FBQ3hELFlBQVksQ0FBQyxPQUFPLENBQUMsQ0FBQztJQUN2QixDQUFDLENBQUM7SUFFRjs7Ozs7T0FLRztJQUNILEdBQUcsQ0FBQyxJQUFJLEdBQUcsVUFBVSxRQUtwQjtRQUVBLE1BQU0saUJBQWlCLEdBQUcsR0FBRyxDQUFDLFVBQVUsSUFBSSxHQUFHLENBQUM7UUFDaEQsR0FBRyxDQUFDLFVBQVUsQ0FBQyxpQkFBaUIsRUFBRSxRQUFRLENBQUMsQ0FBQztRQUM1QyxPQUFPLEdBQUcsQ0FBQztJQUNaLENBQUMsQ0FBQztJQUVGLDhCQUE4QjtJQUM5QixJQUFJLEVBQUUsQ0FBQztBQUNSLENBQUMsQ0FBQztBQTNEVyxRQUFBLGtCQUFrQixzQkEyRDdCIn0=