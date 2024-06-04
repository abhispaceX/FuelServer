"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.listThingGroupsForThing = exports.attachThingPrincipal = exports.updateCertificate = exports.listCertificates = exports.registerCertificate = exports.deleteCertificate = exports.createCertificate = exports.listThingsInThingGroup = exports.addThingToThingGroup = exports.updateDynamicThingGroup = exports.createDynamicThingGroup = exports.listThingGroups = exports.deleteThingGroup = exports.updateThingGroup = exports.createThingGroup = exports.listThingTypes = exports.deleteThingType = exports.createThingType = exports.listThings = exports.deleteThing = exports.updateThing = exports.createThing = void 0;
const client_iot_1 = require("@aws-sdk/client-iot");
const serverLogger_1 = require("../../middleware/logger/serverLogger");
const errorHandler_1 = require("../../middleware/errors/errorHandler");
/**
 * Creates a new IoT Thing in AWS IoT.
 *
 * @function
 * @name createThing
 * @param {Object} params - Parameters for creating the Thing.
 * @param {string} params.thingName - The name of the IoT Thing to create.
 * @param {string} [params.thingTypeName] - he name of the Thing Type to associate with the new Thing (Optional).
 * @param {Object.<string, string>} [params.attributes] - Custom attributes to be added to the new Thing (Optional).
 * @returns {Promise<CreateThingResponse>} Returns a promise that resolves to an object containing the ARN and the name of the newly created Thing.
 * @throws {Error} Throws an error if the Thing creation fails.
 */
async function createThing(params) {
    const iotClient = new client_iot_1.IoTClient({ region: "ap-south-1" }); // Provide options as necessary
    try {
        const { thingArn, thingName } = await iotClient.send(new client_iot_1.CreateThingCommand(params));
        return {
            thingArn: thingArn || "",
            thingName: thingName,
        };
    }
    catch (error) {
        throw new errorHandler_1.ServerError("An error occurred while creating the Thing", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_IN_AWS, {}, error);
    }
}
exports.createThing = createThing;
/**
 * Updates an existing IoT Thing.
 *
 * @function
 * @name updateThing
 * @param {Object} params - Parameters for updating the Thing.
 * @param {string} params.thingName - Name of the Thing to be updated.
 * @param {string} [params.thingTypeName] - The name of the Thing Type to associate with the existing Thing (Optional).
 * @param {Object.<string, string>} [params.attributes] - Updated attributes associated with the Thing.
 * @param {number} [params.expectedVersion] - The expected version of the Thing record (Optional).
 * @param {boolean} [params.removeThingType] - Flag to indicate whether to remove the Thing type.
 * @returns {Promise<void>} A Promise that resolves when the Thing is successfully updated.
 * @throws {Error} Throws error if there is an issue while updating the thing.
 */
async function updateThing(params) {
    const iotClient = new client_iot_1.IoTClient({ region: "ap-south-1" }); // Provide options as necessary
    const _params = {
        ...params,
        attributePayload: {
            attributes: params?.attributes,
        },
    };
    try {
        await iotClient.send(new client_iot_1.UpdateThingCommand(_params));
        serverLogger_1.serverLogger.info(`Successfully updated Thing ${params.thingName}`);
    }
    catch (error) {
        throw new errorHandler_1.ServerError("An error occurred while updating the Thing", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DATA_IN_AWS, {}, error);
    }
}
exports.updateThing = updateThing;
/**
 * Deletes an existing IoT Thing in AWS IoT.
 *
 * @function
 * @name deleteThing
 * @param {Object} params - Parameters for deleting the Thing.
 * @param {string} params.thingName - Name of the IoT Thing to be deleted.
 * @param {number} [params.expectedVersion] - The expected version of the Thing record (Optional).
 * @returns {Promise<void>} A Promise that resolves when the Thing is successfully deleted.
 * @throws {Error} If there is an issue while deleting the Thing.
 */
