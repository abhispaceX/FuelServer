"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateRuleDestination = exports.createRuleDestination = exports.deleteIoTRule = exports.getIoTRule = exports.updateIoTRule = exports.shadowUpdateIoTRule = exports.createIoTRuleWithHttpAction = void 0;
const client_iot_1 = require("@aws-sdk/client-iot");
const serverLogger_1 = require("../../middleware/logger/serverLogger");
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
const createIoTRuleWithHttpAction = async (params) => {
    const iotClient = new client_iot_1.IoTClient({ region: "ap-south-1" }); // Replace with your desired region
    let action;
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
    }
    else {
        action = [
            {
                http: {
                    confirmationUrl: params.confirmationUrl,
                    url: params.url,
                    headers: [
                        {
                            key: "Content-Type",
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
        await iotClient.send(new client_iot_1.CreateTopicRuleCommand(createTopicRuleParams));
        serverLogger_1.serverLogger.info(`Successfully created rule ${params.ruleName}`);
    }
    catch (error) {
        serverLogger_1.serverLogger.error(`An error occurred while creating the rule`);
        throw error;
    }
};
exports.createIoTRuleWithHttpAction = createIoTRuleWithHttpAction;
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
const shadowUpdateIoTRule = async (ruleName, thingName, httpEndpoint) => {
    const iotClient = new client_iot_1.IoTClient({ region: "ap-south-1" }); // Replace with your region
    const topicRulePayload = {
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
    const createRuleCommand = new client_iot_1.CreateTopicRuleCommand({ ruleName, topicRulePayload });
    try {
        const data = await iotClient.send(createRuleCommand);
        serverLogger_1.serverLogger.info("IoT Rule successfully updated.");
    }
    catch (error) {
        serverLogger_1.serverLogger.error(`An error occurred while creating the IoT rule: ${error}`);
        throw error;
    }
};
exports.shadowUpdateIoTRule = shadowUpdateIoTRule;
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
const updateIoTRule = async (ruleName, newSql, newActions) => {
    const iotClient = new client_iot_1.IoTClient({ region: "ap-south-1" }); // replace 'your-region' with your AWS region
    const params = {
        ruleName,
        topicRulePayload: {
            sql: newSql,
            actions: newActions,
            ruleDisabled: false,
        },
    };
    const command = new client_iot_1.ReplaceTopicRuleCommand(params);
    try {
        await iotClient.send(command);
        serverLogger_1.serverLogger.info(`IoT rule '${ruleName}' updated successfully.`);
    }
    catch (error) {
        serverLogger_1.serverLogger.error(`Error updating IoT rule '${ruleName}'`);
        throw error;
    }
};
exports.updateIoTRule = updateIoTRule;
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
const getIoTRule = async (ruleName) => {
    const iotClient = new client_iot_1.IoTClient({ region: "ap-south-1" }); // replace 'your-region' with your AWS region
    const command = new client_iot_1.GetTopicRuleCommand({ ruleName });
    try {
        const response = await iotClient.send(command);
        serverLogger_1.serverLogger.info(`Successfully fetched rule: ${ruleName}`);
        if (response && response.rule) {
            serverLogger_1.serverLogger.info(`Successfully fetched rule: ${ruleName}`);
            return response.rule;
        }
        else {
            serverLogger_1.serverLogger.warn(`Rule '${ruleName}' not found or undefined.`);
            return null;
        }
    }
    catch (error) {
        serverLogger_1.serverLogger.error(`Error fetching IoT rule '${ruleName}'`);
        throw error;
    }
};
exports.getIoTRule = getIoTRule;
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
const deleteIoTRule = async (ruleName) => {
    const iotClient = new client_iot_1.IoTClient({ region: "ap-south-1" }); // replace 'your-region' with your AWS region
    const command = new client_iot_1.DeleteTopicRuleCommand({ ruleName });
    try {
        await iotClient.send(command);
        serverLogger_1.serverLogger.info(`IoT rule '${ruleName}' deleted successfully.`);
    }
    catch (error) {
        serverLogger_1.serverLogger.error(`Error deleting IoT rule '${ruleName}'`);
        throw error;
    }
};
exports.deleteIoTRule = deleteIoTRule;
const createRuleDestination = async (confirmationUrl) => {
    const iotClient = new client_iot_1.IoTClient({ region: "ap-south-1" });
    const input = {
        destinationConfiguration: {
            httpUrlConfiguration: {
                confirmationUrl: confirmationUrl,
            },
        },
    };
    const command = new client_iot_1.CreateTopicRuleDestinationCommand(input);
    try {
        await iotClient.send(command);
        serverLogger_1.serverLogger.info(`IoT rule destination created successfully.`);
    }
    catch (error) {
        serverLogger_1.serverLogger.error(`Error creating IoT rule destination.`);
        throw error;
    }
};
exports.createRuleDestination = createRuleDestination;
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
const updateRuleDestination = async (arn, status) => {
    const iotClient = new client_iot_1.IoTClient({ region: "ap-south-1" });
    const input = {
        arn: arn,
        status: status, // required
    };
    const command = new client_iot_1.UpdateTopicRuleDestinationCommand(input);
    try {
        await iotClient.send(command);
        serverLogger_1.serverLogger.info(`IoT rule destination updated to ${status} successfully.`);
    }
    catch (error) {
        serverLogger_1.serverLogger.error(`Error updating IoT rule to ${status}`);
        throw error;
    }
};
exports.updateRuleDestination = updateRuleDestination;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC1pb3QtcnVsZS5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9jb250cm9sbGVycy9tcXR0L2N0cmwtaW90LXJ1bGUudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQUEsb0RBVzZCO0FBRTdCLHVFQUFvRTtBQUVwRTs7Ozs7Ozs7Ozs7Ozs7Ozs7R0FpQkc7QUFDSSxNQUFNLDJCQUEyQixHQUFHLEtBQUssRUFBRSxNQVNqRCxFQUFpQixFQUFFO0lBQ25CLE1BQU0sU0FBUyxHQUFHLElBQUksc0JBQVMsQ0FBQyxFQUFFLE1BQU0sRUFBRSxZQUFZLEVBQUUsQ0FBQyxDQUFDLENBQUMsbUNBQW1DO0lBQzlGLElBQUksTUFBZ0IsQ0FBQztJQUNyQixJQUFJLE1BQU0sQ0FBQyxRQUFRLEtBQUssS0FBSyxFQUFFO1FBQzlCLE1BQU0sR0FBRztZQUNSO2dCQUNDLFNBQVMsRUFBRTtvQkFDVixLQUFLLEVBQUUsTUFBTSxDQUFDLFdBQVc7b0JBQ3pCLE9BQU8sRUFBRSxNQUFNLENBQUMsT0FBTztvQkFDdkIsc0NBQXNDO29CQUN0QyxtQkFBbUI7aUJBQ25CO2FBQ0Q7U0FDRCxDQUFDO0tBQ0Y7U0FBTTtRQUNOLE1BQU0sR0FBRztZQUNSO2dCQUNDLElBQUksRUFBRTtvQkFDTCxlQUFlLEVBQUUsTUFBTSxDQUFDLGVBQWU7b0JBQ3ZDLEdBQUcsRUFBRSxNQUFNLENBQUMsR0FBRztvQkFDVixPQUFPLEVBQUU7d0JBQ2I7NEJBQ0MsR0FBRyxFQUFFLGNBQWM7NEJBQ25CLEtBQUssRUFBRSxrQkFBa0IsRUFBRSxXQUFXO3lCQUN0QztxQkFDRDtpQkFDRDthQUNEO1NBQ0QsQ0FBQztLQUNGO0lBQ0QsSUFBSSxXQUFXLEdBQUc7UUFDakIsR0FBRyxFQUFFLE1BQU0sQ0FBQyxHQUFHO1FBQ2YsV0FBVyxFQUFFLE1BQU0sQ0FBQyxXQUFXO1FBQy9CLE9BQU8sRUFBRSxNQUFNO1FBQ2YsWUFBWSxFQUFFLEtBQUs7UUFDbkIsZ0JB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