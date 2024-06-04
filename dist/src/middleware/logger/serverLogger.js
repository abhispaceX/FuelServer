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
    name: `${process.env.APPLICATION_CODE}-${process.env.COMPANY_NAME}-${process.env.SERVER_NAME}-server`,
    maxRetries: 5,
    requestTimeout: 60000,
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic2VydmVyTG9nZ2VyLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL21pZGRsZXdhcmUvbG9nZ2VyL3NlcnZlckxvZ2dlci50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7Ozs7QUFBQSwwREFBZ0Q7QUFDaEQsbURBQXdDO0FBQ3hDLGdEQUF3QjtBQUV4QixNQUFNLFdBQVcsR0FBRyxjQUFJLENBQUMsSUFBSSxDQUFDLFNBQVMsRUFBRSw0QkFBNEIsT0FBTyxDQUFDLEdBQUcsRUFBRSxDQUFDLENBQUM7QUFDcEYscUNBQXFDO0FBRXJDLE1BQU0sUUFBUSxHQUFHLElBQUksc0JBQU0sQ0FBQztJQUMzQixJQUFJLEVBQUUsT0FBTyxDQUFDLEdBQUcsQ0FBQyxzQkFBc0I7SUFDeEMsSUFBSSxFQUFFLEdBQUcsT0FBTyxDQUFDLEdBQUcsQ0FBQyxnQkFBZ0IsSUFBSSxPQUFPLENBQUMsR0FBRyxDQUFDLFlBQVksSUFBSSxPQUFPLENBQUMsR0FBRyxDQUFDLFdBQVcsU0FBUztJQUNyRyxVQUFVLEVBQUUsQ0FBQztJQUNiLGNBQWMsRUFBRSxLQUFLO0lBQ3JCLFdBQVcsRUFBRSxJQUFJO0lBQ2pCLElBQUksRUFBRTtRQUNMLE1BQU0sRUFBRSxPQUFPLENBQUMsR0FBRyxDQUFDLDBCQUEwQixJQUFJLEVBQUU7S0FDcEQ7Q0FDRCxDQUFDLENBQUM7QUFFSCx3REFBd0Q7QUFDeEQsTUFBTSxpQkFBaUIsR0FBRyxDQUFDLEdBQVEsRUFBRSxFQUFFO0lBQ3RDLE1BQU0sY0FBYyxHQUFHLDhCQUE4QixDQUFDO0lBQ3RELE1BQU0sS0FBSyxHQUFHLGlCQUFpQixDQUFDO0lBQ2hDLElBQUksS0FBSyxHQUFHLEdBQUcsQ0FBQyxPQUFPLENBQUMsS0FBSyxDQUFDLGNBQWMsQ0FBQyxDQUFDO0lBQzlDLEtBQUssR0FBRyxLQUFLLENBQUMsQ0FBQyxDQUFDLEtBQUssQ0FBQyxDQUFDLENBQUMsR0FBRyxDQUFDLE9BQU8sQ0FBQyxLQUFLLENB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