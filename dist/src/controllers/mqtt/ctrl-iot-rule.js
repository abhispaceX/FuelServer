"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateRuleDestination = exports.createRuleDestination = exports.deleteIoTRule = exports.getIoTRule = exports.updateIoTRule = exports.shadowUpdateIoTRule = exports.createIoTRuleWithHttpAction = void 0;
const client_iot_1 = require("@aws-sdk/client-iot");
const serverLogger_1 = require("../../core/utils/logger/serverLogger");
const errorHandler_1 = require("../../core/utils/errors/errorHandler");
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
        await iotClient.send(new client_iot_1.CreateTopicRuleCommand(createTopicRuleParams));
        serverLogger_1.serverLogger.info(`Successfully created rule ${params.ruleName}`);
    }
    catch (error) {
        //temps
        throw new errorHandler_1.ServerError("An error occurred while creating the rule", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_IN_AWS, {}, error);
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
        throw new errorHandler_1.ServerError("An error occurred while creating the IoT rule", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_IN_AWS, {}, error);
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
        throw new errorHandler_1.ServerError(`Error updating IoT rule '${ruleName}'`, errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DATA_IN_AWS, {}, error);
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
        throw new errorHandler_1.ServerError(`Error fetching IoT rule '${ruleName}'`, errorHandler_1.ErrorCodes.FAILED_TO_GET_DATA_FROM_AWS, {}, error);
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
        throw new errorHandler_1.ServerError(`Error deleting IoT rule '${ruleName}'`, errorHandler_1.ErrorCodes.FAILED_TO_DELETE_IN_AWS, {}, error);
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
        throw new errorHandler_1.ServerError(`Error creating IoT rule destination.`, errorHandler_1.ErrorCodes.FAILED_TO_CREATE_IN_AWS, {}, error);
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
        arn: arn, // required
        status: status, // required
    };
    const command = new client_iot_1.UpdateTopicRuleDestinationCommand(input);
    try {
        await iotClient.send(command);
        serverLogger_1.serverLogger.info(`IoT rule destination updated to ${status} successfully.`);
    }
    catch (error) {
        throw new errorHandler_1.ServerError(`Error creating IoT rule destination.`, errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DATA_IN_AWS, {}, error);
    }
};
exports.updateRuleDestination = updateRuleDestination;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC1pb3QtcnVsZS5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9jb250cm9sbGVycy9tcXR0L2N0cmwtaW90LXJ1bGUudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQUEsb0RBVzZCO0FBRTdCLHVFQUFvRTtBQUNwRSx1RUFBK0U7QUFFL0U7Ozs7Ozs7Ozs7Ozs7Ozs7O0dBaUJHO0FBQ0ksTUFBTSwyQkFBMkIsR0FBRyxLQUFLLEVBQUUsTUFTakQsRUFBaUIsRUFBRTtJQUNuQixNQUFNLFNBQVMsR0FBRyxJQUFJLHNCQUFTLENBQUMsRUFBRSxNQUFNLEVBQUUsWUFBWSxFQUFFLENBQUMsQ0FBQyxDQUFDLG1DQUFtQztJQUM5RixJQUFJLE1BQWdCLENBQUM7SUFDckIsSUFBSSxNQUFNLENBQUMsUUFBUSxLQUFLLEtBQUssRUFBRSxDQUFDO1FBQy9CLE1BQU0sR0FBRztZQUNSO2dCQUNDLFNBQVMsRUFBRTtvQkFDVixLQUFLLEVBQUUsTUFBTSxDQUFDLFdBQVc7b0JBQ3pCLE9BQU8sRUFBRSxNQUFNLENBQUMsT0FBTztvQkFDdkIsc0NBQXNDO29CQUN0QyxtQkFBbUI7aUJBQ25CO2FBQ0Q7U0FDRCxDQUFDO0lBQ0gsQ0FBQztTQUFNLENBQUM7UUFDUCxNQUFNLEdBQUc7WUFDUjtnQkFDQyxJQUFJLEVBQUU7b0JBQ0wsZUFBZSxFQUFFLE1BQU0sQ0FBQyxlQUFlO29CQUN2QyxHQUFHLEVBQUUsTUFBTSxDQUFDLEdBQUc7b0JBQ2YsT0FBTyxFQUFFO3dCQUNSOzRCQUNDLEdBQUcsRUFBRSxjQUFjLEVBQUUsV0FBVzs0QkFDaEMsS0FBSyxFQUFFLGtCQUFrQixFQUFFLFdBQVc7eUJBQ3RDO3FCQUNEO2lCQUNEO2FBQ0Q7U0FDRCxDQUFDO0lBQ0gsQ0FBQztJQUNELElBQUksV0FBVyxHQUFHO1FBQ2pCLEdBQUcsRUFBRSxNQUFNLENBQUMsR0FBRztRQUNmLFdBQVcsRUFBRSxNQUFNLENBQUMsV0FBVztRQUMvQixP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