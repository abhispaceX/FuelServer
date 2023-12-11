import {
	ctrlCreateAction,
	ctrlCreateCommunicationPolicy,
	ctrlCreateDevice,
	ctrlCreateItem,
	ctrlCreateItemType,
	ctrlCreateManyAction,
	ctrlCreateManyCommunicationPolicy,
	ctrlCreateManyDevice,
	ctrlCreateManyItem,
	ctrlCreateManyItemType,
	ctrlCreateManyMessagingPolicy,
	ctrlCreateManyTransaction,
	ctrlCreateMessagingPolicy,
	ctrlCreateTransaction,
	ctrlDeleteAction,
	ctrlDeleteCommunicationPolicy,
	ctrlDeleteDevice,
	ctrlDeleteItem,
	ctrlDeleteItemType,
	ctrlDeleteManyAction,
	ctrlDeleteManyCommunicationPolicy,
	ctrlDeleteManyDevice,
	ctrlDeleteManyItem,
	ctrlDeleteManyItemType,
	ctrlDeleteManyMessagingPolicy,
	ctrlDeleteManyTransaction,
	ctrlDeleteMessagingPolicy,
	ctrlDeleteTransaction,
	ctrlReadAction,
	ctrlReadCommunicationPolicy,
	ctrlReadDevice,
	ctrlReadItem,
	ctrlReadItemType,
	ctrlReadManyAction,
	ctrlReadManyCommunicationPolicy,
	ctrlReadManyDevice,
	ctrlReadManyItem,
	ctrlReadManyItemType,
	ctrlReadManyMessagingPolicy,
	ctrlReadManyTransaction,
	ctrlReadMessagingPolicy,
	ctrlReadTransaction,
	ctrlUpdateAction,
	ctrlUpdateCommunicationPolicy,
	ctrlUpdateDevice,
	ctrlUpdateItem,
	ctrlUpdateItemType,
	ctrlUpdateManyAction,
	ctrlUpdateManyCommunicationPolicy,
	ctrlUpdateManyDevice,
	ctrlUpdateManyItem,
	ctrlUpdateManyItemType,
	ctrlUpdateManyMessagingPolicy,
	ctrlUpdateManyTransaction,
	ctrlUpdateMessagingPolicy,
	ctrlUpdateTransaction,
} from "../../../controllers/api/ctrl-mongo";
import express, { NextFunction, Request, Response } from "express";

import { $Enums } from "../../../data/prisma/generated/mongoClient";
import { cacheMiddleware } from "../../../middleware/caching/mw-cache";
import { createOneAction } from "../../../data/services";
import {
	handleActionRouting,
} from "../../../controllers/api/ctrl-action";
import { serverLogger } from "../../../middleware/logger/serverLogger";

const router = express.Router();

