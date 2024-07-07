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
    name: `${process.env.APPLICATION_CODE}-${process.env.ORGANIZATION_NAME}-${process.env.SERVER_NAME}-device`,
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
                                        "clusterId": {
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
                    clusterId: device.clusterId,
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiZGV2aWNlTG9nZ2VyLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vLi4vc3JjL2NvcmUvdXRpbHMvbG9nZ2VyL2RldmljZUxvZ2dlci50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7Ozs7QUFBQSxnREFBd0I7QUFDeEIsbURBQXdDO0FBQ3hDLDBEQUFnRDtBQUVoRCxpREFBOEM7QUFFOUMseURBQXFEO0FBRXJELE1BQU0sUUFBUSxHQUFHLElBQUksc0JBQU0sQ0FBQztJQUMzQixJQUFJLEVBQUUsT0FBTyxDQUFDLEdBQUcsQ0FBQyxzQkFBc0I7SUFDeEMsSUFBSSxFQUFFLEdBQUcsT0FBTyxDQUFDLEdBQUcsQ0FBQyxnQkFBZ0IsSUFBSSxPQUFPLENBQUMsR0FBRyxDQUFDLGlCQUFpQixJQUFJLE9BQU8sQ0FBQyxHQUFHLENBQUMsV0FBVyxTQUFTO0lBQzFHLFVBQVUsRUFBRSxDQUFDO0lBQ2IsY0FBYyxFQUFFLEtBQUs7SUFDckIsZ0JBQWdCLEVBQUUsSUFBSTtJQUN0QixXQUFXLEVBQUUsSUFBSTtJQUNqQixJQUFJLEVBQUU7UUFDTCxNQUFNLEVBQUUsT0FBTyxDQUFDLEdBQUcsQ0FBQywwQkFBMEIsSUFBSSxFQUFFO0tBQ3BEO0NBQ0QsQ0FBQyxDQUFDO0FBRUgsd0RBQXdEO0FBQ3hELE1BQU0saUJBQWlCLEdBQUcsQ0FBQyxHQUFRLEVBQUUsRUFBRTtJQUN0QyxNQUFNLGNBQWMsR0FBRyw4QkFBOEIsQ0FBQztJQUN0RCxNQUFNLEtBQUssR0FBRyxpQkFBaUIsQ0FBQztJQUNoQyxJQUFJLEtBQUssR0FBRyxHQUFHLENBQUMsT0FBTyxDQUFDLEtBQUssQ0FBQyxjQUFjLENBQUMsQ0FBQztJQUM5QyxLQUFLLEdBQUcsS0FBSyxDQUFDLENBQUMsQ0FBQyxLQUFLLENBQUMsQ0FBQyxDQUFDLEdBQUcsQ0FBQyxPQUFPLENBQUMsS0FBSyxDQUFDLEtBQUssQ0FBQyxDQUFDO0lBQ2pELE1BQU0sSUFBSSxHQUFHLElBQUksSUFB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