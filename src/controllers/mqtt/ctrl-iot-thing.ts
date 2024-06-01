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
	DeleteThingCommand,
	DeleteThingGroupCommand,
	DeleteThingTypeCommand,
	IoTClient,
	ListCertificatesCommand,
	ListCertificatesResponse,
	ListThingGroupsCommand,
	ListThingGroupsCommandOutput,
	ListThingGroupsForThingCommand,
	ListThingGroupsForThingCommandOutput,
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

import { UpdateCertificateResponse } from "aws-sdk/clients/transfer";
import { serverLogger } from "../../middleware/logger/serverLogger";
import { ErrorCodes, ServerError } from "../../middleware/errors/errorHandler";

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
export async function createThing(params: {
	thingName: string;
	thingTypeName?: string;
	attributes?: Record<string, string>;
}): Promise<CreateThingResponse> {
	const iotClient = new IoTClient({ region: "ap-south-1" }); // Provide options as necessary

	try {
		const { thingArn, thingName } = await iotClient.send(new CreateThingCommand(params));

		return {
			thingArn: thingArn || "",
			thingName: thingName,
		};
	} catch (error) {
		throw new ServerError("An error occurred while creating the Thing", ErrorCodes.FAILED_TO_CREATE_IN_AWS, {}, error);
	}
}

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
export async function updateThing(params: {
	thingName: string;
	thingTypeName?: string;
	attributes?: Record<string, string>;
	expectedVersion?: number;
	removeThingType?: boolean;
}): Promise<void> {
	const iotClient = new IoTClient({ region: "ap-south-1" }); // Provide options as necessary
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
		throw new ServerError("An error occurred while updating the Thing", ErrorCodes.FAILED_TO_UPDATE_DATA_IN_AWS, {}, error);
	}
}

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
export async function deleteThing(params: { thingName: string; expectedVersion?: number }): Promise<void> {
	// Initialize the IoT Client
	const iotClient = new IoTClient({ region: "ap-south-1" }); // Provide options as necessary

	try {
		// Call the DeleteThing API
		await iotClient.send(new DeleteThingCommand(params));
		serverLogger.info(`Successfully deleted Thing ${params.thingName}`);
	} catch (error) {
		throw new ServerError("An error occurred while deleting the Thing", ErrorCodes.FAILED_TO_DELETE_IN_AWS, {}, error);
	}
}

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
export async function listThings(params: { nextToken?: string; maxResults?: number; thingTypeName?: string }): Promise<ListThingsResponse> {
	// Initialize the IoT Client
	const iotClient = new IoTClient({ region: "ap-south-1" }); // Provide options as necessary

	try {
		// Call the ListThings API
		const { things, nextToken } = await iotClient.send(new ListThingsCommand(params));

		return {
			things: things || [],
			nextToken,
		};
	} catch (error) {
		throw new ServerError("An error occurred while listing the Thing", ErrorCodes.FAILED_TO_GET_DATA_FROM_AWS, {}, error);
	}
}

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
export async function createThingType(params: {
	thingTypeName: string;
	description?: string;
	tags?: Array<{ Key: string; Value: string }>;
}): Promise<CreateThingTypeResponse> {
	const iotClient = new IoTClient({ region: "ap-south-1" }); // Provide options as necessary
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
		const { thingTypeArn, thingTypeName } = await iotClient.send(new CreateThingTypeCommand(_params));

		return {
			thingTypeArn: thingTypeArn || "",
			thingTypeName: thingTypeName,
		};
	} catch (error) {
		throw new ServerError("An error occurred while creating the Thing Type.", ErrorCodes.FAILED_TO_CREATE_IN_AWS, {}, error)
	}
}

/**
 * Deletes an existing IoT Thing Type in AWS IoT with the specified name.
 *
 * @function
 * @name deleteThingType
 * @param {string} thingTypeName - Name of the Thing Type to delete.
 * @returns {Promise<void>} Returns a Promise that resolves when the Thing Type is successfully deleted.
 * @throws {Error} Throws an error if there is an issue while deleting the Thing Type.
 */
