import { Client } from "@elastic/elasticsearch";
import { logger } from "wavefuel-utils";
import path from "path";

const projectRoot = path.join(__dirname, `../../../logs/server/PID_${process.pid}`);
const reqResRoot = path.join(__dirname, `../../../logs/server/PID_${process.pid}/api`);
// Elasticsearch client configuration

const esClient = new Client({
	node: "http://localhost:9200",
	auth: {
		username: "elastic",
		password: "7Purple$amosa",
	},
});

// Define a custom transformer function for log messages
const customTransformer = (log: any) => {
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

export const serverLogger = logger.initiateLogger(projectRoot, {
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

export const reqResponseLogger = logger.initiateLogger(reqResRoot, {
	isConsoleLog: false,
	isStack: false,
	rotate: false,
	levels: {
		error: { severity: 0, transport: true },
		response: { severity: 0, transport: false },
		request: { severity: 1, transport: true },
	},
});

export function getFormattedDateForLogger() {
	const currentDate = new Date();
	const year = currentDate.getFullYear();
	const month = String(currentDate.getMonth() + 1).padStart(2, "0"); // Months are zero-indexed
	const day = String(currentDate.getDate()).padStart(2, "0");

	// Format the date as "yyyy-mm-dd"
	return `${year}-${month}-${day}`;
}

export function getDeviceLogger(connectionString: String) {
	const deviceRoot = path.join(__dirname, `../../../logs/${connectionString}/${getFormattedDateForLogger()}`);
	return logger.initiateLogger(deviceRoot, {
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
