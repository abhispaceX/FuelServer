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
    name: `${process.env.APPLICATION_CODE}-${process.env.ORGANIZATION_NAME}-${process.env.SERVER_NAME}-server`,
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic2VydmVyTG9nZ2VyLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vLi4vc3JjL2NvcmUvdXRpbHMvbG9nZ2VyL3NlcnZlckxvZ2dlci50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7Ozs7QUFBQSwwREFBZ0Q7QUFDaEQsbURBQXdDO0FBQ3hDLGdEQUF3QjtBQUV4QixNQUFNLFdBQVcsR0FBRyxjQUFJLENBQUMsSUFBSSxDQUFDLFNBQVMsRUFBRSw0QkFBNEIsT0FBTyxDQUFDLEdBQUcsRUFBRSxDQUFDLENBQUM7QUFDcEYscUNBQXFDO0FBRXJDLE1BQU0sUUFBUSxHQUFHLElBQUksc0JBQU0sQ0FBQztJQUMzQixJQUFJLEVBQUUsT0FBTyxDQUFDLEdBQUcsQ0FBQyxzQkFBc0I7SUFDeEMsSUFBSSxFQUFFLEdBQUcsT0FBTyxDQUFDLEdBQUcsQ0FBQyxnQkFBZ0IsSUFBSSxPQUFPLENBQUMsR0FBRyxDQUFDLGlCQUFpQixJQUFJLE9BQU8sQ0FBQyxHQUFHLENBQUMsV0FBVyxTQUFTO0lBQzFHLFVBQVUsRUFBRSxDQUFDO0lBQ2IsY0FBYyxFQUFFLEtBQUs7SUFDckIsV0FBVyxFQUFFLElBQUk7SUFDakIsSUFBSSxFQUFFO1FBQ0wsTUFBTSxFQUFFLE9BQU8sQ0FBQyxHQUFHLENBQUMsMEJBQTBCLElBQUksRUFBRTtLQUNwRDtDQUNELENBQUMsQ0FBQztBQUVILHdEQUF3RDtBQUN4RCxNQUFNLGlCQUFpQixHQUFHLENBQUMsR0FBUSxFQUFFLEVBQUU7SUFDdEMsTUFBTSxjQUFjLEdBQUcsOEJBQThCLENBQUM7SUFDdEQsTUFBTSxLQUFLLEdBQUcsaUJBQWlCLENBQUM7SUFDaEMsSUFBSSxLQUFLLEdBQUcsR0FBRyxDQUFDLE9BQU8sQ0FBQyxLQUFLLENBQUMsY0FBYyxDQUFDLENBQUM7SUFDOUMsS0FBSyxHQUFHLEtBQUssQ0FBQyxDQUFDLENBQUMsS0FBSyxDQUFDLENBQUMsQ0FBQyxHQUFHLENBQUMsT0FBTyxDQUFDLEtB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