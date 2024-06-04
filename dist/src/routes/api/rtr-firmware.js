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
const services_1 = require("../../data/services");
const errorHandler_1 = require("../../middleware/errors/errorHandler");
const router = express_1.default.Router({ mergeParams: true });
/**
 * This is a router which is used to generate a firmware / firmware template that will let device to work with Fuel Server middleware.
 *
 * :deviceId should be replaced with the Id of the Device.
 *
 * @function
 * @name POST /api/generate/one/:deviceId
 *
 * @property {string} wifiPassword - The password of the wifi to which devive going to be connected. Must be a non-empty string.
 * @property {string} ssid - The ssid of the wifi to which devive going to be connected. Must be a non-empty string.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */
router.post("/generate/one/:deviceId", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_firmware_1.validateGenerate)())], async (req, res, next) => {
    try {
        let filepath = await controller.generateArduinoFirmware(req.body, req.params.deviceId);
        res.status(200).json({ data: "Successfully generated main.ino File." });
    }
    catch (err) {
        next(err);
    }
});
/**
 * This is a router which is used to download a firmware / firmware template that will let device to work with Fuel Server middleware.
 *
 * :deviceId should be replaced with the Id of the Device.
 *
 * @function
 * @name POST /api/generate/one/:deviceId
 *
 *
 * @throws {Error} If there is an error while handling the action routing.
 */
router.get("/download/recent/code/:deviceId", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_firmware_1.validateDownloadRecent)())], async (req, res, next) => {
    try {
        if (!req.device) {
            throw new errorHandler_1.ServerError("Invalid Device Id", errorHandler_1.ErrorCodes.FAILED_TO_DOWNLOAD_FILE_FROM_AWS);
        }
        await controller.downloadRecentFirmwareCode(req.device?.id, res);
    }
    catch (err) {
        next(err);
    }
});
router.get("/download/recent/bin/:deviceId", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_firmware_1.validateDownloadRecent)())], async (req, res, next) => {
    try {
        if (!req.device) {
            throw new errorHandler_1.ServerError("Invalid Device Id", errorHandler_1.ErrorCodes.FAILED_TO_DOWNLOAD_FILE_FROM_AWS);
        }
        await controller.downloadRecentBinFirmware(req.device?.id, res);
    }
    catch (err) {
        next(err);
    }
});
router.post("/upload/bin/:deviceId", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_firmware_1.validateUpload)())], async (req, res, next) => {
    try {
        if (!req.device) {
            throw new errorHandler_1.ServerError("Invalid Device Id", errorHandler_1.ErrorCodes.FAILED_TO_UPLOAD_FILE_TO_AWS);
        }
        let filepath = await controller.uploadBinFirmwareToS3(req.body.filePath, req.params.deviceId);
        res.status(200).json({ data: { url: filepath?.url, message: "Use URL to OTA update firmware" } });
    }
    catch (err) {
        next(err);
    }
});
router.param("deviceId", async (req, res, next) => {
    try {
        let device = await (0, services_1.srvcDeviceReadById)(req.params.deviceId);
        if (!device)
            throw new errorHandler_1.ServerError("Could not find the specified Device. Check your url parameters.", errorHandler_1.ErrorCodes.FAILED_TO_READ_DOCUMENT);
        else {
            req.device = device;
            next();
        }
    }
    catch (err) {
        next(err);
    }
});
exports.default = router;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoicnRyLWZpcm13YXJlLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL3JvdXRlcy9hcGkvcnRyLWZpcm13YXJlLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7QUFBQTs7R0FFRzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUVILHFGQUF1RTtBQUV2RSxzREFBbUU7QUFDbkUsa0ZBQTJIO0FBRTNILHNGQUFxRTtBQUNyRSwwRUFBeUU7QUFDekUsa0RBQXlEO0FBQ3pELHVFQUE0RjtBQUU1RixNQUFNLE1BQU0sR0FBRyxpQkFBTyxDQUFDLE1BQU0sQ0FBQyxFQUFFLFdBQVcsRUFBRSxJQUFJLEVBQUUsQ0FBQyxDQUFDO0FBRXJEOzs7Ozs7Ozs7Ozs7R0FZRztBQUNILE1BQU0sQ0FBQyxJQUFJLENBQ1YseUJBQXlCLEVBQ3pCLENBQUMsaUJBQWMsRUFBRSxJQUFBLHVDQUFtQixFQUFDLElBQUEsK0JBQWdCLEdBQUUsQ0FBQyxDQUFDLEVBQ3pELEtBQUssRUFBRSxHQUFZLEVBQUUsR0FBYSxFQUFFLElBQWtCLEVBQUUsRUFBRTtJQUN6RCxJQUFJLENBQUM7UUFDSixJQUFJLFFBQVEsR0FBRyxNQUFNLFVBQVUsQ0FBQyx1QkFBdUIsQ0FBQyxHQUFHLENBQUMsSUFBSSxFQUFFLEdBQUcsQ0FBQyxNQUFNLENBQUMsUUFBUSxDQUFDLENBQUM7UUFDdkYsR0FBRyxDQUFDLE1BQU0sQ0FBQyxHQUFHLENBQUMsQ0FBQyxJQUFJLENBQUMsRUFBRSxJQUFJLEVBQUUsdUNBQXVDLEVBQUUsQ0FBQyxDQUFDO0lBQ3pFLENBQUM7SUFBQyxPQUFPLEdBQUcsRUFBRSxDQUFDO1FBQ2QsSUFBSSxDQUFDLEdBQUcsQ0FBQyxDQUFBO0lBQ1YsQ0FBQztBQUNGLENBQUMsQ0FDRCxDQUFDO0FBRUY7Ozs7Ozs7Ozs7R0FVRztBQUVILE1BQU0sQ0FBQyxHQUFHLENBQ1QsaUNBQWlDLEVBQ2pDLENBQUMsaUJBQWMsRUFBRSxJQUFBLHVDQUFtQixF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