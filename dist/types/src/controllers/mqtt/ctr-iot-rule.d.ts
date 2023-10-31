import { Action, TopicRule } from "@aws-sdk/client-iot";
/**
 * Create a new IoT rule in AWS IoT that triggers an HTTP endpoint
 *
 * @param {string} ruleName - The name of the rule.
 * @param {string} sql - The SQL statement used to query the message topic.
 * @param {string} url - The custom URL to call when the rule is triggered.
 * @param {string} description - The description of the rule to be triggered.
 * @throws {Error} Throws an error if rule creation fails.
 */
export declare const createIoTRuleWithHttpAction: (params: {
    ruleType: string;
    ruleName: string;
    sql: string;
    url?: string;
    description?: string;
    targetTopic?: string;
    roleArn: string;
}) => Promise<void>;
/**
 * Create an IoT rule to make an HTTP request when the shadow of a specified Thing is updated.
 *
 * @param {string} ruleName - The name of the rule.
 * @param {string} thingName - The name of the Thing.
 * @param {string} httpEndpoint - The HTTP endpoint to call.
 * @returns {Promise<void>} - A Promise that resolves when the rule is successfully created.
 */
export declare const shadowUpdateIoTRule: (ruleName: string, thingName: string, httpEndpoint: string) => Promise<void>;
/**
 * Update an AWS IoT rule
 *
 * @param {string} ruleName - Name of the IoT rule to update
 * @param {string} newSql - New SQL query for the rule
 * @param {Action[]} newActions - Array of new actions to take when the rule triggers
 * @returns {Promise<void>}
 */
export declare const updateIoTRule: (ruleName: string, newSql: string, newActions: Action[]) => Promise<void>;
/**
 * Fetch an existing AWS IoT rule
 *
 * @param {string} ruleName - Name of the IoT rule to fetch
 * @returns {Promise<TopicRule>}
 */
export declare const getIoTRule: (ruleName: string) => Promise<TopicRule | null>;
/**
 * Delete an existing AWS IoT rule
 *
 * @param {string} ruleName - Name of the IoT rule to delete
 * @returns {Promise<void>}
 */
export declare const deleteIoTRule: (ruleName: string) => Promise<void>;
