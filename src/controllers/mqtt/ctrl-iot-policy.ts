import {
	AttachPolicyCommand,
	CreatePolicyCommand,
	CreatePolicyResponse,
	CreatePolicyVersionCommand,
	DeletePolicyCommand,
	IoTClient,
	SetDefaultPolicyVersionCommand,
} from "@aws-sdk/client-iot";

import { serverLogger } from "../../core/utils/logger/serverLogger";
import { ErrorCodes, ServerError } from "../../core/utils/errors/errorHandler";

/**
 * Asynchronously creates an IoT policy with the provided parameters.
 *
 * @function
 * @async
 * @name createPolicy
 * @param {Object} params - The parameters for creating an IoT policy.
 * @param {string} params.policyName - The name of the IoT policy to be created.
 * @param {string} params.policyDocument - The JSON policy document defining the policy's permissions.
 * @returns {Promise<CreatePolicyResponse>} Returns a promise that resolves to an object containing the name and ARN of the newly created policy.
 * @throws {Error} Throws an error if there's an issue creating the policy.
 *
 */
export async function createPolicy(params: { policyName: string; policyDocument: string }): Promise<CreatePolicyResponse> {
	// Initialize the IoT Client
	const iotClient = new IoTClient({ region: "ap-south-1" }); // Provide options as necessary

	try {
		// Call the CreatePolicy API
		const { policyArn } = await iotClient.send(new CreatePolicyCommand(params));
		return {
			policyName: params.policyName,
			policyArn: policyArn || "",
		};
	} catch (error) {
		//temp
		throw new ServerError(`An error occurred while creating the policy`, ErrorCodes.FAILED_TO_CREATE_IN_AWS, {}, error);
	}
}

/**
 * Deletes an existing AWS IoT policy with the specified name.
 *
 * @async
 * @function
 * @name deletePolicy
 * @param {string} policyName - The name of the IoT policy to be deleted.
 * @returns {Promise<void>} - Returns a promise that resolves if the operation is successful, or throws an error otherwise.
 * @throws {Error} Throws an error if there's an issue deleting the policy.
 *   Example: `Error: An error occurred while deleting the policy.`
 */
export async function deletePolicy(policyName: string): Promise<void> {
	// Initialize the IoT Client
	const iotClient = new IoTClient({ region: "ap-south-1" }); // Provide options as necessary

	// Define parameters
	const params = {
		policyName,
	};

	try {
		// Call the DeletePolicy API
		await iotClient.send(new DeletePolicyCommand(params));
		serverLogger.info(`Successfully deleted policy: ${policyName}`);
	} catch (error) {
		throw new ServerError(`An error occurred while deleting the policy`, ErrorCodes.FAILED_TO_DELETE_IN_AWS, {}, error);
	}
}

/**
 * Updates an existing AWS IoT policy with a new policy document version.
 *
 * @async
 * @function
 * @name updatePolicy
 * @param {string} policyName - The name of the IoT policy to be updated.
 * @param {string} newPolicyDocument - The new JSON string of policy document that describes the policy.
 * @returns {Promise<Object>} - Returns a promise that resolves to an object containing the name and version ID of the updated policy.
 * @throws {Error} Throws an error if there's an issue updating the policy.
 *   Example: `Error: An error occurred while updating the policy.`
 */
export async function updatePolicy(params: { policyName: string; newPolicyDocument: string }): Promise<Object> {
	// Initialize the IoT Client
	const iotClient = new IoTClient({ region: "ap-south-1" }); // Provide options as necessary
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
		throw new ServerError(`An error occurred while updating the policy`, ErrorCodes.FAILED_TO_UPDATE_DATA_IN_AWS, {}, error);
	}
}

/**
 * Attaches an AWS IoT policy to a device in AWS IoT.
 *
 * @async
 * @function
 * @name attachPolicyToDevice
 * @param {string} policyName - The name of the policy to be attached.
 * @param {string} target - The target (e.g., device) to which the policy should be attached. For devices, this is usually the ARN of the IoT Thing certificate.
 * @throws {Error} Throws an error if there's an issue attaching the policy.
 *   Example: `Error: An error occurred while attaching the policy.`
 */
export const attachPolicyToDevice = async (policyName: string, target: string): Promise<void> => {
	const iotClient = new IoTClient({ region: "ap-south-1" }); // Replace with your desired region

	const attachPolicyParams = {
		policyName,
		target,
	};

	try {
		await iotClient.send(new AttachPolicyCommand(attachPolicyParams));
		serverLogger.info(`Successfully attached policy ${policyName} to target ${target}`);
	} catch (error) {
		throw new ServerError(`An error occurred while attaching the policy`, ErrorCodes.FAILED_TO_ATTACH_IN_AWS, {}, error);
	}
};
