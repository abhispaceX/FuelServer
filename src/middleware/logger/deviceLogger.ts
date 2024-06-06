import path from "path";
import { logger } from "wavefuel-utils";
import { Client } from "@elastic/elasticsearch";
import { ConnectionPolicyRelation, ItemRelation, srvcDeviceReadByIdType } from "../../data/services";
import { serverLogger } from "./serverLogger";
import { Device, ProvisionState } from "../../data/prisma/generated/mongoClient";
import { handleError } from "../errors/errorHandler";

const esClient = new Client({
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
const customTransformer = (log: any) => {
	const regexWithStack = /(\d+):: -- (.+) -- :: "(.*)"/;
	const regex = /(\d+):: -- (.+)/;
	let match = log.message.match(regexWithStack);
	match = match ? match : log.message.match(regex);
	const date = new Date().toISOString();
	let meta: any = JSON.stringify(log.meta.meta);
	meta = JSON.parse(meta);
	const addSuffix = (obj: any) => {
		if (typeof obj === 'object' && obj !== null) {
			for (const key in obj) {
				if (obj.hasOwnProperty(key)) {
					let value = obj[key];
					let newKey = key;
					if (typeof value === 'string') {
						if (Date.parse(value)) {
							newKey += '_date';
						} else {
							newKey += '_str';
						}
					} else if (typeof value === 'number') {
						newKey += Number.isInteger(value) ? '_long' : '_double';
					} else if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
						if (!newKey.endsWith('_object')) {
							newKey += '_object';
						}
						value = addSuffix(value); // Recursively add suffixes for nested objects
						delete obj[key];
						obj[newKey] = value
					} else if (value instanceof Date) {
						newKey += '_date';
					}
					else if (Array.isArray(value)) {
						if (value.every(item => typeof item === 'string')) {
							newKey += '_arr_str';
						} else if (value.every(item => typeof item === 'number')) {
							newKey += Number.isInteger(value) ? '_long' : '_double';
						} else if (value.every(item => typeof item === 'boolean')) {
							newKey += '_arr_bool';
						} else {
							newKey += '_arr_mixed';  // Mixed types array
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
			let newObj = { payload_string: obj }
			return newObj;
		} else if (typeof obj === 'number') {
			let newObj = Number.isInteger(obj) ? { payload_long: obj } : { payload_double: obj }
			return newObj
		} else if (obj instanceof Date) {
			let newObj = { payload_date: obj }
			return newObj;
		}
		else if (Array.isArray(obj)) {
			if (obj.every(item => typeof item === 'string')) {
				let newObj = { 'payload_arr_str': obj };
				return newObj
			} else if (obj.every(item => typeof item === 'number' && Number.isInteger(item))) {
				let newObj = Number.isInteger(obj) ? { 'payload__arr_long': obj } : { 'payload__arr_double': obj };
				return newObj
			} else if (obj.every(item => typeof item === 'boolean')) {
				let newObj = { 'payload_arr_bool': obj };
				return newObj
			} else {
				let newObj = { 'payload_arr_mixed': obj };  // Mixed types array
				return newObj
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

interface MetadataOptions {
	operation: string,
	documentId?: string,
	documentName?: string,
	documentType?: string,
	ref?: any,
	context?: any,
	[key: string]: any
}


type LoggerFunctionType = (args: any, meta?: MetadataOptions) => void;

export function getDeviceLogger(device: srvcDeviceReadByIdType | Device & {
	ConnectionPolicy?: ConnectionPolicyRelation | null;
	Item?: ItemRelation;
}): Record<string, LoggerFunctionType> | null | undefined {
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
							"objects_as_flattened": {  // Changed from nested to flattened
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
									"type": "flattened"  // Using flattened type for dynamic fields
								},
								"context": {
									"type": "object",
									"enabled": false  // Disabling indexing for context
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
		const loggerOptions: any = {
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
		}
		let connectionString = device?.ConnectionPolicy?.connectionString;
		if (device && connectionString) {
			let [initialSlash, communicationType, deviceString, deviceId] = connectionString.split('/')
			const deviceRoot = path.join(__dirname, `../../../logs/device/${communicationType}/${deviceId}`);
			loggerOptions.elastic.index = loggerOptions.elastic.index + '-' + deviceId;
			let deviceLogger = logger.initiateLogger(deviceRoot, loggerOptions, undefined, {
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
		serverLogger.error('Device Logger could not be initialized, Invalid Device Variable.', { operation: 'ERROR' })
		return null;
	}
	catch (err) {
		handleError({ err, shouldThrow: true, isFatal: true })
	}
}
