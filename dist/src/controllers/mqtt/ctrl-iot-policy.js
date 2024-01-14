"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.attachPolicyToDevice = exports.updatePolicy = exports.deletePolicy = exports.createPolicy = void 0;
const client_iot_1 = require("@aws-sdk/client-iot");
const serverLogger_1 = require("../../middleware/logger/serverLogger");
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
        serverLogger_1.serverLogger.error(`An error occurred while creating the policy`);
        throw (error);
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
        serverLogger_1.serverLogger.error(`An error occurred while deleting the policy`);
        throw (error);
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
        serverLogger_1.serverLogger.error(`An error occurred while updating the policy`);
        throw (error);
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
        serverLogger_1.serverLogger.error(`An error occurred while attaching the policy`);
        throw (error);
    }
};
exports.attachPolicyToDevice = attachPolicyToDevice;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC1pb3QtcG9saWN5LmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2NvbnRyb2xsZXJzL21xdHQvY3RybC1pb3QtcG9saWN5LnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUFBLG9EQVE2QjtBQUU3Qix1RUFBb0U7QUFFcEU7Ozs7Ozs7Ozs7OztHQVlHO0FBQ0ksS0FBSyxVQUFVLFlBQVksQ0FBQyxNQUFzRDtJQUN4Riw0QkFBNEI7SUFDNUIsTUFBTSxTQUFTLEdBQUcsSUFBSSxzQkFBUyxDQUFDLEVBQUMsTUFBTSxFQUFFLFlBQVksRUFBQyxDQUFDLENBQUMsQ0FBQywrQkFBK0I7SUFFeEYsSUFBSTtRQUNILDRCQUE0QjtRQUM1QixNQUFNLEVBQUUsU0FBUyxFQUFFLEdBQUcsTUFBTSxTQUFTLENBQUMsSUFBSSxDQUFDLElBQUksZ0NBQW1CLENBQUMsTUFBTSxDQUFDLENBQUMsQ0FBQztRQUM1RSxPQUFPO1lBQ04sVUFBVSxFQUFFLE1BQU0sQ0FBQyxVQUFVO1lBQzdCLFNBQVMsRUFBRSxTQUFTLElBQUksRUFBRTtTQUMxQixDQUFDO0tBQ0Y7SUFBQyxPQUFPLEtBQUssRUFBRTtRQUNmLDJCQUFZLENBQUMsS0FBSyxDQUFDLDZDQUE2QyxDQUFDLENBQUM7UUFDbEUsTUFBSyxDQUFDLEtBQUssQ0FBQyxDQUFBO0tBQ1o7QUFDRixDQUFDO0FBZkQsb0NBZUM7QUFFRDs7Ozs7Ozs7OztHQVVHO0FBQ0ksS0FBSyxVQUFVLFlBQVksQ0FBQyxVQUFrQjtJQUNwRCw0QkFBNEI7SUFDNUIsTUFBTSxTQUFTLEdBQUcsSUFBSSxzQkFBUyxDQUFDLEVBQUMsTUFBTSxFQUFFLFlBQVksRUFBQyxDQUFDLENBQUMsQ0FBQywrQkFBK0I7SUFFeEYsb0JBQW9CO0lBQ3BCLE1BQU0sTUFBTSxHQUFHO1FBQ2QsVUFBVTtLQUNWLENBQUM7SUFFRixJQUFJO1FBQ0gsNEJBQTRCO1FBQzVCLE1BQU0sU0FBUyxDQUFDLElBQUksQ0FBQyxJQUFJLGdDQUFtQixDQUFDLE1BQU0sQ0FBQyxDQUFDLENBQUM7UUFDdEQsMkJBQVksQ0FBQyxJQUFJLENBQUMsZ0NBQWdDLFVBQVUsRUFBRSxDQUFDLENBQUM7S0FDaEU7SUFBQyxPQUFPLEtBQUssRUFBRTtRQUNmLDJCQUFZLENBQUMsS0FBSyxDQUFDLDZDQUE2QyxDQUFDLENBQUM7UUFDbEUsTUFBSyxDQUFDLEtBQUssQ0FBQyxDQUFBO0tBQ1o7QUFDRixDQUFDO0FBakJELG9DQWlCQztBQUVEOzs7Ozs7Ozs7OztHQVdHO0FBQ0ksS0FBSyxVQUFVLFlBQVksQ0FBQyxNQUF5RDtJQUMzRiw0QkFBNEI7SUFDNUIsTUFBTSxTQUFTLEdBQUcsSUFBSSxzQkFBUyxDQUFDLEVBQUMsTUFBTSxFQUFFLFlBQVksRUFBQyxDQUFDLENBQUMsQ0FBQywrQkFBK0I7SUFDeEYsc0RBQXNEO0lBQ3RELE1BQU0sWUFBWSxHQUFHO1FBQ3BCLEdBQUcsTUFBTTtRQUNULGNBQWMsRUFBRSxNQUFNLENBQUMsaUJBQWlCO0tBQ3hDLENBQUM7SUFFRixJQUFJO1FBQ0gscUNBQXFDO1FBQ3JDLE1BQU0sRUFBRSxlQUFlLEVBQUUsR0FBRyxNQUFNLFNBQVMsQ0FBQyxJQUFJLENBQUMsSUFBSSx1Q0FBMEIsQ0FBQyxZQUFZLENBQUMsQ0FBQyxDQUFDO1FBRS9GLHdEQUF3RDtRQUN4RCxJQUFJLGVBQWUsRUFBRTtZQUNwQixNQUFNLGdCQUFnQixHQUFHO2dCQUN4QixVQUFVLEVBQUUsTUFBTSxDQUFDLFVBQVU7Z0JBQzdCLGVBQWU7YUFDZixDQUFDO1lBQ0YsTUFBTSxTQUFTLENBQUMsSUFBSSxDQUFDLElBQUksMkNBQThCLENBQUMsZ0JBQWdCLENBQUMsQ0FBQyxDQUFDO1NBQzNFO1FBRUQsT0FBTztZQUNOLFVBQVUsRUFBRSxNQUFNLENBQUMsVUFBVTtZQUM3QixlQUFlLEVBQUUsZUFBZSxJQUFJLEVBQUU7U0FDdEMsQ0FBQztLQUNGO0lBQUMsT0FBTyxLQUFLLEVBQUU7UUFDZiwyQkFBWSxDQUFDLEtBQUssQ0FBQyw2Q0FBNkMsQ0FBQyxDQUFDO1FBQ2xFLE1BQUssQ0FBQyxLQUFLLENBQUMsQ0FBQTtLQUNaO0FBQ0YsQ0FBQztBQTlCRCxvQ0E4QkM7QUFFRDs7Ozs7Ozs7OztHQVVHO0FBQ0ksTUFBTSxvQkFBb0IsR0FBRyxLQUFLLEVBQUUsVUFBa0IsRUFBRSxNQUFjLEVBQWlCLEVBQUU7SUFDL0YsTUFBTSxTQUFTLEdBQUcsSUFBSSxzQkFBUyxDQUFDLEVBQUMsTUFBTSxFQUFFLFlBQVksRUFBQyxDQUFDLENBQUMsQ0FBQyxtQ0FBbUM7SUFFNUYsTUFBTSxrQkFBa0IsR0FBRztRQUMxQixVQUFVO1FBQ1YsTUFBTTtLQUNOLENBQUM7SUFFRixJQUFJO1FBQ0gsTUFBTSxTQUFTLENBQUMsSUFBSSxDQUFDLElBQUksZ0NBQW1CLENBQUMsa0JBQWtCLENBQUMsQ0FBQyxDQUFDO1FBQ2xFLDJCQUFZLENBQUMsSUFBSSxDQUFDLGdDQUFnQyxVQUFVLGNBQWMsTUFBTSxFQUFFLENBQUMsQ0FBQztLQUNwRjtJQUFDLE9BQU8sS0FBSyxFQUFFO1FBQ2YsMkJBQVksQ0FBQyxLQUFLLENBQUMsOENBQThDLENBQUMsQ0FBQztRQUNuRSxNQUFLLENBQUMsS0FBSyxDQUFDLENBQUE7S0FDWjtBQUNGLENBQUMsQ0FBQztBQWZXLFFBQUEsb0JBQW9CLHdCQWUvQiJ9