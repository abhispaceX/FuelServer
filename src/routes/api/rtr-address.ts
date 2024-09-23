import express, { NextFunction, Request, Response } from "express";
import {
	srvcAddressCreateType,
	srvcAddressDelete,
	srvcAddressDeleteMany,
	srvcAddressReadById,
	srvcAddressReadByIdType,
	srvcAddressReadMany,
	srvcAddressReadManyById,
	srvcRevisionCreate,
	srvcRevisionCreateMany,
} from "../../core/services";
import {
	validateAddressCreate,
	validateAddressDelete,
	validateAddressRead,
	validateAddressTrigger,
	validateAddressUpdate,
	validateAddresssCreateMany,
	validateAddresssDeleteMany,
	validateAddresssReadMany,
	validateAddresssUpdateMany,
} from "../../middleware/route-validations/rvs-address";

import { authMiddleware } from "../../middleware/authentication/mw-auth";
import { cacheRoute } from "../../core/caching/mw-cache";
import { sanitizeAndValidate } from "../../middleware/route-validations";
import { ErrorCodes, ServerError } from "../../core/utils/errors/errorHandler";
import { serverLogger } from "../../core/utils/logger/serverLogger";
import { CreateThingGroupResponse } from "@aws-sdk/client-iot";
import { handleAddressCreate, handleAddressCreateMany, handleAddressUpdate, handleAddressUpdateMany } from "../../core/controllers/api/ctrl-address";

/**
 * This file contains routes related to Address API router
 */

const router = express.Router({ mergeParams: true });

/**
 * @typedef {Object} AddressAndAddressThingGroupResult
 * @property {Address} AddressThingGroup - The Parameter object.
 * @property {AddressThingGroup} AddressThingGroup - The Vendor object.
 */

