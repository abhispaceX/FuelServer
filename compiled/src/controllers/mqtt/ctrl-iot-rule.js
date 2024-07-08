"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateRuleDestination = exports.createRuleDestination = exports.deleteIoTRule = exports.getIoTRule = exports.updateIoTRule = exports.shadowUpdateIoTRule = exports.createIoTRuleWithHttpAction = void 0;
const client_iot_1 = require("@aws-sdk/client-iot");
const serverLogger_1 = require("../../core/utils/logger/serverLogger");
const errorHandler_1 = require("../../core/utils/errors/errorHandler");
let credentials;
if (process.env.NODE_ENV === 'production') {
    credentials = {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
    };
}
const iotClient = new client_iot_1.IoTClient({
    region: process.env.AWS_DEFAULT_REGION,
    credentials: credentials
});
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC1pb3QtcnVsZS5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9jb250cm9sbGVycy9tcXR0L2N0cmwtaW90LXJ1bGUudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQUEsb0RBVzZCO0FBRTdCLHVFQUFvRTtBQUNwRSx1RUFBK0U7QUFHL0UsSUFBSSxXQUE4QyxDQUFDO0FBRW5ELElBQUksT0FBTyxDQUFDLEdBQUcsQ0FBQyxRQUFRLEtBQUssWUFBWSxFQUFFLENBQUM7SUFDM0MsV0FBVyxHQUFHO1FBQ2IsV0FBVyxFQUFFLE9BQU8sQ0FBQyxHQUFHLENBQUMsaUJBQWlCLElBQUksRUFBRTtRQUNoRCxlQUFlLEVBQUUsT0FBTyxDQUFDLEdBQUcsQ0FBQyxxQkFBcUIsSUFBSSxFQUFFO0tBQ3hELENBQUM7QUFDSCxDQUFDO0FBRUQsTUFBTSxTQUFTLEdBQUcsSUFBSSxzQkFBUyxDQUFDO0lBQy9CLE1BQU0sRUFBRSxPQUFPLENBQUMsR0FBRyxDQUFDLGtCQUFrQjtJQUN0QyxXQUFXLEVBQUUsV0FBVztDQUN4QixDQUFDLENBQUM7QUFFSDs7Ozs7Ozs7Ozs7Ozs7Ozs7R0FpQkc7QUFDSSxNQUFNLDJCQUEyQixHQUFHLEtBQUssRUFBRSxNQVNqRCxFQUFpQixFQUFFO0lBQ25CLElBQUksTUFBZ0IsQ0FBQztJQUNyQixJQUFJLE1BQU0sQ0FBQyxRQUFRLEtBQUssS0FBSyxFQUFFLENBQUM7UUFDL0IsTUFBTSxHQUFHO1lBQ1I7Z0JBQ0MsU0FBUyxFQUFFO29CQUNWLEtBQUssRUFBRSxNQUFNLENBQUMsV0FBVztvQkFDekIsT0FBTyxFQUFFLE1BQU0sQ0FBQyxPQUFPO29CQUN2QixzQ0FBc0M7b0JBQ3RDLG1CQUFtQjtpQkFDbkI7YUFDRDtTQUNELENBQUM7SUFDSCxDQUFDO1NBQU0sQ0FBQztRQUNQLE1BQU0sR0FBRztZQUNSO2dCQUNDLElBQUksRUFBRTtvQkFDTCxlQUFlLEVBQUUsTUFBTSxDQUFDLGVBQWU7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