"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteIoTRule = exports.getIoTRule = exports.updateIoTRule = exports.shadowUpdateIoTRule = exports.createIoTRuleWithHttpAction = void 0;
const client_iot_1 = require("@aws-sdk/client-iot");
const serverLogger_1 = require("../../middleware/logger/serverLogger");
/**
 * Create a new IoT rule in AWS IoT that triggers an HTTP endpoint
 *
 * @param {string} ruleName - The name of the rule.
 * @param {string} sql - The SQL statement used to query the message topic.
 * @param {string} url - The custom URL to call when the rule is triggered.
 * @param {string} description - The description of the rule to be triggered.
 * @throws {Error} Throws an error if rule creation fails.
 */
const createIoTRuleWithHttpAction = async (params) => {
    const iotClient = new client_iot_1.IoTClient({}); // Replace with your desired region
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
                    url: params.url,
                    // auth: {
                    //   sigv4: {
                    //     roleName: "yourIAMRoleName",
                    //     service: "iotdata"
                    //   }
                    // }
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
        throw (error);
    }
};
exports.createIoTRuleWithHttpAction = createIoTRuleWithHttpAction;
/**
 * Create an IoT rule to make an HTTP request when the shadow of a specified Thing is updated.
 *
 * @param {string} ruleName - The name of the rule.
 * @param {string} thingName - The name of the Thing.
 * @param {string} httpEndpoint - The HTTP endpoint to call.
 * @returns {Promise<void>} - A Promise that resolves when the rule is successfully created.
 */
const shadowUpdateIoTRule = async (ruleName, thingName, httpEndpoint) => {
    const iotClient = new client_iot_1.IoTClient({}); // Replace with your region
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
        throw (error);
    }
};
exports.shadowUpdateIoTRule = shadowUpdateIoTRule;
/**
 * Update an AWS IoT rule
 *
 * @param {string} ruleName - Name of the IoT rule to update
 * @param {string} newSql - New SQL query for the rule
 * @param {Action[]} newActions - Array of new actions to take when the rule triggers
 * @returns {Promise<void>}
 */
const updateIoTRule = async (ruleName, newSql, newActions) => {
    const iotClient = new client_iot_1.IoTClient({}); // replace 'your-region' with your AWS region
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
        throw (error);
    }
};
exports.updateIoTRule = updateIoTRule;
/**
 * Fetch an existing AWS IoT rule
 *
 * @param {string} ruleName - Name of the IoT rule to fetch
 * @returns {Promise<TopicRule>}
 */
const getIoTRule = async (ruleName) => {
    const iotClient = new client_iot_1.IoTClient({}); // replace 'your-region' with your AWS region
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
        throw (error);
    }
};
exports.getIoTRule = getIoTRule;
/**
 * Delete an existing AWS IoT rule
 *
 * @param {string} ruleName - Name of the IoT rule to delete
 * @returns {Promise<void>}
 */
const deleteIoTRule = async (ruleName) => {
    const iotClient = new client_iot_1.IoTClient({}); // replace 'your-region' with your AWS region
    const command = new client_iot_1.DeleteTopicRuleCommand({ ruleName });
    try {
        await iotClient.send(command);
        serverLogger_1.serverLogger.info(`IoT rule '${ruleName}' deleted successfully.`);
    }
    catch (error) {
        serverLogger_1.serverLogger.error(`Error deleting IoT rule '${ruleName}'`);
        throw (error);
    }
};
exports.deleteIoTRule = deleteIoTRule;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RyLWlvdC1ydWxlLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2NvbnRyb2xsZXJzL21xdHQvY3RyLWlvdC1ydWxlLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUFBLG9EQVM2QjtBQUU3Qix1RUFBb0U7QUFFcEU7Ozs7Ozs7O0dBUUc7QUFDSSxNQUFNLDJCQUEyQixHQUFHLEtBQUssRUFBRSxNQVFqRCxFQUNnQixFQUFFO0lBQ2xCLE1BQU0sU0FBUyxHQUFHLElBQUksc0JBQVMsQ0FBQyxFQUFFLENBQUMsQ0FBQyxDQUFDLG1DQUFtQztJQUN4RSxJQUFJLE1BQWdCLENBQUM7SUFDckIsSUFBSSxNQUFNLENBQUMsUUFBUSxLQUFLLEtBQUssRUFBRTtRQUM5QixNQUFNLEdBQUc7WUFDUjtnQkFDQyxTQUFTLEVBQUU7b0JBQ1YsS0FBSyxFQUFFLE1BQU0sQ0FBQyxXQUFXO29CQUN6QixPQUFPLEVBQUUsTUFBTSxDQUFDLE9BQU87b0JBQ3ZCLHNDQUFzQztvQkFDdEMsbUJBQW1CO2lCQUNuQjthQUNEO1NBQ0QsQ0FBQztLQUNGO1NBQU07UUFDTixNQUFNLEdBQUc7WUFDUjtnQkFDQyxJQUFJLEVBQUU7b0JBQ0wsR0FBRyxFQUFFLE1BQU0sQ0FBQyxHQUFHO29CQUNmLFVBQVU7b0JBQ1YsYUFBYTtvQkFDYixtQ0FBbUM7b0JBQ25DLHlCQUF5QjtvQkFDekIsTUFBTTtvQkFDTixJQUFJO2lCQUNKO2FBQ0Q7U0FDRCxDQUFDO0tBQ0Y7SUFDRCxJQUFJLFdBQVcsR0FBRztRQUNqQixHQUFHLEVBQUUsTUFBTSxDQUFDLEdBQUc7UUFDZixXQUFXLEVBQUUsTUFBTSxDQUFDLFdBQVc7UUFDL0IsT0FBTyxFQUFFLE1BQU07UUFDZixZQUFZLEVBQUUsS0FBSztRQUNuQixnQkFBZ0IsRUFBRSxZQUFZO0tBQzlCLENBQUM7SUFDRixNQUFNLHFCQUFxQixHQUFHO1FBQzdCLFFBQVEsRUFBRSxNQUFNLENBQUMsUUFBUTtRQUN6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