async function deleteThing(params) {
    // Initialize the IoT Client
    const iotClient = new client_iot_1.IoTClient({ region: "ap-south-1" }); // Provide options as necessary
    try {
        // Call the DeleteThing API
        await iotClient.send(new client_iot_1.DeleteThingCommand(params));
        serverLogger_1.serverLogger.info(`Successfully deleted Thing ${params.thingName}`);
    }
    catch (error) {
        throw new errorHandler_1.ServerError("An error occurred while deleting the Thing", errorHandler_1.ErrorCodes.FAILED_TO_DELETE_IN_AWS, {}, error);
    }
}
exports.deleteThing = deleteThing;
/**
 * Lists IoT Things in AWS IoT based on specified parameters.
 *
 * @function
 * @name listThings
 * @param {Object} params - Parameters for listing Things.
 * @param {string} [params.nextToken] - Token for paginating the list of Things.
 * @param {number} [params.maxResults] - Maximum number of results to return.
 * @param {string} [params.thingTypeName] - Name of the Thing type to filter the list.
 * @returns {Promise<ListThingsResponse>} Returns a promise that resolves to an object containing an array of ThingAttribute objects and a nextToken..
 * @throws {Error} Throws an error if there is an issue while listing the Things.
 */
async function listThings(params) {
    // Initialize the IoT Client
    const iotClient = new client_iot_1.IoTClient({ region: "ap-south-1" }); // Provide options as necessary
    try {
        // Call the ListThings API
        const { things, nextToken } = await iotClient.send(new client_iot_1.ListThingsCommand(params));
        return {
            things: things || [],
            nextToken,
        };
    }
    catch (error) {
        throw new errorHandler_1.ServerError("An error occurred while listing the Thing", errorHandler_1.ErrorCodes.FAILED_TO_GET_DATA_FROM_AWS, {}, error);
    }
}
exports.listThings = listThings;
/**
 * Creates an IoT Thing Type in AWS IoT with the specified parameters.
 *
 * @function
 * @name createThingType
 * @param {Object} params - Parameters for creating the Thing Type.
 * @param {string} params.thingTypeName - The name of the IoT Thing Type to create.
 * @param {string} [params.description] - The description for the new Thing Type (Optional).
 * @param {Array<{ Key: string; Value: string }>} [params.tags] - Array of key-value pairs for tagging the Thing Type.
 * @param {Record<string, string>} [params.attributes] - Custom attributes to be added to the new Thing Type (Optional).
 * @returns {Promise<CreateThingTypeResponse>} Returns a promise that resolves to an object containing the ARN and the name of the newly created Thing Type.
 * @throws {Error} Throws an error if there is an issue while creating the Thing Type.
 */
async function createThingType(params) {
    const iotClient = new client_iot_1.IoTClient({ region: "ap-south-1" }); // Provide options as necessary
    const _params = {
        thingTypeName: params?.thingTypeName,
        thingTypeProperties: {
            thingTypeDescription: params?.description,
        },
        tags: params.tags?.map((tag) => ({
            Key: tag?.Key,
            Value: tag?.Value,
        })),
    };
    try {
        const { thingTypeArn, thingTypeName } = await iotClient.send(new client_iot_1.CreateThingTypeCommand(_params));
        return {
            thingTypeArn: thingTypeArn || "",
            thingTypeName: thingTypeName,
        };
    }
    catch (error) {
        throw new errorHandler_1.ServerError("An error occurred while creating the Thing Type.", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_IN_AWS, {}, error);
    }
}
exports.createThingType = createThingType;
/**
 * Deletes an existing IoT Thing Type in AWS IoT with the specified name.
 *
 * @function
 * @name deleteThingType
 * @param {string} thingTypeName - Name of the Thing Type to delete.
 * @returns {Promise<void>} Returns a Promise that resolves when the Thing Type is successfully deleted.
 * @throws {Error} Throws an error if there is an issue while deleting the Thing Type.
 */
