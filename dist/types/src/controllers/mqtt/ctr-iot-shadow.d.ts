/**
 * Fetch the shadow document for a given AWS IoT thing.
 *
 * @param {string} thingName - The name of the IoT thing whose shadow you want to fetch.
 * @returns {Promise<Record<string, any> | null>} - Returns the shadow document as a JavaScript object, or null if not found.
 */
export declare const getThingShadow: (thingName: string) => Promise<Record<string, any> | null>;
/**
 * Fetch a retained message for a given topic.
 *
 * @param {string} topic - The MQTT topic for which to fetch the retained message.
 * @returns {Promise<Object | null>} - Returns the retained message as a string, or null if not found.
 */
export declare const getRetainedMessage: (topic: string) => Promise<Object | null>;
/**
 * Publish a message to a specific MQTT topic.
 *
 * @param {string} topic - The MQTT topic to which to publish the message.
 * @param {string} message - The message to publish.
 * @param {object} options - Additional publish options.
 * @returns {Promise<void>} - A Promise that resolves if the message was successfully published.
 */
export declare const publishMessage: (topic: string, message: string, options?: {
    qos?: number;
    retain?: boolean;
    userProperties?: string;
    contentType?: string;
    responseTopic?: string;
    correlationData?: string;
    messageExpiry?: number;
}) => Promise<void>;
/**
 * Publishes a message to all things within a specific AWS IoT Thing Group.
 *
 * @param {string} groupName - The name of the Thing Group.
 * @param {string} topic - The MQTT topic to publish to.
 * @param {string} message - The message to publish.
 * @param {string} region - The AWS region.
 * @returns {Promise<void>}
 */
export declare const publishToThingsInGroup: (groupName: string, topic: string, message: string) => Promise<void>;