export async function deleteThingType(thingTypeName: string): Promise<void> {
	// Initialize the IoT Client
	const iotClient = new IoTClient({ region: "ap-south-1" }); // Provide options as necessary

	// Define the params variable
	const params = {
		thingTypeName,
	};

	try {
		// Call the DeleteThingType API
		await iotClient.send(new DeleteThingTypeCommand(params));
		serverLogger.info(`Successfully deleted Thing Type ${thingTypeName}`);
	} catch (error) {
		throw new ServerError("An error occurred while deleting the Thing Type", ErrorCodes.FAILED_TO_DELETE_IN_AWS, {}, error);
	}
}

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
export async function listThingTypes(params: { nextToken?: string; maxResults?: number; thingTypeName?: string }): Promise<ListThingTypesResponse> {
	// Initialize the IoT Client
	const iotClient = new IoTClient({ region: "ap-south-1" }); // Provide options as necessary

	try {
		// Call the ListThingTypes API
		const { thingTypes, nextToken } = await iotClient.send(new ListThingTypesCommand(params));

		return {
			thingTypes: thingTypes || [],
			nextToken,
		};
	} catch (error) {
		throw new ServerError("An error occurred while listing the Thing Type", ErrorCodes.FAILED_TO_GET_DATA_FROM_AWS, {}, error);
	}
}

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
export async function createThingGroup(params: {
	thingGroupName: string;
	parentGroupName?: string;
	description?: string;
	tags?: Array<{ Key: string; Value: string }>;
	attributes?: Record<string, string>;
}): Promise<CreateThingGroupResponse> {
	const iotClient = new IoTClient({ region: "ap-south-1" }); // Provide options as necessary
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
		throw new ServerError("An error occurred while creating the Thing Group", ErrorCodes.FAILED_TO_CREATE_IN_AWS, {}, error);
	}
}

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
	const iotClient = new IoTClient({ region: "ap-south-1" }); // Provide options as necessary

	// Define the params variable using the function's options

	try {
		// Call the UpdateThingGroup API
		await iotClient.send(new UpdateThingGroupCommand(params));
		serverLogger.info(`Successfully updated Thing Group ${params.thingGroupName}`);
	} catch (error) {
		throw new ServerError("An error occurred while updating the Thing Group", ErrorCodes.FAILED_TO_UPDATE_DATA_IN_AWS, {}, error);
	}
}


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
export async function deleteThingGroup(groupName: string, recursiveDelete = false): Promise<void> {
	// Initialize the IoT Client
	const iotClient = new IoTClient({ region: "ap-south-1" }); // Provide options as necessary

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
		throw new ServerError("An error occurred while deleting the dynamic thing group", ErrorCodes.FAILED_TO_DELETE_IN_AWS, {}, error);
	}
}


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
export async function listThingGroups(params: {
	nextToken?: string;
	maxResults?: number;
	parentGroup?: string;
}): Promise<ListThingGroupsCommandOutput> {
	// Initialize the IoT Client
	const iotClient = new IoTClient({ region: "ap-south-1" }); // Provide options as necessary

	try {
		// Call the ListThingGroups API
		const output = await iotClient.send(new ListThingGroupsCommand(params));
		return output;
	} catch (error) {
		throw new ServerError("An error occurred while listing Thing Groups", ErrorCodes.FAILED_TO_GET_DATA_FROM_AWS, {}, error);
	}
}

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
export async function createDynamicThingGroup(params: {
	thingGroupName: string;
	queryString: string;
	queryVersion?: string;
	description?: string;
}): Promise<string> {
	// Initialize the IoT Client
	const iotClient = new IoTClient({ region: "ap-south-1" }); // Provide options as necessary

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
		throw new ServerError("An error occurred while creating the dynamic thing group", ErrorCodes.FAILED_TO_CREATE_IN_AWS, {}, error);
	}
}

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
export async function updateDynamicThingGroup(params: {
	thingGroupName: string;
	queryString: string;
	queryVersion?: string;
	description?: string;
}): Promise<void> {
	// Initialize the IoT Client
	const iotClient = new IoTClient({ region: "ap-south-1" }); // Provide options as necessary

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
		throw new ServerError("An error occurred while updating the dynamic thing group", ErrorCodes.FAILED_TO_UPDATE_DATA_IN_AWS, {}, error);
	}
}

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
export const addThingToThingGroup = async (
	thingName: string,
	thingGroupName: string,
	thingGroupArn?: string,
	overrideDynamicGroups?: boolean
): Promise<AddThingToThingGroupCommandOutput> => {
	const client = new IoTClient({ region: "ap-south-1" }); // Replace with your preferred AWS region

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
	} catch (error) {
		throw new ServerError(`Error adding Thing ${thingName} to Thing Group ${thingGroupName}`, ErrorCodes.FAILED_TO_UPDATE_DATA_IN_AWS, {}, error);
	}
};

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
export async function listThingsInThingGroup(thingGroupName: string, maxResults?: number): Promise<ListThingsInThingGroupCommandOutput> {
	const iotClient = new IoTClient({ region: "ap-south-1" });

	const command = new ListThingsInThingGroupCommand({
		thingGroupName,
		maxResults,
	});

	try {
		const result = await iotClient.send(command);
		return result;
	} catch (error) {
		// Log the error and re-throw it for higher-level handling
		throw new ServerError(`An error occurred while listing things in group ${thingGroupName}`, ErrorCodes.FAILED_TO_UPDATE_DATA_IN_AWS, {}, error);
	}
}

