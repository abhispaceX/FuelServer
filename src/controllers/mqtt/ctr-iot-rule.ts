import { Action, CreateTopicRuleCommand, CreateTopicRuleCommandInput, DeleteTopicRuleCommand, GetTopicRuleCommand, IoTClient, ReplaceTopicRuleCommand, TopicRule } from "@aws-sdk/client-iot";

/**
 * Create a new IoT rule in AWS IoT that triggers an HTTP endpoint
 *
 * @param {string} ruleName - The name of the rule.
 * @param {string} sql - The SQL statement used to query the message topic.
 * @param {string} url - The custom URL to call when the rule is triggered.
 * @param {string} description - The description of the rule to be triggered.
 * @throws {Error} Throws an error if rule creation fails.
 */
export const createIoTRuleWithHttpAction = async (
	ruleType: string = "url",
	ruleName: string,
	sql: string,
	url?: string,
	description?: string,
	targetTopic?: string
): Promise<void> => {
	const iotClient = new IoTClient({}); // Replace with your desired region
	let action;
	let rulePayload = {
		sql,
		description: description,
		actions: action,
		ruleDisabled: false,
		awsIotSqlVersion: "2016-03-23",
	};
	if (ruleType !== "url") {
		action = [
			{
				republish: {
					topic: targetTopic,
					// You can also specify QoS (optional)
					// qos: 0 // 0 or 1
				},
			},
		];
	} else {
		action = [
			{
				http: {
					url,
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

	const createTopicRuleParams = {
		ruleName,
		topicRulePayload: rulePayload,
	};
	try {
		await iotClient.send(new CreateTopicRuleCommand(createTopicRuleParams));
		console.log(`Successfully created rule ${ruleName}`);
	} catch (error) {
		console.error(`An error occurred while creating the rule: ${error.message}`);
		throw new Error(`Failed to create rule: ${error.message}`);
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
const shadowUpdateIoTRule = async (
	ruleName: string,
	thingName: string,
	httpEndpoint: string,
  ): Promise<void> => {
	const iotClient = new IoTClient({}); // Replace with your region
	
	const topicRulePayload: CreateTopicRuleCommandInput['topicRulePayload'] = {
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
	  console.log('IoT Rule successfully created:', data);
	} catch (error) {
	  console.error(`An error occurred while creating the IoT rule: ${error}`);
	  throw new Error(`Unable to create IoT rule: ${error.message}`);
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
	const iotClient = new IoTClient({ region: "your-region" }); // replace 'your-region' with your AWS region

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
		console.log(`IoT rule '${ruleName}' updated successfully.`);
	} catch (error) {
		console.error(`Error updating IoT rule '${ruleName}':`, error);
		throw new Error(`Unable to update IoT rule: ${error.message}`);
	}
};

/**
 * Fetch an existing AWS IoT rule
 *
 * @param {string} ruleName - Name of the IoT rule to fetch
 * @returns {Promise<TopicRule>}
 */
const getIoTRule = async (ruleName: string): Promise<TopicRule | null> => {
	const iotClient = new IoTClient({ region: "your-region" }); // replace 'your-region' with your AWS region
	const command = new GetTopicRuleCommand({ ruleName });

	try {
		const response = await iotClient.send(command);
		console.log(`Successfully fetched rule: ${ruleName}`);
		if (response && response.rule) {
			console.log(`Successfully fetched rule: ${ruleName}`);
			return response.rule;
		} else {
			console.warn(`Rule '${ruleName}' not found or undefined.`);
			return null;
		}
	} catch (error) {
		console.error(`Error fetching IoT rule '${ruleName}':`, error);
		throw new Error(`Unable to fetch IoT rule: ${error.message}`);
	}
};

/**
 * Delete an existing AWS IoT rule
 *
 * @param {string} ruleName - Name of the IoT rule to delete
 * @returns {Promise<void>}
 */
const deleteIoTRule = async (ruleName: string): Promise<void> => {
	const iotClient = new IoTClient({ region: "your-region" }); // replace 'your-region' with your AWS region
	const command = new DeleteTopicRuleCommand({ ruleName });

	try {
		await iotClient.send(command);
		console.log(`IoT rule '${ruleName}' deleted successfully.`);
	} catch (error) {
		console.error(`Error deleting IoT rule '${ruleName}':`, error);
		throw new Error(`Unable to delete IoT rule: ${error.message}`);
	}
};
