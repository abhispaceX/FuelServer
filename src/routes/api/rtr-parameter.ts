/**
 * This file contains routes related to Item API router
 */

import express, { NextFunction, Request, Response } from "express";
import { handleParameterCreate, handleParameterUpdate } from "../../controllers/api/ctrl-parameter";
import { srvcParameterDelete, srvcParameterDeleteMany, srvcParameterReadById, srvcParameterReadMany } from "../../data/services";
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

import { mongo } from "../../data/prisma";
import { sanitizeAndValidate } from "../../middleware/route-validations";
import { serverLogger } from "../../middleware/logger/serverLogger";

const router = express.Router();


/**
 * This is a router which is used to perform a create one operation on Item and return it in response.
 *
 * @function
 * @name createOneParameterAPIHandler
 * @memberof router
 * @param {{ name: string, type: "STRING" | "INTEGER" | "FLOAT" | "BOOLEAN" | "ARRAY" | "INTEGER_RANGE" | "FLOAT_RANGE" | "ENUM" | "JSON", vendorId: string, value?: JSON, pinCount?: number, pinType?: "DIGITAL" | "ANALOG" }} req - Express Request object containing client request information.
 * @param {{ id: string, name: string, value?: any | null, type: "STRING" | "INTEGER" | "FLOAT" | "BOOLEAN" | "ARRAY" | "INTEGER_RANGE" | "FLOAT_RANGE" | "ENUM" | "JSON", pinCount?: number | null, pinType?: "DIGITAL" | "ANALOG" | null, vendorId: string, itemTypeIds: string[], messagingPolicyIds: string[], MessagingPolicies: MessagingPolicy[], ItemTypes: {id: string, name: string, vendorId: string, organizationId: string, description?: string, parameterIds: string[], createdAt: Date, updatedAt: Date}[], ItemConfigParameters: ItemConfigParameter[], createdAt: Date, updatedAt: Date}} res - Express Response object for sending the server response.
 * @param {NextFunction} next - Express NextFunction to pass control to the next middleware.
 *
 * @throws {Error} If there is an error while handling the action routing.
 *
 */
