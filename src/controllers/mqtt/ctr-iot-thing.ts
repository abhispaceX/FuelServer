import {
	AddThingToThingGroupCommand,
	AddThingToThingGroupCommandOutput,
	AttachThingPrincipalCommand,
	CertificateStatus,
	CreateDynamicThingGroupCommand,
	CreateKeysAndCertificateCommand,
	CreateKeysAndCertificateResponse,
	CreateThingCommand,
	CreateThingGroupCommand,
	CreateThingTypeCommand,
	DeleteCertificateCommand,
	DeleteCertificateCommandOutput,
	DeleteThingCommand,
	DeleteThingGroupCommand,
	DeleteThingTypeCommand,
	IoTClient,
	ListCertificatesCommand,
	ListCertificatesResponse,
	ListThingGroupsCommand,
	ListThingGroupsCommandOutput,
	ListThingTypesCommand,
	ListThingTypesResponse,
	ListThingsCommand,
	ListThingsInThingGroupCommand,
	ListThingsInThingGroupCommandOutput,
	ListThingsResponse,
	RegisterCertificateCommand,
	RegisterCertificateResponse,
	UpdateCertificateCommand,
	UpdateDynamicThingGroupCommand,
	UpdateThingCommand,
	UpdateThingGroupCommand,
} from "@aws-sdk/client-iot";
import { CreateThingGroupResponse, CreateThingResponse, CreateThingTypeResponse } from "aws-sdk/clients/iot";

import { DeleteCertificateResponse } from "aws-sdk/clients/dms";
import { UpdateCertificateResponse } from "aws-sdk/clients/transfer";
import { serverLogger } from "../../middleware/logger/serverLogger";

/**
 * Create a new IoT Thing in AWS IoT
 * @param {Object} params
 * @param {string} thingName - The name of the IoT Thing to create.
 * @param {string} thingTypeName - The name of the Thing Type to associate with the new Thing (Optional).
 * @param {Record<string, string>} attributes - Custom attributes to be added to the new Thing (Optional).
 * @returns {Promise<CreateThingResponse>} Returns a promise that resolves to an object containing the ARN and the name of the newly created Thing.
 * @throws {Error} Throws an error if the Thing creation fails.
 */
export async function createThing(params: {
	thingName: string;
	thingTypeName?: string;
	attributes?: Record<string, string>;
}): Promise<CreateThingResponse> {
	const iotClient = new IoTClient({region: "ap-south-1"}); // Provide options as necessary

	try {
		const { thingArn, thingName } = await iotClient.send(new CreateThingCommand(params));

		return {
			thingArn: thingArn || "",
			thingName: thingName,
		};
	} catch (error) {
		serverLogger.error(`An error occurred while creating the Thing`);
		throw error;
	}
}

/**
 * Update an existing IoT Thing
 *
 * @param {Object} [params]
 * @param {string} [params.thingName] - The name of the IoT Thing to update.
 * @param {string} [params.thingTypeName] - The name of the Thing Type to associate with the existing Thing (Optional).
 * @throws {Error} Throws an error if the Thing update fails.
 */
export async function updateThing(params: {
	thingName: string;
	thingTypeName?: string;
	attributes?: Record<string, string>;
	expectedVersion?: number;
	removeThingType?: boolean;
}): Promise<void> {
	const iotClient = new IoTClient({region: "ap-south-1"}); // Provide options as necessary
	const _params = {
		...params,
		attributePayload: {
			attributes: params?.attributes,
		},
	};

	try {
		await iotClient.send(new UpdateThingCommand(_params));
		serverLogger.info(`Successfully updated Thing ${params.thingName}`);
	} catch (error) {
		serverLogger.error(`An error occurred while updating the Thing`);
		throw error;
	}
}

