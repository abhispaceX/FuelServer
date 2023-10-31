"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.attachThingPrincipal = exports.updateCertificate = exports.listCertificates = exports.registerCertificate = exports.deleteCertificate = exports.createCertificate = exports.listThingsInThingGroup = exports.addThingToThingGroup = exports.deleteDynamicThingGroup = exports.updateDynamicThingGroup = exports.createDynamicThingGroup = exports.listThingGroups = exports.updateThingGroup = exports.createThingGroup = exports.listThingTypes = exports.deleteThingType = exports.createThingType = exports.listThings = exports.deleteThing = exports.updateThing = exports.createThing = void 0;
const client_iot_1 = require("@aws-sdk/client-iot");
const serverLogger_1 = require("../../middleware/logger/serverLogger");
/**
 * Create a new IoT Thing in AWS IoT
 * @param {Object} params
 * @param {string} thingName - The name of the IoT Thing to create.
 * @param {string} thingTypeName - The name of the Thing Type to associate with the new Thing (Optional).
 * @param {Record<string, string>} attributes - Custom attributes to be added to the new Thing (Optional).
 * @returns {Promise<CreateThingResponse>} Returns a promise that resolves to an object containing the ARN and the name of the newly created Thing.
 * @throws {Error} Throws an error if the Thing creation fails.
 */
