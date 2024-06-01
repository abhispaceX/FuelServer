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
import { ErrorCodes, ServerError } from "../../middleware/errors/errorHandler";

/**
 * Creates a new AWS IoT rule with specified actions based on the provided parameters that triggers an HTTP endpoint.
 *
 * @async
 * @function
 * @name createIoTRuleWithHttpAction
 * @param {string} ruleType - The type of the rule ("url" or other).
 * @param {string} ruleName - The name of the IoT rule to be created.
 * @param {string} sql - The SQL statement used to query the message topic.
 * @param {string} [url] - The custom URL to be used to call when the rule is triggered if the rule type is "url".
 * @param {string} [confirmationUrl] - The confirmation URL for HTTP actions.
 * @param {string} [description] - The description for the IoT rule.
 * @param {string} [targetTopic] - The target topic for republish action.
 * @param {string} roleArn - The Amazon Resource Name (ARN) of the role.
 * @returns {Promise<void>} - A promise that resolves when the IoT rule is successfully created.
 * @throws {Error} Throws an error if there's an issue creating the rule.
 *   Example: `Error: An error occurred while creating the rule.`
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
		//temps
		throw new ServerError("An error occurred while creating the rule", ErrorCodes.FAILED_TO_CREATE_IN_AWS, {}, error);
	}
};

/**
 * Create an IoT rule to make an HTTP request when the shadow of a specified Thing is updated.
 *
 * @async
 * @function
 * @name shadowUpdateIoTRule
 * @param {string} ruleName - The name of the IoT rule to be updated.
 * @param {string} thingName - The name of the IoT thing for which the shadow is updated.
 * @param {string} httpEndpoint - The HTTP endpoint to be triggered on shadow update.
 * @returns {Promise<void>} - A promise that resolves when the IoT rule is successfully updated.
 * @throws {Error} Throws an error if there's an issue updating the rule.
 *   Example: `Error: An error occurred while creating the IoT rule: ${error}`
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
		throw new ServerError("An error occurred while creating the IoT rule", ErrorCodes.FAILED_TO_CREATE_IN_AWS, {}, error);
	}
};

/**
 * Updates an existing AWS IoT rule with the specified parameters.
 *
 * @async
 * @function
 * @name updateIoTRule
 * @param {string} ruleName - The name of the IoT rule to be updated.
 * @param {string} newSql - The new SQL query for the IoT rule.
 * @param {Action[]} newActions - Array of new actions to take when the rule triggers.
 * @returns {Promise<void>} - A promise that resolves when the IoT rule is successfully updated.
 * @throws {Error} Throws an error if there's an issue updating the rule.
 *   Example: `Error updating IoT rule '${ruleName}'`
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
		throw new ServerError(`Error updating IoT rule '${ruleName}'`, ErrorCodes.FAILED_TO_UPDATE_DATA_IN_AWS, {}, error);
	}
};

/**
 * Retrieves information about an AWS IoT rule with the specified name.
 *
 * @async
 * @function
 * @name getIoTRule
 * @param {string} ruleName - The name of the IoT rule to retrieve information about.
 * @returns {Promise<TopicRule | null>} - A promise that resolves with the retrieved IoT rule information.
 *   Returns `null` if the rule is not found or undefined.
 * @throws {Error} Throws an error if there's an issue fetching the rule.
 *   Example: `Error fetching IoT rule '${ruleName}'`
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
		throw new ServerError(`Error fetching IoT rule '${ruleName}'`, ErrorCodes.FAILED_TO_GET_DATA_FROM_AWS, {}, error);
	}
};

/**
 * Deletes an AWS IoT rule with the specified name.
 *
 * @async
 * @function
 * @name deleteIoTRule
 * @param {string} ruleName - The name of the IoT rule to delete.
 * @returns {Promise<void>} - A promise that resolves when the rule is deleted successfully.
 * @throws {Error} Throws an error if there's an issue deleting the rule.
 *   Example: `Error deleting IoT rule '${ruleName}'`
 */
export const deleteIoTRule = async (ruleName: string): Promise<void> => {
	const iotClient = new IoTClient({ region: "ap-south-1" }); // replace 'your-region' with your AWS region
	const command = new DeleteTopicRuleCommand({ ruleName });

	try {
		await iotClient.send(command);
		serverLogger.info(`IoT rule '${ruleName}' deleted successfully.`);
	} catch (error) {
		throw new ServerError(`Error deleting IoT rule '${ruleName}'`, ErrorCodes.FAILED_TO_DELETE_IN_AWS, {}, error);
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
		throw new ServerError(`Error creating IoT rule destination.`, ErrorCodes.FAILED_TO_CREATE_IN_AWS, {}, error);
	}
};

/**
 * Updates the status of an AWS IoT rule destination with the specified ARN.
 *
 * @async
 * @function
 * @name updateRuleDestination
 * @param {string} arn - The ARN (Amazon Resource Name) of the rule destination. (required)
 * @param {"ENABLED" | "IN_PROGRESS" | "DISABLED" | "ERROR" | "DELETING"} status - The status to set for the rule destination. (required)
 * @returns {Promise<void>} - A promise that resolves when the rule destination is updated successfully.
 * @throws {Error} Throws an error if there's an issue updating the rule destination.
 *   Example: `Error updating IoT rule to ${status}`
 */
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
		throw new ServerError(`Error creating IoT rule destination.`, ErrorCodes.FAILED_TO_UPDATE_DATA_IN_AWS, {}, error);
	}
};
