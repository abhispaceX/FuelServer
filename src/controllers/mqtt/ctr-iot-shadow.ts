import { CreateThingCommand, CreateThingGroupCommand, CreateThingTypeCommand, IoTClient } from "@aws-sdk/client-iot";
import { CreateThingGroupResponse, CreateThingResponse, CreateThingTypeResponse } from "aws-sdk/clients/iot";
import { Request, Response } from "express";

import AWS from "aws-sdk";
import { serverLogger } from "../../middleware/logger/serverLogger";

AWS.config.update({
	region: "your-region", // Replace with your AWS region
	accessKeyId: "your-access-key-id", // Replace with your Access Key ID
	secretAccessKey: "your-secret-access-key", // Replace with your Secret Access Key
});

const iotClient = new IoTClient({});



/**
 * @typedef {Object} CreateThingResponse
 * @property {string} thingArn - The Amazon Resource Name (ARN) of the newly created IoT Thing.
 * @property {string} thingName - The name of the newly created IoT Thing.
 */

/**
 * Create a new IoT Thing in AWS IoT
 *
 * @param {string} thingName - The name of the IoT Thing to create.
 * @param {string} thingTypeName - The name of the Thing Type to associate with the new Thing (Optional).
 * @param {Record<string, string>} attributes - Custom attributes to be added to the new Thing (Optional).
 * @returns {Promise<CreateThingResponse>} Returns a promise that resolves to an object containing the ARN and the name of the newly created Thing.
 * @throws {Error} Throws an error if the Thing creation fails.
 */
export async function createThing(
	thingName: string,
	thingTypeName?: string,
	attributes?: Record<string, string>
  ): Promise<CreateThingResponse> {
	const iotClient = new IoTClient({}); // Provide options as necessary
	const params = {
	  thingName,
	  thingTypeName,
	  attributePayload: {
		attributes: attributes || {}
	  }
	};
  
	try {
	  const { thingArn } = await iotClient.send(new CreateThingCommand(params));
	  
	  return {
		thingArn: thingArn || '',
		thingName
	  };
	} catch (error) {
	  console.error(`An error occurred while creating the Thing: ${error.message}`);
	  throw new Error(`Failed to create Thing: ${error.message}`);
	}
  }


/**
 * @typedef {Object} CreateThingTypeResponse
 * @property {string} thingTypeArn - The Amazon Resource Name (ARN) of the newly created IoT Thing Type.
 * @property {string} thingTypeName - The name of the newly created IoT Thing Type.
 */

/**
 * Create a new IoT Thing Type in AWS IoT
 *
 * @param {string} thingTypeName - The name of the IoT Thing Type to create.
 * @param {string} description - The description for the new Thing Type (Optional).
 * @param {Array<{Key: string, Value: string}>} tags - Tags to be added to the new Thing Type (Optional).
 * @param {Record<string, string>} attributes - Custom attributes to be added to the new Thing Type (Optional).
 * @returns {Promise<CreateThingTypeResponse>} Returns a promise that resolves to an object containing the ARN and the name of the newly created Thing Type.
 * @throws {Error} Throws an error if the Thing Type creation fails.
 */
export async function createThingType(
	thingTypeName: string,
	description?: string,
	tags?: Array<{ Key: string; Value: string }>,
	attributes?: Record<string, string>
  ): Promise<CreateThingTypeResponse> {
	const iotClient = new IoTClient({}); // Provide options as necessary
	const params = {
	  thingTypeName,
	  thingTypeProperties: {
		thingTypeDescription: description,
		searchableAttributes: attributes ? Object.keys(attributes) : []
	  },
	  tags: tags?.map((tag) => ({
		Key: tag.Key,
		Value: tag.Value,
	  })),
	};
  
	try {
	  const { thingTypeArn } = await iotClient.send(new CreateThingTypeCommand(params));
  
	  return {
		thingTypeArn: thingTypeArn || '',
		thingTypeName,
	  };
	} catch (error) {
	  console.error(`An error occurred while creating the Thing Type: ${error.message}`);
	  throw new Error(`Failed to create Thing Type: ${error.message}`);
	}
  }
  
  /**
   * @typedef {Object} CreateThingGroupResponse
   * @property {string} thingGroupArn - The Amazon Resource Name (ARN) of the newly created IoT Thing Group.
   * @property {string} thingGroupName - The name of the newly created IoT Thing Group.
   */
  
  /**
   * Create a new IoT Thing Group in AWS IoT
   *
   * @param {string} thingGroupName - The name of the IoT Thing Group to create.
   * @param {string} parentGroupName - The name of the parent Thing Group (Optional).
   * @param {string} description - The description for the new Thing Group (Optional).
   * @param {Array<{Key: string, Value: string}>} tags - Tags to be added to the new Thing Group (Optional).
   * @param {Record<string, string>} attributes - Custom attributes to be added to the new Thing Group (Optional).
   * @returns {Promise<CreateThingGroupResponse>} Returns a promise that resolves to an object containing the ARN and the name of the newly created Thing Group.
   * @throws {Error} Throws an error if the Thing Group creation fails.
   */
  export async function createThingGroup(
	thingGroupName: string,
	parentGroupName?: string,
	description?: string,
	tags?: Array<{ Key: string; Value: string }>,
	attributes?: Record<string, string>
  ): Promise<CreateThingGroupResponse> {
	const iotClient = new IoTClient({}); // Provide options as necessary
	const params = {
	  thingGroupName,
	  parentGroupName,
	  thingGroupProperties: {
		thingGroupDescription: description,
		attributePayload: {
		  attributes: attributes || {},
		},
	  },
	  tags: tags?.map((tag) => ({
		Key: tag.Key,
		Value: tag.Value,
	  })),
	};
  
	try {
	  const { thingGroupArn } = await iotClient.send(
		new CreateThingGroupCommand(params)
	  );
  
	  return {
		thingGroupArn: thingGroupArn || "",
		thingGroupName,
	  };
	} catch (error) {
	  console.error(
		`An error occurred while creating the Thing Group: ${error.message}`
	  );
	  throw new Error(`Failed to create Thing Group: ${error.message}`);
	}
  }