"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.attachPolicyToDevice = exports.updatePolicy = exports.deletePolicy = exports.createPolicy = void 0;
const client_iot_1 = require("@aws-sdk/client-iot");
const serverLogger_1 = require("../../core/utils/logger/serverLogger");
const errorHandler_1 = require("../../core/utils/errors/errorHandler");
let credentials;
if (process.env.NODE_ENV === 'production') {
    credentials = {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
    };
}
const iotClient = new client_iot_1.IoTClient({
    region: process.env.AWS_DEFAULT_REGION,
    credentials: credentials
});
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC1pb3QtcG9saWN5LmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2NvbnRyb2xsZXJzL21xdHQvY3RybC1pb3QtcG9saWN5LnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUFBLG9EQVE2QjtBQUU3Qix1RUFBb0U7QUFDcEUsdUVBQStFO0FBRy9FLElBQUksV0FBOEMsQ0FBQztBQUVuRCxJQUFJLE9BQU8sQ0FBQyxHQUFHLENBQUMsUUFBUSxLQUFLLFlBQVksRUFBRSxDQUFDO0lBQzNDLFdBQVcsR0FBRztRQUNiLFdBQVcsRUFBRSxPQUFPLENBQUMsR0FBRyxDQUFDLGlCQUFpQixJQUFJLEVBQUU7UUFDaEQsZUFBZSxFQUFFLE9BQU8sQ0FBQyxHQUFHLENBQUMscUJBQXFCLElBQUksRUFBRTtLQUN4RCxDQUFDO0FBQ0gsQ0FBQztBQUVELE1BQU0sU0FBUyxHQUFHLElBQUksc0JBQVMsQ0FBQztJQUMvQixNQUFNLEVBQUUsT0FBTyxDQUFDLEdBQUcsQ0FBQyxrQkFBa0I7SUFDdEMsV0FBVyxFQUFFLFdBQVc7Q0FDeEIsQ0FBQyxDQUFDO0FBRUg7Ozs7Ozs7Ozs7OztHQVlHO0FBQ0ksS0FBSyxVQUFVLFlBQVksQ0FBQyxNQUFzRDtJQUN4Riw0QkFBNEI7SUFDNUIsSUFBSSxDQUFDO1FBQ0osNEJBQTRCO1FBQzVCLE1BQU0sRUFBRSxTQUFTLEVBQUUsR0FBRyxNQUFNLFNBQVMsQ0FBQyxJQUFJLENBQUMsSUFBSSxnQ0FBbUIsQ0FBQyxNQUFNLENBQUMsQ0FBQyxDQUFDO1FBQzVFLE9BQU87WUFDTixVQUFVLEVBQUUsTUFBTSxDQUFDLFVBQVU7WUFDN0IsU0FBUyxFQUFFLFNBQVMsSUFBSSxFQUFFO1NBQzFCLENBQUM7SUFDSCxDQUFDO0lBQUMsT0FBTyxLQUFLLEVBQUUsQ0FBQztRQUNoQixNQUFNO1FBQ04sTUFBTSxJQUFJLDBCQUFXLENBQUMsNkNBQTZDLEVBQUUseUJBQVUsQ0FBQyx1QkFBdUIsRUFBRSxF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