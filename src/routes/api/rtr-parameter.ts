/**
 * This file contains routes related to Item API router
 */

import express, { NextFunction, Request, Response } from "express";
import { handleParameterCreate, handleParameterUpdate } from "../../controllers/api/ctrl-parameter";
import {
	srvcParameterDelete,
	srvcParameterDeleteMany,
	srvcParameterReadById,
	srvcParameterReadMany,
	srvcParameterUpdateOrganization,
	srvcParameterUpdateVendor,
	srvcRevisionCreate,
	srvcRevisionCreateMany,
	srvcVendorReadById,
	srvcVendorReadByIdType,
	srvcVendorReadManyById,
} from "../../data/services";
import {
	validateParameterCreate,
	validateParameterDelete,
	validateParameterRead,
	validateParameterUpdate,
	validateParametersCreateMany,
	validateParametersDeleteMany,
	validateParametersReadMany,
	validateParametersUpdateMany,
} from "../../middleware/route-validations/rvs-parameter";

import { Parameter } from "../../data/prisma/generated/mongoClient";
import { Vendor } from "../../data/prisma/generated/postgresClient";
import authMiddleware from "../../middleware/authentication/mw-auth";
import { cacheRoute } from "../../data/caching/mw-cache";
import { mongo } from "../../data/prisma";
import { sanitizeAndValidate } from "../../middleware/route-validations";
import { serverLogger } from "../../middleware/logger/serverLogger";

const router = express.Router({ mergeParams: true });

/**
 * @typedef {Object} ParameterAndVendorResult
 * @property {Parameter} parameter - The Parameter object.
 * @property {Vendor} vendor - The Vendor object.
 */

