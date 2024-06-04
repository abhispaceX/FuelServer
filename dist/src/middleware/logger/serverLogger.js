"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.serverLogger = void 0;
const elasticsearch_1 = require("@elastic/elasticsearch");
const wavefuel_utils_1 = require("wavefuel-utils");
const path_1 = __importDefault(require("path"));
const projectRoot = path_1.default.join(__dirname, `../../../logs/server/PID_${process.pid}`);
// Elasticsearch client configuration
const esClient = new elasticsearch_1.Client({
    node: process.env.HALO_ELASTICSEARCH_URL,
    maxRetries: 5,
    requestTimeout: 60000,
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
// Elasticsearch transport options
const esTransportOpts = {
    level: "trace",
    client: esClient,
    indexPrefix: process.env.HALO_SERVER_ES_INDEX_PREFIX,
    indexSuffixPattern: 'YYYY.MM.DD',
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
                        }
                    }
                }
            }
        }
    },
};
const loggerOptions = {
    consoleLevel: 'trace',
    isStack: process.env.NODE_ENV === 'development' ? true : false,
    rotate: true,
    levels: {
        fatal: { severity: 0, transport: false },
        error: { severity: 0, transport: true },
        warn: { severity: 1, transport: false },
        info: { severity: 2, transport: true },
        debug: { severity: 3, transport: false },
        trace: { severity: 4, transport: true },
    },
    elastic: esTransportOpts,
};
exports.serverLogger = wavefuel_utils_1.logger.initiateLogger(projectRoot, loggerOptions);
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic2VydmVyTG9nZ2VyLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL21pZGRsZXdhcmUvbG9nZ2VyL3NlcnZlckxvZ2dlci50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7Ozs7QUFBQSwwREFBZ0Q7QUFDaEQsbURBQXdDO0FBQ3hDLGdEQUF3QjtBQUV4QixNQUFNLFdBQVcsR0FBRyxjQUFJLENBQUMsSUFBSSxDQUFDLFNBQVMsRUFBRSw0QkFBNEIsT0FBTyxDQUFDLEdBQUcsRUFBRSxDQUFDLENBQUM7QUFDcEYscUNBQXFDO0FBRXJDLE1BQU0sUUFBUSxHQUFHLElBQUksc0JBQU0sQ0FBQztJQUMzQixJQUFJLEVBQUUsT0FBTyxDQUFDLEdBQUcsQ0FBQyxzQkFBc0I7SUFDeEMsVUFBVSxFQUFFLENBQUM7SUFDYixjQUFjLEVBQUUsS0FBSztJQUNyQixJQUFJLEVBQUU7UUFDTCxNQUFNLEVBQUUsT0FBTyxDQUFDLEdBQUcsQ0FBQywwQkFBMEIsSUFBSSxFQUFFO0tBQ3BEO0NBQ0QsQ0FBQyxDQUFDO0FBRUgsd0RBQXdEO0FBQ3hELE1BQU0saUJBQWlCLEdBQUcsQ0FBQyxHQUFRLEVBQUUsRUFBRTtJQUN0QyxNQUFNLGNBQWMsR0FBRyw4QkFBOEIsQ0FBQztJQUN0RCxNQUFNLEtBQUssR0FBRyxpQkFBaUIsQ0FBQztJQUNoQyxJQUFJLEtBQUssR0FBRyxHQUFHLENBQUMsT0FBTyxDQUFDLEtBQUssQ0FBQyxjQUFjLENBQUMsQ0FBQztJQUM5QyxLQUFLLEdBQUcsS0FBSyxDQUFDLENBQUMsQ0FBQyxLQUFLLENBQUMsQ0FBQyxDQUFDLEdBQUcsQ0FBQyxPQUFPLENBQUMsS0FBSyxDQUFDLEtBQUssQ0FBQyxDQUFDO0lBQ2pELE1BQU0sSUFBSSxHQUFHLElBQUksSUFBSSxFQUFFLENBQUMsV0FBVyxFQUFFLENBQUM7SUFDdEMsSUFBSSxJQUFJLEdBQVEsSUFBSSxDQUFDLFNBQVMsQ0FBQyxHQUFHLENBQUMsSUFBSSxDQUFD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QUU7UUFDUCxLQUFLLEVBQUUsRUFBRSxRQUFRLEVBQUUsQ0FBQyxFQUFFLFNBQVMsRUFBRSxLQUFLLEVBQUU7UUFDeEMsS0FBSyxFQUFFLEVBQUUsUUFBUSxFQUFFLENBQUMsRUFBRSxTQUFTLEVBQUUsSUFBSSxFQUFFO1FBQ3ZDLElBQUksRUFBRSxFQUFFLFFBQVEsRUFBRSxDQUFDLEVBQUUsU0FBUyxFQUFFLEtBQUssRUFBRTtRQUN2QyxJQUFJLEVBQUUsRUFBRSxRQUFRLEVBQUUsQ0FBQyxFQUFFLFNBQVMsRUFBRSxJQUFJLEVBQUU7UUFDdEMsS0FBSyxFQUFFLEVBQUUsUUFBUSxFQUFFLENBQUMsRUFBRSxTQUFTLEVBQUUsS0FBSyxFQUFFO1FBQ3hDLEtBQUssRUFBRSxFQUFFLFFBQVEsRUFBRSxDQUFDLEVBQUUsU0FBUyxFQUFFLElBQUksRUFBRTtLQUN2QztJQUNELE9BQU8sRUFBRSxlQUFlO0NBQ3hCLENBQUM7QUFxQlcsUUFBQSxZQUFZLEdBQXVDLHVCQUFNLENBQUMsY0FBYyxDQUFDLFdBQVcsRUFBRSxhQUFhLENBQUMsQ0FBQyJ9