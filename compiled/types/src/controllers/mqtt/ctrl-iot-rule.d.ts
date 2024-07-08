import { Action, TopicRule } from "@aws-sdk/client-iot";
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
export declare const createIoTRuleWithHttpAction: (params: {
    ruleType: string;
    ruleName: string;
    sql: string;
    url?: string;
    confirmationUrl?: string;
    description?: string;
    targetTopic?: string;
    roleArn: string;
}) => Promise<void>;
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
export declare const shadowUpdateIoTRule: (ruleName: string, thingName: string, httpEndpoint: string) => Promise<void>;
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
export declare const updateIoTRule: (ruleName: string, newSql: string, newActions: Action[]) => Promise<void>;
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
export declare const getIoTRule: (ruleName: string) => Promise<TopicRule | null>;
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
export declare const deleteIoTRule: (ruleName: string) => Promise<void>;
export declare const createRuleDestination: (confirmationUrl: string) => Promise<void>;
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
export declare const updateRuleDestination: (arn: string, status: "ENABLED" | "IN_PROGRESS" | "DISABLED" | "ERROR" | "DELETING") => Promise<void>;
