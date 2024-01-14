"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.listThingGroupsForThing = exports.attachThingPrincipal = exports.updateCertificate = exports.listCertificates = exports.registerCertificate = exports.deleteCertificate = exports.createCertificate = exports.listThingsInThingGroup = exports.addThingToThingGroup = exports.updateDynamicThingGroup = exports.createDynamicThingGroup = exports.listThingGroups = exports.deleteThingGroup = exports.updateThingGroup = exports.createThingGroup = exports.listThingTypes = exports.deleteThingType = exports.createThingType = exports.listThings = exports.deleteThing = exports.updateThing = exports.createThing = void 0;
const client_iot_1 = require("@aws-sdk/client-iot");
const serverLogger_1 = require("../../middleware/logger/serverLogger");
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
        serverLogger_1.serverLogger.error(`An error occurred while creating the Thing`);
        throw error;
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
        serverLogger_1.serverLogger.error(`An error occurred while updating the Thing`);
        throw error;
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
        serverLogger_1.serverLogger.error(`An error occurred while deleting the Thing`);
        throw error;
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
        serverLogger_1.serverLogger.error(`An error occurred while listing the Things`);
        throw error;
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
        serverLogger_1.serverLogger.error(`An error occurred while creating the Thing Type`);
        throw error;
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
        serverLogger_1.serverLogger.error(`An error occurred while deleting the Thing Type`);
        throw error;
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
        serverLogger_1.serverLogger.error(`An error occurred while listing the Thing Types`);
        throw error;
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
        serverLogger_1.serverLogger.error(`An error occurred while creating the Thing Group`);
        throw error;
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
        serverLogger_1.serverLogger.error(`An error occurred while updating the Thing Group`);
        throw error;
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
        serverLogger_1.serverLogger.error(`An error occurred while deleting the dynamic thing group`);
        throw error;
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
        serverLogger_1.serverLogger.error(`An error occurred while listing Thing Groups`);
        throw error;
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
        serverLogger_1.serverLogger.error(`An error occurred while creating the dynamic thing group`);
        throw error;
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
        serverLogger_1.serverLogger.error(`An error occurred while updating the dynamic thing group`);
        throw error;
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
    catch (err) {
        serverLogger_1.serverLogger.error(`Error adding Thing ${thingName} to Thing Group ${thingGroupName}:`);
        throw err;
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
        serverLogger_1.serverLogger.error(`An error occurred while listing things in group ${thingGroupName}:`);
        throw error;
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
        serverLogger_1.serverLogger.error(`An error occurred while creating the certificate and key`);
        throw error;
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
        serverLogger_1.serverLogger.error(`An error occurred while deleting the certificate`);
        throw error;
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
        serverLogger_1.serverLogger.error(`An error occurred while registering the certificate`);
        throw error;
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
        serverLogger_1.serverLogger.error(`An error occurred while listing the certificates`);
        throw error;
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
        serverLogger_1.serverLogger.error(`An error occurred while updating the certificate`);
        throw error;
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
        serverLogger_1.serverLogger.error(`An error occurred while attaching the principal to the thing`);
        throw error;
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
        // Log the error and re-throw it for higher-level handling
        serverLogger_1.serverLogger.error(`An error occurred while listing thing groups in thing ${thingName}:`);
        throw error;
    }
}
exports.listThingGroupsForThing = listThingGroupsForThing;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC1pb3QtdGhpbmcuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvY29udHJvbGxlcnMvbXF0dC9jdHJsLWlvdC10aGluZy50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFBQSxvREFrQzZCO0FBSTdCLHVFQUFvRTtBQUVwRTs7Ozs7Ozs7Ozs7R0FXRztBQUNJLEtBQUssVUFBVSxXQUFXLENBQUMsTUFJakM7SUFDQSxNQUFNLFNBQVMsR0FBRyxJQUFJLHNCQUFTLENBQUMsRUFBRSxNQUFNLEVBQUUsWUFBWSxFQUFFLENBQUMsQ0FBQyxDQUFDLCtCQUErQjtJQUUxRixJQUFJO1FBQ0gsTUFBTSxFQUFFLFFBQVEsRUFBRSxTQUFTLEVBQUUsR0FBRyxNQUFNLFNBQVMsQ0FBQyxJQUFJLENBQUMsSUFBSSwrQkFBa0IsQ0FBQyxNQUFNLENBQUMsQ0FBQyxDQUFDO1FBRXJGLE9BQU87WUFDTixRQUFRLEVBQUUsUUFBUSxJQUFJLEVBQUU7WUFDeEIsU0FBUyxFQUFFLFNBQVM7U0FDcEIsQ0FBQztLQUNGO0lBQUMsT0FBTyxLQUFLLEVBQUU7UUFDZiwyQkFBWSxDQUFDLEtBQUssQ0FBQyw0Q0FBNEMsQ0FBQyxDQUFDO1FBQ2pFLE1BQU0sS0FBSyxDQUFDO0tBQ1o7QUFDRixDQUFDO0FBbEJELGtDQWtCQztBQUVEOzs7Ozs7Ozs7Ozs7O0dBYUc7QUFDSSxLQUFLLFVBQVUsV0FBVyxDQUFDLE1BTWpDO0lBQ0EsTUFBTSxTQUFTLEdBQUcsSUFBSSxzQkFBUyxDQUFDLEVBQUUsTUFBTSxFQUFFLFlBQVksRUFBRSxDQUFDLENBQUMsQ0FBQywrQkFBK0I7SUFDMUYsTUFBTSxPQUFPLEdBQUc7UUFDZixHQUFHLE1BQU07UUFDVCxnQkFBZ0IsRUFBRTtZQUNqQixVQUFVLEVBQUUsTUFBTSxFQUFFLFVBQVU7U0FDOUI7S0FDRCxDQUFDO0lBRUYsSUFBSTtRQUNILE1BQU0sU0FBUyxDQUFDLElBQUksQ0FBQyxJQUFJLCtCQUFrQixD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