/**
 * Creates a new IoT certificate and key pair.
 *
 * @function
 * @name createCertificate
 * @param {boolean} [setActive=false] - Indicates whether to set the created certificate as active. Optional, default is false.
 * @returns {Promise<CreateKeysAndCertificateResponse>} Returns a promise that resolves to an object containing the ARN, ID, and PEM format data of the newly created certificate and key.
 * @throws {Error} Throws an error if there is an issue while creating the certificate and key pair.
 */
export async function createCertificate(setActive: boolean = false): Promise<CreateKeysAndCertificateResponse> {
	const iotClient = new IoTClient({ region: "ap-south-1" }); // Provide options as necessary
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
		throw new ServerError(`An error occurred while creating the certificate and key`, ErrorCodes.FAILED_TO_CREATE_IN_AWS, {}, error);
	}
}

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
export async function deleteCertificate(certificateId: string, forceDelete = false): Promise<void> {
	// Initialize the IoT Client
	const iotClient = new IoTClient({ region: "ap-south-1" }); // Provide options as necessary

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
		throw new ServerError(`An error occurred while deleting the certificate`, ErrorCodes.FAILED_TO_DELETE_IN_AWS, {}, error);
	}
}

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
export async function registerCertificate(params: {
	certificatePem: string;
	caCertificatePem?: string;
	setAsActive?: boolean | undefined;
	status?: "ACTIVE" | "INACTIVE" | "REVOKED" | "PENDING_TRANSFER" | "REGISTER_INACTIVE" | "PENDING_ACTIVATION";
}): Promise<RegisterCertificateResponse> {
	// Initialize the IoT Client
	const iotClient = new IoTClient({ region: "ap-south-1" }); // Provide options as necessary

	try {
		// Call the RegisterCertificate API
		const { certificateArn, certificateId } = await iotClient.send(new RegisterCertificateCommand(params));

		return {
			certificateArn: certificateArn || "",
			certificateId: certificateId || "",
		};
	} catch (error) {
		throw new ServerError(`An error occurred while registering the certificate`, ErrorCodes.FAILED_TO_ATTACH_IN_AWS, {}, error);
	}
}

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
export async function listCertificates(pageSize: number = 50, marker?: string): Promise<ListCertificatesResponse> {
	// Initialize the IoT Client
	const iotClient = new IoTClient({ region: "ap-south-1" }); // Provide options as necessary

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
		throw new ServerError(`An error occurred while listing the certificate`, ErrorCodes.FAILED_TO_GET_DATA_FROM_AWS, {}, error);
	}
}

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
export async function updateCertificate(params: {
	certificateId: string;
	newStatus: CertificateStatus | undefined;
}): Promise<UpdateCertificateResponse> {
	// Initialize the IoT Client
	const iotClient = new IoTClient({ region: "ap-south-1" }); // Provide options as necessary

	try {
		// Call the UpdateCertificate API
		await iotClient.send(new UpdateCertificateCommand(params));

		return {
			CertificateId: params.certificateId,
		};
	} catch (error) {
		throw new ServerError(`An error occurred while updating the certificate`, ErrorCodes.FAILED_TO_UPDATE_DATA_IN_AWS, {}, error);
	}
}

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
export async function attachThingPrincipal(params: { thingName: string; principal: string }): Promise<void> {
	// Initialize the IoT Client
	const iotClient = new IoTClient({ region: "ap-south-1" }); // Provide options as necessary

	try {
		// Call the AttachThingPrincipal API
		await iotClient.send(new AttachThingPrincipalCommand(params));
		serverLogger.info(`Successfully attached principal ${params.principal} to thing ${params.thingName}`);
	} catch (error) {
		throw new ServerError(`An error occurred while attaching the principal to the thing`, ErrorCodes.FAILED_TO_ATTACH_IN_AWS, {}, error);
	}
}

export async function listThingGroupsForThing(
	thingName: string,
	nextToken?: string,
	maxResults?: number
): Promise<ListThingGroupsForThingCommandOutput> {
	const iotClient = new IoTClient({ region: "ap-south-1" }); // Provide options as necessary

	const command = new ListThingGroupsForThingCommand({
		thingName,
		nextToken,
		maxResults,
	});

	try {
		const result = await iotClient.send(command);
		return result;
	} catch (error) {
		// Log the error and re-throw it for higher-level handling ggd
		throw new ServerError(`An error occurred while listing thing groups in thing ${thingName}`, ErrorCodes.FAILED_TO_GET_DATA_FROM_AWS, {}, error);
	}
}
