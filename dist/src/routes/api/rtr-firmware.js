"use strict";
/**
 * This file contains routes related to Firmware API router
 */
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
const controller = __importStar(require("../../controllers/mqtt/ctrl-iot-firmware"));
const express_1 = __importDefault(require("express"));
const rvs_firmware_1 = require("../../middleware/route-validations/rvs-firmware");
const mw_auth_1 = __importDefault(require("../../middleware/authentication/mw-auth"));
const route_validations_1 = require("../../middleware/route-validations");
const serverLogger_1 = require("../../middleware/logger/serverLogger");
const services_1 = require("../../data/services");
const router = express_1.default.Router();
/**
 * This is a router which is used to generate a file containing data about required details to generate a firmware that will let device to work with Fuel Server middleware.
 *
 * @function
 * @name generateIno
 * @memberof router
 * @param {Request} req - Express Request object containing client request information.
 * @param {Response} res - Express Response object for sending the server response.
 * @param {NextFunction} next - Express NextFunction to pass control to the next middleware.
 *
 * @throws {Error} If there is an error while handling the action routing.
 *
 */
router.post("/generate/:deviceId", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_firmware_1.validateGenerate)())], async (req, res, next) => {
    try {
        let filepath = await controller.generateArduinoFirmware(req);
        res.status(200).json({ data: "Successfully generated main.ino File." });
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ data: null, error: err });
    }
});
router.get("/download/recent/:deviceId", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_firmware_1.validateDownloadRecent)())], async (req, res, next) => {
    try {
        if (!req.device) {
            throw new Error("Invalid Device Id");
        }
        let filepath = await controller.downloadRecentFirmware(req.device?.id, res);
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ data: null, error: err });
    }
});
router.param("deviceId", async (req, res, next) => {
    try {
        let device = await (0, services_1.srvcDeviceReadById)(req.params.deviceId);
        if (!device)
            throw new Error("Could not find the specified Device. Check your url parameters.");
        else {
            req.device = device;
            next();
        }
    }
    catch (error) {
        serverLogger_1.serverLogger.error(error);
        res.status(400).json({ error: error, message: "Could not find the specified Device. Check your url parameters." });
    }
});
exports.default = router;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoicnRyLWZpcm13YXJlLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL3JvdXRlcy9hcGkvcnRyLWZpcm13YXJlLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7QUFBQTs7R0FFRzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUVILHFGQUF1RTtBQUV2RSxzREFBbUU7QUFDbkUsa0ZBQTJHO0FBRTNHLHNGQUFxRTtBQUNyRSwwRUFBeUU7QUFDekUsdUVBQW9FO0FBQ3BFLGtEQUF5RDtBQUV6RCxNQUFNLE1BQU0sR0FBRyxpQkFBTyxDQUFDLE1BQU0sRUFBRSxDQUFDO0FBQ2hDOzs7Ozs7Ozs7Ozs7R0FZRztBQUNILE1BQU0sQ0FBQyxJQUFJLENBQUMscUJBQXFCLEVBQUUsQ0FBQyxpQkFBYyxFQUFFLElBQUEsdUNBQW1CLEVBQUMsSUFBQSwrQkFBZ0IsR0FBRSxDQUFDLENBQUMsRUFBRSxLQUFLLEVBQUUsR0FBWSxFQUFFLEdBQWEsRUFBRSxJQUFrQixFQUFFLEVBQUU7SUFDdkosSUFBSTtRQUNILElBQUksUUFBUSxHQUFHLE1BQU0sVUFBVSxDQUFDLHVCQUF1QixDQUFDLEdBQUcsQ0FBQyxDQUFDO1FBQzdELEdBQUcsQ0FBQyxNQUFNLENBQUMsR0FBRyxDQUFDLENBQUMsSUFBSSxDQUFDLEVBQUUsSUFBSSxFQUFFLHVDQUF1QyxFQUFFLENBQUMsQ0FBQztLQUN4RTtJQUFDLE9BQU8sR0FBRyxFQUFFO1FBQ2IsMkJBQVksQ0FBQyxLQUFLLENBQUMsR0FBRyxDQUFDLENBQUM7UUFDeEIsR0FBRyxDQUFDLE1BQU0sQ0FBQyxHQUFHLENBQUMsQ0FBQyxJQUFJLENBQUMsRUFBRSxJQUFJLEVBQUUsSUFBSSxFQUFFLEtBQUssRUFBRSxHQUFHLEVBQUUsQ0FBQyxDQUFDO0tBQ2pEO0FBQ0YsQ0FBQyxDQUFDLENBQUM7QUFFSCxNQUFNLENBQUMsR0FBRyxDQUFDLDRCQUE0QixFQUFFLENBQUMsaUJBQWMsRUFBRSxJQUFBLHVDQUFtQixFQUFDLElBQUEscUNBQXNCLEdBQUUsQ0FBQyxDQUFDLEVBQUUsS0FBSyxFQUFFLEdBQVksRUFBRSxHQUFhLEVBQUUsSUFBa0IsRUFBRSxFQUFFO0lBQ25LLElBQUk7UUFDSCxJQUFJLENBQUMsR0FBRyxDQUFDLE1BQU0sRUFBRTtZQUNoQixNQUFNLElBQUksS0FBSyxDQUFDLG1CQUFtQixDQUFDLENBQUM7U0FDckM7UUFDRCxJQUFJLFFBQVEsR0FBRyxNQUFNLFVBQVUsQ0FBQyxzQkFBc0IsQ0FBQyxHQUFHLENBQUMsTUFBTSxFQUFFLEVBQUUsRUFBRSxHQUFHLENBQUMsQ0FBQztLQUM1RTtJQUFDLE9BQU8sR0FBRyxFQUFFO1FBQ2IsMkJBQVksQ0FBQyxLQUFLLENBQUMsR0FBRyxDQUFDLENBQUM7UUFDeEIsR0FBRyxDQUFDLE1BQU0sQ0FBQyxHQUFHLENBQUMsQ0FBQyxJQUFJLENBQUMsRUFBRSxJQUFJLEVBQUUsSUFBSSxFQUFFLEtBQUssRUFBRSxHQUFHLEVBQUUsQ0FBQyxDQUFDO0tBQ2pEO0FBQ0YsQ0FBQyxDQUFDLENBQUM7QUFFSCxNQUFNLENBQUMsS0FBSyxDQUFDLFVBQVUsRUFBRSxLQUFLLEVBQUUsR0FBRyxFQUFFLEdBQUcsRUFBRSxJQUFJLEVBQUUsRUFBRTtJQUNqRCxJQUFJO1FBQ0gsSUFBSSxNQUFNLEdBQUcsTUFBTSxJQUFBLDZCQUFrQixFQUFDLEdBQUcsQ0FBQyxNQUFNLENBQUMsUUFBUSxDQUFDLENBQUM7UUFDM0QsSUFBSSxDQUFDLE1BQU07WUFBRSxNQUFNLElBQUksS0FBSyxDQUFDLGlFQUFpRSxDQUFDLENBQUM7YUFDM0Y7WUFDSixHQUFHLENBQUMsTUFBTSxHQUFHLE1BQU0sQ0FBQztZQUNwQixJQUFJLEVBQUUsQ0FBQztTQUNQO0tBQ0Q7SUFBQyxPQUFPLEtBQUssRUFBRTtRQUNmLDJCQUFZLENBQUMsS0FBSyxDQUFDLEtBQUssQ0FBQyxDQUFDO1FBQzFCLEdBQUcsQ0FBQyxNQUFNLENBQUMsR0FBRyxDQUFDLENBQUMsSUFBSSxDQUFDLEVBQUUsS0FBSyxFQUFFLEtBQUssRUFBRSxPQUFPLEVBQUUsaUVBQWlFLEVBQUUsQ0FBQyxDQUFDO0tBQ25IO0FBQ0YsQ0FBQyxDQUFDLENBQUM7QUFFSCxrQkFBZSxNQUFNLENBQUMifQ==