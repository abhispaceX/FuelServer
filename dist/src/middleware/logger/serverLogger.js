"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getDeviceLogger = exports.getFormattedDateForLogger = exports.reqResponseLogger = exports.serverLogger = void 0;
const elasticsearch_1 = require("@elastic/elasticsearch");
const wavefuel_utils_1 = require("wavefuel-utils");
const path_1 = __importDefault(require("path"));
const projectRoot = path_1.default.join(__dirname, `../../../logs/server/PID_${process.pid}`);
const reqResRoot = path_1.default.join(__dirname, `../../../logs/server/PID_${process.pid}/api`);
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
    },
    // elastic: esTransportOpts,
});
exports.reqResponseLogger = wavefuel_utils_1.logger.initiateLogger(reqResRoot, {
    isConsoleLog: false,
    isStack: false,
    rotate: false,
    levels: {
        error: { severity: 0, transport: true },
        response: { severity: 0, transport: false },
        request: { severity: 1, transport: true },
    },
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic2VydmVyTG9nZ2VyLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL21pZGRsZXdhcmUvbG9nZ2VyL3NlcnZlckxvZ2dlci50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7Ozs7QUFBQSwwREFBZ0Q7QUFDaEQsbURBQXdDO0FBQ3hDLGdEQUF3QjtBQUV4QixNQUFNLFdBQVcsR0FBRyxjQUFJLENBQUMsSUFBSSxDQUFDLFNBQVMsRUFBRSw0QkFBNEIsT0FBTyxDQUFDLEdBQUcsRUFBRSxDQUFDLENBQUM7QUFDcEYsTUFBTSxVQUFVLEdBQUcsY0FBSSxDQUFDLElBQUksQ0FBQyxTQUFTLEVBQUUsNEJBQTRCLE9BQU8sQ0FBQyxHQUFHLE1BQU0sQ0FBQyxDQUFDO0FBQ3ZGLHFDQUFxQztBQUVyQyxNQUFNLFFBQVEsR0FBRyxJQUFJLHNCQUFNLENBQUM7SUFDM0IsSUFBSSxFQUFFLHVCQUF1QjtJQUM3QixJQUFJLEVBQUU7UUFDTCxRQUFRLEVBQUUsU0FBUztRQUNuQixRQUFRLEVBQUUsZUFBZTtLQUN6QjtDQUNELENBQUMsQ0FBQztBQUVILHdEQUF3RDtBQUN4RCxNQUFNLGlCQUFpQixHQUFHLENBQUMsR0FBUSxFQUFFLEVBQUU7SUFDdEMsTUFBTSxPQUFPLEdBQUcsb0dBQW9HLENBQUM7SUFDckgsTUFBTSxLQUFLLEdBQUcsR0FBRyxDQUFDLE9BQU8sQ0FBQyxLQUFLLENBQUMsT0FBTyxDQUFDLENBQUM7SUFFekMsSUFBSSxLQUFLLEVBQUUsQ0FBQztRQUNYLE9BQU87WUFDTixZQUFZLEVBQUUsS0FBSyxDQUFDLENBQUMsQ0FBQztZQUN0QixRQUFRLEVBQUUsS0FBSyxDQUFDLENBQUMsQ0FBQztZQUNsQixPQUFPLEVBQUUsS0FBSyxDQUFDLENBQUMsQ0FBQztZQUNqQixRQUFRLEVBQUUsS0FBSyxDQUFDLENBQUMsQ0FBQztZQUNsQixJQUFJLEVBQUUsSUFBSSxDQUFDLEtBQUssQ0FBQyxLQUFLLENBQUMsQ0FBQyxDQUFDLElBQUksSUFBSSxDQUFDO1NBQ2xDLENBQUM7SUFDSCxDQUFDO0lBRUQsMkVBQTJFO0lBQzNFLE9BQU87UUFDTixZQUFZLEVBQUUsSUFBSSxJQUFJLEVBQUUsQ0FBQyxXQUFXLEVBQUU7UUFDdEMsUUFBUSxFQUFFLE1BQU07UUFDaEIsT0FBTyxFQUFFLEdBQUcsQ0FBQyxPQUFPO1FBQ3BCLFFBQVEsRUFBRSxTQUFTO1FBQ25CLElBQUksRUFBRSxFQUFFO0tBQ1IsQ0FBQztBQUNILENBQUMsQ0FBQztBQUVGLGtDQUFrQztBQUNsQyxNQUFNLGVBQWUsR0FBRztJQUN2QixLQUFLLEVBQUUsT0FBTztJQUNkLE1BQU0sRUFBRSxRQUFRO0lBQ2hCLFdBQVcsRUFBRSxpQkFBaUI7SUFDOUIsV0FBVyxFQUFFLEtBQUs7SUFDbEIsU0FBUyxFQUFFLGlCQUFpQjtJQUM1QixXQUFXLEVBQUUsR0FBRyxFQUFFLHdDQUF3QztJQUMxRCxxQkFBcUIsRUFBRSxJQUFJO0lBQzNCLGVBQWUsRUFBRTtRQUNoQixRQUFRLEVBQUU7WUFDVCxnQkFBZ0IsRUFBRSxDQUFDO1lBQ25CLGtCQUFrQixFQUFFLENBQUM7WUFDckIsS0FBSyxFQUFFO2dCQUNOLGdCQUFnQixFQUFFLElBQUk7YUFDdEI7U0FDRDtRQUNELFFBQVEsRUFBRTtZQUNULFVBQVUsRUFBRTtnQkFDWCxZQUFZLEVBQUUsRUFBRSxJQUFJLEVBQUUsTUFBTSxFQUFFO2dCQUM5QixRQUFRLEVBQUUsRUFBRSxJQUFJLEVBQUUsU0FBUyxFQUFFO2dCQUM3QixPQUFPLEVBQUUsRUFBRSxJQUFJLEVBQUUsTUFBTSxFQUFFLFFBQVEsRUFBRSxVQUFVLEVBQUU7Z0JBQy9DLFFBQVEsRUFBRSxFQUFFLElBQUksRUFBRSxTQUFTLEVBQUU7Z0JBQzdCLElBQUksRUFBRSxFQUFFLElBQUksRUFBRSxRQUFRLEVBQUUsT0FBTyxFQUFFLElBQUksRUFBRTthQUN2QztTQUNEO0tBQ0Q7Q0FDRCxDQUFDO0FBRVcsUUFBQSxZQUFZLEdBQUcsdUJBQU0sQ0FBQyxjQUFjLENBQUMsV0FBVyxFQUFFO0lBQzlELFlBQVksRUFBRSxJQUFJO0lBQ2xCLE9BQU8sRUFBRSxJQUFJO0lBQ2IsTUFBTSxFQUFFLElBQUk7SUFDWixNQUFNLEVBQUU7UUFDUCxLQUFLLEVBQUUsRUFBRSxRQUFRLEVBQUUsQ0FBQyxFQUFFLFNBQVMsRUFBRSxJQUFJLEVBQUU7UUFDdkMsSUFBSSxFQUFFLEVBQUUsUUFBUSxFQUFFLENBQUMsRUFBRSxTQUFTLEVBQUUsS0FBSyxFQUFFO1FBQ3ZDLElBQUksRUFBRSxFQUFFLFFBQVEsRUFBRSxDQUFDLEVBQUUsU0FBUyxFQUFFLElBQUksRUFBRTtRQUN0QyxLQUFLLEVBQUUsRUFBRSxRQUFRLEVBQUUsQ0FBQyxFQUFFLFNBQVMsRUFBRSxLQUFLLEVBQUU7S0FDeEM7SUFDRCw0QkFBNEI7Q0FDNUIsQ0FBQyxDQUFDO0FBRVUsUUFBQSxpQkFBaUIsR0FBRyx1QkFBTSxDQUFDLGNBQWMsQ0FBQyxVQUFVLEVBQUU7SUFDbEUsWUFBWSxFQUFFLEtBQUs7SUFDbkIsT0FBTyxFQUFFLEtBQUs7SUFDZCxNQUFNLEVBQUUsS0FBSztJQUNiLE1BQU0sRUFBRTtRQUNQLEtBQUssRUFBRSxFQUFFLFFBQVEsRUFBRSxDQUFDLEVBQUUsU0FBUyxFQUFFLElBQUksRUFBRTtRQUN2QyxRQUFRLEVBQUUsRUFBRSxRQUFRLEVBQUUsQ0FBQyxFQUFFLFNBQVMsRUFBRSxLQUFLLEVBQUU7UUFDM0MsT0FBTyxFQUFFLEVBQUUsUUFBUSxFQUFFLENBQUMsRUFBRSxTQUFTLEVBQUUsSUFBSSxFQUFFO0tBQ3pDO0NBQ0QsQ0FBQyxDQUFDO0FBRUgsU0FBZ0IseUJBQXlCO0lBQ3hDLE1BQU0sV0FBVyxHQUFHLElBQUksSUFBSSxFQUFFLENBQUM7SUFDL0IsTUFBTSxJQUFJLEdBQUcsV0FBVyxDQUFDLFdBQVcsRUFBRSxDQUFDO0lBQ3ZDLE1BQU0sS0FBSyxHQUFHLE1BQU0sQ0FBQyxXQUFXLENBQUMsUUFBUSxFQUFFLEdBQUcsQ0FBQyxDQUFDLENBQUMsUUFBUSxDQUFDLENBQUMsRUFBRSxHQUFHLENBQUMsQ0FBQyxDQUFDLDBCQUEwQjtJQUM3RixNQUFNLEdBQUcsR0FBRyxNQUFNLENBQUMsV0FBVyxDQUFDLE9BQU8sRUFBRSxDQUFDLENBQUMsUUFBUSxDQUFDLENBQUMsRUFBRSxHQUFHLENBQUMsQ0FBQztJQUUzRCxrQ0FBa0M7SUFDbEMsT0FBTyxHQUFHLElBQUksSUFBSSxLQUFLLElBQUksR0FBRyxFQUFFLENBQUM7QUFDbEMsQ0FBQztBQVJELDhEQVFDO0FBRUQsU0FBZ0IsZUFBZSxDQUFDLGdCQUF3QjtJQUN2RCxNQUFNLFVBQVUsR0FBRyxjQUFJLENBQUMsSUFBSSxDQUFDLFNBQVMsRUFBRSxpQkFBaUIsZ0JBQWdCLElBQUkseUJBQXlCLEVBQUUsRUFBRSxDQUFDLENBQUM7SUFDNUcsT0FBTyx1QkFBTSxDQUFDLGNBQWMsQ0FBQyxVQUFVLEVBQUU7UUFDeEMsWUFBWSxFQUFFLEtBQUs7UUFDbkIsT0FBTyxFQUFFLElBQUk7UUFDYixNQUFNLEVBQUUsSUFBSTtRQUNaLE1BQU0sRUFBRTtZQUNQLEtBQUssRUFBRSxFQUFFLFFBQVEsRUFBRSxDQUFDLEVBQUUsU0FBUyxFQUFFLElBQUksRUFBRTtZQUN2QyxPQUFPLEVBQUUsRUFBRSxRQUFRLEVBQUUsQ0FBQyxFQUFFLFNBQVMsRUFBRSxLQUFLLEVBQUU7WUFDMUMsTUFBTSxFQUFFLEVBQUUsUUFBUSxFQUFFLENBQUMsRUFBRSxTQUFTLEVBQUUsS0FBSyxFQUFFO1lBQ3pDLFNBQVMsRUFBRSxFQUFFLFFBQVEsRUFBRSxDQUFDLEVBQUUsU0FBUyxFQUFFLEtBQUssRUFBRTtZQUM1QyxVQUFVLEVBQUUsRUFBRSxRQUFRLEVBQUUsQ0FBQyxFQUFFLFNBQVMsRUFBRSxJQUFJLEVBQUU7WUFDNUMsSUFBSSxFQUFFLEVBQUUsUUFBUSxFQUFFLENBQUMsRUFBRSxTQUFTLEVBQUUsS0FBSyxFQUFFO1lBQ3ZDLElBQUksRUFBRSxFQUFFLFFBQVEsRUFBRSxDQUFDLEVBQUUsU0FBUyxFQUFFLElBQUksRUFBRTtZQUN0QyxLQUFLLEVBQUUsRUFBRSxRQUFRLEVBQUUsQ0FBQyxFQUFFLFNBQVMsRUFBRSxLQUFLLEVBQUU7U0FDeEM7S0FDRCxDQUFDLENBQUM7QUFDSixDQUFDO0FBakJELDBDQWlCQyJ9