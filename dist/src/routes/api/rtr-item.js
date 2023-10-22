"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const srvc_itemType_1 = require("../../data/services/srvc-itemType");
const express_1 = __importDefault(require("express"));
const mw_cache_1 = require("../../middleware/caching/mw-cache");
const srvc_item_1 = require("../../data/services/srvc-item");
const wavefuel_utils_1 = require("wavefuel-utils");
const path_1 = __importDefault(require("path"));
const PROJECT_ROOT = path_1.default.dirname(__dirname);
const serverLogger = wavefuel_utils_1.logger.initiateLogger(path_1.default.join(PROJECT_ROOT, "logs/server"));
const router = express_1.default.Router();
router.post('/create', async (req, res, next) => {
    let itemType = await (0, srvc_itemType_1.readItemType)({ itemType: { where: { name: req.body?.itemType?.name } } });
    if (!itemType) {
        itemType = await (0, srvc_itemType_1.createItemType)({ itemType: req.body.itemType });
    }
    let modItemCreate = req.body.item;
    modItemCreate.itemType = itemType.id;
    let item = await (0, srvc_item_1.createItem)(req.body.item);
    serverLogger.info('Item Created: ' + JSON.stringify(item));
    res.json(item);
});
router.get('/read', (0, mw_cache_1.cacheMiddleware)(), (req, res, next) => {
});
router.post('/update', (req, res, next) => {
});
router.post('/delete', (req, res, next) => {
});
exports.default = router;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoicnRyLWl0ZW0uanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvcm91dGVzL2FwaS9ydHItaXRlbS50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7OztBQUFBLHFFQUFpRjtBQUNqRixzREFBbUU7QUFFbkUsZ0VBQW9FO0FBQ3BFLDZEQUEyRDtBQUMzRCxtREFBd0M7QUFDeEMsZ0RBQXdCO0FBRXhCLE1BQU0sWUFBWSxHQUFHLGNBQUksQ0FBQyxPQUFPLENBQUMsU0FBUyxDQUFDLENBQUM7QUFDN0MsTUFBTSxZQUFZLEdBQUcsdUJBQU0sQ0FBQyxjQUFjLENBQ3RDLGNBQUksQ0FBQyxJQUFJLENBQUMsWUFBWSxFQUFFLGFBQWEsQ0FBQyxDQUN6QyxDQUFDO0FBRUYsTUFBTSxNQUFNLEdBQUcsaUJBQU8sQ0FBQyxNQUFNLEVBQUUsQ0FBQztBQUVoQyxNQUFNLENBQUMsSUFBSSxDQUFDLFNBQVMsRUFBRSxLQUFLLEVBQUUsR0FBWSxFQUFFLEdBQWEsRUFBRSxJQUFrQixFQUFFLEVBQUU7SUFDN0UsSUFBSSxRQUFRLEdBQVEsTUFBTSxJQUFBLDRCQUFZLEVBQUUsRUFBQyxRQUFRLEVBQUUsRUFBQyxLQUFLLEVBQUUsRUFBQyxJQUFJLEVBQUUsR0FBRyxDQUFDLElBQUksRUFBRSxRQUFRLEVBQUUsSUFBSSxFQUFDLEVBQUMsRUFBQyxDQUFDLENBQUE7SUFDOUYsSUFBRyxDQUFDLFFBQVEsRUFBRTtRQUNWLFFBQVEsR0FBRyxNQUFNLElBQUEsOEJBQWMsRUFBQyxFQUFDLFFBQVEsRUFBRSxHQUFHLENBQUMsSUFBSSxDQUFDLFFBQVEsRUFBQyxDQUFDLENBQUM7S0FDbEU7SUFDRCxJQUFJLGFBQWEsR0FBRyxHQUFHLENBQUMsSUFBSSxDQUFDLElBQUksQ0FBQztJQUNsQyxhQUFhLENBQUMsUUFBUSxHQUFHLFFBQVEsQ0FBQyxFQUFFLENBQUM7SUFDckMsSUFBSSxJQUFJLEdBQUcsTUFBTSxJQUFBLHNCQUFVLEVBQUMsR0FBRyxDQUFDLElBQUksQ0FBQyxJQUFJLENBQUMsQ0FBQztJQUMzQyxZQUFZLENBQUMsSUFBSSxDQUFDLGdCQUFnQixHQUFFLElBQUksQ0FBQyxTQUFTLENBQUMsSUFBSSxDQUFDLENBQUMsQ0FBQztJQUMxRCxHQUFHLENBQUMsSUFBSSxDQUFDLElBQUksQ0FBQyxDQUFDO0FBQ25CLENBQUMsQ0FBQyxDQUFDO0FBRUgsTUFBTSxDQUFDLEdBQUcsQ0FBQyxPQUFPLEVBQUUsSUFBQSwwQkFBZSxHQUFFLEVBQUUsQ0FBQyxHQUFZLEVBQUUsR0FBYSxFQUFFLElBQWtCLEVBQUUsRUFBRTtBQUMzRixDQUFDLENBQUMsQ0FBQztBQUVILE1BQU0sQ0FBQyxJQUFJLENBQUMsU0FBUyxFQUFFLENBQUMsR0FBWSxFQUFFLEdBQWEsRUFBRSxJQUFrQixFQUFFLEVBQUU7QUFDM0UsQ0FBQyxDQUFDLENBQUM7QUFFSCxNQUFNLENBQUMsSUFBSSxDQUFDLFNBQVMsRUFBRSxDQUFDLEdBQVksRUFBRSxHQUFhLEVBQUUsSUFBa0IsRUFBRSxFQUFFO0FBQzNFLENBQUMsQ0FBQyxDQUFDO0FBRUgsa0JBQWUsTUFBTSxDQUFBIn0=