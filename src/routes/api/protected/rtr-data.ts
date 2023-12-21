import express, { NextFunction, Request, Response } from "express";

import { cacheRoute } from "../../../middleware/caching/mw-cache";
import { serverLogger } from "../../../middleware/logger/serverLogger";
import { 
	srvcActionCreate, 
	srvcActionCreateMany, 
	srvcActionDelete, 
	srvcActionDeleteMany, 
	srvcActionRead, 
	srvcActionReadById, 
	srvcActionReadFirst, 
	srvcActionReadFirstorThrow, 
	srvcActionReadMany, 
	srvcActionReadManyById, 
	srvcActionUpdate, 
	srvcActionUpdateMany, 
	srvcCommunicationPolicyCreate, 
	srvcCommunicationPolicyCreateMany, 
	srvcCommunicationPolicyDelete, 
	srvcCommunicationPolicyDeleteMany, 
	srvcCommunicationPolicyRead, 
	srvcCommunicationPolicyReadById, 
	srvcCommunicationPolicyReadFirst, 
	srvcCommunicationPolicyReadFirstorThrow, 
	srvcCommunicationPolicyReadMany, 
	srvcCommunicationPolicyReadManyById, 
	srvcCommunicationPolicyUpdate, 
	srvcCommunicationPolicyUpdateMany, 
	srvcDeviceCreate, 
	srvcDeviceCreateMany, 
	srvcDeviceDelete, 
	srvcDeviceDeleteMany, 
	srvcDeviceRead, 
	srvcDeviceReadById, 
	srvcDeviceReadFirst, 
	srvcDeviceReadFirstorThrow, 
	srvcDeviceReadMany, 
	srvcDeviceReadManyById, 
	srvcDeviceUpdate, 
	srvcDeviceUpdateMany, 
	srvcItemCreate, 
	srvcItemCreateMany, 
	srvcItemDelete, 
	srvcItemDeleteMany, 
	srvcItemRead, 
	srvcItemReadById, 
	srvcItemReadFirst, 
	srvcItemReadFirstorThrow, 
	srvcItemReadMany, 
	srvcItemReadManyById, 
	srvcItemTypeCreate, 
	srvcItemTypeCreateMany, 
	srvcItemTypeDelete, 
	srvcItemTypeDeleteMany, 
	srvcItemTypeRead, 
	srvcItemTypeReadById, 
	srvcItemTypeReadFirst, 
	srvcItemTypeReadFirstorThrow, 
	srvcItemTypeReadMany, 
	srvcItemTypeReadManyById, 
	srvcItemTypeUpdate, 
	srvcItemTypeUpdateMany, 
	srvcItemUpdate, 
	srvcItemUpdateMany, 
	srvcMessagingPolicyCreate, 
	srvcMessagingPolicyCreateMany, 
	srvcMessagingPolicyDelete, 
	srvcMessagingPolicyDeleteMany, 
	srvcMessagingPolicyRead, 
	srvcMessagingPolicyReadById, 
	srvcMessagingPolicyReadFirst, 
	srvcMessagingPolicyReadFirstorThrow, 
	srvcMessagingPolicyReadMany, 
	srvcMessagingPolicyReadManyById, 
	srvcMessagingPolicyUpdate, 
	srvcMessagingPolicyUpdateMany, 
	srvcTransactionCreate, 
	srvcTransactionCreateMany, 
	srvcTransactionDelete, 
	srvcTransactionDeleteMany, 
	srvcTransactionRead, 
	srvcTransactionReadById, 
	srvcTransactionReadFirst, 
	srvcTransactionReadFirstorThrow, 
	srvcTransactionReadMany, 
	srvcTransactionReadManyById, 
	srvcTransactionUpdate, 
	srvcTransactionUpdateMany 
} from "../../../data/services";

const router = express.Router();

