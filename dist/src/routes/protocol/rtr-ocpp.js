"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const ocppController = __importStar(require("../../controllers/ocpp/messageHandler"));
const ocppService = __importStar(require("../../services/srvc-ocpp"));
const express_1 = __importDefault(require("express"));
const ocpp_1 = require("../../controllers/ocpp/ocpp");
const index_1 = require("../../controllers/ocpp/index");
const srvc_asset_1 = require("../../data/services/srvc-asset");
const serverLogger_1 = require("../../middleware/logger/serverLogger");
const router = express_1.default.Router();
/**
 * Create a new Charging Station
 */
router.post("/create/chargingstation", (req, res, next) => {
    ocppService.createChargingStation(req, res, next);
});
/**
 * Delete a Charging Station
 */
router.post("/delete/chargingstation", (req, res, next) => {
    ocppService.deleteChargingStation(req, res, next);
});
/**
 * Update the Authorization List of a Charging Station
 */
router.post("/update/chargingstation/auth", (req, res, next) => {
    ocppService.updateChargingStationAuthList(req, res, next);
});
/**
 * Update all Charging Station Data
 */
router.post("/update/chargingstation/all", (req, res, next) => {
    ocppService.updateChargingStationAuthList(req, res, next);
});
/**
 * Route to handle various OCPP Actions on a specific Charging Station
 */
router.post("/chargingstation/:ocppAction/:chargingStationId", (req, res, next) => {
    try {
        if (req.ocppAction && req.chargingStation) {
            let message = [2, null, req.ocppAction, req.body];
            let ocppClients = (0, index_1.getOcppClients)();
            ocppController.messageHandler(req.device, req.chargingStation, message, ocppClients, null, req, res, next);
        }
        else
            res.status(400).send("Invalid URL, check Action and Charging Station ID");
    }
    catch (err) {
        res.status(500).send(err);
    }
});
/**
 * Middleware to validate OCPP Action
 */
router.param("ocppAction", (req, res, next, action) => {
    try {
        let ocppAction = ocpp_1.VALID_ACTIONS.find((e) => {
            return action.toUpperCase() === e.toUpperCase();
        });
        if (ocppAction) {
            req.ocppAction = ocppAction;
            next();
        }
        else {
            serverLogger_1.serverLogger.info("Action is not Valid");
            next();
        }
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        next();
    }
});
/**
 * Middleware to set the chargingStation and device in the request based on the chargingStationId
 */
router.param("chargingStationId", (req, res, next, chargingStationId) => {
    try {
        let data = {
            asset: {
                where: {
                    serialNumber: chargingStationId,
                },
            }
        };
        (0, srvc_asset_1.readAsset)(data).then((asset) => {
            req.chargingStation = asset;
            req.device = asset.Device;
        });
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        next();
    }
});
exports.default = router;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoicnRyLW9jcHAuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvcm91dGVzL3Byb3RvY29sL3J0ci1vY3BwLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQSxzRkFBd0U7QUFDeEUsc0VBQXdEO0FBRXhELHNEQUFtRTtBQUVuRSxzREFBNEQ7QUFDNUQsd0RBQThEO0FBRTlELCtEQUEyRDtBQUMzRCx1RUFBb0U7QUFTcEUsTUFBTSxNQUFNLEdBQUcsaUJBQU8sQ0FBQyxNQUFNLEVBQUUsQ0FBQztBQUVoQzs7R0FFRztBQUNILE1BQU0sQ0FBQyxJQUFJLENBQ1YseUJBQXlCLEVBQ3pCLENBQUMsR0FBWSxFQUFFLEdBQWEsRUFBRSxJQUFrQixFQUFFLEVBQUU7SUFDbkQsV0FBVyxDQUFDLHFCQUFxQixDQUFDLEdBQUcsRUFBRSxHQUFHLEVBQUUsSUFBSSxDQUFDLENBQUM7QUFDbkQsQ0FBQyxDQUNELENBQUM7QUFFRjs7R0FFRztBQUNILE1BQU0sQ0FBQyxJQUFJLENBQ1YseUJBQXlCLEVBQ3pCLENBQUMsR0FBWSxFQUFFLEdBQWEsRUFBRSxJQUFrQixFQUFFLEVBQUU7SUFDbkQsV0FBVyxDQUFDLHFCQUFxQixDQUFDLEdBQUcsRUFBRSxHQUFHLEVBQUUsSUFBSSxDQUFDLENBQUM7QUFDbkQsQ0FBQyxDQUNELENBQUM7QUFFRjs7R0FFRztBQUNILE1BQU0sQ0FBQyxJQUFJLENBQ1YsOEJBQThCLEVBQzlCLENBQUMsR0FBWSxFQUFFLEdBQWEsRUFBRSxJQUFrQixFQUFFLEVBQUU7SUFDbkQsV0FBVyxDQUFDLDZCQUE2QixDQUFDLEdBQUcsRUFBRSxHQUFHLEVBQUUsSUFBSSxDQUFDLENBQUM7QUFDM0QsQ0FBQyxDQUNELENBQUM7QUFFRjs7R0FFRztBQUNILE1BQU0sQ0FBQyxJQUFJLENBQ1YsNkJBQTZCLEVBQzdCLENBQUMsR0FBWSxFQUFFLEdBQWEsRUFBRSxJQUFrQixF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