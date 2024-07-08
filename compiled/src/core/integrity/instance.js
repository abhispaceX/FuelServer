"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const axios_1 = __importDefault(require("axios"));
const crypto_1 = __importDefault(require("crypto"));
const environment_1 = require("./environment");
const serverLogger_1 = require("../utils/logger/serverLogger");
if (!process.env.AUTH_SERVER_URL || !process.env.AUTH_KEY || !process.env.APPLICATION_KEY || !process.env.APPLICATION_SECRET) {
    serverLogger_1.serverLogger.fatal(`The keeper of the Lighthouse murmurs: "Tampered keys are but shadows; the true path remains obscured." -- (License Violation Reported)`);
    process.exit(1);
}
const AUTH_SERVER_URL = process.env.AUTH_SERVER_URL;
const APPLICATION_KEY = process.env.APPLICATION_KEY;
const APPLICATION_SECRET = process.env.APPLICATION_SECRET;
const generateHmacSignature = (data, secret) => {
    const hmac = crypto_1.default.createHmac('sha256', secret);
    hmac.update(data);
    return hmac.digest('hex');
};
const primeInstance = axios_1.default.create({
    baseURL: AUTH_SERVER_URL,
    headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${Buffer.from(`${APPLICATION_KEY}:${APPLICATION_SECRET}`).toString('base64')}`,
        'X-Content-Type-Options': 'nosniff',
        'X-Frame-Options': 'DENY',
        'X-XSS-Protection': '1; mode=block',
        'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
    },
});
primeInstance.interceptors.request.use((config) => {
    const timestamp = Date.now();
    const nonce = crypto_1.default.randomBytes(16).toString('hex');
    const nodeMetadata = (0, environment_1.getEnvironmentInfo)();
    const signatureData = `${config.method}|${config.url}|${timestamp}|${nonce}|${nodeMetadata}`;
    const signature = generateHmacSignature(signatureData, APPLICATION_SECRET);
    process.env.APPLICATION_SIGNATURE = signature;
    config.headers['X-Timestamp'] = timestamp;
    config.headers['X-Nonce'] = nonce;
    config.headers['X-Signature'] = signature;
    config.headers['X-Node-Metadata'] = nodeMetadata;
    return config;
}, (error) => {
    return Promise.reject(error);
});
exports.default = primeInstance;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiaW5zdGFuY2UuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvY29yZS9pbnRlZ3JpdHkvaW5zdGFuY2UudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7Ozs7QUFBQSxrREFBa0Q7QUFDbEQsb0RBQTRCO0FBQzVCLCtDQUFtRDtBQUNuRCwrREFBNEQ7QUFFNUQsSUFBSSxDQUFDLE9BQU8sQ0FBQyxHQUFHLENBQUMsZUFBZSxJQUFJLENBQUMsT0FBTyxDQUFDLEdBQUcsQ0FBQyxRQUFRLElBQUksQ0FBQyxPQUFPLENBQUMsR0FBRyxDQUFDLGVBQWUsSUFBSSxDQUFDLE9BQU8sQ0FBQyxHQUFHLENBQUMsa0JBQWtCLEVBQUUsQ0FBQztJQUM3SCwyQkFBWSxDQUFDLEtBQUssQ0FBQyx3SUFBd0ksQ0FBQyxDQUFDO0lBQzdKLE9BQU8sQ0FBQyxJQUFJLENBQUMsQ0FBQyxDQUFDLENBQUE7QUFDakIsQ0FBQztBQUVELE1BQU0sZUFBZSxHQUFHLE9BQU8sQ0FBQyxHQUFHLENBQUMsZUFBZSxDQUFDO0FBQ3BELE1BQU0sZUFBZSxHQUFHLE9BQU8sQ0FBQyxHQUFHLENBQUMsZUFBZSxDQUFDO0FBQ3BELE1BQU0sa0JBQWtCLEdBQUcsT0FBTyxDQUFDLEdBQUcsQ0FBQyxrQkFBa0IsQ0FBQztBQUUxRCxNQUFNLHFCQUFxQixHQUFHLENBQUMsSUFBWSxFQUFFLE1BQWMsRUFBVSxFQUFFO0lBQ3JFLE1BQU0sSUFBSSxHQUFHLGdCQUFNLENBQUMsVUFBVSxDQUFDLFFBQVEsRUFBRSxNQUFNLENBQUMsQ0FBQztJQUNqRCxJQUFJLENBQUMsTUFBTSxDQUFDLElBQUksQ0FBQyxDQUFDO0lBQ2xCLE9BQU8sSUFBSSxDQUFDLE1BQU0sQ0FBQyxLQUFLLENBQUMsQ0FBQztBQUM1QixDQUFDLENBQUM7QUFFRixNQUFNLGFBQWEsR0FBRyxlQUFLLENBQUMsTUFBTSxDQUFDO0lBQ2pDLE9BQU8sRUFBRSxlQUFlO0lBQ3hCLE9BQU8sRUFBRTtRQUNQLGNBQWMsRUFBRSxrQkFBa0I7UUFDbEMsZUFBZSxFQUFFLFVBQVUsTUFBTSxDQUFDLElBQUksQ0FBQyxHQUFHLGVBQWUsSUFBSSxrQkFBa0IsRUFBRSxDQUFDLENBQUMsUUFBUSxDQUFDLFFBQVEsQ0FBQyxFQUFFO1FBQ3ZHLHdCQUF3QixFQUFFLFNBQVM7UUFDbkMsaUJBQWlCLEVBQUUsTUFBTTtRQUN6QixrQkFBa0IsRUFBRSxlQUFlO1FBQ25DLDJCQUEyQixFQUFFLHFDQUFxQztLQUNuRTtDQUNGLENBQUMsQ0FBQztBQUVILGFBQWEsQ0FBQyxZQUFZLENBQUMsT0FBTyxDQUFDLEdBQUcsQ0FDcEMsQ0FBQyxNQUFNLEVBQUUsRUFBRTtJQUNULE1BQU0sU0FBUyxHQUFHLElBQUksQ0FBQyxHQUFHLEVBQUUsQ0FBQztJQUM3QixNQUFNLEtBQUssR0FBRyxnQkFBTSxDQUFDLFdBQVcsQ0FBQyxFQUFFLENBQUMsQ0FBQyxRQUFRLENBQUMsS0FBSyxDQUFDLENBQUM7SUFFckQsTUFBTSxZQUFZLEdBQUcsSUFBQSxnQ0FBa0IsR0FBRSxDQUFDO0lBQzFDLE1BQU0sYUFBYSxHQUFHLEdBQUcsTUFBTSxDQUFDLE1BQU0sSUFBSSxNQUFNLENBQUMsR0FBRyxJQUFJLFNBQVMsSUFBSSxLQUFLLElBQUksWUFBWSxFQUFFLENBQUM7SUFDN0YsTUFBTSxTQUFTLEdBQUcscUJBQXFCLENBQUMsYUFBYSxFQUFFLGtCQUFrQixDQUFDLENBQUM7SUFFM0UsT0FBTyxDQUFDLEdBQUcsQ0FBQyxxQkFBcUIsR0FBRyxTQUFTLENBQUM7SUFFOUMsTUFBTSxDQUFDLE9BQVEsQ0FBQyxhQUFhLENBQUMsR0FBRyxTQUFTLENBQUM7SUFDM0MsTUFBTSxDQUFDLE9BQVEsQ0FBQyxTQUFTLENBQUMsR0FBRyxLQUFLLENBQUM7SUFDbkMsTUFBTSxDQUFDLE9BQVEsQ0FBQyxhQUFhLENBQUMsR0FBRyxTQUFTLENBQUM7SUFDM0MsTUFBTSxDQUFDLE9BQVEsQ0FBQyxpQkFBaUIsQ0FBQyxHQUFHLFlBQVksQ0FBQTtJQUVqRCxPQUFPLE1BQU0sQ0FBQztBQUNoQixDQUFDLEVBQ0QsQ0FBQyxLQUFLLEVBQUUsRUFBRTtJQUNSLE9BQU8sT0FBTyxDQUFDLE1BQU0sQ0FBQyxLQUFLLENBQUMsQ0FBQztBQUMvQixDQUFDLENBQ0YsQ0FBQztBQUVGLGtCQUFlLGFBQWEsQ0FBQSJ9