/**
 * Delete an existing IoT Thing in AWS IoT
 *
 * @param {Object} [params]
 * @param {string} [params.thingName] - The name of the IoT Thing to delete.
 * @param {number} [params.expectedVersion] - The expected version of the Thing record (Optional).
 * @returns {Promise<void>} Returns a promise that resolves when the Thing has been successfully deleted.
 * @throws {Error} Throws an error if the Thing deletion fails.
 */
export async function deleteThing(params: { thingName: string; expectedVersion?: number }): Promise<void> {
	// Initialize the IoT Client
	const iotClient = new IoTClient({region: "ap-south-1"}); // Provide options as necessary

	try {
		// Call the DeleteThing API
		await iotClient.send(new DeleteThingCommand(params));
		serverLogger.info(`Successfully deleted Thing ${params.thingName}`);
	} catch (error) {
		serverLogger.error(`An error occurred while deleting the Thing`);
		throw error;
	}
}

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
export async function listThings(params: { nextToken?: string; maxResults?: number; thingTypeName?: string }): Promise<ListThingsResponse> {
	// Initialize the IoT Client
	const iotClient = new IoTClient({region: "ap-south-1"}); // Provide options as necessary

	try {
		// Call the ListThings API
		const { things, nextToken } = await iotClient.send(new ListThingsCommand(params));

		return {
			things: things || [],
			nextToken,
		};
	} catch (error) {
		serverLogger.error(`An error occurred while listing the Things`);
		throw error;
	}
}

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
export async function createThingType(params: {
	thingTypeName: string;
	description?: string;
	tags?: Array<{ Key: string; Value: string }>;
	attributes?: Record<string, string>;
}): Promise<CreateThingTypeResponse> {
	const iotClient = new IoTClient({region: "ap-south-1"}); // Provide options as necessary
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
		const { thingTypeArn, thingTypeName } = await iotClient.send(new CreateThingTypeCommand(_params));

		return {
			thingTypeArn: thingTypeArn || "",
			thingTypeName: thingTypeName,
		};
	} catch (error) {
		serverLogger.error(`An error occurred while creating the Thing Type`);
		throw error;
	}
}

/**
 * Delete an existing IoT Thing Type in AWS IoT
 *
 * @param {string} thingTypeName - The name of the IoT Thing Type to delete.
 * @returns {Promise<void>} Returns a promise that resolves when the Thing Type has been successfully deleted.
 * @throws {Error} Throws an error if the Thing Type deletion fails.
 */