/**
 * This is a router which is used to perform a create operation on Address and return Address and Address Thing Group in response.
 *
 * @function
 * @name POST /api/address/create/one
 *
 * @property {string} name - The name of the address. Must be a non-empty string.
 * @property {string} communicationPolicyId - The communication policy ID. Must be a non-empty string.
 * @property {string | undefined} [description] - (Optional) The description of the address. Must be a string.
 * @property {string | undefined} [addressCode] - (Optional) The address code name. Must be a non-empty string.
 * @property {string | undefined} [image] - (Optional) The image URL. Must be a non-empty S3 URL provided by Lighthouse.
 * @property {boolean | undefined} [isSecure] - (Optional) The isSecure flag. Must be a boolean.
 * @property {object | undefined} [metadata] - (Optional) The metadata. Must be an object.
 * @property {object[] | undefined} [tags] - (Optional) The tags. Must be an array of objects with { key: string, value: string } format.
 * @property {string | undefined} [tags.key] - (Optional) Tag key. Must be a non-empty string.
 * @property {string | undefined} [tags.value] - (Optional) Tag value. Must be a non-empty string.
 * @property {number | undefined} [componentCount] - (Optional) The component count. Must be a number between 1 and 20.
 * @property {object[] | undefined} [parameterConfiguration] - (Optional) The parameter configuration. Must be an array of objects.
 * @property {string} [parameterConfiguration.parameterId] - The parameter ID. Must be a string.
 * @property {number[] | undefined} [parameterConfiguration.pins] - (Optional) The pins. Must be an array of numbers.
 * @property {"DEVICE" | "COMPONENT"} [parameterConfiguration.type] - (Optional) The type. Must be a non-empty string and one of the valid parameter types.
 * @property {number | undefined} [parameterConfiguration.componentNumber] - (Optional) The component number. Must be a number between 1 and 20.
 *
 * @return {AddressAndAddressThingGroupResult} - Express Response object includes Address and Address Thing Group for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.post(
	"/create/one",
	[authMiddleware, sanitizeAndValidate(validateAddressCreate())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.cluster) throw new ServerError("Could not find Cluster. Invalid Read operation", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
			const { address } = await handleAddressCreate(req.body);
			res.status(200).json({ data: { address }, message: "Address Created Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a router which is used to perform a read operation on Address and return it in response.
 *
 * :addressId should be replaced with the Id of the Address.
 *
 * @function
 * @name GET /api/address/read/one/:addressId
 *
 * @return {Address} - Express Response object includes Address for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.get(
	"/read/one/:addressId",
	[authMiddleware, sanitizeAndValidate(validateAddressRead())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			serverLogger.info("Address Successfully Retrieved: " + req?.address?.id, {
				documentId: req?.address?.id,
				documentType: "ADDRESS",
				operation: "READ",
				ref: {
					zip: req?.address?.zip,
					house: req?.address?.house,
					block: req?.address?.block,
					street: req?.address?.street,
					city: req?.address?.city,
					state: req?.address?.state,
					country: req?.address?.country,
				},
			});
			res.status(200).json({ data: req.address, message: "Address Type Policy Retrieved Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a router which is used to perform a update operation on Address and return it in response.
 *
 * :addressId should be replaced with the Id of the Address.
 *
 * @function
 * @name PATCH /api/address/update/one/:addressId
 *
 * @property {string | undefined} [name] - (Optional) The name of the address. Must be a non-empty string.
 * @property {string | undefined} [communicationPolicyId] - (Optional) The communication policy ID. Must be a non-empty string.
 * @property {string | undefined} [description] - (Optional) The description of the address. Must be a string.
 * @property {string | undefined} [addressCode] - (Optional) The address code name. Must be a non-empty string.
 * @property {string | undefined} [image] - (Optional) The image URL. Must be a non-empty S3 URL provided by Lighthouse.
 * @property {boolean | undefined} [isSecure] - (Optional) The isSecure flag. Must be a boolean.
 * @property {object | undefined} [metadata] - (Optional) The metadata. Must be an object.
 * @property {object[] | undefined} [tags] - (Optional) The tags. Must be an array of objects with { key: string, value: string } format.
 * @property {string | undefined} [tags.key] - (Optional) Tag key. Must be a non-empty string.
 * @property {string | undefined} [tags.value] - (Optional) Tag value. Must be a non-empty string.
 * @property {number | undefined} [componentCount] - (Optional) The component count. Must be a number between 1 and 20.
 * @property {object[] | undefined} [parameterConfiguration] - (Optional) The parameter configuration. Must be an array of objects.
 * @property {string | undefined} [parameterConfiguration.parameterId] - (Optional) The parameter ID. Must be a string.
 * @property {number[] | undefined} [parameterConfiguration.pins] - (Optional) The pins. Must be an array of numbers.
 * @property {"DEVICE" | "COMPONENT"} [parameterConfiguration.type] - (Optional) The type. Must be a non-empty string and one of the valid parameter types.
 * @property {number | undefined} [parameterConfiguration.componentNumber] - (Optional) The component number. Must be a number between 1 and 20.
 *
 * @return {Address} - Express Response object includes Address for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.patch(
	"/update/one/:addressId",
	[authMiddleware, sanitizeAndValidate(validateAddressUpdate())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.address) throw new ServerError("Invalid Address Id", ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
			const updatedAddress = await handleAddressUpdate({ address: req.address, data: req.body });
			await srvcRevisionCreate({
				data: {
					documentId: updatedAddress.id,
					newDocument: updatedAddress,
					oldDocument: req.address,
					requestedUpdate: req.body,
					accountId: req.account?.id,
				},
			});
			res.status(200).json({ data: updatedAddress, message: "Address Type Updated Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/*
 * Protected Delete Route
 */

/*
 * Protected Delete Route
 */

