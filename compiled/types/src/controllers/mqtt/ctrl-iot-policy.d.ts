import { CreatePolicyResponse } from "@aws-sdk/client-iot";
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
export declare function createPolicy(params: {
    policyName: string;
    policyDocument: string;
}): Promise<CreatePolicyResponse>;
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
export declare function deletePolicy(policyName: string): Promise<void>;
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
export declare function updatePolicy(params: {
    policyName: string;
    newPolicyDocument: string;
}): Promise<Object>;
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
export declare const attachPolicyToDevice: (policyName: string, target: string) => Promise<void>;
