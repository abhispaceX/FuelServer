import express, { NextFunction, Request, Response } from "express";
import {
	handleCreateAction,
	handleCreateCommunicationPolicy,
	handleCreateDevice,
	handleCreateItem,
	handleCreateItemType,
	handleCreateManyAction,
	handleCreateManyCommunicationPolicy,
	handleCreateManyDevice,
	handleCreateManyItem,
	handleCreateManyItemType,
	handleCreateManyMessagingPolicy,
	handleCreateManyTransaction,
	handleCreateMessagingPolicy,
	handleCreateTransaction,
	handleDeleteAction,
	handleDeleteCommunicationPolicy,
	handleDeleteDevice,
	handleDeleteItem,
	handleDeleteItemType,
	handleDeleteManyAction,
	handleDeleteManyCommunicationPolicy,
	handleDeleteManyDevice,
	handleDeleteManyItem,
	handleDeleteManyItemType,
	handleDeleteManyMessagingPolicy,
	handleDeleteManyTransaction,
	handleDeleteMessagingPolicy,
	handleDeleteTransaction,
	handleReadAction,
	handleReadCommunicationPolicy,
	handleReadDevice,
	handleReadItem,
	handleReadItemType,
	handleReadManyAction,
	handleReadManyCommunicationPolicy,
	handleReadManyDevice,
	handleReadManyItem,
	handleReadManyItemType,
	handleReadManyMessagingPolicy,
	handleReadManyTransaction,
	handleReadMessagingPolicy,
	handleReadTransaction,
	handleUpdateAction,
	handleUpdateCommunicationPolicy,
	handleUpdateDevice,
	handleUpdateItem,
	handleUpdateItemType,
	handleUpdateManyAction,
	handleUpdateManyCommunicationPolicy,
	handleUpdateManyDevice,
	handleUpdateManyItem,
	handleUpdateManyItemType,
	handleUpdateManyMessagingPolicy,
	handleUpdateManyTransaction,
	handleUpdateMessagingPolicy,
	handleUpdateTransaction,
} from "../../../controllers/api/data/ctrl-mongo";

import { cacheRoute } from "../../../middleware/caching/mw-cache";
import { serverLogger } from "../../../middleware/logger/serverLogger";

const router = express.Router();

