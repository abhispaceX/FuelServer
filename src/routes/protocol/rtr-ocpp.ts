// import * as ocppController from "../../controllers/ocpp/messageHandler";
// import * as ocppService from "../../services/srvc-ocpp";

// import express, { NextFunction, Request, Response } from "express";

// import { VALID_ACTIONS } from "../../controllers/ocpp/ocpp";
// import { getOcppClients } from "../../controllers/ocpp/index";
// import { logger } from "wavefuel-utils";
// import { readAsset } from "../../data/services/srvc-asset";
// import { serverLogger } from "../../middleware/logger/serverLogger";

// interface OCPPRequest extends Request {
// 	ocppAction?: string;
// 	chargingStation?: any;
// 	device?: any;
//     item?: any
// }

// const router = express.Router();

// /**
//  * Create a new Charging Station
//  */
// router.post(
// 	"/create/chargingstation",
// 	(req: Request, res: Response, next: NextFunction) => {
// 		ocppService.createChargingStation(req, res, next);
// 	}
// );

// /**
//  * Delete a Charging Station
//  */
// router.post(
// 	"/delete/chargingstation",
// 	(req: Request, res: Response, next: NextFunction) => {
// 		ocppService.deleteChargingStation(req, res, next);
// 	}
// );

// /**
//  * Update the Authorization List of a Charging Station
//  */
// router.post(
// 	"/update/chargingstation/auth",
// 	(req: Request, res: Response, next: NextFunction) => {
// 		ocppService.updateChargingStationAuthList(req, res, next);
// 	}
// );

// /**
//  * Update all Charging Station Data
//  */
// router.post(
// 	"/update/chargingstation/all",
// 	(req: Request, res: Response, next: NextFunction) => {
// 		ocppService.updateChargingStationAuthList(req, res, next);
// 	}
// );

// /**
//  * Route to handle various OCPP Actions on a specific Charging Station
//  */
// router.post(
// 	"/chargingstation/:ocppAction/:chargingStationId",
// 	(req: OCPPRequest, res: Response, next: NextFunction) => {
// 		try {
// 			if (req.ocppAction && req.chargingStation) {
// 				let message = [2, null, req.ocppAction, req.body];
// 				let ocppClients = getOcppClients();
// 				ocppController.messageHandler(
// 					req.device,
// 					req.chargingStation,
// 					message,
// 					ocppClients,
// 					null,
// 					req,
// 					res,
// 					next
// 				);
// 			} else
// 				res.status(400).send(
// 					"Invalid URL, check Action and Charging Station ID"
// 				);
// 		} catch (err) {
// 			res.status(500).send(err);
// 		}
// 	}
// );

// /**
//  * Middleware to validate OCPP Action
//  */
// router.param(
// 	"ocppAction",
// 	(req: OCPPRequest, res: Response, next: NextFunction, action: string) => {
// 		try {
// 			let ocppAction = VALID_ACTIONS.find((e) => {
// 				return action.toUpperCase() === e.toUpperCase();
// 			});
// 			if (ocppAction) {
// 				req.ocppAction = ocppAction;
// 				next();
// 			} else {
// 				serverLogger.info("Action is not Valid");
// 				next();
// 			}
// 		} catch (err) {
// 			serverLogger.error(err);
// 			next();
// 		}
// 	}
// );

// /**
//  * Middleware to set the chargingStation and device in the request based on the chargingStationId
//  */
// router.param(
// 	"chargingStationId",
// 	(
// 		req: OCPPRequest,
// 		res: Response,
// 		next: NextFunction,
// 		chargingStationId: string
// 	) => {
// 		try {
// 			let data = {
// 				asset: {
// 					where: {
// 						serialNumber: chargingStationId,
// 					},
// 				}
// 			};
// 			readAsset(data).then((asset: any) => {
//                 req.chargingStation = asset;
//                 req.device = asset.Device;
//             });
// 		} 
//         catch (err) {
// 			serverLogger.error(err);
// 			next();
// 		}
// 	}
// );

// export default router;