export async function deleteThingType(thingTypeName: string): Promise<void> {
	// Initialize the IoT Client
	const iotClient = new IoTClient({region: "ap-south-1"}); // Provide options as necessary

	// Define the params variable
	const params = {
		thingTypeName,
	};

	try {
		// Call the DeleteThingType API
		await iotClient.send(new DeleteThingTypeCommand(params));
		serverLogger.info(`Successfully deleted Thing Type ${thingTypeName}`);
	} catch (error) {
		serverLogger.error(`An error occurred while deleting the Thing Type`);
		throw error;
	}
}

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
export async function listThingTypes(params: { nextToken?: string; maxResults?: number; thingTypeName?: string }): Promise<ListThingTypesResponse> {
	// Initialize the IoT Client
	const iotClient = new IoTClient({region: "ap-south-1"}); // Provide options as necessary

	try {
		// Call the ListThingTypes API
		const { thingTypes, nextToken } = await iotClient.send(new ListThingTypesCommand(params));

		return {
			thingTypes: thingTypes || [],
			nextToken,
		};
	} catch (error) {
		serverLogger.error(`An error occurred while listing the Thing Types`);
		throw error;
	}
}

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
export async function createThingGroup(params: {
	thingGroupName: string;
	parentGroupName?: string;
	description?: string;
	tags?: Array<{ Key: string; Value: string }>;
	attributes?: Record<string, string>;
}): Promise<CreateThingGroupResponse> {
	const iotClient = new IoTClient({region: "ap-south-1"}); // Provide options as necessary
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
		const { thingGroupArn, thingGroupName } = await iotClient.send(new CreateThingGroupCommand(params));

		return {
			thingGroupArn: thingGroupArn || "",
			thingGroupName: thingGroupName,
		};
	} catch (error) {
		serverLogger.error(`An error occurred while creating the Thing Group`);
		throw error;
	}
}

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
export async function updateThingGroup(params: {
	thingGroupName: string;
	thingGroupProperties: {
		thingGroupDescription?: string;
		attributePayload?: {
			attributes?: { [key: string]: string };
			merge?: boolean;
		};
	};
	expectedVersion?: number;
}): Promise<void> {
	// Initialize the IoT Client
	const iotClient = new IoTClient({region: "ap-south-1"}); // Provide options as necessary

	// Define the params variable using the function's options

	try {
		// Call the UpdateThingGroup API
		await iotClient.send(new UpdateThingGroupCommand(params));
		serverLogger.info(`Successfully updated Thing Group ${params.thingGroupName}`);
	} catch (error) {
		serverLogger.error(`An error occurred while updating the Thing Group`);
		throw error;
	}
}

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
export async function listThingGroups(params: {
	nextToken?: string;
	maxResults?: number;
	parentGroup?: string;
}): Promise<ListThingGroupsCommandOutput> {
	// Initialize the IoT Client
	const iotClient = new IoTClient({region: "ap-south-1"}); // Provide options as necessary

	try {
		// Call the ListThingGroups API
		const output = await iotClient.send(new ListThingGroupsCommand(params));
		return output;
	} catch (error) {
		serverLogger.error(`An error occurred while listing Thing Groups`);
		throw error;
	}
}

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
export async function createDynamicThingGroup(params: {
	thingGroupName: string;
	queryString: string;
	queryVersion?: string;
	description?: string;
}): Promise<string> {
	// Initialize the IoT Client
	const iotClient = new IoTClient({region: "ap-south-1"}); // Provide options as necessary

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
		const { thingGroupArn } = await iotClient.send(new CreateDynamicThingGroupCommand(_params));
		serverLogger.info(`Successfully created dynamic thing group ${params.thingGroupName} with ARN ${thingGroupArn}`);
		return thingGroupArn || "";
	} catch (error) {
		serverLogger.error(`An error occurred while creating the dynamic thing group`);
		throw error;
	}
}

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
export async function updateDynamicThingGroup(params: {
	thingGroupName: string;
	queryString: string;
	queryVersion?: string;
	description?: string;
}): Promise<void> {
	// Initialize the IoT Client
	const iotClient = new IoTClient({region: "ap-south-1"}); // Provide options as necessary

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
		await iotClient.send(new UpdateDynamicThingGroupCommand(_params));
		serverLogger.info(`Successfully updated dynamic thing group ${params.thingGroupName}`);
	} catch (error) {
		serverLogger.error(`An error occurred while updating the dynamic thing group`);
		throw error;
	}
}

/**
 * Delete a dynamic thing group in AWS IoT.
 *
 * @param {string} groupName - The name of the dynamic thing group to delete.
 * @param {boolean} recursiveDelete - If true, delete all nested thing groups as well.
 * @returns {Promise<void>} Returns a promise that resolves if the operation is successful.
 * @throws {Error} Throws an error if the deletion of the dynamic thing group fails.
 */