async function deleteThingType(thingTypeName) {
    // Initialize the IoT Client
    const iotClient = new client_iot_1.IoTClient({ region: "ap-south-1" }); // Provide options as necessary
    // Define the params variable
    const params = {
        thingTypeName,
    };
    try {
        // Call the DeleteThingType API
        await iotClient.send(new client_iot_1.DeleteThingTypeCommand(params));
        serverLogger_1.serverLogger.info(`Successfully deleted Thing Type ${thingTypeName}`);
    }
    catch (error) {
        throw new errorHandler_1.ServerError("An error occurred while deleting the Thing Type", errorHandler_1.ErrorCodes.FAILED_TO_DELETE_IN_AWS, {}, error);
    }
}
exports.deleteThingType = deleteThingType;
/**
 * Lists IoT Thing Types in AWS IoT based on the provided parameters.
 *
 * @function
 * @name listThingTypes
 * @param {Object} params - Parameters for listing Thing Types.
 * @param {string} [params.nextToken] - Token for paginating through the list.
 * @param {number} [params.maxResults] - Maximum number of results to return.
 * @param {string} [params.thingTypeName] - Filter by Thing Type name.
 * @returns {Promise<ListThingTypesResponse>} Returns a Promise that resolves with the list of Thing Types and the next token.
 * @throws {Error} Throws an error if there is an issue while listing Thing Types.
 */
async function listThingTypes(params) {
    // Initialize the IoT Client
    const iotClient = new client_iot_1.IoTClient({ region: "ap-south-1" }); // Provide options as necessary
    try {
        // Call the ListThingTypes API
        const { thingTypes, nextToken } = await iotClient.send(new client_iot_1.ListThingTypesCommand(params));
        return {
            thingTypes: thingTypes || [],
            nextToken,
        };
    }
    catch (error) {
        throw new errorHandler_1.ServerError("An error occurred while listing the Thing Type", errorHandler_1.ErrorCodes.FAILED_TO_GET_DATA_FROM_AWS, {}, error);
    }
}
exports.listThingTypes = listThingTypes;
/**
 * Creates an IoT Thing Group in AWS IoT based on the provided parameters.
 *
 * @function
 * @name createThingGroup
 * @param {Object} params - Parameters for creating the Thing Group.
 * @param {string} params.thingGroupName - The name of the IoT Thing Group to create.
 * @param {string} [params.parentGroupName] - The name of the parent Thing Group (Optional).
 * @param {string} [params.description] - The description for the new Thing Group (Optional).
 * @param {Array<{Key: string, Value: string}>} [params.tags] - Tags to be added to the new Thing Group (Optional).
 * @param {Record<string, string>} [params.attributes] - Custom attributes to be added to the new Thing Group (Optional).
 * @returns {Promise<CreateThingGroupResponse>} Returns a promise that resolves to an object containing the ARN and the name of the newly created Thing Group.
 * @throws {Error} Throws an error if the Thing Group creation fails.
 */
async function createThingGroup(params) {
    const iotClient = new client_iot_1.IoTClient({ region: "ap-south-1" }); // Provide options as necessary
    const _params = {
        thingGroupName: params?.thingGroupName,
        parentGroupName: params?.parentGroupName,
        thingGroupProperties: {
            thingGroupDescription: params?.description,
            attributePayload: {
                attributes: params.attributes || {},
            },
        },
        tags: params?.tags?.map((tag) => ({
            Key: tag.Key,
            Value: tag.Value,
        })),
    };
    try {
        const { thingGroupArn, thingGroupName } = await iotClient.send(new client_iot_1.CreateThingGroupCommand(params));
        return {
            thingGroupArn: thingGroupArn || "",
            thingGroupName: thingGroupName,
        };
    }
    catch (error) {
        throw new errorHandler_1.ServerError("An error occurred while creating the Thing Group", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_IN_AWS, {}, error);
    }
}
exports.createThingGroup = createThingGroup;
/**
 * Updates an existing IoT Thing Group in AWS IoT based on the provided parameters.
 *
 * @function
 * @name updateThingGroup
 * @param {Object} params - Parameters for updating the Thing Group.
 * @param {string} params.thingGroupName - The name of the IoT Thing Group to update.
 * @param {Object} params.thingGroupProperties - The properties for the Thing Group (Optional).
 * @param {string} [params.thingGroupProperties.thingGroupDescription] - New description for the Thing Group.
 * @param {Object} [params.thingGroupProperties.attributePayload] - Attribute payload for the Thing Group.
 * @param {Object} [params.thingGroupProperties.attributePayload.attributes] - New attributes for the Thing Group.
 * @param {boolean} [params.thingGroupProperties.attributePayload.merge] - Whether to merge the new attributes with existing ones.
 * @param {number} [params.expectedVersion] - The expected version of the thing group (Optional).
 * @returns {Promise<void>} Returns a Promise that resolves when the Thing Group is successfully updated.
 * @throws {Error} Throws an error if there is an issue while updating the Thing Group.
 */