router.post("/action/create", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let action = await createOneAction(req.body);
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

router.post("/action/create/many", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let action = await ctrlCreateManyAction(req.body);
		res.status(200).json({
			message: "Actions Successfully Generated",
			data: action,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

router.post("/action/read/many", cacheMiddleware(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let actions = await ctrlReadManyAction(req.body);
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

router.post("/action/read/one/:actionId", cacheMiddleware(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let readInput = {
			action: {
				where: { id: req.params.actionId },
				...req.body.action,
			},
		};
		let action = await ctrlReadAction(readInput);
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

router.post("/action/update/one/:actionId", async (req: Request, res: Response, next: NextFunction) => {
	try {
		req.body.action.where = {
			id: req.params.actionId,
		};
		let action = await ctrlUpdateAction(req.body);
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

router.get("/action/delete/one/:actionId", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let deleteInput = {
			action: {
				where: { id: req.params.actionId },
			},
		};
		let action = await ctrlDeleteAction(deleteInput);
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

router.post("/action/update/many", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let action = await ctrlUpdateManyAction(req.body);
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

router.post("/action/delete/many", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let action = await ctrlDeleteManyAction(req.body);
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
		let communicationPolicy = await ctrlCreateCommunicationPolicy(req.body);
		res.status(200).json({
			message: "CommunicationPolicy Successfully Generated",
			data: communicationPolicy,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

router.post("/communicationPolicy/create/many", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let communicationPolicy = await ctrlCreateManyCommunicationPolicy(req.body);
		res.status(200).json({
			message: "CommunicationPolicies Successfully Generated",
			data: communicationPolicy,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

router.post("/communicationPolicy/read/many", cacheMiddleware(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let communicationPolicys = await ctrlReadManyCommunicationPolicy(req.body);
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

router.post("/communicationPolicy/read/one/:communicationPolicyId", cacheMiddleware(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let readInput = {
			communicationPolicy: {
				where: { id: req.params.communicationPolicyId },
				...req.body.communicationPolicy
			}
		};
		let communicationPolicy = await ctrlReadCommunicationPolicy(readInput);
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

router.post("/communicationPolicy/update/one/:communicationPolicyId", async (req: Request, res: Response, next: NextFunction) => {
	try {
		req.body.communicationPolicy.where = {
			id: req.params.communicationPolicyId,
		};
		let communicationPolicy = await ctrlUpdateCommunicationPolicy(req.body);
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

router.get("/communicationPolicy/delete/one/:communicationPolicyId", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let deleteInput = {
			communicationPolicy: {
				where: { id: req.params.communicationPolicyId },
			}
		};
		let communicationPolicy = await ctrlDeleteCommunicationPolicy(deleteInput);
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

router.post("/communicationPolicy/update/many", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let communicationPolicy = await ctrlUpdateManyCommunicationPolicy(req.body);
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

router.post("/communicationPolicy/delete/many", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let communicationPolicy = await ctrlDeleteManyCommunicationPolicy(req.body);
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
		let device = await ctrlCreateDevice(req.body);
		res.status(200).json({
			message: "Device Successfully Generated",
			data: device,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

router.post("/device/create/many", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let device = await ctrlCreateManyDevice(req.body);
		res.status(200).json({
			message: "Devices Successfully Generated",
			data: device,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

router.post("/device/read/many", cacheMiddleware(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let devices = await ctrlReadManyDevice(req.body);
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

router.post("/device/read/one/:deviceId", cacheMiddleware(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let readInput = {
			device: {
				where: { id: req.params.deviceId },
				...req.body.device,
			},
		};
		let device = await ctrlReadDevice(readInput);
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

router.post("/device/update/one/:deviceId", async (req: Request, res: Response, next: NextFunction) => {
	try {
		req.body.device.where = {
			id: req.params.deviceId,
		};
		let device = await ctrlUpdateDevice(req.body);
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

router.post("/device/delete/one/:deviceId", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let deleteInput = {
			device: {
				where: { id: req.params.deviceId },
				...req.body.device,
			},
		};
		let device = await ctrlDeleteDevice(deleteInput);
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

router.post("/device/update/many", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let device = await ctrlUpdateManyDevice(req.body);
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

router.post("/device/delete/many", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let device = await ctrlDeleteManyDevice(req.body);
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
		let item = await ctrlCreateItem(req.body);
		res.status(200).json({
			message: "Item Successfully Generated",
			data: item,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

router.post("/item/create/many", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let item = await ctrlCreateManyItem(req.body);
		res.status(200).json({
			message: "Items Successfully Generated",
			data: item,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

router.post("/item/read/many", cacheMiddleware(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let items = await ctrlReadManyItem(req.body);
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

router.post("/item/read/one/:itemId", cacheMiddleware(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let readInput = {
			item: {
				where: { id: req.params.itemId },
				...req.body.item
			}
		};
		let item = await ctrlReadItem(readInput);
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

router.post("/item/update/one/:itemId", async (req: Request, res: Response, next: NextFunction) => {
	try {
		req.body.item.where = {
			id: req.params.itemId,
		};
		let item = await ctrlUpdateItem(req.body);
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

router.get("/item/delete/one/:itemId", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let deleteInput = {
			item: {
				where: { id: req.params.itemId },
			}
		};
		let item = await ctrlDeleteItem(deleteInput);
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

router.post("/item/update/many", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let item = await ctrlUpdateManyItem(req.body);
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

router.post("/item/delete/many", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let item = await ctrlDeleteManyItem(req.body);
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
		let itemType = await ctrlCreateItemType(req.body);
		res.status(200).json({
			message: "ItemType Successfully Generated",
			data: itemType,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

router.post("/itemType/create/many", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let itemType = await ctrlCreateManyItemType(req.body);
		res.status(200).json({
			message: "ItemTypes Successfully Generated",
			data: itemType,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

router.post("/itemType/read/many", cacheMiddleware(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let itemTypes = await ctrlReadManyItemType(req.body);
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

router.post("/itemType/read/one/:itemTypeId", cacheMiddleware(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let readInput = {
			itemType: {
				where: { id: req.params.itemTypeId },
				...req.body.itemType
			}
		};
		let itemType = await ctrlReadItemType(readInput);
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

router.post("/itemType/update/one/:itemTypeId", async (req: Request, res: Response, next: NextFunction) => {
	try {
		req.body.itemType.where = {
			id: req.params.itemTypeId,
		};
		let itemType = await ctrlUpdateItemType(req.body);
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

router.get("/itemType/delete/one/:itemTypeId", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let deleteInput = {
			itemType: {
				where: { id: req.params.itemTypeId },
			}
		};
		let itemType = await ctrlDeleteItemType(deleteInput);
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

router.post("/itemType/update/many", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let itemType = await ctrlUpdateManyItemType(req.body);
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

router.post("/itemType/delete/many", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let itemType = await ctrlDeleteManyItemType(req.body);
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
		let messagingPolicy = await ctrlCreateMessagingPolicy(req.body);
		res.status(200).json({
			message: "MessagingPolicy Successfully Generated",
			data: messagingPolicy,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

router.post("/messagingPolicy/create/many", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let messagingPolicy = await ctrlCreateManyMessagingPolicy(req.body);
		res.status(200).json({
			message: "MessagingPolicies Successfully Generated",
			data: messagingPolicy,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

router.post("/messagingPolicy/read/many", cacheMiddleware(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let messagingPolicys = await ctrlReadManyMessagingPolicy(req.body);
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

router.post("/messagingPolicy/read/one/:messagingPolicyId", cacheMiddleware(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let readInput = {
			messagingPolicy: {
				where: { id: req.params.messagingPolicyId },
				...req.body.messagingPolicy
			}
		};
		let messagingPolicy = await ctrlReadMessagingPolicy(readInput);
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

router.post("/messagingPolicy/update/one/:messagingPolicyId", async (req: Request, res: Response, next: NextFunction) => {
	try {
		req.body.messagingPolicy.where = {
			id: req.params.messagingPolicyId,
		};
		let messagingPolicy = await ctrlUpdateMessagingPolicy(req.body);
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

router.get("/messagingPolicy/delete/one/:messagingPolicyId", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let deleteInput = {
			messagingPolicy: {
				where: { id: req.params.messagingPolicyId },
			}
		};
		let messagingPolicy = await ctrlDeleteMessagingPolicy(deleteInput);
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

router.post("/messagingPolicy/update/many", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let messagingPolicy = await ctrlUpdateManyMessagingPolicy(req.body);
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

router.post("/messagingPolicy/delete/many", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let messagingPolicy = await ctrlDeleteManyMessagingPolicy(req.body);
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
		let transaction = await ctrlCreateTransaction(req.body);
		res.status(200).json({
			message: "Transaction Successfully Generated",
			data: transaction,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

router.post("/transaction/create/many", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let transaction = await ctrlCreateManyTransaction(req.body);
		res.status(200).json({
			message: "Transactions Successfully Generated",
			data: transaction,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

router.post("/transaction/read/many", cacheMiddleware(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let actions = await ctrlReadManyTransaction(req.body);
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

router.post("/transaction/read/one/:transactionId", cacheMiddleware(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let readInput = {
			transaction: {
				where: { id: req.params.transactionId },
				...req.body.transaction
			}
		};
		let transaction = await ctrlReadTransaction(readInput);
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

router.post("/transaction/update/one/:transactionId", async (req: Request, res: Response, next: NextFunction) => {
	try {
		req.body.transaction.where = {
			id: req.params.transactionId,
		};
		let transaction = await ctrlUpdateTransaction(req.body);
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

router.get("/transaction/delete/one/:transactionId", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let deleteInput = {
			transaction: {
				where: { id: req.params.transactionId },
			}
		};
		let transaction = await ctrlDeleteTransaction(deleteInput);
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

router.post("/transaction/update/many", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let transaction = await ctrlUpdateManyTransaction(req.body);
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

router.post("/transaction/delete/many", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let transaction = await ctrlDeleteManyTransaction(req.body);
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
