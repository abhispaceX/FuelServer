import { AddThingToThingGroupCommandOutput, CertificateStatus, CreateKeysAndCertificateResponse, ListCertificatesResponse, ListThingGroupsCommandOutput, ListThingTypesResponse, ListThingsInThingGroupCommandOutput, ListThingsResponse, RegisterCertificateResponse } from "@aws-sdk/client-iot";
import { CreateThingGroupResponse, CreateThingResponse, CreateThingTypeResponse } from "aws-sdk/clients/iot";
import { UpdateCertificateResponse } from "aws-sdk/clients/transfer";
/**
 * Create a new IoT Thing in AWS IoT
 * @param {Object} params
 * @param {string} thingName - The name of the IoT Thing to create.
 * @param {string} thingTypeName - The name of the Thing Type to associate with the new Thing (Optional).
 * @param {Record<string, string>} attributes - Custom attributes to be added to the new Thing (Optional).
 * @returns {Promise<CreateThingResponse>} Returns a promise that resolves to an object containing the ARN and the name of the newly created Thing.
 * @throws {Error} Throws an error if the Thing creation fails.
 */
export declare function createThing(params: {
    thingName: string;
    thingTypeName?: string;
    attributes?: Record<string, string>;
}): Promise<CreateThingResponse>;
/**
 * Update an existing IoT Thing
 *
 * @param {Object} [params]
 * @param {string} [params.thingName] - The name of the IoT Thing to update.
 * @param {string} [params.thingTypeName] - The name of the Thing Type to associate with the existing Thing (Optional).
 * @throws {Error} Throws an error if the Thing update fails.
 */
export declare function updateThing(params: {
    thingName: string;
    thingTypeName?: string;
    attributes?: Record<string, string>;
    expectedVersion?: number;
    removeThingType?: boolean;
}): Promise<void>;
/**
 * Delete an existing IoT Thing in AWS IoT
 *
 * @param {Object} [params]
 * @param {string} [params.thingName] - The name of the IoT Thing to delete.
 * @param {number} [params.expectedVersion] - The expected version of the Thing record (Optional).
 * @returns {Promise<void>} Returns a promise that resolves when the Thing has been successfully deleted.
 * @throws {Error} Throws an error if the Thing deletion fails.
 */
export declare function deleteThing(params: {
    thingName: string;
    expectedVersion?: number;
}): Promise<void>;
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
export declare function listThings(params: {
    nextToken?: string;
    maxResults?: number;
    thingTypeName?: string;
}): Promise<ListThingsResponse>;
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
export declare function createThingType(params: {
    thingTypeName: string;
    description?: string;
    tags?: Array<{
        Key: string;
        Value: string;
    }>;
    attributes?: Record<string, string>;
}): Promise<CreateThingTypeResponse>;
/**
 * Delete an existing IoT Thing Type in AWS IoT
 *
 * @param {string} thingTypeName - The name of the IoT Thing Type to delete.
 * @returns {Promise<void>} Returns a promise that resolves when the Thing Type has been successfully deleted.
 * @throws {Error} Throws an error if the Thing Type deletion fails.
 */
export declare function deleteThingType(thingTypeName: string): Promise<void>;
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
export declare function listThingTypes(params: {
    nextToken?: string;
    maxResults?: number;
    thingTypeName?: string;
}): Promise<ListThingTypesResponse>;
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
 * Update an existing IoT Thing Group in AWS IoT
 *
 * @param {Object} [params]
 * @param {string} [params.thingGroupName] - The name of the IoT Thing Group to update.
 * @param {string} [params.thingGroupProperties] - The properties for the Thing Group (Optional).
 * @param {number} [params.expectedVersion] - The expected version of the thing group (Optional).
 * @returns {Promise<void>} Returns a promise that resolves when the Thing Group has been successfully updated.
 * @throws {Error} Throws an error if the Thing Group update fails.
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
 * List IoT Thing Groups in AWS IoT
 *
 * @param {ListThingGroupsOptions} [params] - Optional parameters for listing thing groups.
 * @param {string} [params.nextToken]
 * @param {number} [params.maxResults]
 * @param {string} [params.parentGroup]
 * @returns {Promise<ListThingGroupsCommandOutput>} Returns a promise that resolves to an object containing thing groups and related data.
 * @throws {Error} Throws an error if listing the Thing Groups fails.
 */
