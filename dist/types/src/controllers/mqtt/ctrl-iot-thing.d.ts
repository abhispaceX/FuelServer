import { AddThingToThingGroupCommandOutput, CertificateStatus, CreateKeysAndCertificateResponse, ListCertificatesResponse, ListThingGroupsCommandOutput, ListThingGroupsForThingCommandOutput, ListThingTypesResponse, ListThingsInThingGroupCommandOutput, ListThingsResponse, RegisterCertificateResponse } from "@aws-sdk/client-iot";
import { CreateThingGroupResponse, CreateThingResponse, CreateThingTypeResponse } from "aws-sdk/clients/iot";
import { UpdateCertificateResponse } from "aws-sdk/clients/transfer";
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
export declare function createThing(params: {
    thingName: string;
    thingTypeName?: string;
    attributes?: Record<string, string>;
}): Promise<CreateThingResponse>;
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
export declare function updateThing(params: {
    thingName: string;
    thingTypeName?: string;
    attributes?: Record<string, string>;
    expectedVersion?: number;
    removeThingType?: boolean;
}): Promise<void>;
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
export declare function deleteThing(params: {
    thingName: string;
    expectedVersion?: number;
}): Promise<void>;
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
export declare function listThings(params: {
    nextToken?: string;
    maxResults?: number;
    thingTypeName?: string;
}): Promise<ListThingsResponse>;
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
export declare function createThingType(params: {
    thingTypeName: string;
    description?: string;
    tags?: Array<{
        Key: string;
        Value: string;
    }>;
}): Promise<CreateThingTypeResponse>;
/**
 * Deletes an existing IoT Thing Type in AWS IoT with the specified name.
 *
 * @function
 * @name deleteThingType
 * @param {string} thingTypeName - Name of the Thing Type to delete.
 * @returns {Promise<void>} Returns a Promise that resolves when the Thing Type is successfully deleted.
 * @throws {Error} Throws an error if there is an issue while deleting the Thing Type.
 */
export declare function deleteThingType(thingTypeName: string): Promise<void>;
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
export declare function listThingTypes(params: {
    nextToken?: string;
    maxResults?: number;
    thingTypeName?: string;
}): Promise<ListThingTypesResponse>;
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
export declare function createThingGroup(params: {
    thingGroupName: string;
    parentGroupName?: string;
    description?: string;
    tags?: Array<{
        Key: string;
        Value: string;
    }>;
    attributes?: Record<string, string>;
}): Promise<CreateThingGroupResponse>;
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
export declare function updateThingGroup(params: {
    thingGroupName: string;
    thingGroupProperties: {
        thingGroupDescription?: string;
        attributePayload?: {
            attributes?: {
                [key: string]: string;
            };
            merge?: boolean;
        };
    };
    expectedVersion?: number;
}): Promise<void>;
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
export declare function deleteThingGroup(groupName: string, recursiveDelete?: boolean): Promise<void>;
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
export declare function listThingGroups(params: {
    nextToken?: string;
    maxResults?: number;
    parentGroup?: string;
}): Promise<ListThingGroupsCommandOutput>;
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
export declare function createDynamicThingGroup(params: {
    thingGroupName: string;
    queryString: string;
    queryVersion?: string;
    description?: string;
}): Promise<string>;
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
export declare function updateDynamicThingGroup(params: {
    thingGroupName: string;
    queryString: string;
    queryVersion?: string;
    description?: string;
}): Promise<void>;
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
export declare const addThingToThingGroup: (thingName: string, thingGroupName: string, thingGroupArn?: string, overrideDynamicGroups?: boolean) => Promise<AddThingToThingGroupCommandOutput>;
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
export declare function listThingsInThingGroup(thingGroupName: string, maxResults?: number): Promise<ListThingsInThingGroupCommandOutput>;
/**
 * Creates a new IoT certificate and key pair.
 *
 * @function
 * @name createCertificate
 * @param {boolean} [setActive=false] - Indicates whether to set the created certificate as active. Optional, default is false.
 * @returns {Promise<CreateKeysAndCertificateResponse>} Returns a promise that resolves to an object containing the ARN, ID, and PEM format data of the newly created certificate and key.
 * @throws {Error} Throws an error if there is an issue while creating the certificate and key pair.
 */
export declare function createCertificate(setActive?: boolean): Promise<CreateKeysAndCertificateResponse>;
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
export declare function deleteCertificate(certificateId: string, forceDelete?: boolean): Promise<void>;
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
export declare function registerCertificate(params: {
    certificatePem: string;
    caCertificatePem?: string;
    setAsActive?: boolean | undefined;
    status?: "ACTIVE" | "INACTIVE" | "REVOKED" | "PENDING_TRANSFER" | "REGISTER_INACTIVE" | "PENDING_ACTIVATION";
}): Promise<RegisterCertificateResponse>;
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
export declare function listCertificates(pageSize?: number, marker?: string): Promise<ListCertificatesResponse>;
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
export declare function updateCertificate(params: {
    certificateId: string;
    newStatus: CertificateStatus | undefined;
}): Promise<UpdateCertificateResponse>;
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
export declare function attachThingPrincipal(params: {
    thingName: string;
    principal: string;
}): Promise<void>;
export declare function listThingGroupsForThing(thingName: string, nextToken?: string, maxResults?: number): Promise<ListThingGroupsForThingCommandOutput>;
