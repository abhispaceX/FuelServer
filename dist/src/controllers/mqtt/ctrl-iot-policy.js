"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.attachPolicyToDevice = exports.updatePolicy = exports.deletePolicy = exports.createPolicy = void 0;
const client_iot_1 = require("@aws-sdk/client-iot");
const serverLogger_1 = require("../../middleware/logger/serverLogger");
const errorHandler_1 = require("../../middleware/errors/errorHandler");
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
async function createPolicy(params) {
    // Initialize the IoT Client
    const iotClient = new client_iot_1.IoTClient({ region: "ap-south-1" }); // Provide options as necessary
    try {
        // Call the CreatePolicy API
        const { policyArn } = await iotClient.send(new client_iot_1.CreatePolicyCommand(params));
        return {
            policyName: params.policyName,
            policyArn: policyArn || "",
        };
    }
    catch (error) {
        //temp
        throw new errorHandler_1.ServerError(`An error occurred while creating the policy`, errorHandler_1.ErrorCodes.FAILED_TO_CREATE_IN_AWS, {}, error);
    }
}
exports.createPolicy = createPolicy;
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
async function deletePolicy(policyName) {
    // Initialize the IoT Client
    const iotClient = new client_iot_1.IoTClient({ region: "ap-south-1" }); // Provide options as necessary
    // Define parameters
    const params = {
        policyName,
    };
    try {
        // Call the DeletePolicy API
        await iotClient.send(new client_iot_1.DeletePolicyCommand(params));
        serverLogger_1.serverLogger.info(`Successfully deleted policy: ${policyName}`);
    }
    catch (error) {
        throw new errorHandler_1.ServerError(`An error occurred while deleting the policy`, errorHandler_1.ErrorCodes.FAILED_TO_DELETE_IN_AWS, {}, error);
    }
}
exports.deletePolicy = deletePolicy;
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
async function updatePolicy(params) {
    // Initialize the IoT Client
    const iotClient = new client_iot_1.IoTClient({ region: "ap-south-1" }); // Provide options as necessary
    // Define parameters for creating a new policy version
    const createParams = {
        ...params,
        policyDocument: params.newPolicyDocument,
    };
    try {
        // Create a new version of the policy
        const { policyVersionId } = await iotClient.send(new client_iot_1.CreatePolicyVersionCommand(createParams));
        // Optionally set the new version as the default version
        if (policyVersionId) {
            const setDefaultParams = {
                policyName: params.policyName,
                policyVersionId,
            };
            await iotClient.send(new client_iot_1.SetDefaultPolicyVersionCommand(setDefaultParams));
        }
        return {
            policyName: params.policyName,
            policyVersionId: policyVersionId || "",
        };
    }
    catch (error) {
        throw new errorHandler_1.ServerError(`An error occurred while updating the policy`, errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DATA_IN_AWS, {}, error);
    }
}
exports.updatePolicy = updatePolicy;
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
const attachPolicyToDevice = async (policyName, target) => {
    const iotClient = new client_iot_1.IoTClient({ region: "ap-south-1" }); // Replace with your desired region
    const attachPolicyParams = {
        policyName,
        target,
    };
    try {
        await iotClient.send(new client_iot_1.AttachPolicyCommand(attachPolicyParams));
        serverLogger_1.serverLogger.info(`Successfully attached policy ${policyName} to target ${target}`);
    }
    catch (error) {
        throw new errorHandler_1.ServerError(`An error occurred while attaching the policy`, errorHandler_1.ErrorCodes.FAILED_TO_ATTACH_IN_AWS, {}, error);
    }
};
exports.attachPolicyToDevice = attachPolicyToDevice;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC1pb3QtcG9saWN5LmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2NvbnRyb2xsZXJzL21xdHQvY3RybC1pb3QtcG9saWN5LnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUFBLG9EQVE2QjtBQUU3Qix1RUFBb0U7QUFDcEUsdUVBQStFO0FBRS9FOzs7Ozs7Ozs7Ozs7R0FZRztBQUNJLEtBQUssVUFBVSxZQUFZLENBQUMsTUFBc0Q7SUFDeEYsNEJBQTRCO0lBQzVCLE1BQU0sU0FBUyxHQUFHLElBQUksc0JBQVMsQ0FBQyxFQUFDLE1BQU0sRUFBRSxZQUFZLEVBQUMsQ0FBQyxDQUFDLENBQUMsK0JBQStCO0lBRXhGLElBQUksQ0FBQztRQUNKLDRCQUE0QjtRQUM1QixNQUFNLEVBQUUsU0FBUyxFQUFFLEdBQUcsTUFBTSxTQUFTLENBQUMsSUFBSSxDQUFDLElBQUksZ0NBQW1CLENBQUMsTUFBTSxDQUFDLENBQUMsQ0FBQztRQUM1RSxPQUFPO1lBQ04sVUFBVSxFQUFFLE1BQU0sQ0FBQyxVQUFVO1lBQzdCLFNBQVMsRUFBRSxTQUFTLElBQUksRUFBRTtTQUMxQixDQUFDO0lBQ0gsQ0FBQztJQUFDLE9BQU8sS0FBSyxFQUFFLENBQUM7UUFDaEIsTUFBTTtRQUNOLE1BQU0sSUFBSSwwQkFBVyxDQUFDLDZDQUE2QyxFQUFFLHlCQUFVLENBQUMsdUJBQXVCLEVBQUUsRUFBRSxFQUFFLEtBQUssQ0FBQyxDQUFDO0lBQ3JILENBQUM7QUFDRixDQUFDO0FBZkQsb0NBZUM7QUFFRDs7Ozs7Ozs7OztHQVVHO0FBQ0ksS0FBSyxVQUFVLFlBQVksQ0FBQyxVQUFrQjtJQUNwRCw0QkFBNEI7SUFDNUIsTUFBTSxTQUFTLEdBQUcsSUFBSSxzQkFBUyxDQUFDLEVBQUMsTUFBTSxFQUFFLFlBQVksRUFBQyxDQUFDLENBQUMsQ0FBQywrQkFBK0I7SUFFeEYsb0JBQW9CO0lBQ3BCLE1BQU0sTUFBTSxHQUFHO1FBQ2QsVUFBVTtLQUNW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