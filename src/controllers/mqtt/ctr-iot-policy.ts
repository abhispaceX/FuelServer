import {
	AttachPolicyCommand,
	CreatePolicyCommand,
	CreatePolicyResponse,
	CreatePolicyVersionCommand,
	DeletePolicyCommand,
	IoTClient,
	SetDefaultPolicyVersionCommand,
} from "@aws-sdk/client-iot";
import { CreateThingGroupResponse, CreateThingResponse, CreateThingTypeResponse } from "aws-sdk/clients/iot";

import { UpdatePolicyResponse } from "aws-sdk/clients/organizations";
import { serverLogger } from "../../middleware/logger/serverLogger";

const iotClient = new IoTClient({});

/**
 * Create a new IoT Policy.
 *
 * @param {string} policyName - The name of the IoT Policy.
 * @param {string} policyDocument - The JSON string that describes the policy.
 * @returns {Promise<CreatePolicyResponse>} Returns a promise that resolves to an object containing the name and ARN of the newly created policy.
 * @throws {Error} Throws an error if policy creation fails.
 */
export async function createPolicy(params: { policyName: string; policyDocument: string }): Promise<CreatePolicyResponse> {
	// Initialize the IoT Client
	const iotClient = new IoTClient({}); // Provide options as necessary

	try {
		// Call the CreatePolicy API
		const { policyArn } = await iotClient.send(new CreatePolicyCommand(params));
		return {
			policyName: params.policyName,
			policyArn: policyArn || "",
		};
	} catch (error) {
		serverLogger.error(`An error occurred while creating the policy: ${error.message}`);
		throw new Error(`Failed to create policy: ${error.message}`);
	}
}

/**
 * Delete an existing IoT Policy.
 *
 * @param {string} policyName - The name of the IoT Policy to delete.
 * @returns {Promise<void>} Returns a promise that resolves if the operation is successful, or throws an error otherwise.
 * @throws {Error} Throws an error if policy deletion fails.
 */
export async function deletePolicy(policyName: string): Promise<void> {
	// Initialize the IoT Client
	const iotClient = new IoTClient({}); // Provide options as necessary

	// Define parameters
	const params = {
		policyName,
	};

	try {
		// Call the DeletePolicy API
		await iotClient.send(new DeletePolicyCommand(params));
		serverLogger.info(`Successfully deleted policy: ${policyName}`);
	} catch (error) {
		serverLogger.error(`An error occurred while deleting the policy: ${error.message}`);
		throw new Error(`Failed to delete policy: ${error.message}`);
	}
}

/**
 * Update an existing IoT Policy by creating a new version.
 *
 * @param {string} policyName - The name of the IoT Policy to update.
 * @param {string} newPolicyDocument - The new JSON string that describes the policy.
 * @param {boolean} setAsDefault - Whether to set the new version as the default version.
 * @returns {Promise<UpdatePolicyResponse>} Returns a promise that resolves to an object containing the name and version ID of the updated policy.
 * @throws {Error} Throws an error if policy updating fails.
 */
export async function updatePolicy(params: { policyName: string; newPolicyDocument: string }): Promise<Object> {
	// Initialize the IoT Client
	const iotClient = new IoTClient({}); // Provide options as necessary
	// Define parameters for creating a new policy version
	const createParams = {
		...params,
		policyDocument: params.newPolicyDocument,
	};

	try {
		// Create a new version of the policy
		const { policyVersionId } = await iotClient.send(new CreatePolicyVersionCommand(createParams));

		// Optionally set the new version as the default version
		if (policyVersionId) {
			const setDefaultParams = {
				policyName: params.policyName,
				policyVersionId,
			};
			await iotClient.send(new SetDefaultPolicyVersionCommand(setDefaultParams));
		}

		return {
			policyName: params.policyName,
			policyVersionId: policyVersionId || "",
		};
	} catch (error) {
		serverLogger.error(`An error occurred while updating the policy: ${error.message}`);
		throw new Error(`Failed to update policy: ${error.message}`);
	}
}

/**
 * Attach a policy to a device in AWS IoT
 *
 * @param {string} policyName - The name of the policy to attach.
 * @param {string} target - The target to which the policy is attached. For devices, this is usually the ARN of the IoT Thing certificate.
 * @throws {Error} Throws an error if attaching the policy fails.
 */
export const attachPolicyToDevice = async (policyName: string, target: string): Promise<void> => {
	const iotClient = new IoTClient({}); // Replace with your desired region

	const attachPolicyParams = {
		policyName,
		target,
	};

	try {
		await iotClient.send(new AttachPolicyCommand(attachPolicyParams));
		serverLogger.info(`Successfully attached policy ${policyName} to target ${target}`);
	} catch (error) {
		serverLogger.error(`An error occurred while attaching the policy: ${error.message}`);
		throw new Error(`Failed to attach policy: ${error.message}`);
	}
};
