"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getDeviceLogger = void 0;
const path_1 = __importDefault(require("path"));
const wavefuel_utils_1 = require("wavefuel-utils");
const elasticsearch_1 = require("@elastic/elasticsearch");
const serverLogger_1 = require("./serverLogger");
const errorHandler_1 = require("../errors/errorHandler");
const esClient = new elasticsearch_1.Client({
    node: process.env.HALO_ELASTICSEARCH_URL,
    name: `${process.env.APPLICATION_CODE}-${process.env.COMPANY_NAME}-${process.env.SERVER_NAME}-device`,
    maxRetries: 5,
    requestTimeout: 60000,
    enableMetaHeader: true,
    compression: true,
    auth: {
        apiKey: process.env.HALO_ELASTICSEARCH_API_KEY || '',
    },
});
// Define a custom transformer function for log messages
const customTransformer = (log) => {
    const regexWithStack = /(\d+):: -- (.+) -- :: "(.*)"/;
    const regex = /(\d+):: -- (.+)/;
    let match = log.message.match(regexWithStack);
    match = match ? match : log.message.match(regex);
    const date = new Date().toISOString();
    let meta = JSON.stringify(log.meta.meta);
    meta = JSON.parse(meta);
    const addSuffix = (obj) => {
        if (typeof obj === 'object' && obj !== null) {
            for (const key in obj) {
                if (obj.hasOwnProperty(key)) {
                    let value = obj[key];
                    let newKey = key;
                    if (typeof value === 'string') {
                        if (Date.parse(value)) {
                            newKey += '_date';
                        }
                        else {
                            newKey += '_str';
                        }
                    }
                    else if (typeof value === 'number') {
                        newKey += Number.isInteger(value) ? '_long' : '_double';
                    }
                    else if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
                        if (!newKey.endsWith('_object')) {
                            newKey += '_object';
                        }
                        value = addSuffix(value); // Recursively add suffixes for nested objects
                        delete obj[key];
                        obj[newKey] = value;
                    }
                    else if (value instanceof Date) {
                        newKey += '_date';
                    }
                    else if (Array.isArray(value)) {
                        if (value.every(item => typeof item === 'string')) {
                            newKey += '_arr_str';
                        }
                        else if (value.every(item => typeof item === 'number')) {
                            newKey += Number.isInteger(value) ? '_long' : '_double';
                        }
                        else if (value.every(item => typeof item === 'boolean')) {
                            newKey += '_arr_bool';
                        }
                        else {
                            newKey += '_arr_mixed'; // Mixed types array
                        }
                    }
                    if (newKey !== key) {
                        delete obj[key];
                        obj[newKey] = value;
                    }
                }
            }
            return obj;
        }
        else if (typeof obj === 'string') {
            let newObj = { payload_string: obj };
            return newObj;
        }
        else if (typeof obj === 'number') {
            let newObj = Number.isInteger(obj) ? { payload_long: obj } : { payload_double: obj };
            return newObj;
        }
        else if (obj instanceof Date) {
            let newObj = { payload_date: obj };
            return newObj;
        }
        else if (Array.isArray(obj)) {
            if (obj.every(item => typeof item === 'string')) {
                let newObj = { 'payload_arr_str': obj };
                return newObj;
            }
            else if (obj.every(item => typeof item === 'number' && Number.isInteger(item))) {
                let newObj = Number.isInteger(obj) ? { 'payload__arr_long': obj } : { 'payload__arr_double': obj };
                return newObj;
            }
            else if (obj.every(item => typeof item === 'boolean')) {
                let newObj = { 'payload_arr_bool': obj };
                return newObj;
            }
            else {
                let newObj = { 'payload_arr_mixed': obj }; // Mixed types array
                return newObj;
            }
        }
    };
    if (match) {
        if (meta?.ref?.payload) {
            meta.ref.payload = addSuffix(meta?.ref?.payload);
        }
        if (meta?.context?.payload) {
            meta.context.payload = addSuffix(meta?.context?.payload);
        }
        return {
            severity: log.level,
            timestamp: date,
            processId: match[1],
            message: match[2],
            callStack: match[3],
            metaData: meta,
        };
    }
    // If the log message does not match the expected format, return it as is
    return {
        severity: log.level,
        timestamp: new Date().toISOString(),
        processId: null,
        message: log.message,
        callStack: null,
        metaData: {},
    };
};
function getDeviceLogger(device) {
    try {
        // Elasticsearch transport options
        const esTransportOpts = {
            level: "debug",
            client: esClient,
            index: process.env.HALO_SERVER_ES_INDEX_DEVICE_PREFIX,
            messageType: "log",
            transformer: customTransformer,
            useTransformer: true,
            bufferLimit: 100, // Adjust based on your throughput needs
            waitForActiveShards: 1, // Wait for at least one shard to be active
            bufferTimeout: 5000, // Time in ms to buffer logs before sending
            ensureIndexTemplate: true,
            indexTemplate: {
                "settings": {
                    "number_of_shards": 3,
                    "number_of_replicas": 1,
                    "index": {
                        "refresh_interval": "30s",
                        "analysis": {
                            "analyzer": {
                                "edge_ngram_analyzer": {
                                    "type": "custom",
                                    "tokenizer": "standard",
                                    "filter": [
                                        "lowercase",
                                        "edge_ngram_filter"
                                    ]
                                },
                                "path_analyzer": {
                                    "type": "custom",
                                    "tokenizer": "path_hierarchy",
                                    "filter": ["lowercase"]
                                }
                            },
                            "filter": {
                                "edge_ngram_filter": {
                                    "type": "edge_ngram",
                                    "min_gram": 1,
                                    "max_gram": 20
                                }
                            }
                        }
                    }
                },
                "mappings": {
                    "dynamic_templates": [
                        {
                            "strings_as_keywords": {
                                "match_mapping_type": "string",
                                "mapping": {
                                    "type": "keyword",
                                    "ignore_above": 256
                                }
                            }
                        },
                        {
                            "objects_as_flattened": {
                                "match_mapping_type": "object",
                                "match": "*_object",
                                "mapping": {
                                    "type": "flattened"
                                }
                            }
                        },
                        {
                            "numbers_as_long": {
                                "match_mapping_type": "long",
                                "match": "*_long",
                                "mapping": {
                                    "type": "long"
                                }
                            }
                        },
                        {
                            "doubles_as_double": {
                                "match_mapping_type": "double",
                                "match": "*_double",
                                "mapping": {
                                    "type": "double"
                                }
                            }
                        },
                        {
                            "dates_as_date": {
                                "match_mapping_type": "date",
                                "match": "*_date",
                                "mapping": {
                                    "type": "date"
                                }
                            }
                        }
                    ],
                    "properties": {
                        "@timestamp": {
                            "type": "date"
                        },
                        "severity": {
                            "type": "keyword",
                            "doc_values": true
                        },
                        "processId": {
                            "type": "integer"
                        },
                        "message": {
                            "type": "text",
                            "analyzer": "standard",
                            "search_analyzer": "edge_ngram_analyzer"
                        },
                        "callStack": {
                            "type": "text",
                            "analyzer": "path_analyzer",
                            "fields": {
                                "keyword": { "type": "keyword" }
                            }
                        },
                        "metadata": {
                            "properties": {
                                "databaseId": {
                                    "type": "keyword"
                                },
                                "databaseName": {
                                    "type": "keyword"
                                },
                                "databaseType": {
                                    "type": "keyword",
                                    "doc_values": true
                                },
                                "operation": {
                                    "type": "keyword",
                                    "doc_values": true
                                },
                                "ref": {
                                    "type": "flattened" // Using flattened type for dynamic fields
                                },
                                "context": {
                                    "type": "object",
                                    "enabled": false // Disabling indexing for context
                                },
                                "device": {
                                    "type": "object",
                                    "properties": {
                                        "id": {
                                            "type": "keyword",
                                            "doc_values": true
                                        },
                                        "name": {
                                            "type": "text",
                                            "fields": {
                                                "keyword": {
                                                    "type": "keyword",
                                                }
                                            }
                                        },
                                        "connectionString": {
                                            "type": "text",
                                            "analyzer": "path_analyzer",
                                            "fields": {
                                                "keyword": {
                                                    "type": "keyword",
                                                }
                                            }
                                        },
                                        "status": {
                                            "type": "keyword",
                                            "doc_values": true
                                        },
                                        "provisionState": {
                                            "type": "keyword",
                                            "doc_values": true
                                        },
                                        "foreignId": {
                                            "type": "keyword",
                                        },
                                        "serialNumber": {
                                            "type": "keyword",
                                        },
                                        "itemId": {
                                            "type": "keyword",
                                        },
                                        "organizationId": {
                                            "type": "keyword",
                                        },
                                        "projectId": {
                                            "type": "keyword",
                                        },
                                        "vendorId": {
                                            "type": "keyword",
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            },
        };
        const loggerOptions = {
            isConsoleLog: false,
            isStack: process.env.NODE_ENV === 'development' ? true : false,
            rotate: true,
            levels: {
                error: { severity: 0, transport: true },
                message: { severity: 1, transport: false },
                connection: { severity: 1, transport: true },
                state: { severity: 1, transport: true },
                warn: { severity: 3, transport: false },
                info: { severity: 4, transport: true },
                debug: { severity: 5, transport: false },
                trace: { severity: 6, transport: true },
            },
            elastic: esTransportOpts,
        };
        let connectionString = device?.ConnectionPolicy?.connectionString;
        if (device && connectionString) {
            let [initialSlash, communicationType, deviceString, deviceId] = connectionString.split('/');
            const deviceRoot = path_1.default.join(__dirname, `../../../logs/device/${communicationType}/${deviceId}`);
            loggerOptions.elastic.index = loggerOptions.elastic.index + '-' + deviceId;
            let deviceLogger = wavefuel_utils_1.logger.initiateLogger(deviceRoot, loggerOptions, undefined, {
                device: {
                    id: device.id,
                    name: device.deviceName,
                    itemName: device.Item?.name,
                    connectionString: connectionString,
                    status: device.deviceStatus,
                    provisionState: device.provisionState,
                    foreignId: device.foreignId,
                    serialNumber: device.serialNumber,
                    itemId: device.itemId,
                    organizationId: device.organizationId,
                    projectId: device.projectId,
                    vendorId: device?.Item?.vendorId,
                }
            });
            return deviceLogger;
        }
        serverLogger_1.serverLogger.error('Device Logger could not be initialized, Invalid Device Variable.', { operation: 'ERROR' });
        return null;
    }
    catch (err) {
        (0, errorHandler_1.handleError)({ err, shouldThrow: true, isFatal: true });
    }
}
exports.getDeviceLogger = getDeviceLogger;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiZGV2aWNlTG9nZ2VyLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL21pZGRsZXdhcmUvbG9nZ2VyL2RldmljZUxvZ2dlci50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7Ozs7QUFBQSxnREFBd0I7QUFDeEIsbURBQXdDO0FBQ3hDLDBEQUFnRDtBQUVoRCxpREFBOEM7QUFFOUMseURBQXFEO0FBRXJELE1BQU0sUUFBUSxHQUFHLElBQUksc0JBQU0sQ0FBQztJQUMzQixJQUFJLEVBQUUsT0FBTyxDQUFDLEdBQUcsQ0FBQyxzQkFBc0I7SUFDeEMsSUFBSSxFQUFFLEdBQUcsT0FBTyxDQUFDLEdBQUcsQ0FBQyxnQkFBZ0IsSUFBSSxPQUFPLENBQUMsR0FBRyxDQUFDLFlBQVksSUFBSSxPQUFPLENBQUMsR0FBRyxDQUFDLFdBQVcsU0FBUztJQUNyRyxVQUFVLEVBQUUsQ0FBQztJQUNiLGNBQWMsRUFBRSxLQUFLO0lBQ3JCLGdCQUFnQixFQUFFLElBQUk7SUFDdEIsV0FBVyxFQUFFLElBQUk7SUFDakIsSUFBSSxFQUFFO1FBQ0wsTUFBTSxFQUFFLE9BQU8sQ0FBQyxHQUFHLENBQUMsMEJBQTBCLElBQUksRUFBRTtLQUNwRDtDQUNELENBQUMsQ0FBQztBQUVILHdEQUF3RDtBQUN4RCxNQUFNLGlCQUFpQixHQUFHLENBQUMsR0FBUSxFQUFFLEVBQUU7SUFDdEMsTUFBTSxjQUFjLEdBQUcsOEJBQThCLENBQUM7SUFDdEQsTUFBTSxLQUFLLEdBQUcsaUJBQWlCLENBQUM7SUFDaEMsSUFBSSxLQUFLLEdBQUcsR0FBRyxDQUFDLE9BQU8sQ0FBQyxLQUFLLENBQUMsY0FBYyxDQUFDLENBQUM7SUFDOUMsS0FBSyxHQUFHLEtBQUssQ0FBQyxDQUFDLENBQUMsS0FBSyxDQUFDLENBQUMsQ0FBQyxHQUFHLENBQUMsT0FBTyxDQUFDLEtBQUssQ0FBQyxLQUFLLENBQUMsQ0FBQztJQUNqRCxNQUFNLElBQUksR0FBRyxJQUFJLElBQUksRUFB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