export declare function listThingGroups(params: {
    nextToken?: string;
    maxResults?: number;
    parentGroup?: string;
}): Promise<ListThingGroupsCommandOutput>;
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
export declare function createDynamicThingGroup(params: {
    thingGroupName: string;
    queryString: string;
    queryVersion?: string;
    description?: string;
}): Promise<string>;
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
export declare function updateDynamicThingGroup(params: {
    thingGroupName: string;
    queryString: string;
    queryVersion?: string;
    description?: string;
}): Promise<void>;
/**
 * Delete a dynamic thing group in AWS IoT.
 *
 * @param {string} groupName - The name of the dynamic thing group to delete.
 * @param {boolean} recursiveDelete - If true, delete all nested thing groups as well.
 * @returns {Promise<void>} Returns a promise that resolves if the operation is successful.
 * @throws {Error} Throws an error if the deletion of the dynamic thing group fails.
 */
export declare function deleteDynamicThingGroup(groupName: string, recursiveDelete?: boolean): Promise<void>;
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
export declare const addThingToThingGroup: (thingName: string, thingGroupName: string, thingGroupArn?: string, overrideDynamicGroups?: boolean) => Promise<AddThingToThingGroupCommandOutput>;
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
export declare function listThingsInThingGroup(thingGroupName: string): Promise<ListThingsInThingGroupCommandOutput>;
/**
 * Create a new IoT certificate and key
 *
 * @param {boolean} setActive - Whether to set the certificate to active (Optional, default is false).
 * @returns {Promise<CreateCertificateResponse>} Returns a promise that resolves to an object containing the ARN, ID, and PEM format data of the newly created certificate and key.
 * @throws {Error} Throws an error if the certificate and key creation fails.
 */
export declare function createCertificate(setActive?: boolean): Promise<CreateKeysAndCertificateResponse>;
/**
 * Delete an IoT certificate in AWS IoT
 *
 * @param {string} certificateId - The ID of the certificate to delete.
 * @param {boolean} forceDelete - Indicates whether the certificate is to be deleted without being deactivated.
 * @returns {Promise<DeleteCertificateResponse>} Returns a promise that resolves to an object containing the ID of the deleted certificate.
 * @throws {Error} Throws an error if the certificate deletion fails.
 */
export declare function deleteCertificate(certificateId: string, forceDelete?: boolean): Promise<void>;
/**
 * Register an IoT certificate in AWS IoT
 * @param {Object} [params]
 * @param {string} [params.certificatePem] - The certificate data, in PEM format.
 * @param {string} [params.caCertificatePem] - The CA certificate data, in PEM format.
 * @param {boolean} [params.setAsActive] - Specifies whether the certificate is active.
 * @returns {Promise<RegisterCertificateResponse>} Returns a promise that resolves to an object containing the ARN and the ID of the registered certificate.
 * @throws {Error} Throws an error if the certificate registration fails.
 */
export declare function registerCertificate(params: {
    certificatePem: string;
    caCertificatePem?: string;
    setAsActive?: boolean | undefined;
    status?: "ACTIVE" | "INACTIVE" | "REVOKED" | "PENDING_TRANSFER" | "REGISTER_INACTIVE" | "PENDING_ACTIVATION";
}): Promise<RegisterCertificateResponse>;
/**
 * List all IoT certificates in AWS IoT
 *
 * @param {string} pageSize - The number of results per page.
 * @param {string} marker - The marker for the next set of results.
 * @returns {Promise<ListCertificatesResult>} Returns a promise that resolves to an object containing an array of certificates and a next marker if available.
 * @throws {Error} Throws an error if listing the certificates fails.
 */
export declare function listCertificates(pageSize?: number, marker?: string): Promise<ListCertificatesResponse>;
/**
 * Update the status of an IoT certificate
 * @param {Object} [params]
 * @param {string} [params.certificateId] - The certificate ID.
 * @param {string} [params.newStatus] - The new status for the certificate ('ACTIVE', 'INACTIVE', 'REVOKED', etc.)
 * @returns {Promise<UpdateCertificateResponse>} Returns a promise that resolves to an object containing the new status and the certificate ID.
 * @throws {Error} Throws an error if the certificate update fails.
 */
export declare function updateCertificate(params: {
    certificateId: string;
    newStatus: CertificateStatus | undefined;
}): Promise<UpdateCertificateResponse>;
/**
 * Attach a principal (usually a certificate) to an IoT thing.
 * @param {Object} [params]
 * @param {string} [params.thingName] - The name of the IoT thing.
 * @param {string} [params.principal] - The ARN of the principal (certificate).
 * @returns {Promise<void>} Returns a promise that resolves if the operation is successful.
 * @throws {Error} Throws an error if attaching the principal fails.
 */
export declare function attachThingPrincipal(params: {
    thingName: string;
    principal: string;
}): Promise<void>;