export async function deleteDynamicThingGroup(groupName: string, recursiveDelete = false): Promise<void> {
	// Initialize the IoT Client
	const iotClient = new IoTClient({region: "ap-south-1"}); // Provide options as necessary

	// Define the parameters for the DeleteThingGroup API call
	const params = {
		thingGroupName: groupName,
		recursiveDelete,
	};

	try {
		// Call the DeleteThingGroup API
		await iotClient.send(new DeleteThingGroupCommand(params));
		serverLogger.info(`Successfully deleted dynamic thing group ${groupName}`);
	} catch (error) {
		serverLogger.error(`An error occurred while deleting the dynamic thing group`);
		throw error;
	}
}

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
export const addThingToThingGroup = async (
	thingName: string,
	thingGroupName: string,
	thingGroupArn?: string,
	overrideDynamicGroups?: boolean
): Promise<AddThingToThingGroupCommandOutput> => {
	const client = new IoTClient({region: "ap-south-1"}); // Replace with your preferred AWS region

	const params = {
		thingName,
		thingGroupName,
		thingGroupArn: thingGroupArn || undefined,
		overrideDynamicGroups: overrideDynamicGroups || undefined,
	};

	try {
		const data = await client.send(new AddThingToThingGroupCommand(params));
		serverLogger.info(`Successfully added Thing ${thingName} to Thing Group ${thingGroupName}:`);
		return data;
	} catch (err) {
		serverLogger.error(`Error adding Thing ${thingName} to Thing Group ${thingGroupName}:`);
		throw err;
	}
};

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
export async function listThingsInThingGroup(thingGroupName: string, maxResults?: number): Promise<ListThingsInThingGroupCommandOutput> {
	const iotClient = new IoTClient({region: "ap-south-1"});

	const command = new ListThingsInThingGroupCommand({
		thingGroupName, maxResults
	});

	try {
		const result = await iotClient.send(command);
		return result;
	} catch (error) {
		// Log the error and re-throw it for higher-level handling
		serverLogger.error(`An error occurred while listing things in group ${thingGroupName}:`);
		throw error;
	}
}

/**
 * Create a new IoT certificate and key
 *
 * @param {boolean} setActive - Whether to set the certificate to active (Optional, default is false).
 * @returns {Promise<CreateCertificateResponse>} Returns a promise that resolves to an object containing the ARN, ID, and PEM format data of the newly created certificate and key.
 * @throws {Error} Throws an error if the certificate and key creation fails.
 */
export async function createCertificate(setActive: boolean = false): Promise<CreateKeysAndCertificateResponse> {
	const iotClient = new IoTClient({region: "ap-south-1"}); // Provide options as necessary
	const params = {
		setAsActive: setActive,
	};

	try {
		const { certificateArn, certificateId, certificatePem, keyPair } = await iotClient.send(new CreateKeysAndCertificateCommand(params));

		return {
			certificateArn: certificateArn || "",
			certificateId: certificateId || "",
			certificatePem: certificatePem || "",
			keyPair: keyPair || { PublicKey: "", PrivateKey: "" },
		};
	} catch (error) {
		serverLogger.error(`An error occurred while creating the certificate and key`);
		throw error;
	}
}

/**
 * Delete an IoT certificate in AWS IoT
 *
 * @param {string} certificateId - The ID of the certificate to delete.
 * @param {boolean} forceDelete - Indicates whether the certificate is to be deleted without being deactivated.
 * @returns {Promise<DeleteCertificateResponse>} Returns a promise that resolves to an object containing the ID of the deleted certificate.
 * @throws {Error} Throws an error if the certificate deletion fails.
 */
export async function deleteCertificate(certificateId: string, forceDelete = false): Promise<void> {
	// Initialize the IoT Client
	const iotClient = new IoTClient({region: "ap-south-1"}); // Provide options as necessary

	// Define the parameters for the DeleteCertificate API call
	const params = {
		certificateId,
		forceDelete,
	};

	try {
		// Call the DeleteCertificate API
		await iotClient.send(new DeleteCertificateCommand(params));
		serverLogger.info("Certificate Successfully Deleted.");
	} catch (error) {
		serverLogger.error(`An error occurred while deleting the certificate`);
		throw error;
	}
}

/**
 * Register an IoT certificate in AWS IoT
 * @param {Object} [params]
 * @param {string} [params.certificatePem] - The certificate data, in PEM format.
 * @param {string} [params.caCertificatePem] - The CA certificate data, in PEM format.
 * @param {boolean} [params.setAsActive] - Specifies whether the certificate is active.
 * @returns {Promise<RegisterCertificateResponse>} Returns a promise that resolves to an object containing the ARN and the ID of the registered certificate.
 * @throws {Error} Throws an error if the certificate registration fails.
 */