router.post("/create", [sanitizeAndValidate(validateParameterCreate())], async (req: Request, res: Response, next: NextFunction) => {
	try {
		let parameter = await handleParameterCreate(req.body);
		res.status(200).json({ data: parameter, message: "Parameter Created Successfully" });
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});


/**
 * This is a router function for handling the retrieval of a single Parameter based on the provided parameterId.
 *
 * @function
 * @name readOneParameterAPIHandler
 * @memberof router
 * @param {} req - Express Request object containing client request information.
 * @param {{ id: string, name: string, value?: any | null, type: "STRING" | "INTEGER" | "FLOAT" | "BOOLEAN" | "ARRAY" | "INTEGER_RANGE" | "FLOAT_RANGE" | "ENUM" | "JSON", pinCount?: number | null, pinType?: "DIGITAL" | "ANALOG" | null, vendorId: string, itemTypeIds: string[], messagingPolicyIds: string[], MessagingPolicies: MessagingPolicy[], ItemTypes: {id: string, name: string, vendorId: string, organizationId: string, description?: string, parameterIds: string[], createdAt: Date, updatedAt: Date}[], ItemConfigParameters: ItemConfigParameter[], createdAt: Date, updatedAt: Date}} res - Express Response object for sending the server response.
 * @param {NextFunction} next - Express NextFunction to pass control to the next middleware.
 *
 * @throws {Error} If there is an error while handling the action routing.
 *
 */

router.get(
	"/read/:parameterId",
	[sanitizeAndValidate(validateParameterRead())],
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
 * This is a router function for handling the update of a single Parameter based on the provided parameterId.
 *
 * @function
 * @name updateOneParameterAPIHandler
 * @memberof router
 * @param {{name?: string, type?: "STRING" | "INTEGER" | "FLOAT" | "BOOLEAN" | "ARRAY" | "INTEGER_RANGE" | "FLOAT_RANGE" | "ENUM" | "JSON", vendorId?: string, value?: any, pinCount?: number, pinType?: "DIGITAL" | "ANALOG"}} req - Express Request object containing client request information.
 * @param {{ id: string, name: string, value?: any | null, type: "STRING" | "INTEGER" | "FLOAT" | "BOOLEAN" | "ARRAY" | "INTEGER_RANGE" | "FLOAT_RANGE" | "ENUM" | "JSON", pinCount?: number | null, pinType?: "DIGITAL" | "ANALOG" | null, vendorId: string, itemTypeIds: string[], messagingPolicyIds: string[], MessagingPolicies: MessagingPolicy[], ItemTypes: {id: string, name: string, vendorId: string, organizationId: string, description?: string, parameterIds: string[], createdAt: Date, updatedAt: Date}[], ItemConfigParameters: ItemConfigParameter[], createdAt: Date, updatedAt: Date}} res - Express Response object for sending the server response.
 * @param {NextFunction} next - Express NextFunction to pass control to the next middleware.
 *
 * @throws {Error} If there is an error while handling the action routing.
 *
 */

router.patch("/update/:parameterId", [sanitizeAndValidate(validateParameterUpdate())], async (req: Request, res: Response, next: NextFunction) => {
	try {
		let parameter = await handleParameterUpdate(req.parameter, {
			name: req.body.name,
			type: req.body.type,
			vendorId: req.body.vendorId,
			value: req.body.value,
			pinCount: req.body.pinCount,
			pinType: req.body.pinType,
		});
		res.status(200).json({ data: parameter, message: "Parameter Updated Successfully" });
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});


/**
 * This is a router function for handling the deletion of a single Parameter based on the provided parameterId.
 *
 * @function
 * @name deleteOneParameterAPIHandler
 * @memberof router
 * @param {Request} req - Express Request object containing client request information.
 * @param {{ id: string, name: string, value?: any | null, type: "STRING" | "INTEGER" | "FLOAT" | "BOOLEAN" | "ARRAY" | "INTEGER_RANGE" | "FLOAT_RANGE" | "ENUM" | "JSON", pinCount?: number | null, pinType?: "DIGITAL" | "ANALOG" | null, vendorId: string, itemTypeIds: string[], messagingPolicyIds: string[], MessagingPolicies: MessagingPolicy[], ItemTypes: {id: string, name: string, vendorId: string, organizationId: string, description?: string, parameterIds: string[], createdAt: Date, updatedAt: Date}[], ItemConfigParameters: ItemConfigParameter[], createdAt: Date, updatedAt: Date}} res - Express Response object for sending the server response.
 * @param {NextFunction} next - Express NextFunction to pass control to the next middleware.
 *
 * @throws {Error} If there is an error while handling the action routing.
 *
 */

router.delete("/delete/:parameterId", [sanitizeAndValidate(validateParameterDelete())], async (req: Request, res: Response, next: NextFunction) => {
	try {
		let _parameter = await mongo.parameter.findFirstOrThrow({where: {id: req.parameter.id}, select: {ItemConfigParameters: true, ItemTypes: true, MessagingPolicies: true}});
		if(_parameter.ItemConfigParameters.length > 0 || _parameter.ItemTypes.length > 0 || _parameter.MessagingPolicies.length > 0) {
			throw new Error("This Parameter has Dependencies that need to be removed before it can be deleted. Delete or update the Item Types, Messaging Policies or Items associated with this Parameter.")
		}
		let parameter = await srvcParameterDelete({ where: { id: req.parameter?.id } });
		res.status(200).json({ data: parameter, message: "Parameter Deleted Successfully" });
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});


/**
 * This is a router function for handling the creation of multiple Parameters.
 *
 * @function
 * @name createManyParametersAPIHandler
 * @memberof router
 * @param {{name: string, type: "STRING" | "INTEGER" | "FLOAT" | "BOOLEAN" | "ARRAY" | "INTEGER_RANGE" | "FLOAT_RANGE" | "ENUM" | "JSON", vendorId: string, value?: JSON, pinCount?: number, pinType?: "DIGITAL" | "ANALOG"}[]} req - Express Request object containing client request information.
 * @param {{ id: string, name: string, value?: any | null, type: "STRING" | "INTEGER" | "FLOAT" | "BOOLEAN" | "ARRAY" | "INTEGER_RANGE" | "FLOAT_RANGE" | "ENUM" | "JSON", pinCount?: number | null, pinType?: "DIGITAL" | "ANALOG" | null, vendorId: string, itemTypeIds: string[], messagingPolicyIds: string[], MessagingPolicies: MessagingPolicy[], ItemTypes: {id: string, name: string, vendorId: string, organizationId: string, description?: string, parameterIds: string[], createdAt: Date, updatedAt: Date}[], ItemConfigParameters: ItemConfigParameter[], createdAt: Date, updatedAt: Date}[]} res - Express Response object for sending the server response.
 * @param {NextFunction} next - Express NextFunction to pass control to the next middleware.
 *
 * @throws {Error} If there is an error while handling the action routing.
 *
 */

router.post("/createMany", [sanitizeAndValidate(validateParametersCreateMany())], async (req: Request, res: Response, next: NextFunction) => {
	try {
		let parameters = await Promise.all(
			req.body.data.map(async (e: any) => {
				return await handleParameterCreate(e);
			})
		);
		res.status(200).json({ data: parameters, message: "Parameters Created Successfully" });
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});


/**
 * This is a router function for handling the retrieval of multiple Parameters.
 *
 * @function
 * @name readManyParametersAPIHandler
 * @memberof router
 * @param {Request} req - Express Request object containing client request information.
 * @param {{ id: string, name: string, value?: any | null, type: "STRING" | "INTEGER" | "FLOAT" | "BOOLEAN" | "ARRAY" | "INTEGER_RANGE" | "FLOAT_RANGE" | "ENUM" | "JSON", pinCount?: number | null, pinType?: "DIGITAL" | "ANALOG" | null, vendorId: string, itemTypeIds: string[], messagingPolicyIds: string[], MessagingPolicies: MessagingPolicy[], ItemTypes: {id: string, name: string, vendorId: string, organizationId: string, description?: string, parameterIds: string[], createdAt: Date, updatedAt: Date}[], ItemConfigParameters: ItemConfigParameter[], createdAt: Date, updatedAt: Date}[]} res - Express Response object for sending the server response.
 * @param {NextFunction} next - Express NextFunction to pass control to the next middleware.
 *
 * @throws {Error} If there is an error while handling the action routing.
 *
 */

router.get(
	"/readMany",
	[sanitizeAndValidate(validateParametersReadMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			let parameters = await srvcParameterReadMany({
				where: req.body.where,
				orderBy: req.body.orderBy,
				skip: req.body.skip,
				take: req.body.take,
				select: req.body.select,
			});
			res.status(200).json({ data: parameters, message: "Parameters Read Successfully" });
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ error: err, data: null });
		}
	}
);


/**
 * This is a router function for handling the update of multiple Parameters.
 *
 * @function
 * @name updateManyParametersAPIHandler
 * @memberof router
 * @param {{name?: string, type?: "STRING" | "INTEGER" | "FLOAT" | "BOOLEAN" | "ARRAY" | "INTEGER_RANGE" | "FLOAT_RANGE" | "ENUM" | "JSON", vendorId?: string, value?: any, pinCount?: number, pinType?: "DIGITAL" | "ANALOG"}[]} req - Express Request object containing client request information.
 * @param {{ id: string, name: string, value?: any | null, type: "STRING" | "INTEGER" | "FLOAT" | "BOOLEAN" | "ARRAY" | "INTEGER_RANGE" | "FLOAT_RANGE" | "ENUM" | "JSON", pinCount?: number | null, pinType?: "DIGITAL" | "ANALOG" | null, vendorId: string, itemTypeIds: string[], messagingPolicyIds: string[], MessagingPolicies: MessagingPolicy[], ItemTypes: {id: string, name: string, vendorId: string, organizationId: string, description?: string, parameterIds: string[], createdAt: Date, updatedAt: Date}[], ItemConfigParameters: ItemConfigParameter[], createdAt: Date, updatedAt: Date}[]} res - Express Response object for sending the server response.
 * @param {NextFunction} next - Express NextFunction to pass control to the next middleware.
 *
 * @throws {Error} If there is an error while handling the action routing.
 *
 */

router.patch("/updateMany", [sanitizeAndValidate(validateParametersUpdateMany())], async (req: Request, res: Response, next: NextFunction) => {
	try {
		let parameters = await Promise.all(
			req.body.data.map(async (e: any) => {
				let parameter = await srvcParameterReadById(e.id);
				if(parameter) return await handleParameterUpdate(parameter, e);
			})
		);
		res.status(200).json({ data: parameters, message: "Parameters Updated Successfully" });
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});


/**
 * This is a router function for handling the deletion of multiple Parameters.
 *
 * @function
 * @name deleteManyParametersAPIHandler
 * @memberof router
 * @param {{}} req - Express Request object containing client request information.
 * @param {{ id: string, name: string, value?: any | null, type: "STRING" | "INTEGER" | "FLOAT" | "BOOLEAN" | "ARRAY" | "INTEGER_RANGE" | "FLOAT_RANGE" | "ENUM" | "JSON", pinCount?: number | null, pinType?: "DIGITAL" | "ANALOG" | null, vendorId: string, itemTypeIds: string[], messagingPolicyIds: string[], MessagingPolicies: MessagingPolicy[], ItemTypes: {id: string, name: string, vendorId: string, organizationId: string, description?: string, parameterIds: string[], createdAt: Date, updatedAt: Date}[], ItemConfigParameters: ItemConfigParameter[], createdAt: Date, updatedAt: Date}} res - Express Response object for sending the server response.
 * @param {NextFunction} next - Express NextFunction to pass control to the next middleware.
 *
 * @throws {Error} If there is an error while handling the action routing.
 *
 */

router.delete("/deleteMany", [sanitizeAndValidate(validateParametersDeleteMany())], async (req: Request, res: Response, next: NextFunction) => {
	try {
		let parameters = await mongo.parameter.findMany({ where: { ...req.body.where }, include: {ItemConfigParameters: true, ItemTypes: true, MessagingPolicies: true} });
		if(parameters && parameters.length > 0) {
			await Promise.all(parameters.map(async (e) => {
				if(e.ItemConfigParameters.length > 0 || e.ItemTypes.length > 0 || e.MessagingPolicies.length > 0) {
					throw new Error(`Parameter: ${e.name} has Dependencies that need to be removed before it can be deleted. Delete or update the Item Types, Messaging Policies or Items associated with this Parameter.`)
				}
				else return e;
			}));
			await srvcParameterDeleteMany({ where: { ...req.body.where } });
		}
		res.status(200).json({ data: parameters, message: "Parameters Deleted Successfully" });
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});


/**
 * This is a middleware to retrieve a Parameter by ID and attach it to the request object.
 *
 * @function
 * @name parameterIdMiddleware
 * @memberof router
 * @param {Request} req - Express Request object containing client request information.
 * @param {{ id: string, name: string, value?: any | null, type: "STRING" | "INTEGER" | "FLOAT" | "BOOLEAN" | "ARRAY" | "INTEGER_RANGE" | "FLOAT_RANGE" | "ENUM" | "JSON", pinCount?: number | null, pinType?: "DIGITAL" | "ANALOG" | null, vendorId: string, itemTypeIds: string[], messagingPolicyIds: string[], MessagingPolicies: MessagingPolicy[], ItemTypes: {id: string, name: string, vendorId: string, organizationId: string, description?: string, parameterIds: string[], createdAt: Date, updatedAt: Date}[], ItemConfigParameters: ItemConfigParameter[], createdAt: Date, updatedAt: Date}} res - Express Response object for sending the server response.
 * @param {NextFunction} next - Express NextFunction to pass control to the next middleware.
 *
 * @throws {Error} If the specified Parameter is not found.
 *
 */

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
