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
const wavefuel_utils_1 = require("wavefuel-utils");
const srvc_asset_1 = require("../../data/services/srvc-asset");
const serverLogger = wavefuel_utils_1.logger.initiateLogger(global.projectRoot);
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
            serverLogger.info("Action is not Valid");
            next();
        }
    }
    catch (err) {
        serverLogger.error(err);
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
        serverLogger.error(err);
        next();
    }
});
exports.default = router;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoicnRyLW9jcHAuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvcm91dGVzL3Byb3RvY29sL3J0ci1vY3BwLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQSxzRkFBd0U7QUFDeEUsc0VBQXdEO0FBRXhELHNEQUFtRTtBQUVuRSxzREFBNEQ7QUFDNUQsd0RBQThEO0FBQzlELG1EQUF3QztBQUN4QywrREFBMkQ7QUFFM0QsTUFBTSxZQUFZLEdBQUcsdUJBQU0sQ0FBQyxjQUFjLENBQUMsTUFBTSxDQUFDLFdBQVcsQ0FBQyxDQUFDO0FBUy9ELE1BQU0sTUFBTSxHQUFHLGlCQUFPLENBQUMsTUFBTSxFQUFFLENBQUM7QUFFaEM7O0dBRUc7QUFDSCxNQUFNLENBQUMsSUFBSSxDQUNWLHlCQUF5QixFQUN6QixDQUFDLEdBQVksRUFBRSxHQUFhLEVBQUUsSUFBa0IsRUFBRSxFQUFFO0lBQ25ELFdBQVcsQ0FBQyxxQkFBcUIsQ0FBQyxHQUFHLEVBQUUsR0FBRyxFQUFFLElBQUksQ0FBQyxDQUFDO0FBQ25ELENBQUMsQ0FDRCxDQUFDO0FBRUY7O0dBRUc7QUFDSCxNQUFNLENBQUMsSUFBSSxDQUNWLHlCQUF5QixFQUN6QixDQUFDLEdBQVksRUFBRSxHQUFhLEVBQUUsSUFBa0IsRUFBRSxFQUFFO0lBQ25ELFdBQVcsQ0FBQyxxQkFBcUIsQ0FBQyxHQUFHLEVBQUUsR0FBRyxFQUFFLElBQUksQ0FBQyxDQUFDO0FBQ25ELENBQUMsQ0FDRCxDQUFDO0FBRUY7O0dBRUc7QUFDSCxNQUFNLENBQUMsSUFBSSxDQUNWLDhCQUE4QixFQUM5QixDQUFDLEdBQVksRUFBRSxHQUFhLEVBQUUsSUFBa0IsRUFBRSxFQUFFO0lBQ25ELFdBQVcsQ0FBQyw2QkFBNkIsQ0FBQyxHQUFHLEVBQUUsR0FBRyxFQUFFLElBQUksQ0FBQyxDQUFDO0FBQzNELENBQUMsQ0FDRCxDQUFDO0FBRUY7O0dBRUc7QUFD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