async function createThing(params) {
    const iotClient = new client_iot_1.IoTClient({}); // Provide options as necessary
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
 * Update an existing IoT Thing
 *
 * @param {Object} [params]
 * @param {string} [params.thingName] - The name of the IoT Thing to update.
 * @param {string} [params.thingTypeName] - The name of the Thing Type to associate with the existing Thing (Optional).
 * @throws {Error} Throws an error if the Thing update fails.
 */
async function updateThing(params) {
    const iotClient = new client_iot_1.IoTClient({}); // Provide options as necessary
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
 * Delete an existing IoT Thing in AWS IoT
 *
 * @param {Object} [params]
 * @param {string} [params.thingName] - The name of the IoT Thing to delete.
 * @param {number} [params.expectedVersion] - The expected version of the Thing record (Optional).
 * @returns {Promise<void>} Returns a promise that resolves when the Thing has been successfully deleted.
 * @throws {Error} Throws an error if the Thing deletion fails.
 */
async function deleteThing(params) {
    // Initialize the IoT Client
    const iotClient = new client_iot_1.IoTClient({}); // Provide options as necessary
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
 * List IoT Things in AWS IoT
 *
 * @param {Object} [params] - The parameters for the ListThingsCommand (Optional).
 * @param {string} [params.nextToken] - The token for the next set of results (Optional).
 * @param {number} [params.maxResults] - The maximum number of results to return at one time (Optional).
 * @param {string} [params.thingTypeName] - The name of the thing type used to filter the results (Optional).
 * @returns {Promise<ListThingsResponse>} Returns a promise that resolves to an object containing an array of ThingAttribute objects and a nextToken.
 * @throws {Error} Throws an error if the listing fails.
 */
async function listThings(params) {
    // Initialize the IoT Client
    const iotClient = new client_iot_1.IoTClient({}); // Provide options as necessary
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
 * Create a new IoT Thing Type in AWS IoT
 *
 * @param {Object} [params]
 * @param {string} [params.thingTypeName] - The name of the IoT Thing Type to create.
 * @param {string} [params.description] - The description for the new Thing Type (Optional).
 * @param {Array<{Key: string, Value: string}>} [params.tags] - Tags to be added to the new Thing Type (Optional).
 * @param {Record<string, string>} [params.attributes] - Custom attributes to be added to the new Thing Type (Optional).
 * @returns {Promise<CreateThingTypeResponse>} Returns a promise that resolves to an object containing the ARN and the name of the newly created Thing Type.
 * @throws {Error} Throws an error if the Thing Type creation fails.
 */
async function createThingType(params) {
    const iotClient = new client_iot_1.IoTClient({}); // Provide options as necessary
    const _params = {
        thingTypeName: params?.thingTypeName,
        thingTypeProperties: {
            thingTypeDescription: params?.description,
            searchableAttributes: params?.attributes ? Object.keys(params.attributes) : [],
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
 * Delete an existing IoT Thing Type in AWS IoT
 *
 * @param {string} thingTypeName - The name of the IoT Thing Type to delete.
 * @returns {Promise<void>} Returns a promise that resolves when the Thing Type has been successfully deleted.
 * @throws {Error} Throws an error if the Thing Type deletion fails.
 */
async function deleteThingType(thingTypeName) {
    // Initialize the IoT Client
    const iotClient = new client_iot_1.IoTClient({}); // Provide options as necessary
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
 * List IoT Thing Types in AWS IoT
 *
 * @param {Object} [params] - The parameters for the ListThingTypesCommand (Optional).
 * @param {string} [params.nextToken] - The token for the next set of results (Optional).
 * @param {number} [params.maxResults] - The maximum number of results to return at one time (Optional).
 * @param {string} [params.thingTypeName] - The name of the thing type (Optional).
 * @returns {Promise<ListThingTypesResponse>} Returns a promise that resolves to an object containing an array of ThingTypeDefinition objects.
 * @throws {Error} Throws an error if the listing fails.
 */
async function listThingTypes(params) {
    // Initialize the IoT Client
    const iotClient = new client_iot_1.IoTClient({}); // Provide options as necessary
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
 * Create a new IoT Thing Group in AWS IoT
 *
 * @param {Object} [params]
 * @param {string} [params.thingGroupName] - The name of the IoT Thing Group to create.
 * @param {string} [params.parentGroupName] - The name of the parent Thing Group (Optional).
 * @param {string} [params.description] - The description for the new Thing Group (Optional).
 * @param {Array<{Key: string, Value: string}>} [params.tags] - Tags to be added to the new Thing Group (Optional).
 * @param {Record<string, string>} [params.attributes] - Custom attributes to be added to the new Thing Group (Optional).
 * @returns {Promise<CreateThingGroupResponse>} Returns a promise that resolves to an object containing the ARN and the name of the newly created Thing Group.
 * @throws {Error} Throws an error if the Thing Group creation fails.
 */
async function createThingGroup(params) {
    const iotClient = new client_iot_1.IoTClient({}); // Provide options as necessary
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
 * Update an existing IoT Thing Group in AWS IoT
 *
 * @param {Object} [params]
 * @param {string} [params.thingGroupName] - The name of the IoT Thing Group to update.
 * @param {string} [params.thingGroupProperties] - The properties for the Thing Group (Optional).
 * @param {number} [params.expectedVersion] - The expected version of the thing group (Optional).
 * @returns {Promise<void>} Returns a promise that resolves when the Thing Group has been successfully updated.
 * @throws {Error} Throws an error if the Thing Group update fails.
 */
async function updateThingGroup(params) {
    // Initialize the IoT Client
    const iotClient = new client_iot_1.IoTClient({}); // Provide options as necessary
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
 * List IoT Thing Groups in AWS IoT
 *
 * @param {ListThingGroupsOptions} [params] - Optional parameters for listing thing groups.
 * @param {string} [params.nextToken]
 * @param {number} [params.maxResults]
 * @param {string} [params.parentGroup]
 * @returns {Promise<ListThingGroupsCommandOutput>} Returns a promise that resolves to an object containing thing groups and related data.
 * @throws {Error} Throws an error if listing the Thing Groups fails.
 */
async function listThingGroups(params) {
    // Initialize the IoT Client
    const iotClient = new client_iot_1.IoTClient({}); // Provide options as necessary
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
 * Create a dynamic thing group in AWS IoT.
 * @param {Object} [params]
 * @param {string} groupName - The name of the dynamic thing group to create.
 * @param {string} queryString - The query string that defines the criteria for the thing group.
 * @param {string} queryVersion - The query version (optional).
 * @param {string} description - The description for the new dynamic thing group (optional).
 * @returns {Promise<string>} Returns a promise that resolves to the ARN of the newly created dynamic thing group.
 * @throws {Error} Throws an error if the dynamic thing group creation fails.
 */
async function createDynamicThingGroup(params) {
    // Initialize the IoT Client
    const iotClient = new client_iot_1.IoTClient({}); // Provide options as necessary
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
 * Update a dynamic thing group in AWS IoT.
 * @param {Object} [params]
 * @param {string} groupName - The name of the dynamic thing group to update.
 * @param {string} queryString - The new query string for the dynamic thing group.
 * @param {string} queryVersion - The new query version (optional).
 * @param {string} description - The new description for the dynamic thing group (optional).
 * @returns {Promise<void>} Returns a promise that resolves if the operation is successful.
 * @throws {Error} Throws an error if updating the dynamic thing group fails.
 */
async function updateDynamicThingGroup(params) {
    // Initialize the IoT Client
    const iotClient = new client_iot_1.IoTClient({}); // Provide options as necessary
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
 * Delete a dynamic thing group in AWS IoT.
 *
 * @param {string} groupName - The name of the dynamic thing group to delete.
 * @param {boolean} recursiveDelete - If true, delete all nested thing groups as well.
 * @returns {Promise<void>} Returns a promise that resolves if the operation is successful.
 * @throws {Error} Throws an error if the deletion of the dynamic thing group fails.
 */
async function deleteDynamicThingGroup(groupName, recursiveDelete = false) {
    // Initialize the IoT Client
    const iotClient = new client_iot_1.IoTClient({}); // Provide options as necessary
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
exports.deleteDynamicThingGroup = deleteDynamicThingGroup;
/**
 * Adds a Thing to a Thing Group in AWS IoT.
 *
 * @param {string} thingName - The name of the thing to add.
 * @param {string} thingGroupName - The name of the thing group to which to add the thing.
 * @param {string} [thingGroupArn] - The ARN of the thing group to which to add the thing.
 * @param {boolean} [overrideDynamicGroups] - Override dynamic thing groups with static settings.
 *
 * @returns {Promise} A promise that resolves to the result of adding the Thing to the Thing Group or rejects an error.
 */
const addThingToThingGroup = async (thingName, thingGroupName, thingGroupArn, overrideDynamicGroups) => {
    const client = new client_iot_1.IoTClient({}); // Replace with your preferred AWS region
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
 * Lists all things within a specified AWS IoT thing group.
 *
 * @param {string} thingGroupName - The name of the thing group.
 * @param {string} region - The AWS region.
 * @returns {Promise<ListThingsInThingGroupCommandOutput>} - The output of the list things operation, or an error object.
 *
 * @example
 *
 * try {
 *    const result = await listThingsInThingGroup("MyThingGroup", "us-west-2");
 *    console.log(result);
 * } catch (error) {
 *    console.error("An error occurred:", error);
 * }
 */
async function listThingsInThingGroup(thingGroupName) {
    const iotClient = new client_iot_1.IoTClient({});
    const command = new client_iot_1.ListThingsInThingGroupCommand({
        thingGroupName,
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
 * Create a new IoT certificate and key
 *
 * @param {boolean} setActive - Whether to set the certificate to active (Optional, default is false).
 * @returns {Promise<CreateCertificateResponse>} Returns a promise that resolves to an object containing the ARN, ID, and PEM format data of the newly created certificate and key.
 * @throws {Error} Throws an error if the certificate and key creation fails.
 */
async function createCertificate(setActive = false) {
    const iotClient = new client_iot_1.IoTClient({}); // Provide options as necessary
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
 * Delete an IoT certificate in AWS IoT
 *
 * @param {string} certificateId - The ID of the certificate to delete.
 * @param {boolean} forceDelete - Indicates whether the certificate is to be deleted without being deactivated.
 * @returns {Promise<DeleteCertificateResponse>} Returns a promise that resolves to an object containing the ID of the deleted certificate.
 * @throws {Error} Throws an error if the certificate deletion fails.
 */
async function deleteCertificate(certificateId, forceDelete = false) {
    // Initialize the IoT Client
    const iotClient = new client_iot_1.IoTClient({}); // Provide options as necessary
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
 * @param {Object} [params]
 * @param {string} [params.certificatePem] - The certificate data, in PEM format.
 * @param {string} [params.caCertificatePem] - The CA certificate data, in PEM format.
 * @param {boolean} [params.setAsActive] - Specifies whether the certificate is active.
 * @returns {Promise<RegisterCertificateResponse>} Returns a promise that resolves to an object containing the ARN and the ID of the registered certificate.
 * @throws {Error} Throws an error if the certificate registration fails.
 */
async function registerCertificate(params) {
    // Initialize the IoT Client
    const iotClient = new client_iot_1.IoTClient({}); // Provide options as necessary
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
 * List all IoT certificates in AWS IoT
 *
 * @param {string} pageSize - The number of results per page.
 * @param {string} marker - The marker for the next set of results.
 * @returns {Promise<ListCertificatesResult>} Returns a promise that resolves to an object containing an array of certificates and a next marker if available.
 * @throws {Error} Throws an error if listing the certificates fails.
 */
async function listCertificates(pageSize = 50, marker) {
    // Initialize the IoT Client
    const iotClient = new client_iot_1.IoTClient({}); // Provide options as necessary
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
 * Update the status of an IoT certificate
 * @param {Object} [params]
 * @param {string} [params.certificateId] - The certificate ID.
 * @param {string} [params.newStatus] - The new status for the certificate ('ACTIVE', 'INACTIVE', 'REVOKED', etc.)
 * @returns {Promise<UpdateCertificateResponse>} Returns a promise that resolves to an object containing the new status and the certificate ID.
 * @throws {Error} Throws an error if the certificate update fails.
 */
async function updateCertificate(params) {
    // Initialize the IoT Client
    const iotClient = new client_iot_1.IoTClient({}); // Provide options as necessary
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
 * @param {Object} [params]
 * @param {string} [params.thingName] - The name of the IoT thing.
 * @param {string} [params.principal] - The ARN of the principal (certificate).
 * @returns {Promise<void>} Returns a promise that resolves if the operation is successful.
 * @throws {Error} Throws an error if attaching the principal fails.
 */
async function attachThingPrincipal(params) {
    // Initialize the IoT Client
    const iotClient = new client_iot_1.IoTClient({}); // Provide options as necessary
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RyLWlvdC10aGluZy5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9jb250cm9sbGVycy9tcXR0L2N0ci1pb3QtdGhpbmcudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQUEsb0RBaUM2QjtBQUs3Qix1RUFBb0U7QUFFcEU7Ozs7Ozs7O0dBUUc7QUFDSSxLQUFLLFVBQVUsV0FBVyxDQUFDLE1BSWpDO0lBQ0EsTUFBTSxTQUFTLEdBQUcsSUFBSSxzQkFBUyxDQUFDLEVBQUUsQ0FBQyxDQUFDLENBQUMsK0JBQStCO0lBRXBFLElBQUk7UUFDSCxNQUFNLEVBQUUsUUFBUSxFQUFFLFNBQVMsRUFBRSxHQUFHLE1BQU0sU0FBUyxDQUFDLElBQUksQ0FBQyxJQUFJLCtCQUFrQixDQUFDLE1BQU0sQ0FBQyxDQUFDLENBQUM7UUFFckYsT0FBTztZQUNOLFFBQVEsRUFBRSxRQUFRLElBQUksRUFBRTtZQUN4QixTQUFTLEVBQUUsU0FBUztTQUNwQixDQUFDO0tBQ0Y7SUFBQyxPQUFPLEtBQUssRUFBRTtRQUNmLDJCQUFZLENBQUMsS0FBSyxDQUFDLDRDQUE0QyxDQUFDLENBQUM7UUFDakUsTUFBTSxLQUFLLENBQUM7S0FDWjtBQUNGLENBQUM7QUFsQkQsa0NBa0JDO0FBRUQ7Ozs7Ozs7R0FPRztBQUNJLEtBQUssVUFBVSxXQUFXLENBQUMsTUFNakM7SUFDQSxNQUFNLFNBQVMsR0FBRyxJQUFJLHNCQUFTLENBQUMsRUFBRSxDQUFDLENBQUMsQ0FBQywrQkFBK0I7SUFDcEUsTUFBTSxPQUFPLEdBQUc7UUFDZixHQUFHLE1BQU07UUFDVCxnQkFBZ0IsRUFBRTtZQUNqQixVQUFVLEVBQUUsTUFBTSxFQUFFLFVBQVU7U0FDOUI7S0FDRCxDQUFDO0lBRUYsSUFBSTtRQUNILE1BQU0sU0FBUyxDQUFDLElBQUksQ0FBQyxJQUFJLCtCQUFrQixDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUM7UUFDdEQsMkJBQVksQ0FBQyxJQUFJLENBQUMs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