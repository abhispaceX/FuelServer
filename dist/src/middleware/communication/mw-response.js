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
};
exports.extendResponseJSON = extendResponseJSON;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoibXctcmVzcG9uc2UuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvbWlkZGxld2FyZS9jb21tdW5pY2F0aW9uL213LXJlc3BvbnNlLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQVdBOzs7OztHQUtHO0FBQ0ksTUFBTSxrQkFBa0IsR0FBRyxDQUNqQyxHQUFZLEVBQ1osR0FBYSxFQUNiLElBQWtCLEVBQ1gsRUFBRTtJQUNULG1EQUFtRDtJQUNuRCxNQUFNLFlBQVksR0FBRyxHQUFHLENBQUMsSUFBSSxDQUFDLElBQUksQ0FBQyxHQUFHLENBQUMsQ0FBQztJQUV4Qzs7Ozs7T0FLRztJQUNILEdBQUcsQ0FBQyxVQUFVLEdBQUcsVUFDaEIsVUFBa0IsRUFDbEIsUUFBd0Y7UUFFeEYsNEJBQTRCO1FBQzVCLE1BQU0sU0FBUyxHQUFHLElBQUksSUFBSSxFQUFFLENBQUMsV0FBVyxFQUFFLENBQUM7UUFDM0MsTUFBTSxPQUFPLEdBQUcsR0FBRyxFQUFFO1lBQ3BCLElBQUksUUFBUSxDQUFDLE9BQU87Z0JBQUUsT0FBTyxRQUFRLENBQUMsT0FBTyxDQUFDO2lCQUN6QyxJQUFJLFFBQVEsQ0FBQyxLQUFLO2dCQUFFLE9BQU8sUUFBUSxDQUFDLEtBQUssQ0FBQyxLQUFLLENBQUM7aUJBQ2hELElBQUksVUFBVSxLQUFLLEdBQUcsSUFBSSxDQUFDLFFBQVEsQ0FBQyxPQUFPO2dCQUFFLE9BQU8sc0JBQXNCLENBQUM7aUJBQzNFLElBQUksVUFBVSxLQUFLLEdBQUcsSUFBSSxDQUFDLFFBQVEsQ0FBQyxPQUFPO2dCQUFFLE9BQU8sd0JBQXdCLENBQUM7O2dCQUM3RSxPQUFPLElBQUksQ0FBQztRQUNsQixDQUFDLENBQUM7UUFDRix5Q0FBeUM7UUFDekMsTUFBTSxPQUFPLEdBQUc7WUFDZixHQUFHLFFBQVE7WUFDWCxNQUFNLEVBQUUsVUFBVTtZQUNsQixZQUFZLEVBQUUsUUFBUSxDQUFDLE1BQU07WUFDN0IsU0FBUztZQUNULEtBQUssRUFBRSxRQUFRLENBQUMsS0FBSyxJQUFJLEtBQUs7WUFDOUIsS0FBSyxFQUFFLEVBQUMsR0FBRyxRQUFRLENBQUMsS0FBSyxFQUFFLEtBQUssRUFBRSxRQUFRLENBQUMsS0FBSyxFQUFFLEtBQUssRUFBRSxPQUFPLEVBQUUsUUFBUSxDQUFDLEtBQUssRUFBRSxPQUFPLEVBQUMsSUFBSSxJQUFJO1lBQ2xHLE9BQU8sRUFBRSxPQUFPLEVBQUU7U0FDbEIsQ0FBQztRQUVGLHdEQUF3RDtRQUN4RCxZQUFZLENBQUMsT0FBTyxDQUFDLENBQUM7SUFDdkIsQ0FBQyxDQUFDO0lBRUY7Ozs7O09BS0c7SUFDSCxHQUFHLENBQUMsSUFBSSxHQUFHLFVBQVUsUUFLcEI7UUFFQSxNQUFNLGlCQUFpQixHQUFHLEdBQUcsQ0FBQyxVQUFVLElBQUksR0FBRyxDQUFDO1FBQ2hELEdBQUcsQ0FBQyxVQUFVLENBQUMsaUJBQWlCLEVBQUUsUUFBUSxDQUFDLENBQUM7UUFDNUMsT0FBTyxHQUFHLENBQUM7SUFDWixDQUFDLENBQUM7SUFFRiw4QkFBOEI7SUFDOUIsSUFBSSxFQUFFLENBQUM7QUFDUixDQUFDLENBQUM7QUE5RFcsUUFBQSxrQkFBa0Isc0JBOEQ3QiJ9