export async function registerCertificate(params: {
	certificatePem: string;
	caCertificatePem?: string;
	setAsActive?: boolean | undefined;
	status?: "ACTIVE" | "INACTIVE" | "REVOKED" | "PENDING_TRANSFER" | "REGISTER_INACTIVE" | "PENDING_ACTIVATION";
}): Promise<RegisterCertificateResponse> {
	// Initialize the IoT Client
	const iotClient = new IoTClient({region: "ap-south-1"}); // Provide options as necessary

	try {
		// Call the RegisterCertificate API
		const { certificateArn, certificateId } = await iotClient.send(new RegisterCertificateCommand(params));

		return {
			certificateArn: certificateArn || "",
			certificateId: certificateId || "",
		};
	} catch (error) {
		serverLogger.error(`An error occurred while registering the certificate`);
		throw error;
	}
}

/**
 * List all IoT certificates in AWS IoT
 *
 * @param {string} pageSize - The number of results per page.
 * @param {string} marker - The marker for the next set of results.
 * @returns {Promise<ListCertificatesResult>} Returns a promise that resolves to an object containing an array of certificates and a next marker if available.
 * @throws {Error} Throws an error if listing the certificates fails.
 */
export async function listCertificates(pageSize: number = 50, marker?: string): Promise<ListCertificatesResponse> {
	// Initialize the IoT Client
	const iotClient = new IoTClient({region: "ap-south-1"}); // Provide options as necessary

	// Define the parameters for the ListCertificates API call
	const params = {
		pageSize,
		marker,
	};

	try {
		// Call the ListCertificates API
		const data: ListCertificatesResponse = await iotClient.send(new ListCertificatesCommand(params));

		return {
			certificates: data.certificates || [],
			nextMarker: data.nextMarker || "",
		};
	} catch (error) {
		serverLogger.error(`An error occurred while listing the certificates`);
		throw error;
	}
}

/**
 * Update the status of an IoT certificate
 * @param {Object} [params]
 * @param {string} [params.certificateId] - The certificate ID.
 * @param {string} [params.newStatus] - The new status for the certificate ('ACTIVE', 'INACTIVE', 'REVOKED', etc.)
 * @returns {Promise<UpdateCertificateResponse>} Returns a promise that resolves to an object containing the new status and the certificate ID.
 * @throws {Error} Throws an error if the certificate update fails.
 */
export async function updateCertificate(params: {
	certificateId: string;
	newStatus: CertificateStatus | undefined;
}): Promise<UpdateCertificateResponse> {
	// Initialize the IoT Client
	const iotClient = new IoTClient({region: "ap-south-1"}); // Provide options as necessary

	try {
		// Call the UpdateCertificate API
		await iotClient.send(new UpdateCertificateCommand(params));

		return {
			CertificateId: params.certificateId,
		};
	} catch (error) {
		serverLogger.error(`An error occurred while updating the certificate`);
		throw error;
	}
}

/**
 * Attach a principal (usually a certificate) to an IoT thing.
 * @param {Object} [params]
 * @param {string} [params.thingName] - The name of the IoT thing.
 * @param {string} [params.principal] - The ARN of the principal (certificate).
 * @returns {Promise<void>} Returns a promise that resolves if the operation is successful.
 * @throws {Error} Throws an error if attaching the principal fails.
 */
export async function attachThingPrincipal(params: { thingName: string; principal: string }): Promise<void> {
	// Initialize the IoT Client
	const iotClient = new IoTClient({region: "ap-south-1"}); // Provide options as necessary

	try {
		// Call the AttachThingPrincipal API
		await iotClient.send(new AttachThingPrincipalCommand(params));
		serverLogger.info(`Successfully attached principal ${params.principal} to thing ${params.thingName}`);
	} catch (error) {
		serverLogger.error(`An error occurred while attaching the principal to the thing`);
		throw error;
	}
}