router.post("/action/create", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let action = await handleCreateAction(req.body);
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

router.post("/action/create/many", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let action = await handleCreateManyAction(req.body);
		res.status(200).json({
			message: "Actions Successfully Generated",
			data: action,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

router.post("/action/read/many", cacheRoute(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let actions = await handleReadManyAction(req.body);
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

router.post("/action/read/one/:actionId", cacheRoute(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let readInput = {
			action: {
				where: { id: req.params.actionId },
				...req.body.action,
			},
		};
		let action = await handleReadAction(readInput);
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
		let action = await handleUpdateAction(req.body);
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
		let action = await handleDeleteAction(deleteInput);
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
		let action = await handleUpdateManyAction(req.body);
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
		let action = await handleDeleteManyAction(req.body);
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
		let communicationPolicy = await handleCreateCommunicationPolicy(req.body);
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
		let communicationPolicy = await handleCreateManyCommunicationPolicy(req.body);
		res.status(200).json({
			message: "CommunicationPolicies Successfully Generated",
			data: communicationPolicy,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

router.post("/communicationPolicy/read/many", cacheRoute(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let communicationPolicys = await handleReadManyCommunicationPolicy(req.body);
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

router.post("/communicationPolicy/read/one/:communicationPolicyId", cacheRoute(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let readInput = {
			communicationPolicy: {
				where: { id: req.params.communicationPolicyId },
				...req.body.communicationPolicy
			}
		};
		let communicationPolicy = await handleReadCommunicationPolicy(readInput);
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
		let communicationPolicy = await handleUpdateCommunicationPolicy(req.body);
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
		let communicationPolicy = await handleDeleteCommunicationPolicy(deleteInput);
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
		let communicationPolicy = await handleUpdateManyCommunicationPolicy(req.body);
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
		let communicationPolicy = await handleDeleteManyCommunicationPolicy(req.body);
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
		let device = await handleCreateDevice(req.body);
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
		let device = await handleCreateManyDevice(req.body);
		res.status(200).json({
			message: "Devices Successfully Generated",
			data: device,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

router.post("/device/read/many", cacheRoute(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let devices = await handleReadManyDevice(req.body);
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

router.post("/device/read/one/:deviceId", cacheRoute(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let readInput = {
			device: {
				where: { id: req.params.deviceId },
				...req.body.device,
			},
		};
		let device = await handleReadDevice(readInput);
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
		let device = await handleUpdateDevice(req.body);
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
		let device = await handleDeleteDevice(deleteInput);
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
		let device = await handleUpdateManyDevice(req.body);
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
		let device = await handleDeleteManyDevice(req.body);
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
		let item = await handleCreateItem(req.body);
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
		let item = await handleCreateManyItem(req.body);
		res.status(200).json({
			message: "Items Successfully Generated",
			data: item,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

router.post("/item/read/many", cacheRoute(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let items = await handleReadManyItem(req.body);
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

router.post("/item/read/one/:itemId", cacheRoute(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let readInput = {
			item: {
				where: { id: req.params.itemId },
				...req.body.item
			}
		};
		let item = await handleReadItem(readInput);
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
		let item = await handleUpdateItem(req.body);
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
		let item = await handleDeleteItem(deleteInput);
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
		let item = await handleUpdateManyItem(req.body);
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
		let item = await handleDeleteManyItem(req.body);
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
		let itemType = await handleCreateItemType(req.body);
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
		let itemType = await handleCreateManyItemType(req.body);
		res.status(200).json({
			message: "ItemTypes Successfully Generated",
			data: itemType,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

router.post("/itemType/read/many", cacheRoute(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let itemTypes = await handleReadManyItemType(req.body);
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

router.post("/itemType/read/one/:itemTypeId", cacheRoute(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let readInput = {
			itemType: {
				where: { id: req.params.itemTypeId },
				...req.body.itemType
			}
		};
		let itemType = await handleReadItemType(readInput);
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
		let itemType = await handleUpdateItemType(req.body);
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
		let itemType = await handleDeleteItemType(deleteInput);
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
		let itemType = await handleUpdateManyItemType(req.body);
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
		let itemType = await handleDeleteManyItemType(req.body);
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
		let messagingPolicy = await handleCreateMessagingPolicy(req.body);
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
		let messagingPolicy = await handleCreateManyMessagingPolicy(req.body);
		res.status(200).json({
			message: "MessagingPolicies Successfully Generated",
			data: messagingPolicy,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

router.post("/messagingPolicy/read/many", cacheRoute(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let messagingPolicys = await handleReadManyMessagingPolicy(req.body);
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

router.post("/messagingPolicy/read/one/:messagingPolicyId", cacheRoute(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let readInput = {
			messagingPolicy: {
				where: { id: req.params.messagingPolicyId },
				...req.body.messagingPolicy
			}
		};
		let messagingPolicy = await handleReadMessagingPolicy(readInput);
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
		let messagingPolicy = await handleUpdateMessagingPolicy(req.body);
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
		let messagingPolicy = await handleDeleteMessagingPolicy(deleteInput);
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
		let messagingPolicy = await handleUpdateManyMessagingPolicy(req.body);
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
		let messagingPolicy = await handleDeleteManyMessagingPolicy(req.body);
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
		let transaction = await handleCreateTransaction(req.body);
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
		let transaction = await handleCreateManyTransaction(req.body);
		res.status(200).json({
			message: "Transactions Successfully Generated",
			data: transaction,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

router.post("/transaction/read/many", cacheRoute(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let actions = await handleReadManyTransaction(req.body);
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

router.post("/transaction/read/one/:transactionId", cacheRoute(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let readInput = {
			transaction: {
				where: { id: req.params.transactionId },
				...req.body.transaction
			}
		};
		let transaction = await handleReadTransaction(readInput);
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
		let transaction = await handleUpdateTransaction(req.body);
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
		let transaction = await handleDeleteTransaction(deleteInput);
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
		let transaction = await handleUpdateManyTransaction(req.body);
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
		let transaction = await handleDeleteManyTransaction(req.body);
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
