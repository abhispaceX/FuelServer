"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getDeviceLogger = exports.getFormattedDateForLogger = exports.serverLogger = void 0;
const elasticsearch_1 = require("@elastic/elasticsearch");
const wavefuel_utils_1 = require("wavefuel-utils");
const path_1 = __importDefault(require("path"));
const projectRoot = path_1.default.join(__dirname, `../../../logs/server/PID_${process.pid}`);
// Elasticsearch client configuration
const esClient = new elasticsearch_1.Client({
    node: "http://localhost:9200",
    auth: {
        username: "elastic",
        password: "7Purple$amosa",
    },
});
// Define a custom transformer function for log messages
const customTransformer = (log) => {
    const pattern = /\[(\w+)\] ~: (\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z): \d+:: -- (.+) -- :: "(.+)" ~: (\{.*\})/;
    const match = log.message.match(pattern);
    if (match) {
        return {
            "@timestamp": match[2],
            severity: match[1],
            message: match[3],
            location: match[4],
            meta: JSON.parse(match[5] || "{}"),
        };
    }
    // Return a fallback structure if the log doesn't match the expected format
    return {
        "@timestamp": new Date().toISOString(),
        severity: "info",
        message: log.message,
        location: "unknown",
        meta: {},
    };
};
// Elasticsearch transport options
const esTransportOpts = {
    level: "debug",
    client: esClient,
    indexPrefix: "fus-server-logs",
    messageType: "log",
    transform: customTransformer,
    bufferLimit: 100, // Adjust based on your throughput needs
    ensureMappingTemplate: true,
    mappingTemplate: {
        settings: {
            number_of_shards: 3,
            number_of_replicas: 1,
            index: {
                refresh_interval: "5s",
            },
        },
        mappings: {
            properties: {
                "@timestamp": { type: "date" },
                severity: { type: "keyword" },
                message: { type: "text", analyzer: "standard" },
                location: { type: "keyword" },
                meta: { type: "object", dynamic: true },
            },
        },
    },
};
exports.serverLogger = wavefuel_utils_1.logger.initiateLogger(projectRoot, {
    isConsoleLog: true,
    isStack: true,
    rotate: true,
    levels: {
        error: { severity: 0, transport: true },
        warn: { severity: 1, transport: false },
        info: { severity: 2, transport: true },
        debug: { severity: 3, transport: false },
        response: { severity: 4, transport: false },
        request: { severity: 5, transport: true },
    },
    // elastic: esTransportOpts,
});
function getFormattedDateForLogger() {
    const currentDate = new Date();
    const year = currentDate.getFullYear();
    const month = String(currentDate.getMonth() + 1).padStart(2, "0"); // Months are zero-indexed
    const day = String(currentDate.getDate()).padStart(2, "0");
    // Format the date as "yyyy-mm-dd"
    return `${year}-${month}-${day}`;
}
exports.getFormattedDateForLogger = getFormattedDateForLogger;
function getDeviceLogger(connectionString) {
    const deviceRoot = path_1.default.join(__dirname, `../../../logs/${connectionString}/${getFormattedDateForLogger()}`);
    return wavefuel_utils_1.logger.initiateLogger(deviceRoot, {
        isConsoleLog: false,
        isStack: true,
        rotate: true,
        levels: {
            error: { severity: 0, transport: true },
            publish: { severity: 1, transport: false },
            enrich: { severity: 1, transport: false },
            subscribe: { severity: 1, transport: false },
            connection: { severity: 1, transport: true },
            warn: { severity: 3, transport: false },
            info: { severity: 4, transport: true },
            debug: { severity: 5, transport: false },
        },
    });
}
exports.getDeviceLogger = getDeviceLogger;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic2VydmVyTG9nZ2VyLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL21pZGRsZXdhcmUvbG9nZ2VyL3NlcnZlckxvZ2dlci50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7Ozs7QUFBQSwwREFBZ0Q7QUFDaEQsbURBQXdDO0FBQ3hDLGdEQUF3QjtBQUV4QixNQUFNLFdBQVcsR0FBRyxjQUFJLENBQUMsSUFBSSxDQUFDLFNBQVMsRUFBRSw0QkFBNEIsT0FBTyxDQUFDLEdBQUcsRUFBRSxDQUFDLENBQUM7QUFDcEYscUNBQXFDO0FBRXJDLE1BQU0sUUFBUSxHQUFHLElBQUksc0JBQU0sQ0FBQztJQUMzQixJQUFJLEVBQUUsdUJBQXVCO0lBQzdCLElBQUksRUFBRTtRQUNMLFFBQVEsRUFBRSxTQUFTO1FBQ25CLFFBQVEsRUFBRSxlQUFlO0tBQ3pCO0NBQ0QsQ0FBQyxDQUFDO0FBRUgsd0RBQXdEO0FBQ3hELE1BQU0saUJBQWlCLEdBQUcsQ0FBQyxHQUFRLEVBQUUsRUFBRTtJQUN0QyxNQUFNLE9BQU8sR0FBRyxvR0FBb0csQ0FBQztJQUNySCxNQUFNLEtBQUssR0FBRyxHQUFHLENBQUMsT0FBTyxDQUFDLEtBQUssQ0FBQyxPQUFPLENBQUMsQ0FBQztJQUV6QyxJQUFJLEtBQUssRUFBRSxDQUFDO1FBQ1gsT0FBTztZQUNOLFlBQVksRUFBRSxLQUFLLENBQUMsQ0FBQyxDQUFDO1lBQ3RCLFFBQVEsRUFBRSxLQUFLLENBQUMsQ0FBQyxDQUFDO1lBQ2xCLE9BQU8sRUFBRSxLQUFLLENBQUMsQ0FBQyxDQUFDO1lBQ2pCLFFBQVEsRUFBRSxLQUFLLENBQUMsQ0FBQyxDQUFDO1lBQ2xCLElBQUksRUFBRSxJQUFJLENBQUMsS0FBSyxDQUFDLEtBQUssQ0FBQyxDQUFDLENBQUMsSUFBSSxJQUFJLENBQUM7U0FDbEMsQ0FBQztJQUNILENBQUM7SUFFRCwyRUFBMkU7SUFDM0UsT0FBTztRQUNOLFlBQVksRUFBRSxJQUFJLElBQUksRUFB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