async function updateThingGroup(params) {
    // Initialize the IoT Client
    const iotClient = new client_iot_1.IoTClient({ region: "ap-south-1" }); // Provide options as necessary
    // Define the params variable using the function's options
    try {
        // Call the UpdateThingGroup API
        await iotClient.send(new client_iot_1.UpdateThingGroupCommand(params));
        serverLogger_1.serverLogger.info(`Successfully updated Thing Group ${params.thingGroupName}`);
    }
    catch (error) {
        throw new errorHandler_1.ServerError("An error occurred while updating the Thing Group", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DATA_IN_AWS, {}, error);
    }
}
exports.updateThingGroup = updateThingGroup;
/**
 * Deletes a dynamic IoT Thing Group in AWS IoT based on the provided parameters.
 *
 * @function
 * @name deleteDynamicThingGroup
 * @param {string} groupName - Name of the dynamic Thing Group to delete.
 * @param {boolean} [recursiveDelete=false] - Whether to perform a recursive delete to delete child groups and things (If true, delete all nested thing groups as well.).
 * @returns {Promise<void>} Returns a Promise that resolves when the dynamic Thing Group is successfully deleted.
 * @throws {Error} Throws an error if there is an issue while deleting the dynamic Thing Group.
 */
async function deleteThingGroup(groupName, recursiveDelete = false) {
    // Initialize the IoT Client
    const iotClient = new client_iot_1.IoTClient({ region: "ap-south-1" }); // Provide options as necessary
    // Define the parameters for the DeleteThingGroup API call
    const params = {
        thingGroupName: groupName,
        recursiveDelete,
    };
    try {
        // Call the DeleteThingGroup API
        await iotClient.send(new client_iot_1.DeleteThingGroupCommand(params));
        serverLogger_1.serverLogger.info(`Successfully deleted dynamic thing group ${groupName}`);
    }
    catch (error) {
        throw new errorHandler_1.ServerError("An error occurred while deleting the dynamic thing group", errorHandler_1.ErrorCodes.FAILED_TO_DELETE_IN_AWS, {}, error);
    }
}
exports.deleteThingGroup = deleteThingGroup;
/**
 * Lists IoT Thing Groups based on the provided parameters.
 *
 * @function
 * @name listThingGroups
 * @param {Object} params - Parameters for listing Thing Groups.
 * @param {string} [params.nextToken] - Token for pagination, indicating where to continue from the previous request.
 * @param {number} [params.maxResults] - Maximum number of results to return per page.
 * @param {string} [params.parentGroup] - Name of the parent Thing Group.
 * @returns {Promise<ListThingGroupsCommandOutput>} Returns a Promise that resolves with the output of the ListThingGroups command.
 * @throws {Error} Throws an error if there is an issue while listing Thing Groups.
 */
async function listThingGroups(params) {
    // Initialize the IoT Client
    const iotClient = new client_iot_1.IoTClient({ region: "ap-south-1" }); // Provide options as necessary
    try {
        // Call the ListThingGroups API
        const output = await iotClient.send(new client_iot_1.ListThingGroupsCommand(params));
        return output;
    }
    catch (error) {
        throw new errorHandler_1.ServerError("An error occurred while listing Thing Groups", errorHandler_1.ErrorCodes.FAILED_TO_GET_DATA_FROM_AWS, {}, error);
    }
}
exports.listThingGroups = listThingGroups;
/**
 * Creates a dynamic IoT Thing Group based on the provided parameters.
 *
 * @function
 * @name createDynamicThingGroup
 * @param {Object} params - Parameters for creating a dynamic Thing Group.
 * @param {string} params.thingGroupName - Name of the dynamic Thing Group.
 * @param {string} params.queryString - The query string defining the criteria for Thing Group membership.
 * @param {string} [params.queryVersion] - The query version.
 * @param {string} [params.description] - Description of the dynamic Thing Group.
 * @returns {Promise<string>} Returns a Promise that resolves with the ARN of the created dynamic Thing Group.
 * @throws {Error} Throws an error if there is an issue while creating the dynamic Thing Group.
 */
