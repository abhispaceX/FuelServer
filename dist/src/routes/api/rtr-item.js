"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const srvc_item_1 = require("../../data/services/srvc-item");
const express_1 = __importDefault(require("express"));
const mw_cache_1 = require("../../middleware/caching/mw-cache");
const prisma_1 = require("../../data/prisma");
const serverLogger_1 = require("../../middleware/logger/serverLogger");
const router = express_1.default.Router();
router.post("/create", async (req, res, next) => {
    try {
        let itemType = await prisma_1.mongo.itemType.findFirstOrThrow({
            where: { name: req.body?.itemType?.name },
        });
        let communicationPolicy = await prisma_1.mongo.communicationPolicy.findFirstOrThrow({
            where: { name: req.body?.communicationPolicy?.name },
        });
        let modItemCreate = req.body;
        modItemCreate.itemType = { id: itemType.id };
        modItemCreate.communicationPolicy = { id: communicationPolicy.id };
        let item = await (0, srvc_item_1.createItem)(modItemCreate);
        serverLogger_1.serverLogger.info("Item Created Successfully: " + item.id);
        res.status(200).json({ message: "Item Created Successfully: " + item.id, cache: false, data: item });
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ error: err, data: null, cache: false });
    }
});
router.post("/read/many", (0, mw_cache_1.cacheMiddleware)(), async (req, res, next) => {
    try {
        let item = await (0, srvc_item_1.readItem)(req.body);
        await res.locals.cacheModule.addToCache(req.originalUrl, Date.now(), JSON.stringify(item), 60);
        serverLogger_1.serverLogger.info("Items Read Successfully");
        res.status(200).json({ message: "Items Read Successfully", cache: false, data: item });
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ error: err, data: null, cache: false });
    }
});
router.get("/read/one/:itemId", (0, mw_cache_1.cacheMiddleware)(), async (req, res, next) => {
    try {
        let item = await prisma_1.mongo.item.findFirst({
            where: {
                id: req.params.itemId
            }
        });
        await res.locals.cacheModule.addToCache(req.originalUrl, Date.now(), JSON.stringify(item));
        serverLogger_1.serverLogger.info("Item: " + JSON.stringify(item));
        res.status(200).json({ message: "Item Read Successfully", cache: false, data: item });
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ error: err, data: null, cache: false });
    }
});
router.post("/update", (req, res, next) => { });
router.post("/delete", (req, res, next) => { });
exports.default = router;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoicnRyLWl0ZW0uanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvcm91dGVzL2FwaS9ydHItaXRlbS50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7OztBQUFBLDZEQUFxRTtBQUtyRSxzREFBbUU7QUFFbkUsZ0VBQW9FO0FBRXBFLDhDQUEwQztBQUUxQyx1RUFBb0U7QUFFcEUsTUFBTSxNQUFNLEdBQUcsaUJBQU8sQ0FBQyxNQUFNLEVBQUUsQ0FBQztBQUVoQyxNQUFNLENBQUMsSUFBSSxDQUNWLFNBQVMsRUFDVCxLQUFLLEVBQUUsR0FBWSxFQUFFLEdBQWEsRUFBRSxJQUFrQixFQUFFLEVBQUU7SUFDekQsSUFBSTtRQUNILElBQUksUUFBUSxHQUFRLE1BQU0sY0FBSyxDQUFDLFFBQVEsQ0FBQyxnQkFBZ0IsQ0FBQztZQUN6RCxLQUFLLEVBQUUsRUFBRSxJQUFJLEVBQUUsR0FBRyxDQUFDLElBQUksRUFBRSxRQUFRLEVBQUUsSUFBSSxFQUFFO1NBQ3pDLENBQUMsQ0FBQztRQUNILElBQUksbUJBQW1CLEdBQ3RCLE1BQU0sY0FBSyxDQUFDLG1CQUFtQixDQUFDLGdCQUFnQixDQUFDO1lBQ2hELEtBQUssRUFBRSxFQUFFLElBQUksRUFBRSxHQUFHLENBQUMsSUFBSSxFQUFFLG1CQUFtQixFQUFFLElBQUksRUFBRTtTQUNwRCxDQUFDLENBQUM7UUFDSixJQUFJLGFBQWEsR0FBRyxHQUFHLENBQUMsSUFBSSxDQUFDO1FBQzdCLGFBQWEsQ0FBQyxRQUFRLEdBQUcsRUFBRSxFQUFFLEVBQUUsUUFBUSxDQUFDLEVBQUUsRUFBRSxDQUFDO1FBQ3BDLGFBQWEsQ0FBQyxtQkFBbUIsR0FBRyxFQUFFLEVBQUUsRUFBRSxtQkFBbUIsQ0FBQyxFQUFFLEVBQUUsQ0FBQztRQUM1RSxJQUFJLElBQUksR0FBRyxNQUFNLElBQUEsc0JBQVUsRUFBQyxhQUFhLENBQUMsQ0FBQztRQUMzQywyQkFBWSxDQUFDLElBQUksQ0FBQyw2QkFBNkIsR0FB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