/**
 * This is a router which is used to perform a delete operation on Address and return it in response.
 *
 * ":addressId" should be replaced with the Id of the Address.
 *
 * @function
 * @name DELETE /api/address/delete/one/:addressId
 *
 * @return {Address} - Express Response object includes Address for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.delete(
	"/delete/one/:addressId",
	[authMiddleware, sanitizeAndValidate(validateAddressDelete())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.address) throw new ServerError("Could not find Address. Invalid Read operation", ErrorCodes.FAILED_TO_DELETE_DOCUMENT);
			const address = await srvcAddressDelete({ where: { id: req.address?.id } });
			serverLogger.info("Address Successfully Deleted: " + address?.id, {
				documentId: address?.id,
				documentType: "ADDRESS",
				operation: "DELETE",
				ref: {
					zip: address?.zip,
					house: address?.house,
					block: address?.block,
					street: address?.street,
					city: address?.city,
					state: address?.state,
					country: address?.country,
				},
			});
			res.status(200).json({ data: address, message: "Address Type Deleted Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a router which is used to perform a create operation on multiple Addresss and return array of Address and Address Thing Group in response.
 *
 * @function
 * @name POST /api/address/create/many
 *
 * @property {object[]} data - The array of address input object.
 * @property {string} data[].name - The name of the address. Must be a non-empty string.
 * @property {string} data[].communicationPolicyId - The communication policy ID. Must be a non-empty string.
 * @property {string | undefined} [data[].description] - (Optional) The description of the address. Must be a string.
 * @property {string | undefined} [data[].addressCode] - (Optional) The address code name. Must be a non-empty string.
 * @property {string | undefined} [data[].image] - (Optional) The image URL. Must be a non-empty S3 URL provided by Lighthouse.
 * @property {boolean | undefined} [data[].isSecure] - (Optional) The isSecure flag. Must be a boolean.
 * @property {object | undefined} [data[].metadata] - (Optional) The metadata. Must be an object.
 * @property {object[] | undefined} [data[].tags] - (Optional) The tags. Must be an array of objects with { key: string, value: string } format.
 * @property {string | undefined} [data[].tags.key] - (Optional) Tag key. Must be a non-empty string.
 * @property {string | undefined} [data[].tags.value] - (Optional) Tag value. Must be a non-empty string.
 * @property {number | undefined} [data[].componentCount] - (Optional) The component count. Must be a number between 1 and 20.
 * @property {object[] | undefined} [data[].parameterConfiguration] - (Optional) The parameter configuration. Must be an array of objects.
 * @property {string} [data[].parameterConfiguration.parameterId] - The parameter ID. Must be a string.
 * @property {number[] | undefined} [data[].parameterConfiguration.pins] - (Optional) The pins. Must be an array of numbers.
 * @property {"DEVICE" | "COMPONENT"} [data[].parameterConfiguration.type] - (Optional) The type. Must be a non-empty string and one of the valid parameter types.
 * @property {number | undefined} [data[].parameterConfiguration.componentNumber] - (Optional) The component number. Must be a number between 1 and 20.
 *
 * @return {AddressAndAddressThingGroupResult[]} - Express Response array of objects includes Address and Address Thing Group for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.post(
	"/create/many",
	[authMiddleware, sanitizeAndValidate(validateAddresssCreateMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (req.body.data.length > 20) {
				throw new ServerError(
					"Max Limit Breach: No More than 20 Documents can be created at one time.",
					ErrorCodes.FAILED_TO_CREATE_DOCUMENT
				);
			}
			if (!req.cluster) throw new ServerError("Could not find Cluster. Invalid Read operation", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
			const resp = await handleAddressCreateMany(req.body.data);
			const response = resp.filter((res) => res.status === "fulfilled") as
				| PromiseFulfilledResult<{
						address: srvcAddressCreateType;
				  }>[]
				| undefined;
			if (!response) throw new ServerError("No AddressTypes were created, something went wrong.", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
			res.status(200).json({ data: resp, message: "Addresss Created Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a router which is used to perform a read operation on multiple Address and return it in response.
 *
 * @function
 * @name POST /api/address/read/many
 *
 * @property {object} where - The condition object for querying records with address fields.
 * @property {object} [orderBy] - Use orderBy to sort a list of records or a nested list of records by a particular field or set of fields.
 * @property {object} [select] - Use select to return specific fields by assigning true to it.
 * @property {number} [skip] - uses skip to skip a certain number of results.
 * @property {number} [take] - uses take to  select a limited range.
 *
 * @return {Address[]} - Express Response array of objects includes Address for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.post(
	"/read/many",
	[authMiddleware, sanitizeAndValidate(validateAddresssReadMany()), cacheRoute()],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			const addresss = await srvcAddressReadMany({
				where: { ...req.body.where, clusterId: req.cluster?.id },
				select: req.body.select,
				orderBy: req.body.orderBy,
				skip: req.body.skip,
				take: req.body.take,
			});
			res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(addresss), 90);
			serverLogger.info("Addresss Successfully Retrieved.", {
				documentType: "ADDRESS",
				operation: "READMANY",
				context: {
					query: JSON.stringify({
						where: { ...req.body.where, clusterId: req.cluster?.id },
						select: req.body.select,
						orderBy: req.body.orderBy,
						skip: req.body.skip,
						take: req.body.take,
					}),
				},
			});
			res.status(200).json({ data: addresss, message: "Addresss Read Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a router which is used to perform a update operation on multiple Addresss and return array of Addresss in response.
 *
 * @function
 * @name PATCH /api/address/update/many
 *
 * @property {object[]} data - The array of address input object.
 * @property {string} data[].id - The Id of the address. Must be a non-empty string.
 * @property {string} [data[].name] - The name of the address. Must be a non-empty string.
 * @property {string} [data[].communicationPolicyId] - The communication policy ID. Must be a non-empty string.
 * @property {string | undefined} [data[].description] - (Optional) The description of the address. Must be a string.
 * @property {string | undefined} [data[].addressCode] - (Optional) The address code name. Must be a non-empty string.
 * @property {string | undefined} [data[].image] - (Optional) The image URL. Must be a non-empty S3 URL provided by Lighthouse.
 * @property {boolean | undefined} [data[].isSecure] - (Optional) The isSecure flag. Must be a boolean.
 * @property {object | undefined} [data[].metadata] - (Optional) The metadata. Must be an object.
 * @property {object[] | undefined} [data[].tags] - (Optional) The tags. Must be an array of objects with { key: string, value: string } format.
 * @property {string | undefined} [data[].tags.key] - (Optional) Tag key. Must be a non-empty string.
 * @property {string | undefined} [data[].tags.value] - (Optional) Tag value. Must be a non-empty string.
 * @property {number | undefined} [data[].componentCount] - (Optional) The component count. Must be a number between 1 and 20.
 * @property {object[] | undefined} [data[].parameterConfiguration] - (Optional) The parameter configuration. Must be an array of objects.
 * @property {string} [data[].parameterConfiguration.parameterId] - The parameter ID. Must be a string.
 * @property {number[] | undefined} [data[].parameterConfiguration.pins] - (Optional) The pins. Must be an array of numbers.
 * @property {"DEVICE" | "COMPONENT"} [data[].parameterConfiguration.type] - (Optional) The type. Must be a non-empty string and one of the valid parameter types.
 * @property {number | undefined} [data[].parameterConfiguration.componentNumber] - (Optional) The component number. Must be a number between 1 and 20.
 *
 * @return {Address[]} - Express Response array of objects includes Address for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.patch(
	"/update/many",
	[authMiddleware, sanitizeAndValidate(validateAddresssUpdateMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (req.body.data.length > 20) {
				throw new ServerError(
					"Max Limit Breach: No More than 20 Documents can be created at one time.",
					ErrorCodes.FAILED_TO_UPDATE_DOCUMENT
				);
			}
			const updatedAddresss = await handleAddressUpdateMany({ data: req.body.data });
			if (updatedAddresss.documentStore && updatedAddresss.documentStore.length > 0)
				await srvcRevisionCreateMany({ data: updatedAddresss.documentStore });
			res.status(200).json({ data: updatedAddresss.addresss, message: "Addresss Updated Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a router which is used to perform a delete operation on multiple Addresss and return array of Addresss in response.
 *
 * @function
 * @name DELETE /api/address/delete/many
 *
 * @property {string[]} ids - Array of Address Ids to be deleted.
 *
 * @return {Address[]} - Express Response array of objects includes Address for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.delete(
	"/delete/many",
	[authMiddleware, sanitizeAndValidate(validateAddresssDeleteMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			const addresss = await srvcAddressReadManyById(req.body.data.ids);
			if (addresss && addresss.length > 0) {
				await srvcAddressDeleteMany({ where: { id: { in: req.body.data.ids } } });
			}
			serverLogger.info("Addresss Successfully Deleted", {
				documentIds: req.body.data.ids,
				documentType: "ADDRESS",
				operation: "DELETEMANY",
			});
			res.status(200).json({ data: addresss, message: "Addresss Deleted Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a middleware to retrieve a Address by ID and attach it to the request object.
 *
 * @function
 * @name addressIdMiddleware
 * @memberof router
 * @property {Request} req - Express Request object containing client request information.
 * @property {Response} res - Express Response object for sending the server response.
 * @property {NextFunction} next - Express NextFunction to pass control to the next middleware.
 *
 * @throws {Error} If the specified Address is not found.
 *
 */

router.param("addressId", async (req, res, next) => {
	try {
		const address: srvcAddressReadByIdType = await srvcAddressReadById(req.params.addressId);
		if (!address) throw new ServerError("Could not find the specified Address. Check your url parameters.", ErrorCodes.FAILED_TO_READ_DOCUMENT);
		else {
			req.address = address;
			next();
		}
	} catch (err) {
		next(err);
	}
});

export default router;
