"use strict";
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoicnRyLW9jcHAuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvcm91dGVzL3Byb3RvY29sL3J0ci1vY3BwLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7QUFBQSwyRUFBMkU7QUFDM0UsMkRBQTJEO0FBRTNELHNFQUFzRTtBQUV0RSwrREFBK0Q7QUFDL0QsaUVBQWlFO0FBQ2pFLDJDQUEyQztBQUMzQyw4REFBOEQ7QUFDOUQsdUVBQXVFO0FBRXZFLDBDQUEwQztBQUMxQyx3QkFBd0I7QUFDeEIsMEJBQTBCO0FBQzFCLGlCQUFpQjtBQUNqQixpQkFBaUI7QUFDakIsSUFBSTtBQUVKLG1DQUFtQztBQUVuQyxNQUFNO0FBQ04sbUNBQW1DO0FBQ25DLE1BQU07QUFDTixlQUFlO0FBQ2YsOEJBQThCO0FBQzlCLDBEQUEwRDtBQUMxRCx1REFBdUQ7QUFDdkQsS0FBSztBQUNMLEtBQUs7QUFFTCxNQUFNO0FBQ04sK0JBQStCO0FBQy9CLE1BQU07QUFDTixlQUFlO0FBQ2YsOEJBQThCO0FBQzlCLDBEQUEwRDtBQUMxRCx1REFBdUQ7QUFDdkQsS0FBSztBQUNMLEtBQUs7QUFFTCxNQUFNO0FBQ04seURBQXlEO0FBQ3pELE1BQU07QUFDTixlQUFlO0FBQ2YsbUNBQW1DO0FBQ25DLDBEQUEwRDtBQUMxRCwrREFBK0Q7QUFDL0QsS0FBSztBQUNMLEtBQUs7QUFFTCxNQUFNO0FBQ04sc0NBQXNDO0FBQ3RDLE1BQU07QUFDTixlQUFlO0FBQ2Ysa0NBQWtDO0FBQ2xDLDBEQUEwRDtBQUMxRCwrREFBK0Q7QUFDL0QsS0FBSztBQUNMLEtBQUs7QUFFTCxNQUFNO0FBQ04seUVBQXlFO0FBQ3pFLE1BQU07QUFDTixlQUFlO0FBQ2Ysc0RBQXNEO0FBQ3RELDhEQUE4RDtBQUM5RCxVQUFVO0FBQ1Ysa0RBQWtEO0FBQ2xELHlEQUF5RDtBQUN6RCwwQ0FBMEM7QUFDMUMscUNBQXFDO0FBQ3JDLG1CQUFtQjtBQUNuQiw0QkFBNEI7QUFDNUIsZ0JBQWdCO0FBQ2hCLG9CQUFvQjtBQUNwQixhQUFhO0FBQ2IsWUFBWTtBQUNaLFlBQVk7QUFDWixZQUFZO0FBQ1osU0FBUztBQUNULFlBQVk7QUFDWiw0QkFBNEI7QUFDNUIsMkRBQTJEO0FBQzNELFNBQVM7QUFDVCxvQkFBb0I7QUFDcEIsZ0NBQWdDO0FBQ2hDLE1BQU07QUFDTixLQUFLO0FBQ0wsS0FBSztBQUVMLE1BQU07QUFDTix3Q0FBd0M7QUFDeEMsTUFBTTtBQUNOLGdCQUFnQjtBQUNoQixpQkFBaUI7QUFDakIsOEVBQThFO0FBQzlFLFVBQVU7QUFDVixrREFBa0Q7QUFDbEQsdURBQXVEO0FBQ3ZELFNBQVM7QUFDVCx1QkFBdUI7QUFDdkIsbUNBQW1DO0FBQ25DLGNBQWM7QUFDZCxjQUFjO0FBQ2QsZ0RBQWdEO0FBQ2hELGNBQWM7QUFDZCxPQUFPO0FBQ1Asb0JBQW9CO0FBQ3BCLDhCQUE4QjtBQUM5QixhQUFhO0FBQ2IsTUFBTTtBQUNOLEtBQUs7QUFDTCxLQUFLO0FBRUwsTUFBTTtBQUNOLG9HQUFvRztBQUNwRyxNQUFNO0FBQ04sZ0JBQWdCO0FBQ2hCLHdCQUF3QjtBQUN4QixLQUFLO0FBQ0wsc0JBQXNCO0FBQ3RCLG1CQUFtQjtBQUNuQix3QkFBd0I7QUFDeEIsOEJBQThCO0FBQzlCLFVBQVU7QUFDVixVQUFVO0FBQ1Ysa0JBQWtCO0FBQ2xCLGVBQWU7QUFDZixnQkFBZ0I7QUFDaEIseUNBQXlDO0FBQ3pDLFVBQVU7QUFDVixRQUFRO0FBQ1IsUUFBUTtBQUNSLDRDQUE0QztBQUM1QywrQ0FBK0M7QUFDL0MsNkNBQTZDO0FBQzdDLGtCQUFrQjtBQUNsQixPQUFPO0FBQ1Asd0JBQXdCO0FBQ3hCLDhCQUE4QjtBQUM5QixhQUFhO0FBQ2IsTUFBTTtBQUNOLEtBQUs7QUFDTCxLQUFLO0FBRUwseUJBQXlCIn0=