async function createDynamicThingGroup(params) {
    // Initialize the IoT Client
    const iotClient = new client_iot_1.IoTClient({ region: "ap-south-1" }); // Provide options as necessary
    // Define the parameters for the CreateDynamicThingGroup API call
    const _params = {
        thingGroupName: params.thingGroupName,
        queryString: params.queryString,
        queryVersion: params.queryVersion,
        thingGroupProperties: {
            thingGroupDescription: params.description,
        },
    };
    try {
        // Call the CreateDynamicThingGroup API
        const { thingGroupArn } = await iotClient.send(new client_iot_1.CreateDynamicThingGroupCommand(_params));
        serverLogger_1.serverLogger.info(`Successfully created dynamic thing group ${params.thingGroupName} with ARN ${thingGroupArn}`);
        return thingGroupArn || "";
    }
    catch (error) {
        throw new errorHandler_1.ServerError("An error occurred while creating the dynamic thing group", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_IN_AWS, {}, error);
    }
}
exports.createDynamicThingGroup = createDynamicThingGroup;
/**
 * Updates a dynamic IoT Thing Group in AWS IoT based on the provided parameters.
 *
 * @function
 * @name updateDynamicThingGroup
 * @param {Object} params - Parameters for updating a dynamic Thing Group.
 * @param {string} params.thingGroupName - Name of the dynamic Thing Group.
 * @param {string} params.queryString - The updated query string defining the criteria for Thing Group membership.
 * @param {string} [params.queryVersion] - The updated query version.
 * @param {string} [params.description] - Updated description of the dynamic Thing Group.
 * @returns {Promise<void>} Returns a Promise that resolves when the dynamic Thing Group is successfully updated.
 * @throws {Error} Throws an error if there is an issue while updating the dynamic Thing Group.
 */
async function updateDynamicThingGroup(params) {
    // Initialize the IoT Client
    const iotClient = new client_iot_1.IoTClient({ region: "ap-south-1" }); // Provide options as necessary
    // Define the parameters for the UpdateDynamicThingGroup API call
    const _params = {
        thingGroupName: params.thingGroupName,
        queryString: params.queryString,
        queryVersion: params.queryVersion,
        thingGroupProperties: {
            thingGroupDescription: params.description,
        },
    };
    try {
        // Call the UpdateDynamicThingGroup API
        await iotClient.send(new client_iot_1.UpdateDynamicThingGroupCommand(_params));
        serverLogger_1.serverLogger.info(`Successfully updated dynamic thing group ${params.thingGroupName}`);
    }
    catch (error) {
        throw new errorHandler_1.ServerError("An error occurred while updating the dynamic thing group", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DATA_IN_AWS, {}, error);
    }
}
exports.updateDynamicThingGroup = updateDynamicThingGroup;
/**
 * Adds a Thing to a Thing Group in AWS IoT with optional parameters for Thing Group ARN and dynamic group override.
 *
 * @function
 * @name addThingToThingGroup
 * @param {string} thingName - Name of the Thing to be added to the Thing Group.
 * @param {string} thingGroupName - Name of the Thing Group where the Thing will be added.
 * @param {string} [thingGroupArn] - ARN of the Thing Group. Optional.
 * @param {boolean} [overrideDynamicGroups] - Whether to override dynamic groups. Optional.
 * @returns {Promise<AddThingToThingGroupCommandOutput>} A Promise that resolves with the output of the AddThingToThingGroup command.
 * @throws {Error} Throws an error if there is an issue while adding the Thing to the Thing Group.
 */
