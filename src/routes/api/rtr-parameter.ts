/**
 * This file contains routes related to Item API router
 */

import express, { NextFunction, Request, Response } from "express";
import { handleParameterCreate, handleParameterUpdate } from "@/core/controllers/api/ctrl-parameter";
import {
	srvcParameterDelete,
	srvcParameterDeleteMany,
	srvcParameterReadById,
	srvcParameterReadMany,
	srvcParameterUpdateCluster,
	srvcParameterUpdateVendor,
	srvcRevisionCreate,
	srvcRevisionCreateMany,
	srvcVendorReadById,
	srvcVendorReadByIdType,
	srvcVendorReadMany,
	srvcVendorReadManyById,
} from "@/core/services";
import {
	validateParameterCreate,
	validateParameterDelete,
	validateParameterRead,
	validateParameterUpdate,
	validateParametersCreateMany,
	validateParametersDeleteMany,
	validateParametersReadMany,
	validateParametersUpdateMany,
} from "@/middleware/route-validations/rvs-parameter";

import { Parameter } from "@/core/prisma/generated/mongoClient";
import {handleAuthRouting} from "@/middleware/authentication/mw-auth";
import { cacheRoute } from "@/core/caching/mw-cache";
import { mongo } from "@/core/prisma";
import { sanitizeAndValidate } from "@/middleware/route-validations";
import { ErrorCodes, ServerError, handleError } from "@/core/utils/errors/errorHandler";
import { serverLogger } from "@/core/utils/logger/serverLogger";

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
	[handleAuthRouting, sanitizeAndValidate(validateParameterCreate())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.cluster) throw new ServerError("Could not find Cluster. Invalid Create operation", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
			let resp = await handleParameterCreate(req.body, req.cluster.id);
			if (req.cluster && resp.parameter) {
				await srvcParameterUpdateCluster(req.cluster);
				if (resp.vendors && resp.vendors.length > 0) {
					await Promise.allSettled(
						resp.vendors.map((vendor) => {
							srvcParameterUpdateVendor(vendor.id);
						})
					);
				}
			}
			res.status(200).json({ data: resp.parameter, message: "Parameter Created Successfully" });
		} catch (err) {
			next(err);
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
	[handleAuthRouting, sanitizeAndValidate(validateParameterRead())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			serverLogger.info("Parameter Successfully Read: " + req?.parameter?.id, {
				documentId: req?.parameter?.id,
				documentName: req?.parameter?.name,
				documentType: "PARAMETER",
				operation: "READ",
				ref: {
					clusterId: req?.parameter?.clusterId,
					vendorIds: req?.parameter?.vendorIds,
					type: req?.parameter?.type,
					value: JSON.stringify(req?.parameter?.value),
				},
			});
			res.status(200).json({ data: req.parameter, message: "Parameter Retrieved Successfully" });
		} catch (err) {
			next(err);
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
	[handleAuthRouting, sanitizeAndValidate(validateParameterUpdate())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.cluster) throw new ServerError("Could not find Cluster. Invalid Update operation", ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
			if (!req.parameter) throw new ServerError("Invalid Parameter Id", ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
			let updatedParameter = await handleParameterUpdate(
				{
					parameter: req.parameter!,
					data: req.body,
				},
				req.cluster.id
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
			next(err);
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
	[handleAuthRouting, sanitizeAndValidate(validateParameterDelete())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			let _parameter = await mongo.parameter.findFirstOrThrow({
				where: { id: req.parameter!.id },
				select: { id: true, vendorIds: true, ItemConfigParameters: true, ItemTypes: true, MessagingPolicies: true },
			});
			if (_parameter.ItemConfigParameters.length > 0 || _parameter.ItemTypes.length > 0 || _parameter.MessagingPolicies.length > 0) {
				throw new ServerError(
					"This Parameter has Dependencies that need to be removed before it can be deleted. Delete or update the Item Types, Messaging Policies or Items associated with this Parameter.",
					ErrorCodes.FAILED_TO_DELETE_DOCUMENT
				);
			}
			let parameter = await srvcParameterDelete({ where: { id: req.parameter?.id } });
			if (parameter && req.cluster) {
				await srvcParameterUpdateCluster(req.cluster);
				if (_parameter.vendorIds && _parameter.vendorIds.length > 0) {
					await Promise.allSettled(
						_parameter.vendorIds.map((vendorId) => {
							srvcParameterUpdateVendor(vendorId);
						})
					);
				}
			}

			serverLogger.info("Parameter Successfully Deleted: " + parameter?.id, {
				documentId: parameter?.id,
				documentName: parameter?.name,
				documentType: "PARAMETER",
				operation: "DELETE",
				ref: {
					clusterId: parameter?.clusterId,
					vendorIds: parameter?.vendorIds,
					type: parameter?.type,
					value: JSON.stringify(parameter?.value),
				},
			});

			res.status(200).json({ data: parameter, message: "Parameter Deleted Successfully" });
		} catch (err) {
			next(err);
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
	[handleAuthRouting, sanitizeAndValidate(validateParametersCreateMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.cluster) throw new ServerError("Could not find Cluster. Invalid Create Many operation", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
			let parameters: any = [];
			let resp = (
				await Promise.allSettled(
					req.body.data.map(async (e: any) => {
						try {
							return await handleParameterCreate(e, req.cluster!.id);
						} catch (err) {
							handleError({ err, shouldLog: true, shouldThrow: true });
						}
					})
				)
			).map((resp) => {
				if (resp.status === "rejected" && resp.reason) {
					resp.reason = { status: "rejected", message: resp.reason.message };
					parameters.push(resp.reason);
					new ServerError("Failed to Create Parameter", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
				} else if (resp.status === "fulfilled" && resp.value) {
					parameters.push({ status: "fullfilled", ...resp.value.parameter });
				}
				return resp;
			});
			const response = resp.filter((res) => res.status === "fulfilled") as
				| PromiseFulfilledResult<{ parameter: Parameter; vendor: srvcVendorReadByIdType }>[]
				| undefined;
			let message = "No Parameters were created";
			if (response && response?.length > 0) {
				message = "Parameters Created Successfully";
				let _vendors = response.map((e) => e.value.vendor).filter((e) => e !== null || e !== undefined);
				let _parameters = response.map((e) => e.value.parameter).filter((e) => e !== null || e !== undefined);

				let vendors = [...new Set(_vendors)];
				if (req.cluster && _parameters.length !== 0) {
					await srvcParameterUpdateCluster(req.cluster);
					if (vendors && vendors.length > 0) {
						await Promise.all(
							vendors.map(async (e) => {
								if (e?.id) return await srvcParameterUpdateVendor(e?.id);
							})
						);
					}
				}
			}
			res.status(200).json({ data: parameters, message: message });
		} catch (err: any) {
			next(err);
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
	[handleAuthRouting, sanitizeAndValidate(validateParametersReadMany()), cacheRoute()],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.cluster) throw new ServerError("Could not find Cluster. Invalid Read operation", ErrorCodes.FAILED_TO_READ_DOCUMENT);
			let parameters = await srvcParameterReadMany({
				where: { ...req.body.where, clusterId: req.cluster.id },
				select: req.body.select,
				orderBy: req.body.orderBy,
				skip: req.body.skip,
				take: req.body.take,
			});
			res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(parameters), 90);
			serverLogger.info("Parameters Successfully Read.", {
				documentType: "PARAMETER",
				operation: "READMANY",
				context: {
					query: JSON.stringify({
						where: { ...req.body.where, clusterId: req.cluster.id },
						select: req.body.select,
						orderBy: req.body.orderBy,
						skip: req.body.skip,
						take: req.body.take,
					}),
				},
			});
			res.status(200).json({ data: parameters, message: "Parameters Read Successfully" });
		} catch (err) {
			next(err);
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
	[handleAuthRouting, sanitizeAndValidate(validateParametersUpdateMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.cluster) throw new ServerError("Could not find Cluster. Invalid Update Many operation", ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
			let documentStore: any[] = [];
			let parameters = (
				await Promise.allSettled(
					req.body.data.map(async (e: any) => {
						try {
							let parameter = await srvcParameterReadById(e.id);
							e.id = undefined;
							if (!parameter) throw new ServerError("Invalid Parameter Id", ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
							let updatedParameter = await handleParameterUpdate({ parameter: parameter, data: e }, req.cluster!.id);
							documentStore.push({
								documentId: updatedParameter.id,
								newDocument: updatedParameter,
								oldDocument: parameter,
								requestedUpdate: e,
								documentName: "PARAMETER",
								accountId: req.account?.id,
							});
							return updatedParameter;
						} catch (err) {
							handleError({ err, shouldLog: true, shouldThrow: true });
						}
					})
				)
			).map((parameter) => {
				if (parameter.status === "rejected" && parameter.reason) {
					parameter.reason = { message: parameter.reason.message, stack: parameter.reason.stack };
				}
				return parameter;
			});
			// await srvcRevisionCreateMany({ data: documentStore });
			res.status(200).json({ data: parameters, message: "Parameters Updated Successfully" });
		} catch (err) {
			next(err);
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
	[handleAuthRouting, sanitizeAndValidate(validateParametersDeleteMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.cluster) throw new ServerError("Could not find Cluster. Invalid Read operation", ErrorCodes.FAILED_TO_DELETE_DOCUMENT);
			let deleteParameters = await mongo.parameter.findMany({
				where: { id: { in: req.body.data.ids }, clusterId: req.cluster.id },
				include: { ItemConfigParameters: true, ItemTypes: true, MessagingPolicies: true },
			});
			if (deleteParameters && deleteParameters.length > 0) {
				deleteParameters.map(async (e) => {
					if (e.ItemConfigParameters.length > 0 || e.ItemTypes.length > 0 || e.MessagingPolicies.length > 0) {
						throw new ServerError(
							`Parameter: ${e.name} has Dependencies that need to be removed before it can be deleted. Delete or update the Item Types, Messaging Policies or Items associated with this Parameter.`,
							ErrorCodes.FAILED_TO_DELETE_DOCUMENT
						);
					} else {
						return e;
					}
				});
				let parameters = await srvcParameterDeleteMany({ where: { id: { in: req.body.data.ids } } });
				let _vendorIds: string[] = [];
				parameters.map((e) =>
					e.vendorIds.map((vendor) => {
						_vendorIds.push(vendor);
					})
				);
				let vendorIds = [...new Set(_vendorIds)];
				if (req.cluster && parameters.length !== 0) {
					await srvcParameterUpdateCluster(req.cluster);
					if (vendorIds && vendorIds.length > 0) {
						await Promise.all(
							vendorIds.map(async (vendorId) => {
								if (vendorId) return await srvcParameterUpdateVendor(vendorId);
							})
						);
					}
				}
				serverLogger.info("Parameters Successfully Deleted.", {
					documentType: "PARAMETER",
					documentIds: req.body.data.ids,
					operation: "DELETEMANY",
				});
				res.status(200).json({ data: parameters, message: "Parameters Deleted Successfully" });
			} else throw new ServerError("No Parameters found with these ids.", ErrorCodes.FAILED_TO_DELETE_DOCUMENT);
		} catch (err) {
			next(err);
		}
	}
);

router.get("/list", [handleAuthRouting], async (req: Request, res: Response, next: NextFunction) => {
	const page = parseInt(req.query.page as string) || undefined;
	const limit = parseInt(req.query.limit as string) || undefined;
	const skip = page && limit && (page - 1) * limit;
	const search = req.query.search || undefined;
	const searchKeys = req.query.search || undefined;
	const rawQuery = req.body.query || undefined;
	const allowedKeys = ["id", "name", "type"]; // Add or remove fields as needed
	try {
		let whereClause = {};

		if (rawQuery) {
			whereClause = rawQuery;
		} else if (typeof search === "string" && search.trim() !== "") {
			if (typeof search === "string" && search.trim() !== "") {
				const searchFields = typeof searchKeys === "string" ? searchKeys.split(",").filter((field) => allowedKeys.includes(field)) : ["name"]; // Default fields if not specified

				if (searchFields.length === 0) {
					return res.status(400).json({ message: "No valid search fields provided" });
				}

				whereClause = {
					clusterId: req.cluster?.id,
					OR: searchFields.map((field) => ({
						[field]: { contains: search, mode: "insensitive" },
					})),
				};
			}
		} else {
			whereClause = { clusterId: req.cluster?.id };
		}
		serverLogger.info(`Reading Parameter List for ${req.account?.email}`);
		const [parameters, totalParameters] = await Promise.all([
			srvcParameterReadMany({
				where: whereClause,
				take: limit,
				skip: skip,
				orderBy: { id: "asc" },
				select: {
					id: true,
					name: true,
					type: true,
					value: true,
					pinCount: true,
					pinType: true,
					createdAt: true,
					updatedAt: true,
					_count: {
						select: {
							ItemTypes: true,
							MessagingPolicies: true,
						},
					},
				},
			}),
			mongo.parameter.count({ where: whereClause }),
		]);

		if (res.locals.cacheModule) {
			res.locals.cacheModule.addToCache(
				res.locals.cacheKey,
				Date.now(),
				JSON.stringify({
					parameters,
					currentPage: page,
					totalPages: page && limit ? Math.ceil(totalParameters / limit) : undefined,
					totalCount: totalParameters,
				}),
				120
			);
		}
		res.status(200).json({
			data: {
				parameters,
				currentPage: page,
				totalPages: page && limit ? Math.ceil(totalParameters / limit) : undefined,
				totalCount: totalParameters,
			},
			message: "Parameter Read Successfully",
		});
	} catch (err) {
		next(err);
	}
});

router.param("parameterId", async (req, res, next) => {
	try {
		let parameter = await srvcParameterReadById(req.params.parameterId);
		if (!parameter)
			throw new ServerError("Could not find the specified Parameter. Check your url parameters.", ErrorCodes.FAILED_TO_READ_DOCUMENT);
		else {
			req.parameter = parameter;
			next();
		}
	} catch (err) {
		next(err);
	}
});

export default router;