/**
 * This is a router which is used to perform a create operation on Parameter and return Parameter and Vendor in response.
 *
 * @function
 * @name POST /api/parameter/create/one
 *
 * @property {string} name - The name of the parameter. Must be a non-empty string.
 * @property {("STRING" | "INTEGER" | "FLOAT" | "BOOLEAN" | "ARRAY" | "INTEGER_RANGE" | "FLOAT_RANGE" | "ENUM" | "JSON")} type - The variable type of the parameter.
 * @property {string} vendorId - The vendor ID associated with the parameter. Must be a non-empty string.
 * @property {JSON | undefined} [value] - (Optional) The value associated with item parameter.
 * @property {number | undefined} [pinCount] - (Optional) The pin count for the parameter. Must be a number.
 * @property {("DIGITAL" | "ANALOG" | undefined)} [pinType] - (Optional) The pin type for the parameter.
 *
 * @return {ParameterAndVendorResult} - Express Response object includes Parameter and Vendor for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.post(
	"/create/one",
	[authMiddleware, sanitizeAndValidate(validateParameterCreate())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.organization) throw new Error("Could not find Organization. Invalid Create operation");
			let resp = await handleParameterCreate(req.body, req.organization.id);
			if (req.organization && resp.vendor && resp.parameter) {
				await srvcParameterUpdateOrganization(req.organization);
				await srvcParameterUpdateVendor(resp.vendor);
			}
			res.status(200).json({ data: resp.parameter, message: "Parameter Created Successfully" });
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ error: err, data: null });
		}
	}
);

/**
 * This is a router which is used to perform a read operation on Parameter and return it in response.
 *
 * :parameterId should be replaced with the Id of the Parameter.
 *
 * @function
 * @name GET /api/parameter/read/one/:parameterId
 *
 * @return {Parameter} - Express Response object includes Parameter for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.get(
	"/read/one/:parameterId",
	[authMiddleware, sanitizeAndValidate(validateParameterRead())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			res.status(200).json({ data: req.parameter, message: "Parameter Retrieved Successfully" });
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ error: err, data: null });
		}
	}
);

/**
 * This is a router which is used to perform a update operation on Parameter and return it in response.
 *
 * :parameterId should be replaced with the Id of the Parameter.
 *
 * @function
 * @name PATCH /api/parameter/update/one/:parameterId
 *
 * @property {string} [name] - The name of the parameter. Must be a non-empty string.
 * @property {("STRING" | "INTEGER" | "FLOAT" | "BOOLEAN" | "ARRAY" | "INTEGER_RANGE" | "FLOAT_RANGE" | "ENUM" | "JSON")} [type] - The variable type of the parameter.
 * @property {JSON | undefined} [value] - (Optional) The value associated with item parameter.
 * @property {number | undefined} [pinCount] - (Optional) The pin count for the parameter. Must be a number.
 * @property {("DIGITAL" | "ANALOG" | undefined)} [pinType] - (Optional) The pin type for the parameter.
 *
 * @return {Parameter} - Express Response object includes Parameter for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.patch(
	"/update/one/:parameterId",
	[authMiddleware, sanitizeAndValidate(validateParameterUpdate())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.organization) throw new Error("Could not find Organization. Invalid Update operation");
			if (!req.parameter) throw new Error("Invalid Parameter Id");
			let updatedParameter = await handleParameterUpdate(
				{
					parameter: req.parameter!,
					data: req.body,
				},
				req.organization.id
			);
			await srvcRevisionCreate({
				data: {
					documentId: updatedParameter.id,
					newDocument: updatedParameter,
					oldDocument: req.parameter,
					requestedUpdate: req.body,
					documentName: "PARAMETER",
					accountId: req.account?.id,
				},
			});
			res.status(200).json({ data: updatedParameter, message: "Parameter Updated Successfully" });
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ error: err, data: null });
		}
	}
);

/**
 * This is a router which is used to perform a delete operation on Parameter and return it in response.
 *
 * :parameterId should be replaced with the Id of the Parameter.
 *
 * @function
 * @name DELETE /api/parameter/delete/one/:parameterId
 *
 * @return {Parameter} - Express Response object includes Parameter for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.delete(
	"/delete/one/:parameterId",
	[authMiddleware, sanitizeAndValidate(validateParameterDelete())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			let _parameter = await mongo.parameter.findFirstOrThrow({
				where: { id: req.parameter!.id },
				select: { id: true, vendorId: true, ItemConfigParameters: true, ItemTypes: true, MessagingPolicies: true },
			});
			if (_parameter.ItemConfigParameters.length > 0 || _parameter.ItemTypes.length > 0 || _parameter.MessagingPolicies.length > 0) {
				throw new Error(
					"This Parameter has Dependencies that need to be removed before it can be deleted. Delete or update the Item Types, Messaging Policies or Items associated with this Parameter."
				);
			}
			let vendor = await srvcVendorReadById(_parameter.vendorId);
			let parameter = await srvcParameterDelete({ where: { id: req.parameter?.id } });
			if (vendor && parameter && req.organization) {
				await srvcParameterUpdateOrganization(req.organization);
				await srvcParameterUpdateVendor(vendor);
			}

			res.status(200).json({ data: parameter, message: "Parameter Deleted Successfully" });
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ error: err, data: null });
		}
	}
);

/**
 * This is a router which is used to perform a create operation on multiple Parameter and return Parameter and Vendor in response.
 *
 * @function
 * @name POST /api/parameter/create/many
 *
 * @property {object[]} data - The array of parameter input object.
 * @property {string} data[].name - The name of the parameter. Must be a non-empty string.
 * @property {("STRING" | "INTEGER" | "FLOAT" | "BOOLEAN" | "ARRAY" | "INTEGER_RANGE" | "FLOAT_RANGE" | "ENUM" | "JSON")} data[].type - The variable type of the parameter.
 * @property {string} data[].vendorId - The vendor ID associated with the parameter. Must be a non-empty string.
 * @property {JSON | undefined} [data[].value] - (Optional) The value associated with item parameter.
 * @property {number | undefined} [data[].pinCount] - (Optional) The pin count for the parameter. Must be a number.
 * @property {("DIGITAL" | "ANALOG" | undefined)} [data[].pinType] - (Optional) The pin type for the parameter.
 *
 * @return {ParameterAndVendorResult[]} - Express Response object includes Parameter and Vendor for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.post(
	"/create/many",
	[authMiddleware, sanitizeAndValidate(validateParametersCreateMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.organization) throw new Error("Could not find Organization. Invalid Create Many operation");
			let resp = (
				await Promise.allSettled(
					req.body.data.map(async (e: any) => {
						return await handleParameterCreate(e, req.organization!.id);
					})
				)
			).map((resp) => {
				if (resp.status === "rejected" && resp.reason) {
					resp.reason = { message: resp.reason.message, stack: resp.reason.stack };
				}
				return resp;
			});
			const response = resp.filter((res) => res.status === "fulfilled") as PromiseFulfilledResult<{ parameter: Parameter; vendor: srvcVendorReadByIdType }>[] | undefined;
			if (!response)
				throw {
					status: 400,
					err: new Error("No Parameters were created, something went wrong."),
					data: resp,
				};
			let _vendors = response.map((e) => e.value.vendor).filter((e) => e !== null || e !== undefined);
			let _parameters = response.map((e) => e.value.parameter).filter((e) => e !== null || e !== undefined);
			let vendors = [...new Set(_vendors)];
			if (req.organization && vendors.length !== 0 && _parameters.length !== 0) {
				await srvcParameterUpdateOrganization(req.organization);
				await Promise.all(
					vendors.map(async (e) => {
						return await srvcParameterUpdateVendor(e);
					})
				);
			}
			res.status(200).json({ data: resp, message: "Parameters Created Successfully" });
		} catch (err: any) {
			serverLogger.error(err);
			res.status(err.status ? err.status : 400).json({ error: err, data: err.data ? err.data : null });
		}
	}
);

/**
 * This is a router which is used to perform a read operation on multiple Parameter and return it in response.
 *
 * @function
 * @name POST /api/parameter/read/many
 *
 * @property {object} where - The condition object for querying records with parameter fields.
 * @property {object} [orderBy] - Use orderBy to sort a list of records or a nested list of records by a particular field or set of fields.
 * @property {object} [select] - Use select to return specific fields by assigning true to it.
 * @property {number} [skip] - uses skip to skip a certain number of results.
 * @property {number} [take] - uses take to  select a limited range.
 *
 * @return {Parameter[]} - Express Response object includes Parameter for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.post(
	"/read/many",
	[authMiddleware, sanitizeAndValidate(validateParametersReadMany()), cacheRoute()],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.organization) throw new Error("Could not find Organization. Invalid Read operation");
			let parameters = await srvcParameterReadMany({
				where: { ...req.body.where, vendorId: { in: req.organization?.VendorIds }, organizationId: req.organization.id },
				select: req.body.select,
				orderBy: req.body.orderBy,
				skip: req.body.skip,
				take: req.body.take,
			});
			res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(parameters), 90);
			res.status(200).json({ data: parameters, message: "Parameters Read Successfully" });
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ error: err, data: null });
		}
	}
);

/**
 * This is a router which is used to perform a update operation on multiple Parameter and return Parameter in response.
 *
 * @function
 * @name PATCH /api/parameter/update/many
 *
 * @property {object[]} data - The array of parameter input object.
 * @property {string} data[].id - The id of the parameter. Must be a non-empty string.
 * @property {string} [data[].name] - (Optional) The name of the parameter. Must be a non-empty string.
 * @property {("STRING" | "INTEGER" | "FLOAT" | "BOOLEAN" | "ARRAY" | "INTEGER_RANGE" | "FLOAT_RANGE" | "ENUM" | "JSON")} [data[].type] - (Optional) The variable type of the parameter.
 * @property {JSON | undefined} [data[].value] - (Optional) The value associated with item parameter.
 * @property {number | undefined} [data[].pinCount] - (Optional) The pin count for the parameter. Must be a number.
 * @property {("DIGITAL" | "ANALOG" | undefined)} [data[].pinType] - (Optional) The pin type for the parameter.
 *
 * @return {Parameter[]} - Express Response object includes Parameter for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.patch(
	"/update/many",
	[authMiddleware, sanitizeAndValidate(validateParametersUpdateMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.organization) throw new Error("Could not find Organization. Invalid Update Many operation");
			let documentStore: any[] = [];
			let parameters = (
				await Promise.allSettled(
					req.body.data.map(async (e: any) => {
						let parameter = await srvcParameterReadById(e.id);
						e.id = undefined;
						if (!parameter) throw new Error("Invalid Parameter Id");
						let updatedParameter = await handleParameterUpdate({ parameter: parameter, data: e }, req.organization!.id);
						documentStore.push({
							documentId: updatedParameter.id,
							newDocument: updatedParameter,
							oldDocument: parameter,
							requestedUpdate: e,
							documentName: "PARAMETER",
							accountId: req.account?.id,
						});
						return updatedParameter;
					})
				)
			).map((parameter) => {
				if (parameter.status === "rejected" && parameter.reason) {
					parameter.reason = { message: parameter.reason.message, stack: parameter.reason.stack };
				}
				return parameter;
			});
			await srvcRevisionCreateMany({ data: documentStore });
			res.status(200).json({ data: parameters, message: "Parameters Updated Successfully" });
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ error: err, data: null });
		}
	}
);

/**
 * This is a router which is used to perform a delete operation on multiple Parameter and return it in response.
 *
 * @function
 * @name DELETE /api/parameter/delete/many
 *
 * @property {string[]} ids - Array of Parameter Ids to be deleted.
 *
 * @return {Parameter} - Express Response object includes Parameter for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.delete(
	"/delete/many",
	[authMiddleware, sanitizeAndValidate(validateParametersDeleteMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.organization) throw new Error("Could not find Organization. Invalid Read operation");
			let parameters = await mongo.parameter.findMany({
				where: { id: { in: req.body.data.ids }, organizationId: req.organization.id },
				include: { ItemConfigParameters: true, ItemTypes: true, MessagingPolicies: true },
			});
			if (parameters && parameters.length > 0) {
				parameters.map(async (e) => {
					if (e.ItemConfigParameters.length > 0 || e.ItemTypes.length > 0 || e.MessagingPolicies.length > 0) {
						throw new Error(
							`Parameter: ${e.name} has Dependencies that need to be removed before it can be deleted. Delete or update the Item Types, Messaging Policies or Items associated with this Parameter.`
						);
					} else {
						return e;
					}
				});
				let deletedParameters = await srvcParameterDeleteMany({ where: { id: { in: req.body.data.ids } } });
				let _vendorIds = deletedParameters.map((e) => e.vendorId).filter((e) => e !== null || e !== undefined);
				let vendorIds = [...new Set(_vendorIds)];
				let vendors = await srvcVendorReadManyById(vendorIds);
				if (req.organization && vendors.length !== 0 && deletedParameters.length !== 0) {
					await srvcParameterUpdateOrganization(req.organization);
					await Promise.all(
						vendors.map(async (e) => {
							return await srvcParameterUpdateVendor(e);
						})
					);
				}
				res.status(200).json({ data: parameters, message: "Parameters Deleted Successfully" });
			}
			else throw new Error("No Parameters found with these ids.")
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ error: err, data: null });
		}
	}
);

router.param("parameterId", async (req, res, next) => {
	try {
		let parameter = await srvcParameterReadById(req.params.parameterId);
		if (!parameter) throw new Error("Could not find the specified Parameter. Check your url parameters.");
		else {
			req.parameter = parameter;
			next();
		}
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ err: err, message: "Could not find the specified Parameter. Check your url parameters." });
	}
});

export default router;