const addThingToThingGroup = async (thingName, thingGroupName, thingGroupArn, overrideDynamicGroups) => {
    const client = new client_iot_1.IoTClient({ region: "ap-south-1" }); // Replace with your preferred AWS region
    const params = {
        thingName,
        thingGroupName,
        thingGroupArn: thingGroupArn || undefined,
        overrideDynamicGroups: overrideDynamicGroups || undefined,
    };
    try {
        const data = await client.send(new client_iot_1.AddThingToThingGroupCommand(params));
        serverLogger_1.serverLogger.info(`Successfully added Thing ${thingName} to Thing Group ${thingGroupName}:`);
        return data;
    }
    catch (error) {
        throw new errorHandler_1.ServerError(`Error adding Thing ${thingName} to Thing Group ${thingGroupName}`, errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DATA_IN_AWS, {}, error);
    }
};
exports.addThingToThingGroup = addThingToThingGroup;
/**
 * Lists Things in a specified Thing Group with an optional maximum number of results.
 *
 * @function
 * @name listThingsInThingGroup
 * @param {string} thingGroupName - Name of the Thing Group to list Things from.
 * @param {number} [maxResults] - Maximum number of results to return. Optional.
 * @returns {Promise<ListThingsInThingGroupCommandOutput>} A Promise that resolves with the output of the ListThingsInThingGroup command.
 * @throws {Error} If there is an issue while listing Things in the specified Thing Group.
 *
 *  @example
 *
 * try {
 *    const result = await listThingsInThingGroup("MyThingGroup", "us-west-2");
 *    console.log(result);
 * } catch (error) {
 *    console.error("An error occurred:", error);
 * }
 */
async function listThingsInThingGroup(thingGroupName, maxResults) {
    const iotClient = new client_iot_1.IoTClient({ region: "ap-south-1" });
    const command = new client_iot_1.ListThingsInThingGroupCommand({
        thingGroupName,
        maxResults,
    });
    try {
        const result = await iotClient.send(command);
        return result;
    }
    catch (error) {
        // Log the error and re-throw it for higher-level handling
        throw new errorHandler_1.ServerError(`An error occurred while listing things in group ${thingGroupName}`, errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DATA_IN_AWS, {}, error);
    }
}
exports.listThingsInThingGroup = listThingsInThingGroup;
/**
 * Creates a new IoT certificate and key pair.
 *
 * @function
 * @name createCertificate
 * @param {boolean} [setActive=false] - Indicates whether to set the created certificate as active. Optional, default is false.
 * @returns {Promise<CreateKeysAndCertificateResponse>} Returns a promise that resolves to an object containing the ARN, ID, and PEM format data of the newly created certificate and key.
 * @throws {Error} Throws an error if there is an issue while creating the certificate and key pair.
 */
async function createCertificate(setActive = false) {
    const iotClient = new client_iot_1.IoTClient({ region: "ap-south-1" }); // Provide options as necessary
    const params = {
        setAsActive: setActive,
    };
    try {
        const { certificateArn, certificateId, certificatePem, keyPair } = await iotClient.send(new client_iot_1.CreateKeysAndCertificateCommand(params));
        return {
            certificateArn: certificateArn || "",
            certificateId: certificateId || "",
            certificatePem: certificatePem || "",
            keyPair: keyPair || { PublicKey: "", PrivateKey: "" },
        };
    }
    catch (error) {
        throw new errorHandler_1.ServerError(`An error occurred while creating the certificate and key`, errorHandler_1.ErrorCodes.FAILED_TO_CREATE_IN_AWS, {}, error);
    }
}
exports.createCertificate = createCertificate;
/**
 * Deletes an IoT certificate in AWS IoT.
 *
 * @function
 * @name deleteCertificate
 * @param {string} certificateId - The ID of the certificate to be deleted.
 * @param {boolean} [forceDelete=false] - Indicates whether to force the deletion of the certificate. Optional, default is false.
 * @returns {Promise<void>} A Promise that resolves when the certificate is successfully deleted.
 * @throws {Error} Throws an error if there is an issue while deleting the certificate.
 */
async function deleteCertificate(certificateId, forceDelete = false) {
    // Initialize the IoT Client
    const iotClient = new client_iot_1.IoTClient({ region: "ap-south-1" }); // Provide options as necessary
    // Define the parameters for the DeleteCertificate API call
    const params = {
        certificateId,
        forceDelete,
    };
    try {
        // Call the DeleteCertificate API
        await iotClient.send(new client_iot_1.DeleteCertificateCommand(params));
        serverLogger_1.serverLogger.info("Certificate Successfully Deleted.");
    }
    catch (error) {
        throw new errorHandler_1.ServerError(`An error occurred while deleting the certificate`, errorHandler_1.ErrorCodes.FAILED_TO_DELETE_IN_AWS, {}, error);
    }
}
exports.deleteCertificate = deleteCertificate;
/**
 * Register an IoT certificate in AWS IoT
 *
 * @function
 * @name registerCertificate
 * @param {Object} params - Parameters for registering the certificate.
 * @param {string} params.certificatePem - The certificate PEM.
 * @param {string} [params.caCertificatePem] - The CA certificate PEM. Optional.
 * @param {boolean} [params.setAsActive] - Indicates whether to set the certificate as active. Optional.
 * @param {"ACTIVE" | "INACTIVE" | "REVOKED" | "PENDING_TRANSFER" | "REGISTER_INACTIVE" | "PENDING_ACTIVATION"} [params.status] - The status of the certificate. Optional.
 * @returns {Promise<RegisterCertificateResponse>} Returns a promise that resolves to an object containing the ARN and the ID of the registered certificate.
 * @throws {Error} Throws an error if there is an issue while registering the certificate.
 */
