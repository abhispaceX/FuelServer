"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.attachPolicyToDevice = exports.updatePolicy = exports.deletePolicy = exports.createPolicy = void 0;
const client_iot_1 = require("@aws-sdk/client-iot");
const serverLogger_1 = require("../../middleware/logger/serverLogger");
const iotClient = new client_iot_1.IoTClient({});
/**
 * Create a new IoT Policy.
 *
 * @param {string} policyName - The name of the IoT Policy.
 * @param {string} policyDocument - The JSON string that describes the policy.
 * @returns {Promise<CreatePolicyResponse>} Returns a promise that resolves to an object containing the name and ARN of the newly created policy.
 * @throws {Error} Throws an error if policy creation fails.
 */
async function createPolicy(params) {
    // Initialize the IoT Client
    const iotClient = new client_iot_1.IoTClient({}); // Provide options as necessary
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
 * Delete an existing IoT Policy.
 *
 * @param {string} policyName - The name of the IoT Policy to delete.
 * @returns {Promise<void>} Returns a promise that resolves if the operation is successful, or throws an error otherwise.
 * @throws {Error} Throws an error if policy deletion fails.
 */
async function deletePolicy(policyName) {
    // Initialize the IoT Client
    const iotClient = new client_iot_1.IoTClient({}); // Provide options as necessary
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
 * Update an existing IoT Policy by creating a new version.
 *
 * @param {string} policyName - The name of the IoT Policy to update.
 * @param {string} newPolicyDocument - The new JSON string that describes the policy.
 * @param {boolean} setAsDefault - Whether to set the new version as the default version.
 * @returns {Promise<UpdatePolicyResponse>} Returns a promise that resolves to an object containing the name and version ID of the updated policy.
 * @throws {Error} Throws an error if policy updating fails.
 */
async function updatePolicy(params) {
    // Initialize the IoT Client
    const iotClient = new client_iot_1.IoTClient({}); // Provide options as necessary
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
 * Attach a policy to a device in AWS IoT
 *
 * @param {string} policyName - The name of the policy to attach.
 * @param {string} target - The target to which the policy is attached. For devices, this is usually the ARN of the IoT Thing certificate.
 * @throws {Error} Throws an error if attaching the policy fails.
 */
const attachPolicyToDevice = async (policyName, target) => {
    const iotClient = new client_iot_1.IoTClient({}); // Replace with your desired region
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RyLWlvdC1wb2xpY3kuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvY29udHJvbGxlcnMvbXF0dC9jdHItaW90LXBvbGljeS50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFBQSxvREFRNkI7QUFJN0IsdUVBQW9FO0FBRXBFLE1BQU0sU0FBUyxHQUFHLElBQUksc0JBQVMsQ0FBQyxFQUFFLENBQUMsQ0FBQztBQUVwQzs7Ozs7OztHQU9HO0FBQ0ksS0FBSyxVQUFVLFlBQVksQ0FBQyxNQUFzRDtJQUN4Riw0QkFBNEI7SUFDNUIsTUFBTSxTQUFTLEdBQUcsSUFBSSxzQkFBUyxDQUFDLEVBQUUsQ0FBQyxDQUFDLENBQUMsK0JBQStCO0lBRXBFLElBQUk7UUFDSCw0QkFBNEI7UUFDNUIsTUFBTSxFQUFFLFNBQVMsRUFBRSxHQUFHLE1BQU0sU0FBUyxDQUFDLElBQUksQ0FBQyxJQUFJLGdDQUFtQixDQUFDLE1BQU0sQ0FBQyxDQUFDLENBQUM7UUFDNUUsT0FBTztZQUNOLFVBQVUsRUFBRSxNQUFNLENBQUMsVUFBVTtZQUM3QixTQUFTLEVBQUUsU0FBUyxJQUFJLEVBQUU7U0FDMUIsQ0FBQztLQUNGO0lBQUMsT0FBTyxLQUFLLEVBQUU7UUFDZiwyQkFBWSxDQUFDLEtBQUssQ0FBQyw2Q0FBNkMsQ0FBQyxDQUFDO1FBQ2xFLE1BQUssQ0FBQyxLQUFLLENBQUMsQ0FBQTtLQUNaO0FBQ0YsQ0FBQztBQWZELG9DQWVDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLFlBQVksQ0FBQyxVQUFrQjtJQUNwRCw0QkFBNEI7SUFDNUIsTUFBTSxTQUFTLEdBQUcsSUFBSSxzQkFBUyxDQUFDLEVBQUUsQ0FBQyxDQUFDLENBQUMsK0JBQStCO0lBRXBFLG9CQUFvQjtJQUNwQixNQUFNLE1BQU0sR0FBRztRQUNkLFVBQVU7S0FDVixDQUFDO0lBRUYsSUFBSTtRQUNILDRCQUE0QjtRQUM1QixNQUFNLFNBQVMsQ0FBQyxJQUFJLENBQUMsSUFBSSxnQ0FBbUIsQ0FBQyxNQUFNLENBQUMsQ0FBQyxDQUFDO1FBQ3RELDJCQUFZLENBQUMsSUFBSSxDQUFDLGdDQUFnQyxVQUFVLEVBQUUsQ0FBQyxDQUFDO0tBQ2hFO0lBQUMsT0FBTyxLQUFLLEVBQUU7UUFDZiwyQkFBWSxDQUFDLEtBQUssQ0FBQyw2Q0FBNkMsQ0FBQyxDQUFDO1FBQ2xFLE1BQUssQ0FBQyxLQUFLLENBQUMsQ0FBQTtLQUNaO0FBQ0YsQ0FBQztBQWpCRCxvQ0FpQkM7QUFFRDs7Ozs7Ozs7R0FRRztBQUNJLEtBQUssVUFBVSxZQUFZLENBQUMsTUFBeUQ7SUFDM0YsNEJBQTRCO0lBQzVCLE1BQU0sU0FBUyxHQUFHLElBQUksc0JBQVMsQ0FBQyxFQUFFLENBQUMsQ0FBQyxDQUFDLCtCQUErQjtJQUNwRSxzREFBc0Q7SUFDdEQsTUFBTSxZQUFZLEdBQUc7UUFDcEIsR0FBRyxNQUFNO1FBQ1QsY0FBYyxFQUFFLE1BQU0sQ0FBQyxpQkFBaUI7S0FDeEMsQ0FBQztJQUVGLElBQUk7UUFDSCxxQ0FBcUM7UUFDckMsTUFBTSxFQUFFLGVBQWUsRUFBRSxHQUFHLE1BQU0sU0FBUyxDQUFDLElBQUksQ0FBQyxJQUFJLHVDQUEwQixDQUFDLFlBQVksQ0FBQyxDQUFDLENBQUM7UUFFL0Ysd0RBQXdEO1FBQ3hELElBQUksZUFBZSxFQUFFO1lBQ3BCLE1BQU0sZ0JBQWdCLEdBQUc7Z0JBQ3hCLFVBQVUsRUFBRSxNQUFNLENBQUMsVUFBVTtnQkFDN0IsZUFBZTthQUNmLENBQUM7WUFDRixNQUFNLFNBQVMsQ0FBQyxJQUFJLENBQUMsSUFBSSwyQ0FBOEIsQ0FBQyxnQkFBZ0IsQ0FBQyxDQUFDLENBQUM7U0FDM0U7UUFFRCxPQUFPO1lBQ04sVUFBVSxFQUFFLE1BQU0sQ0FBQyxVQUFVO1lBQzdCLGVBQWUsRUFBRSxlQUFlLElBQUksRUFBRTtTQUN0QyxDQUFDO0tBQ0Y7SUFBQyxPQUFPLEtBQUssRUFBRTtRQUNmLDJCQUFZLENBQUMsS0FBSyxDQUFDLDZDQUE2QyxDQUFDLENBQUM7UUFDbEUsTUFBSyxDQUFDLEtBQUssQ0FBQyxDQUFBO0tBQ1o7QUFDRixDQUFDO0FBOUJELG9DQThCQztBQUVEOzs7Ozs7R0FNRztBQUNJLE1BQU0sb0JBQW9CLEdBQUcsS0FBSyxFQUFFLFVBQWtCLEVBQUUsTUFBYyxFQUFpQixFQUFFO0lBQy9GLE1BQU0sU0FBUyxHQUFHLElBQUksc0JBQVMsQ0FBQyxFQUFFLENBQUMsQ0FBQyxDQUFDLG1DQUFtQztJQUV4RSxNQUFNLGtCQUFrQixHQUFHO1FBQzFCLFVBQVU7UUFDVixNQUFNO0tBQ04sQ0FBQztJQUVGLElBQUk7UUFDSCxNQUFNLFNBQVMsQ0FBQyxJQUFJLENBQUMsSUFBSSxnQ0FBbUIsQ0FBQyxrQkFBa0IsQ0FBQyxDQUFDLENBQUM7UUFDbEUsMkJBQVksQ0FBQyxJQUFJLENBQUMsZ0NBQWdDLFVBQVUsY0FBYyxNQUFNLEVBQUUsQ0FBQyxDQUFDO0tBQ3BGO0lBQUMsT0FBTyxLQUFLLEVBQUU7UUFDZiwyQkFBWSxDQUFDLEtBQUssQ0FBQyw4Q0FBOEMsQ0FBQyxDQUFDO1FBQ25FLE1BQUssQ0FBQyxLQUFLLENBQUMsQ0FBQTtLQUNaO0FBQ0YsQ0FBQyxDQUFDO0FBZlcsUUFBQSxvQkFBb0Isd0JBZS9CIn0=