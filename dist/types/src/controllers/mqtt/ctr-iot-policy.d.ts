import { CreatePolicyResponse } from "@aws-sdk/client-iot";
/**
 * Create a new IoT Policy.
 *
 * @param {string} policyName - The name of the IoT Policy.
 * @param {string} policyDocument - The JSON string that describes the policy.
 * @returns {Promise<CreatePolicyResponse>} Returns a promise that resolves to an object containing the name and ARN of the newly created policy.
 * @throws {Error} Throws an error if policy creation fails.
 */
export declare function createPolicy(params: {
    policyName: string;
    policyDocument: string;
}): Promise<CreatePolicyResponse>;
/**
 * Delete an existing IoT Policy.
 *
 * @param {string} policyName - The name of the IoT Policy to delete.
 * @returns {Promise<void>} Returns a promise that resolves if the operation is successful, or throws an error otherwise.
 * @throws {Error} Throws an error if policy deletion fails.
 */
export declare function deletePolicy(policyName: string): Promise<void>;
/**
 * Update an existing IoT Policy by creating a new version.
 *
 * @param {string} policyName - The name of the IoT Policy to update.
 * @param {string} newPolicyDocument - The new JSON string that describes the policy.
 * @param {boolean} setAsDefault - Whether to set the new version as the default version.
 * @returns {Promise<UpdatePolicyResponse>} Returns a promise that resolves to an object containing the name and version ID of the updated policy.
 * @throws {Error} Throws an error if policy updating fails.
 */
export declare function updatePolicy(params: {
    policyName: string;
    newPolicyDocument: string;
}): Promise<Object>;
/**
 * Attach a policy to a device in AWS IoT
 *
 * @param {string} policyName - The name of the policy to attach.
 * @param {string} target - The target to which the policy is attached. For devices, this is usually the ARN of the IoT Thing certificate.
 * @throws {Error} Throws an error if attaching the policy fails.
 */
export declare const attachPolicyToDevice: (policyName: string, target: string) => Promise<void>;