router.post("/action/create", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let action = await srvcActionCreate(req.body);
		res.status(200).json({
			message: "Action Successfully Generated",
			data: action,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

router.post("/action/createMany", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let action = await srvcActionCreateMany(req.body);
		res.status(200).json({
			message: "Actions Successfully Generated",
			data: action,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

router.post("/action/readMany", cacheRoute(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let actions = await srvcActionReadMany(req.body);
		res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(actions));
		res.status(200).json({
			message: "Actions Read Successfully",
			cache: false,
			data: actions,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/action/read", cacheRoute(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let action = await srvcActionRead(req.body);
		res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(action));
		res.status(200).json({
			message: "Action Read Successfully",
			cache: false,
			data: action,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/action/readFirst", cacheRoute(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let action = await srvcActionReadFirst(req.body);
		res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(action));
		res.status(200).json({
			message: "Action Read Successfully",
			cache: false,
			data: action,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/action/readFirstorThrow", cacheRoute(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let action = await srvcActionReadFirstorThrow(req.body);
		res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(action));
		res.status(200).json({
			message: "Action Read Successfully",
			cache: false,
			data: action,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/action/readById/:actionId", cacheRoute(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let action = await srvcActionReadById(req.params.actionId);
		res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(action));
		res.status(200).json({
			message: "Action Read Successfully",
			cache: false,
			data: action,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/action/readManyById", cacheRoute(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let action = await srvcActionReadManyById(req.body);
		res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(action));
		res.status(200).json({
			message: "Action Read Successfully",
			cache: false,
			data: action,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/action/update", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let action = await srvcActionUpdate(req.body);
		res.status(200).json({
			message: "Action Updated Successfully",
			cache: false,
			data: action,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.get("/action/delete", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let action = await srvcActionDelete(req.body);
		res.status(200).json({
			message: "Action Deleted Successfully",
			cache: false,
			data: action,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/action/updateMany", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let action = await srvcActionUpdateMany(req.body);
		res.status(200).json({
			message: "Actions Updated Successfully",
			cache: false,
			data: action,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/action/deleteMany", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let action = await srvcActionDeleteMany(req.body);
		res.status(200).json({
			message: "Actions Deleted Successfully",
			cache: false,
			data: action,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});


router.post("/communicationPolicy/create", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let communicationPolicy = await srvcCommunicationPolicyCreate(req.body);
		res.status(200).json({
			message: "CommunicationPolicy Successfully Generated",
			data: communicationPolicy,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

router.post("/communicationPolicy/createMany", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let communicationPolicy = await srvcCommunicationPolicyCreateMany(req.body);
		res.status(200).json({
			message: "CommunicationPolicies Successfully Generated",
			data: communicationPolicy,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

router.post("/communicationPolicy/readMany", cacheRoute(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let communicationPolicys = await srvcCommunicationPolicyReadMany(req.body);
		res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(communicationPolicys));
		res.status(200).json({
			message: "CommunicationPolicies Read Successfully",
			cache: false,
			data: communicationPolicys,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/communicationPolicy/read", cacheRoute(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let communicationPolicy = await srvcCommunicationPolicyRead(req.body);
		res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(communicationPolicy));
		res.status(200).json({
			message: "CommunicationPolicy Read Successfully",
			cache: false,
			data: communicationPolicy,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/communicationPolicy/readFirst", cacheRoute(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let communicationPolicy = await srvcCommunicationPolicyReadFirst(req.body);
		res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(communicationPolicy));
		res.status(200).json({
			message: "CommunicationPolicy Read Successfully",
			cache: false,
			data: communicationPolicy,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/communicationPolicy/readFirstorThrow", cacheRoute(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let communicationPolicy = await srvcCommunicationPolicyReadFirstorThrow(req.body);
		res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(communicationPolicy));
		res.status(200).json({
			message: "CommunicationPolicy Read Successfully",
			cache: false,
			data: communicationPolicy,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/communicationPolicy/readById/:communicationPolicyId", cacheRoute(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let communicationPolicy = await srvcCommunicationPolicyReadById(req.params.communicationPolicyId);
		res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(communicationPolicy));
		res.status(200).json({
			message: "CommunicationPolicy Read Successfully",
			cache: false,
			data: communicationPolicy,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/communicationPolicy/readManyById", cacheRoute(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let communicationPolicy = await srvcCommunicationPolicyReadManyById(req.body);
		res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(communicationPolicy));
		res.status(200).json({
			message: "CommunicationPolicy Read Successfully",
			cache: false,
			data: communicationPolicy,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/communicationPolicy/update", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let communicationPolicy = await srvcCommunicationPolicyUpdate(req.body);
		res.status(200).json({
			message: "CommunicationPolicy Updated Successfully",
			cache: false,
			data: communicationPolicy,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.get("/communicationPolicy/delete", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let communicationPolicy = await srvcCommunicationPolicyDelete(req.body);
		res.status(200).json({
			message: "CommunicationPolicy Deleted Successfully",
			cache: false,
			data: communicationPolicy,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/communicationPolicy/updateMany", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let communicationPolicy = await srvcCommunicationPolicyUpdateMany(req.body);
		res.status(200).json({
			message: "CommunicationPolicies Updated Successfully",
			cache: false,
			data: communicationPolicy,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/communicationPolicy/deleteMany", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let communicationPolicy = await srvcCommunicationPolicyDeleteMany(req.body);
		res.status(200).json({
			message: "CommunicationPolicies Deleted Successfully",
			cache: false,
			data: communicationPolicy,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});


router.post("/device/create", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let device = await srvcDeviceCreate(req.body);
		res.status(200).json({
			message: "Device Successfully Generated",
			data: device,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

router.post("/device/createMany", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let device = await srvcDeviceCreateMany(req.body);
		res.status(200).json({
			message: "Devices Successfully Generated",
			data: device,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

router.post("/device/readMany", cacheRoute(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let devices = await srvcDeviceReadMany(req.body);
		res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(devices));
		res.status(200).json({
			message: "Devices Read Successfully",
			cache: false,
			data: devices,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/device/read", cacheRoute(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let device = await srvcDeviceRead(req.body);
		res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(device));
		res.status(200).json({
			message: "Device Read Successfully",
			cache: false,
			data: device,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/device/readFirst", cacheRoute(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let device = await srvcDeviceReadFirst(req.body);
		res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(device));
		res.status(200).json({
			message: "Device Read Successfully",
			cache: false,
			data: device,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/device/readFirstorThrow", cacheRoute(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let device = await srvcDeviceReadFirstorThrow(req.body);
		res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(device));
		res.status(200).json({
			message: "Device Read Successfully",
			cache: false,
			data: device,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/device/readById/:deviceId", cacheRoute(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let device = await srvcDeviceReadById(req.params.deviceId);
		res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(device));
		res.status(200).json({
			message: "Device Read Successfully",
			cache: false,
			data: device,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/device/readManyById", cacheRoute(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let device = await srvcDeviceReadManyById(req.body);
		res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(device));
		res.status(200).json({
			message: "Device Read Successfully",
			cache: false,
			data: device,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/device/update", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let device = await srvcDeviceUpdate(req.body);
		res.status(200).json({
			message: "Device Updated Successfully",
			cache: false,
			data: device,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/device/delete", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let device = await srvcDeviceDelete(req.body);
		res.status(200).json({
			message: "Device Deleted Successfully",
			cache: false,
			data: device,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/device/updateMany", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let device = await srvcDeviceUpdateMany(req.body);
		res.status(200).json({
			message: "Devices Updated Successfully",
			cache: false,
			data: device,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/device/deleteMany", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let device = await srvcDeviceDeleteMany(req.body);
		res.status(200).json({
			message: "Devices Deleted Successfully",
			cache: false,
			data: device,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/item/create", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let item = await srvcItemCreate(req.body);
		res.status(200).json({
			message: "Item Successfully Generated",
			data: item,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

router.post("/item/createMany", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let item = await srvcItemCreateMany(req.body);
		res.status(200).json({
			message: "Items Successfully Generated",
			data: item,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

router.post("/item/readMany", cacheRoute(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let items = await srvcItemReadMany(req.body);
		res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(items));
		res.status(200).json({
			message: "Items Read Successfully",
			cache: false,
			data: items,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/item/read", cacheRoute(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let item = await srvcItemRead(req.body);
		res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(item));
		res.status(200).json({
			message: "Item Read Successfully",
			cache: false,
			data: item,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/item/readFirst", cacheRoute(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let item = await srvcItemReadFirst(req.body);
		res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(item));
		res.status(200).json({
			message: "Item Read Successfully",
			cache: false,
			data: item,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/item/readFirstorThrow", cacheRoute(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let item = await srvcItemReadFirstorThrow(req.body);
		res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(item));
		res.status(200).json({
			message: "Item Read Successfully",
			cache: false,
			data: item,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/item/readById/:itemId", cacheRoute(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let item = await srvcItemReadById(req.params.itemId);
		res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(item));
		res.status(200).json({
			message: "Item Read Successfully",
			cache: false,
			data: item,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/item/readManyById", cacheRoute(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let item = await srvcItemReadManyById(req.body);
		res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(item));
		res.status(200).json({
			message: "Item Read Successfully",
			cache: false,
			data: item,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/item/update", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let item = await srvcItemUpdate(req.body);
		res.status(200).json({
			message: "Item Updated Successfully",
			cache: false,
			data: item,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.get("/item/delete", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let item = await srvcItemDelete(req.body);
		res.status(200).json({
			message: "Item Deleted Successfully",
			cache: false,
			data: item,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/item/updateMany", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let item = await srvcItemUpdateMany(req.body);
		res.status(200).json({
			message: "Items Updated Successfully",
			cache: false,
			data: item,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/item/deleteMany", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let item = await srvcItemDeleteMany(req.body);
		res.status(200).json({
			message: "Items Deleted Successfully",
			cache: false,
			data: item,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/itemType/create", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let itemType = await srvcItemTypeCreate(req.body);
		res.status(200).json({
			message: "ItemType Successfully Generated",
			data: itemType,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

router.post("/itemType/createMany", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let itemType = await srvcItemTypeCreateMany(req.body);
		res.status(200).json({
			message: "ItemTypes Successfully Generated",
			data: itemType,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

router.post("/itemType/readMany", cacheRoute(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let itemTypes = await srvcItemTypeReadMany(req.body);
		res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(itemTypes));
		res.status(200).json({
			message: "ItemTypes Read Successfully",
			cache: false,
			data: itemTypes,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/itemType/read", cacheRoute(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let itemType = await srvcItemTypeRead(req.body);
		res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(itemType));
		res.status(200).json({
			message: "ItemType Read Successfully",
			cache: false,
			data: itemType,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/itemType/readFirst", cacheRoute(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let itemType = await srvcItemTypeReadFirst(req.body);
		res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(itemType));
		res.status(200).json({
			message: "ItemType Read Successfully",
			cache: false,
			data: itemType,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/itemType/readFirstorThrow", cacheRoute(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let itemType = await srvcItemTypeReadFirstorThrow(req.body);
		res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(itemType));
		res.status(200).json({
			message: "ItemType Read Successfully",
			cache: false,
			data: itemType,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/itemType/readById/:itemTypeId", cacheRoute(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let itemType = await srvcItemTypeReadById(req.params.itemTypeId);
		res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(itemType));
		res.status(200).json({
			message: "ItemType Read Successfully",
			cache: false,
			data: itemType,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/itemType/readManyById", cacheRoute(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let itemType = await srvcItemTypeReadManyById(req.body);
		res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(itemType));
		res.status(200).json({
			message: "ItemType Read Successfully",
			cache: false,
			data: itemType,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/itemType/update", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let itemType = await srvcItemTypeUpdate(req.body);
		res.status(200).json({
			message: "ItemType Updated Successfully",
			cache: false,
			data: itemType,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.get("/itemType/delete", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let itemType = await srvcItemTypeDelete(req.body);
		res.status(200).json({
			message: "ItemType Deleted Successfully",
			cache: false,
			data: itemType,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/itemType/updateMany", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let itemType = await srvcItemTypeUpdateMany(req.body);
		res.status(200).json({
			message: "ItemTypes Updated Successfully",
			cache: false,
			data: itemType,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/itemType/deleteMany", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let itemType = await srvcItemTypeDeleteMany(req.body);
		res.status(200).json({
			message: "ItemTypes Deleted Successfully",
			cache: false,
			data: itemType,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/messagingPolicy/create", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let messagingPolicy = await srvcMessagingPolicyCreate(req.body);
		res.status(200).json({
			message: "MessagingPolicy Successfully Generated",
			data: messagingPolicy,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

router.post("/messagingPolicy/createMany", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let messagingPolicy = await srvcMessagingPolicyCreateMany(req.body);
		res.status(200).json({
			message: "MessagingPolicies Successfully Generated",
			data: messagingPolicy,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

router.post("/messagingPolicy/readMany", cacheRoute(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let messagingPolicys = await srvcMessagingPolicyReadMany(req.body);
		res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(messagingPolicys));
		res.status(200).json({
			message: "MessagingPolicies Read Successfully",
			cache: false,
			data: messagingPolicys,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/messagingPolicy/read", cacheRoute(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let messagingPolicy = await srvcMessagingPolicyRead(req.body);
		res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(messagingPolicy));
		res.status(200).json({
			message: "MessagingPolicy Read Successfully",
			cache: false,
			data: messagingPolicy,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/messagingPolicy/readFirst", cacheRoute(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let messagingPolicy = await srvcMessagingPolicyReadFirst(req.body);
		res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(messagingPolicy));
		res.status(200).json({
			message: "MessagingPolicy Read Successfully",
			cache: false,
			data: messagingPolicy,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/messagingPolicy/readFirstorThrow", cacheRoute(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let messagingPolicy = await srvcMessagingPolicyReadFirstorThrow(req.body);
		res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(messagingPolicy));
		res.status(200).json({
			message: "MessagingPolicy Read Successfully",
			cache: false,
			data: messagingPolicy,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/messagingPolicy/readById/:messagingPolicyId", cacheRoute(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let messagingPolicy = await srvcMessagingPolicyReadById(req.params.messagingPolicyId);
		res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(messagingPolicy));
		res.status(200).json({
			message: "MessagingPolicy Read Successfully",
			cache: false,
			data: messagingPolicy,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/messagingPolicy/readManyById", cacheRoute(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let messagingPolicy = await srvcMessagingPolicyReadManyById(req.body);
		res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(messagingPolicy));
		res.status(200).json({
			message: "MessagingPolicy Read Successfully",
			cache: false,
			data: messagingPolicy,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/messagingPolicy/update", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let messagingPolicy = await srvcMessagingPolicyUpdate(req.body);
		res.status(200).json({
			message: "MessagingPolicy Updated Successfully",
			cache: false,
			data: messagingPolicy,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.get("/messagingPolicy/delete", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let messagingPolicy = await srvcMessagingPolicyDelete(req.body);
		res.status(200).json({
			message: "MessagingPolicy Deleted Successfully",
			cache: false,
			data: messagingPolicy,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/messagingPolicy/updateMany", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let messagingPolicy = await srvcMessagingPolicyUpdateMany(req.body);
		res.status(200).json({
			message: "MessagingPolicies Updated Successfully",
			cache: false,
			data: messagingPolicy,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/messagingPolicy/deleteMany", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let messagingPolicy = await srvcMessagingPolicyDeleteMany(req.body);
		res.status(200).json({
			message: "MessagingPolicies Deleted Successfully",
			cache: false,
			data: messagingPolicy,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/transaction/create", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let transaction = await srvcTransactionCreate(req.body);
		res.status(200).json({
			message: "Transaction Successfully Generated",
			data: transaction,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

router.post("/transaction/createMany", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let transaction = await srvcTransactionCreateMany(req.body);
		res.status(200).json({
			message: "Transactions Successfully Generated",
			data: transaction,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

router.post("/transaction/readMany", cacheRoute(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let actions = await srvcTransactionReadMany(req.body);
		res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(actions));
		res.status(200).json({
			message: "Transactions Read Successfully",
			cache: false,
			data: actions,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/transaction/read", cacheRoute(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let transaction = await srvcTransactionRead(req.body);
		res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(transaction));
		res.status(200).json({
			message: "Transaction Read Successfully",
			cache: false,
			data: transaction,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/transaction/readFirst", cacheRoute(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let transaction = await srvcTransactionReadFirst(req.body);
		res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(transaction));
		res.status(200).json({
			message: "Transaction Read Successfully",
			cache: false,
			data: transaction,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/transaction/readFirstorThrow", cacheRoute(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let transaction = await srvcTransactionReadFirstorThrow(req.body);
		res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(transaction));
		res.status(200).json({
			message: "Transaction Read Successfully",
			cache: false,
			data: transaction,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/transaction/readById/:transactionId", cacheRoute(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let transaction = await srvcTransactionReadById(req.params.transactionId);
		res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(transaction));
		res.status(200).json({
			message: "Transaction Read Successfully",
			cache: false,
			data: transaction,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/transaction/readManyById", cacheRoute(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let transaction = await srvcTransactionReadManyById(req.body);
		res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(transaction));
		res.status(200).json({
			message: "Transaction Read Successfully",
			cache: false,
			data: transaction,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/transaction/update", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let transaction = await srvcTransactionUpdate(req.body);
		res.status(200).json({
			message: "Transaction Updated Successfully",
			cache: false,
			data: transaction,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.get("/transaction/delete", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let transaction = await srvcTransactionDelete(req.body);
		res.status(200).json({
			message: "Transaction Deleted Successfully",
			cache: false,
			data: transaction,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/transaction/updateMany", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let transaction = await srvcTransactionUpdateMany(req.body);
		res.status(200).json({
			message: "Transactions Updated Successfully",
			cache: false,
			data: transaction,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/transaction/deleteMany", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let transaction = await srvcTransactionDeleteMany(req.body);
		res.status(200).json({
			message: "Transactions Deleted Successfully",
			cache: false,
			data: transaction,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});


export default router;
