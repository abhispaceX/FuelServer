"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const ctrl_mongo_1 = require("../../controllers/api/ctrl-mongo");
const express_1 = __importDefault(require("express"));
const mw_cache_1 = require("../../middleware/caching/mw-cache");
const serverLogger_1 = require("../../middleware/logger/serverLogger");
const router = express_1.default.Router();
router.post("/create", async (req, res, next) => {
    try {
        let device = await (0, ctrl_mongo_1.ctrlCreateDevice)(req.body);
        res.status(200).json({
            message: "Device Successfully Generated",
            data: device,
        });
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ error: err, data: null });
    }
});
router.post("/create/many", async (req, res, next) => {
    try {
        let device = await (0, ctrl_mongo_1.ctrlCreateManyDevice)(req.body);
        res.status(200).json({
            message: "Devices Successfully Generated",
            data: device,
        });
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ error: err, data: null });
    }
});
router.post("/read/many", (0, mw_cache_1.cacheMiddleware)(), async (req, res, next) => {
    try {
        let devices = await (0, ctrl_mongo_1.ctrlReadManyDevice)(req.body);
        res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(devices));
        res.status(200).json({
            message: "Devices Read Successfully",
            cache: false,
            data: devices,
        });
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ error: err, data: null, cache: false });
    }
});
router.post("/read/one/:deviceId", (0, mw_cache_1.cacheMiddleware)(), async (req, res, next) => {
    try {
        let readInput = {
            device: {
                where: { id: req.params.deviceId },
                ...req.body.device
            }
        };
        let device = await (0, ctrl_mongo_1.ctrlReadDevice)(readInput);
        res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(device));
        res.status(200).json({
            message: "Device Read Successfully",
            cache: false,
            data: device,
        });
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ error: err, data: null, cache: false });
    }
});
router.post("/update/one/:deviceId", async (req, res, next) => {
    try {
        req.body.device.where = {
            id: req.params.deviceId,
        };
        let device = await (0, ctrl_mongo_1.ctrlUpdateDevice)(req.body);
        res.status(200).json({
            message: "Device Updated Successfully",
            cache: false,
            data: device,
        });
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ error: err, data: null, cache: false });
    }
});
router.post("/delete/one/:deviceId", async (req, res, next) => {
    try {
        let deleteInput = {
            device: {
                where: { id: req.params.deviceId },
                ...req.body.device
            }
        };
        let device = await (0, ctrl_mongo_1.ctrlDeleteDevice)(deleteInput);
        res.status(200).json({
            message: "Device Deleted Successfully",
            cache: false,
            data: device,
        });
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ error: err, data: null, cache: false });
    }
});
router.post("/update/many", async (req, res, next) => {
    try {
        let device = await (0, ctrl_mongo_1.ctrlUpdateManyDevice)(req.body);
        res.status(200).json({
            message: "Devices Updated Successfully",
            cache: false,
            data: device,
        });
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ error: err, data: null, cache: false });
    }
});
router.post("/delete/many", async (req, res, next) => {
    try {
        let device = await (0, ctrl_mongo_1.ctrlDeleteManyDevice)(req.body);
        res.status(200).json({
            message: "Devices Deleted Successfully",
            cache: false,
            data: device,
        });
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ error: err, data: null, cache: false });
    }
});
exports.default = router;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoicnRyLWRldmljZS5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9yb3V0ZXMvYXBpL3J0ci1kZXZpY2UudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7Ozs7QUFDQSxpRUFTMEM7QUFDMUMsc0RBQW1FO0FBRW5FLGdFQUFvRTtBQUVwRSx1RUFBb0U7QUFFcEUsTUFBTSxNQUFNLEdBQUcsaUJBQU8sQ0FBQyxNQUFNLEVBQUUsQ0FBQztBQUVoQyxNQUFNLENBQUMsSUFBSSxDQUFDLFNBQVMsRUFBRSxLQUFLLEVBQUUsR0FBWSxFQUFFLEdBQWEsRUFBRSxJQUFrQixFQUFFLEVBQUU7SUFDaEYsSUFBSTtRQUNILElBQUksTUFBTSxHQUFHLE1BQU0sSUFBQSw2QkFBZ0IsRUFBQyxHQUFHLENBQUMsSUFBSSxDQUFDLENBQUM7UUFDOUMsR0FBRyxDQUFDLE1BQU0sQ0FBQyxHQUFHLENBQUMsQ0FBQyxJQUFJLENBQUM7WUFDcEIsT0FBTyxFQUFFLCtCQUErQjtZQUN4QyxJQUFJLEVBQUUsTUFBTTtTQUNaLENBQUMsQ0FBQztLQUNIO0lBQUMsT0FBTyxHQUFHLEVBQUU7UUFDYiwyQkFBWSxDQUFDLEtBQUssQ0FBQyxHQUFHLENBQUMsQ0FBQztRQUN4QixHQUFHLENBQUMsTUFBTSxDQUFDLEdBQUcsQ0FBQyxDQUFDLElBQUksQ0FBQyxFQUFFLEtBQUssRUFBRSxHQUFHLEVBQUUsSUFBSSxFQUFFLElBQUksRUFBRSxDQUFDLENBQUM7S0FDakQ7QUFDRixDQUFDLENBQUMsQ0FBQztBQUVILE1BQU0sQ0FBQyxJQUFJLENBQUMsY0FBYyxFQUFFLEtBQUssRUFBRSxHQUFZLEVBQUUsR0FBYSxFQUFFLElBQWtCLEVBQUUsRUFBRTtJQUNyRixJQUFJO1FBQ0gsSUFBSSxNQUFNLEdBQUcsTUFBTSxJQUFBLGlDQUFvQixFQUFDLEdBQUcsQ0FBQyxJQUFJLENBQUMsQ0FBQztRQUNsRCxHQUFHLENBQUMsTUFBTSxDQUFDLEdBQUcsQ0FBQyxDQUFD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