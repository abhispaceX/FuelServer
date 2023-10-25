"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const mw_cache_1 = require("../../middleware/caching/mw-cache");
const srvc_item_1 = require("../../data/services/srvc-item");
const wavefuel_utils_1 = require("wavefuel-utils");
const prisma_1 = require("../../data/prisma");
const serverLogger = wavefuel_utils_1.logger.initiateLogger(globalThis.projectRoot);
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
        serverLogger.info("Item Created: " + JSON.stringify(item));
        res.json(item);
    }
    catch (err) {
        serverLogger.error(err);
        res.status(400).json({ error: err, data: null, isCached: false });
    }
});
router.get("/read", (0, mw_cache_1.cacheMiddleware)(), (req, res, next) => { });
router.post("/update", (req, res, next) => { });
router.post("/delete", (req, res, next) => { });
exports.default = router;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoicnRyLWl0ZW0uanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvcm91dGVzL2FwaS9ydHItaXRlbS50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7OztBQUlBLHNEQUFtRTtBQUVuRSxnRUFBb0U7QUFDcEUsNkRBQTJEO0FBQzNELG1EQUF3QztBQUN4Qyw4Q0FBMEM7QUFHMUMsTUFBTSxZQUFZLEdBQUcsdUJBQU0sQ0FBQyxjQUFjLENBQUMsVUFBVSxDQUFDLFdBQVcsQ0FBQyxDQUFDO0FBRW5FLE1BQU0sTUFBTSxHQUFHLGlCQUFPLENBQUMsTUFBTSxFQUFFLENBQUM7QUFFaEMsTUFBTSxDQUFDLElBQUksQ0FDVixTQUFTLEVBQ1QsS0FBSyxFQUFFLEdBQVksRUFBRSxHQUFhLEVBQUUsSUFBa0IsRUFBRSxFQUFFO0lBQ3pELElBQUk7UUFDSCxJQUFJLFFBQVEsR0FBUSxNQUFNLGNBQUssQ0FBQyxRQUFRLENBQUMsZ0JBQWdCLENBQUM7WUFDekQsS0FBSyxFQUFFLEVBQUUsSUFBSSxFQUFFLEdBQUcsQ0FBQyxJQUFJLEVBQUUsUUFBUSxFQUFFLElBQUksRUFBRTtTQUN6QyxDQUFDLENBQUM7UUFDSCxJQUFJLG1CQUFtQixHQUN0QixNQUFNLGNBQUssQ0FBQyxtQkFBbUIsQ0FBQyxnQkFBZ0IsQ0FBQztZQUNoRCxLQUFLLEVBQUUsRUFBRSxJQUFJLEVBQUUsR0FBRyxDQUFDLElBQUksRUFBRSxtQkFBbUIsRUFBRSxJQUFJLEVBQUU7U0FDcEQsQ0FBQyxDQUFDO1FBQ0osSUFBSSxhQUFhLEdBQUcsR0FBRyxDQUFDLElBQUksQ0FBQztRQUM3QixhQUFhLENBQUMsUUFBUSxHQUFHLEVBQUUsRUFBRSxFQUFFLFFBQVEsQ0FBQyxFQUFFLEVBQUUsQ0FBQztRQUNwQyxhQUFhLENBQUMsbUJBQW1CLEdBQUcsRUFBRSxFQUFFLEVBQUUsbUJBQW1CLENBQUMsRUFBRSxFQUFFLENBQUM7UUFDNUUsSUFBSSxJQUFJLEdBQUcsTUFBTSxJQUFBLHNCQUFVLEVBQUMsYUFBYSxDQUFDLENBQUM7UUFDM0MsWUFBWSxDQUFDLElBQUksQ0FBQyxnQkFBZ0IsR0FBRyxJQUFJLENBQUMsU0FBUyxDQUFDLElBQUksQ0FBQyxDQUFDLENBQUM7UUFDM0QsR0FBRyxDQUFDLElBQUksQ0FBQyxJQUFJLENBQUMsQ0FBQztLQUNmO0lBQUMsT0FBTyxHQUFHLEVBQUU7UUFDYixZQUFZLENBQUMsS0FBSyxDQUFDLEdBQUcsQ0FBQyxDQUFDO1FBQ3hCLEdBQUcsQ0FBQyxNQUFNLENBQUMsR0FBRyxDQUFDLENBQUMsSUFBSSxDQUFDLEVBQUUsS0FBSyxFQUFFLEdBQUcsRUFBRSxJQUFJLEVBQUUsSUFBSSxFQUFFLFFBQVEsRUFBRSxLQUFLLEVBQUUsQ0FBQyxDQUFDO0tBQ2xFO0FBQ0YsQ0FBQyxDQUNELENBQUM7QUFFRixNQUFNLENBQUMsR0FBRyxDQUNULE9BQU8sRUFDUCxJQUFBLDBCQUFlLEdBQUUsRUFDakIsQ0FBQyxHQUFZLEVBQUUsR0FBYSxFQUFFLElBQWtCLEVBQUUsRUFBRSxHQUFFLENBQUMsQ0FDdkQsQ0FBQztBQUVGLE1BQU0sQ0FBQyxJQUFJLENBQUMsU0FBUyxFQUFFLENBQUMsR0FBWSxFQUFFLEdBQWEsRUFBRSxJQUFrQixFQUFFLEVBQUUsR0FBRSxDQUFDLENBQUMsQ0FBQztBQUVoRixNQUFNLENBQUMsSUFBSSxDQUFDLFNBQVMsRUFBRSxDQUFDLEdBQVksRUFBRSxHQUFhLEVBQUUsSUFBa0IsRUFBRSxFQUFFLEdBQUUsQ0FBQyxDQUFDLENBQUM7QUFFaEYsa0JBQWUsTUFBTSxDQUFDIn0=