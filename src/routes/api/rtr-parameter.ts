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

import { cacheRoute } from "../../middleware/caching/mw-cache";
import { mongo } from "../../data/prisma";
import { sanitizeAndValidate } from "../../middleware/route-validations";
import { serverLogger } from "../../middleware/logger/serverLogger";

const router = express.Router();

/**
 * This is a router which is used to perform a create one operation on Item and return it in response.
 *
 * @function
 * @name createOneItemAPIHandler
 * @memberof router
 * @param {Request} req - Express Request object containing client request information.
 * @param {Response} res - Express Response object for sending the server response.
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

router.get(
	"/read/:parameterId",
	[sanitizeAndValidate(validateParameterRead()), cacheRoute()],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(req.parameter), 60);
			res.status(200).json({ data: req.parameter, message: "Parameter Retrieved Successfully" });
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ error: err, data: null });
		}
	}
);

router.post("/update/:parameterId", [sanitizeAndValidate(validateParameterUpdate())], async (req: Request, res: Response, next: NextFunction) => {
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

router.post(
	"/readMany",
	[sanitizeAndValidate(validateParametersReadMany()), cacheRoute()],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			let parameters = await srvcParameterReadMany({
				where: req.body.where,
				orderBy: req.body.orderBy,
				skip: req.body.skip,
				take: req.body.take,
			});
			res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(parameters), 60);
			res.status(200).json({ data: parameters, message: "Parameters Read Successfully" });
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ error: err, data: null });
		}
	}
);

router.post("/createMany", [sanitizeAndValidate(validateParametersCreateMany())], async (req: Request, res: Response, next: NextFunction) => {
	try {
		let parameters = await Promise.all(
			req.body.data.map(async (e) => {
				return await handleParameterCreate(e);
			})
		);
		res.status(200).json({ data: parameters, message: "Parameters Created Successfully" });
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

router.post("/updateMany", [sanitizeAndValidate(validateParametersUpdateMany())], async (req: Request, res: Response, next: NextFunction) => {
	try {
		let parameters = await Promise.all(
			req.body.data.map(async (e) => {
				return await handleParameterUpdate(req.parameter, e);
			})
		);
		res.status(200).json({ data: parameters, message: "Parameters Updated Successfully" });
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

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