async function registerCertificate(params) {
    // Initialize the IoT Client
    const iotClient = new client_iot_1.IoTClient({ region: "ap-south-1" }); // Provide options as necessary
    try {
        // Call the RegisterCertificate API
        const { certificateArn, certificateId } = await iotClient.send(new client_iot_1.RegisterCertificateCommand(params));
        return {
            certificateArn: certificateArn || "",
            certificateId: certificateId || "",
        };
    }
    catch (error) {
        throw new errorHandler_1.ServerError(`An error occurred while registering the certificate`, errorHandler_1.ErrorCodes.FAILED_TO_ATTACH_IN_AWS, {}, error);
    }
}
exports.registerCertificate = registerCertificate;
/**
 * List all IoT certificates in AWS IoT.
 *
 * @function
 * @name listCertificates
 * @param {number} [pageSize=50] - The page size for the list. Optional, default is 50.
 * @param {string} [marker] - The marker for the next set of results. Optional.
 * @returns {Promise<ListCertificatesResponse>} Returns a promise that resolves to an object containing an array of certificates and a next marker if available.
 * @throws {Error} Throws an error if there is an issue while listing the certificates.
 */
async function listCertificates(pageSize = 50, marker) {
    // Initialize the IoT Client
    const iotClient = new client_iot_1.IoTClient({ region: "ap-south-1" }); // Provide options as necessary
    // Define the parameters for the ListCertificates API call
    const params = {
        pageSize,
        marker,
    };
    try {
        // Call the ListCertificates API
        const data = await iotClient.send(new client_iot_1.ListCertificatesCommand(params));
        return {
            certificates: data.certificates || [],
            nextMarker: data.nextMarker || "",
        };
    }
    catch (error) {
        throw new errorHandler_1.ServerError(`An error occurred while listing the certificate`, errorHandler_1.ErrorCodes.FAILED_TO_GET_DATA_FROM_AWS, {}, error);
    }
}
exports.listCertificates = listCertificates;
/**
 * Updates a certificate with a new status.
 *
 * @function
 * @name updateCertificate
 * @param {object} params - The parameters for updating the certificate.
 * @param {string} params.certificateId - The ID of the certificate to update.
 * @param {CertificateStatus} params.newStatus - The new status for the certificate ('ACTIVE', 'INACTIVE', 'REVOKED', etc.).
 * @returns {Promise<UpdateCertificateResponse>} Returns a promise that resolves to an object containing the new status and the certificate ID.
 * @throws {Error} Throws an error if there is an issue while updating the certificate.
 */
async function updateCertificate(params) {
    // Initialize the IoT Client
    const iotClient = new client_iot_1.IoTClient({ region: "ap-south-1" }); // Provide options as necessary
    try {
        // Call the UpdateCertificate API
        await iotClient.send(new client_iot_1.UpdateCertificateCommand(params));
        return {
            CertificateId: params.certificateId,
        };
    }
    catch (error) {
        throw new errorHandler_1.ServerError(`An error occurred while updating the certificate`, errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DATA_IN_AWS, {}, error);
    }
}
exports.updateCertificate = updateCertificate;
/**
 * Attach a principal (usually a certificate) to an IoT thing.
 *
 * @function
 * @name attachThingPrincipal
 * @param {object} params - The parameters for attaching the principal to the thing.
 * @param {string} params.thingName - The name of the IoT thing to attach the principal to.
 * @param {string} params.principal - The ARN of the principal (certificate or other identifier) to attach to the thing.
 * @returns {Promise<void>} A Promise that resolves when the principal is successfully attached to the thing.
 * @throws {Error} Throws an error if there is an issue while attaching the principal to the thing.
 */
