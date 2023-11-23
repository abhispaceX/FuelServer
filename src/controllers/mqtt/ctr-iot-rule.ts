import {
	Action,
	CreateTopicRuleCommand,
	CreateTopicRuleCommandInput,
	CreateTopicRuleDestinationCommand,
	DeleteTopicRuleCommand,
	GetTopicRuleCommand,
	IoTClient,
	ReplaceTopicRuleCommand,
	TopicRule,
	UpdateTopicRuleDestinationCommand,
} from "@aws-sdk/client-iot";

import { serverLogger } from "../../middleware/logger/serverLogger";

/**
 * Create a new IoT rule in AWS IoT that triggers an HTTP endpoint
 *
 * @param {string} ruleName - The name of the rule.
 * @param {string} sql - The SQL statement used to query the message topic.
 * @param {string} url - The custom URL to call when the rule is triggered.
 * @param {string} description - The description of the rule to be triggered.
 * @throws {Error} Throws an error if rule creation fails.
 */
export const createIoTRuleWithHttpAction = async (params: {
	ruleType: string;
	ruleName: string;
	sql: string;
	url?: string;
	confirmationUrl?: string;
	description?: string;
	targetTopic?: string;
	roleArn: string;
}): Promise<void> => {
	const iotClient = new IoTClient({ region: "ap-south-1" }); // Replace with your desired region
	let action: Action[];
	if (params.ruleType !== "url") {
		action = [
			{
				republish: {
					topic: params.targetTopic,
					roleArn: params.roleArn,
					// You can also specify QoS (optional)
					// qos: 0 // 0 or 1
				},
			},
		];
	} else {
		action = [
			{
				http: {
					confirmationUrl: params.confirmationUrl,
					url: params.url,
					// auth: {
					//   sigv4: {
					//     roleName: "yourIAMRoleName",
					//     service: "iotdata"
					//   }
					// }
					headers: [
						{
							key: "Content-Type", // required
							value: "application/json", // required
						},
					],
				},
			},
		];
	}
	let rulePayload = {
		sql: params.sql,
		description: params.description,
		actions: action,
		ruleDisabled: false,
		awsIotSqlVersion: "2016-03-23",
	};
	const createTopicRuleParams = {
		ruleName: params.ruleName,
		topicRulePayload: rulePayload,
	};
	try {
		await iotClient.send(new CreateTopicRuleCommand(createTopicRuleParams));
		serverLogger.info(`Successfully created rule ${params.ruleName}`);
	} catch (error) {
		serverLogger.error(`An error occurred while creating the rule`);
		throw error;
	}
};

/**
 * Create an IoT rule to make an HTTP request when the shadow of a specified Thing is updated.
 *
 * @param {string} ruleName - The name of the rule.
 * @param {string} thingName - The name of the Thing.
 * @param {string} httpEndpoint - The HTTP endpoint to call.
 * @returns {Promise<void>} - A Promise that resolves when the rule is successfully created.
 */
export const shadowUpdateIoTRule = async (ruleName: string, thingName: string, httpEndpoint: string): Promise<void> => {
	const iotClient = new IoTClient({ region: "ap-south-1" }); // Replace with your region

	const topicRulePayload: CreateTopicRuleCommandInput["topicRulePayload"] = {
		sql: `SELECT * FROM '$aws/things/${thingName}/shadow/update/accepted'`,
		ruleDisabled: true,
		actions: [
			{
				http: {
					url: httpEndpoint,
				},
			},
		],
	};

	const createRuleCommand = new CreateTopicRuleCommand({ ruleName, topicRulePayload });

	try {
		const data = await iotClient.send(createRuleCommand);
		serverLogger.info("IoT Rule successfully updated.");
	} catch (error) {
		serverLogger.error(`An error occurred while creating the IoT rule: ${error}`);
		throw error;
	}
};

/**
 * Update an AWS IoT rule
 *
 * @param {string} ruleName - Name of the IoT rule to update
 * @param {string} newSql - New SQL query for the rule
 * @param {Action[]} newActions - Array of new actions to take when the rule triggers
 * @returns {Promise<void>}
 */
export const updateIoTRule = async (ruleName: string, newSql: string, newActions: Action[]): Promise<void> => {
	const iotClient = new IoTClient({ region: "ap-south-1" }); // replace 'your-region' with your AWS region

	const params = {
		ruleName,
		topicRulePayload: {
			sql: newSql,
			actions: newActions,
			ruleDisabled: false,
		},
	};

	const command = new ReplaceTopicRuleCommand(params);

	try {
		await iotClient.send(command);
		serverLogger.info(`IoT rule '${ruleName}' updated successfully.`);
	} catch (error) {
		serverLogger.error(`Error updating IoT rule '${ruleName}'`);
		throw error;
	}
};

/**
 * Fetch an existing AWS IoT rule
 *
 * @param {string} ruleName - Name of the IoT rule to fetch
 * @returns {Promise<TopicRule>}
 */
export const getIoTRule = async (ruleName: string): Promise<TopicRule | null> => {
	const iotClient = new IoTClient({ region: "ap-south-1" }); // replace 'your-region' with your AWS region
	const command = new GetTopicRuleCommand({ ruleName });

	try {
		const response = await iotClient.send(command);
		serverLogger.info(`Successfully fetched rule: ${ruleName}`);
		if (response && response.rule) {
			serverLogger.info(`Successfully fetched rule: ${ruleName}`);
			return response.rule;
		} else {
			serverLogger.warn(`Rule '${ruleName}' not found or undefined.`);
			return null;
		}
	} catch (error) {
		serverLogger.error(`Error fetching IoT rule '${ruleName}'`);
		throw error;
	}
};

/**
 * Delete an existing AWS IoT rule
 *
 * @param {string} ruleName - Name of the IoT rule to delete
 * @returns {Promise<void>}
 */
export const deleteIoTRule = async (ruleName: string): Promise<void> => {
	const iotClient = new IoTClient({ region: "ap-south-1" }); // replace 'your-region' with your AWS region
	const command = new DeleteTopicRuleCommand({ ruleName });

	try {
		await iotClient.send(command);
		serverLogger.info(`IoT rule '${ruleName}' deleted successfully.`);
	} catch (error) {
		serverLogger.error(`Error deleting IoT rule '${ruleName}'`);
		throw error;
	}
};

export const createRuleDestination = async (confirmationUrl: string) => {
	const iotClient = new IoTClient({ region: "ap-south-1" });
	const input = {
		destinationConfiguration: {
			httpUrlConfiguration: {
				confirmationUrl: confirmationUrl,
			},
		},
	};
	const command = new CreateTopicRuleDestinationCommand(input);
	try {
		await iotClient.send(command);
		serverLogger.info(`IoT rule destination created successfully.`);
	} catch (error) {
		serverLogger.error(`Error creating IoT rule destination.`);
		throw error;
	}
};

export const updateRuleDestination = async (arn: string, status: "ENABLED" | "IN_PROGRESS" | "DISABLED" | "ERROR" | "DELETING") => {
	const iotClient = new IoTClient({ region: "ap-south-1" });
	const input = {
		arn: arn, // required
		status: status, // required
	};
	const command = new UpdateTopicRuleDestinationCommand(input);
	try {
		await iotClient.send(command);
		serverLogger.info(`IoT rule destination updated to ${status} successfully.`);
	} catch (error) {
		serverLogger.error(`Error updating IoT rule to ${status}`);
		throw error;
	}
};