async function attachThingPrincipal(params) {
    // Initialize the IoT Client
    const iotClient = new client_iot_1.IoTClient({ region: "ap-south-1" }); // Provide options as necessary
    try {
        // Call the AttachThingPrincipal API
        await iotClient.send(new client_iot_1.AttachThingPrincipalCommand(params));
        serverLogger_1.serverLogger.info(`Successfully attached principal ${params.principal} to thing ${params.thingName}`);
    }
    catch (error) {
        throw new errorHandler_1.ServerError(`An error occurred while attaching the principal to the thing`, errorHandler_1.ErrorCodes.FAILED_TO_ATTACH_IN_AWS, {}, error);
    }
}
exports.attachThingPrincipal = attachThingPrincipal;
async function listThingGroupsForThing(thingName, nextToken, maxResults) {
    const iotClient = new client_iot_1.IoTClient({ region: "ap-south-1" }); // Provide options as necessary
    const command = new client_iot_1.ListThingGroupsForThingCommand({
        thingName,
        nextToken,
        maxResults,
    });
    try {
        const result = await iotClient.send(command);
        return result;
    }
    catch (error) {
        // Log the error and re-throw it for higher-level handling ggd
        throw new errorHandler_1.ServerError(`An error occurred while listing thing groups in thing ${thingName}`, errorHandler_1.ErrorCodes.FAILED_TO_GET_DATA_FROM_AWS, {}, error);
    }
}
exports.listThingGroupsForThing = listThingGroupsForThing;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC1pb3QtdGhpbmcuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvY29udHJvbGxlcnMvbXF0dC9jdHJsLWlvdC10aGluZy50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFBQSxvREFrQzZCO0FBSTdCLHVFQUFvRTtBQUNwRSx1RUFBK0U7QUFFL0U7Ozs7Ozs7Ozs7O0dBV0c7QUFDSSxLQUFLLFVBQVUsV0FBVyxDQUFDLE1BSWpDO0lBQ0EsTUFBTSxTQUFTLEdBQUcsSUFBSSxzQkFBUyxDQUFDLEVBQUUsTUFBTSxFQUFFLFlBQVksRUFBRSxDQUFDLENBQUMsQ0FBQywrQkFBK0I7SUFFMUYsSUFBSSxDQUFDO1FBQ0osTUFBTSxFQUFFLFFBQVEsRUFBRSxTQUFTLEVBQUUsR0FBRyxNQUFNLFNBQVMsQ0FBQyxJQUFJLENBQUMsSUFBSSwrQkFBa0IsQ0FBQyxNQUFNLENBQUMsQ0FBQyxDQUFDO1FBRXJGLE9BQU87WUFDTixRQUFRLEVBQUUsUUFBUSxJQUFJLEVBQUU7WUFDeEIsU0FBUyxFQUFFLFNBQVM7U0FDcEIsQ0FBQztJQUNILENBQUM7SUFBQyxPQUFPLEtBQUssRUFBRSxDQUFDO1FBQ2hCLE1BQU0sSUFBSSwwQkFBVyxDQUFDLDRDQUE0QyxFQUFFLHlCQUFVLENBQUMsdUJBQXVCLEVBQUUsRUFBRSxFQUFFLEtBQUssQ0FBQyxDQUFDO0lBQ3BILENBQUM7QUFDRixDQUFDO0FBakJELGtDQWlCQztBQUVEOzs7Ozs7Ozs7Ozs7O0dBYUc7QUFDSSxLQUFLLFVBQVUsV0FBVyxDQUFDLE1BTWpDO0lBQ0EsTUFBTSxTQUFTLEdBQUcsSUFBSSxzQkFBUyxDQUFDLEVBQUUsTUFBTSxFQUFFLFlBQVksRUFBRSxDQUFDLENBQUMsQ0FBQywrQkFBK0I7SUFDMUYsTUFBTSxPQUFPLEdBQUc7UUFDZixHQUFHLE1BQU07UUFDVCxnQkFBZ0IsRUFBRTtZQUNqQixVQUFVLEVBQUUsTUFBTSxFQUFFLFVBQVU7U0FDOUI7S0FDRCxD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