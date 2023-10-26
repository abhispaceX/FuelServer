import { createManyAction, createOneAction, deleteOneAction, readManyAction, updateOneAction } from "../../data/services/srvc-action";
import {
	createManyCommunicationPolicy,
	createOneCommunicationPolicy,
	deleteOneCommunicationPolicy,
	readManyCommunicationPolicy,
	updateOneCommunicationPolicy,
} from "../../data/services/srvc-communicationPolicy";
import { createManyDevice, createOneDevice, deleteOneDevice, readManyDevice, updateOneDevice } from '../../data/services/srvc-device';
import { createManyItem, createOneItem, deleteOneItem, readManyItem, updateOneItem } from "../../data/services/srvc-item";
import { createManyItemType, createOneItemType, deleteOneItemType, readManyItemType, updateOneItemType } from '../../data/services/srvc-itemType';
import { createManyMessagingPolicy, createOneMessagingPolicy, deleteOneMessagingPolicy, readManyMessagingPolicy, updateOneMessagingPolicy } from '../../data/services/srvc-messagingPolicy';
import { createManyTransaction, createOneTransaction, deleteOneTransaction, readManyTransaction, updateOneTransaction } from '../../data/services/srvc-transaction';
import express, { NextFunction, Request, Response } from "express";

import { mongo } from "../../data/prisma";
import { serverLogger } from "../../middleware/logger/serverLogger";

export async function ctrlCreateAction(req: Request, res: Response, next: NextFunction) {
	try {
		let action = await createOneAction(req.body);
		serverLogger.info("Action Successfully Generated:" + action.id);
		res.status(200).json({
			message: "Action Successfully Generated",
			data: action,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
}

export async function ctrlCreateManyAction(req: Request, res: Response, next: NextFunction) {
	try {
		let action = await createManyAction(req.body);
		serverLogger.info("Action Successfully Generated:" + action);
		res.status(200).json({
			message: "Action Successfully Generated",
			data: action,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
}

export async function ctrlReadAction(req: Request, res: Response, next: NextFunction) {
	try {
		let action = await mongo.action.findFirst({
			where: {
				id: req.params.actionId,
			},
		});
		await res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(action));
		serverLogger.info("Action: " + JSON.stringify(action));
		res.status(200).json({
			message: "Action Read Successfully",
			cache: false,
			data: action,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
}

export async function ctrlReadManyAction(req: Request, res: Response, next: NextFunction) {
	try {
		let action = await readManyAction(req.body);
		if (res.locals.cacheKey) await res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(action), 60);
		serverLogger.info("Action Read Successfully");
		res.status(200).json({
			message: "Action Read Successfully",
			cache: false,
			data: action,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
}

export async function ctrlDeleteAction(req: Request, res: Response, next: NextFunction) {
	try {
		let action: any = await deleteOneAction(req.body);
		serverLogger.info("Action Deleted Successfully: " + action.id);
		res.status(200).json({
			message: "Action Deleted Successfully: " + action.id,
			cache: false,
			data: action,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
}

export async function ctrlDeleteManyAction(req: Request, res: Response, next: NextFunction) {
	try {
		let action: any = await mongo.action.deleteMany(req.body);
		serverLogger.info(action.count + " Action Deleted Successfully: ");
		res.status(200).json({
			message: action.count + " Action Deleted Successfully: ",
			cache: false,
			data: action,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
}

export async function ctrlUpdateAction(req: Request, res: Response, next: NextFunction) {
	try {
		let action: any = await updateOneAction(req.body);
		serverLogger.info("Action Deleted Successfully: " + action.id);
		res.status(200).json({
			message: "Action Updated Successfully: " + action.id,
			cache: false,
			data: action,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
}

export async function ctrlUpdateManyAction(req: Request, res: Response, next: NextFunction) {
	try {
		let action: any = await mongo.action.updateMany(req.body);
		serverLogger.info(action.count + " Action Updated Successfully: ");
		res.status(200).json({
			message: action.count + " Action Updated Successfully: ",
			cache: false,
			data: action,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
}

export async function ctrlCreateCommunicationPolicy(req: Request, res: Response, next: NextFunction) {
	try {
		let communicationPolicy = await createOneCommunicationPolicy(req.body);
		serverLogger.info("Communication Policy Successfully Generated:" + communicationPolicy.id);
		res.status(200).json({ message: "Communication Policy Successfully Generated", data: communicationPolicy });
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
}

export async function ctrlCreateManyCommunicationPolicy(req: Request, res: Response, next: NextFunction) {
	try {
		let communicationPolicy = await createManyCommunicationPolicy(req.body);
		serverLogger.info("Communication Policy Successfully Generated:" + communicationPolicy);
		res.status(200).json({ message: "Communication Policy Successfully Generated", data: communicationPolicy });
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
}

export async function ctrlReadCommunicationPolicy(req: Request, res: Response, next: NextFunction) {
	try {
		let communicationPolicy = await mongo.communicationPolicy.findFirst({
			where: {
				id: req.params.communicationPolicyId,
			},
		});
		await res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(communicationPolicy));
		serverLogger.info("CommunicationPolicy: " + JSON.stringify(communicationPolicy));
		res.status(200).json({
			message: "CommunicationPolicy Read Successfully",
			cache: false,
			data: communicationPolicy,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
}

export async function ctrlReadManyCommunicationPolicy(req: Request, res: Response, next: NextFunction) {
	try {
		let communicationPolicy = await readManyCommunicationPolicy(req.body);
		if (res.locals.cacheKey) await res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(communicationPolicy), 60);
		serverLogger.info("CommunicationPolicies Read Successfully");
		res.status(200).json({
			message: "CommunicationPolicies Read Successfully",
			cache: false,
			data: communicationPolicy,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
}

export async function ctrlDeleteCommunicationPolicy(req: Request, res: Response, next: NextFunction) {
	try {
		let communicationPolicy: any = await deleteOneCommunicationPolicy(req.body);
		serverLogger.info("CommunicationPolicy Deleted Successfully: " + communicationPolicy.id);
		res.status(200).json({
			message: "CommunicationPolicy Deleted Successfully: " + communicationPolicy.id,
			cache: false,
			data: communicationPolicy,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
}

export async function ctrlDeleteManyCommunicationPolicy(req: Request, res: Response, next: NextFunction) {
	try {
		let communicationPolicy: any = await mongo.communicationPolicy.deleteMany(req.body);
		serverLogger.info(communicationPolicy.count + " CommunicationPolicies Deleted Successfully: ");
		res.status(200).json({
			message: communicationPolicy.count + " CommunicationPolicies Deleted Successfully: ",
			cache: false,
			data: communicationPolicy,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
}

export async function ctrlUpdateCommunicationPolicy(req: Request, res: Response, next: NextFunction) {
	try {
		let communicationPolicy: any = await updateOneCommunicationPolicy(req.body);
		serverLogger.info("CommunicationPolicy Deleted Successfully: " + communicationPolicy.id);
		res.status(200).json({
			message: "CommunicationPolicy Updated Successfully: " + communicationPolicy.id,
			cache: false,
			data: communicationPolicy,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
}

export async function ctrlUpdateManyCommunicationPolicy(req: Request, res: Response, next: NextFunction) {
	try {
		let communicationPolicy: any = await mongo.communicationPolicy.updateMany(req.body);
		serverLogger.info(communicationPolicy.count + " CommunicationPolicies Updated Successfully: ");
		res.status(200).json({
			message: communicationPolicy.count + " CommunicationPolicies Updated Successfully: ",
			cache: false,
			data: communicationPolicy,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
}

export async function ctrlCreateDevice(req: Request, res: Response, next: NextFunction) {
	try {
		let device = await createOneDevice(req.body);
		serverLogger.info("Device Successfully Generated:" + device.id);
		res.status(200).json({
			message: "Device Successfully Generated",
			data: device,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
}

export async function ctrlCreateManyDevice(req: Request, res: Response, next: NextFunction) {
	try {
		let device = await createManyDevice(req.body);
		serverLogger.info("Device Successfully Generated:" + device);
		res.status(200).json({
			message: "Device Successfully Generated",
			data: device,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
}

export async function ctrlReadDevice(req: Request, res: Response, next: NextFunction) {
	try {
		let device = await mongo.device.findFirst({
			where: {
				id: req.params.deviceId,
			},
		});
		await res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(device));
		serverLogger.info("Device: " + JSON.stringify(device));
		res.status(200).json({
			message: "Device Read Successfully",
			cache: false,
			data: device,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
}

export async function ctrlReadManyDevice(req: Request, res: Response, next: NextFunction) {
	try {
		let device = await readManyDevice(req.body);
		if (res.locals.cacheKey) await res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(device), 60);
		serverLogger.info("Device Read Successfully");
		res.status(200).json({
			message: "Device Read Successfully",
			cache: false,
			data: device,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
}

export async function ctrlDeleteDevice(req: Request, res: Response, next: NextFunction) {
	try {
		let device: any = await deleteOneDevice(req.body);
		serverLogger.info("Device Deleted Successfully: " + device.id);
		res.status(200).json({
			message: "Device Deleted Successfully: " + device.id,
			cache: false,
			data: device,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
}

export async function ctrlDeleteManyDevice(req: Request, res: Response, next: NextFunction) {
	try {
		let device: any = await mongo.device.deleteMany(req.body);
		serverLogger.info(device.count + " Device Deleted Successfully: ");
		res.status(200).json({
			message: device.count + " Device Deleted Successfully: ",
			cache: false,
			data: device,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
}

export async function ctrlUpdateDevice(req: Request, res: Response, next: NextFunction) {
	try {
		let device: any = await updateOneDevice(req.body);
		serverLogger.info("Device Deleted Successfully: " + device.id);
		res.status(200).json({
			message: "Device Updated Successfully: " + device.id,
			cache: false,
			data: device,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
}

export async function ctrlUpdateManyDevice(req: Request, res: Response, next: NextFunction) {
	try {
		let device: any = await mongo.device.updateMany(req.body);
		serverLogger.info(device.count + " Device Updated Successfully: ");
		res.status(200).json({
			message: device.count + " Device Updated Successfully: ",
			cache: false,
			data: device,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
}

export async function ctrlCreateItem(req: Request, res: Response, next: NextFunction) {
	try {
		let item = await createOneItem(req.body);
		serverLogger.info("Item Successfully Generated:" + item.id);
		res.status(200).json({
			message: "Item Successfully Generated",
			data: item,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
}

export async function ctrlCreateManyItem(req: Request, res: Response, next: NextFunction) {
	try {
		let item = await createManyItem(req.body);
		serverLogger.info("Item Successfully Generated:" + item);
		res.status(200).json({
			message: "Item Successfully Generated",
			data: item,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
}

export async function ctrlReadItem(req: Request, res: Response, next: NextFunction) {
	try {
		let item = await mongo.item.findFirst({
			where: {
				id: req.params.itemId,
			},
		});
		await res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(item));
		serverLogger.info("Item: " + JSON.stringify(item));
		res.status(200).json({
			message: "Item Read Successfully",
			cache: false,
			data: item,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
}

export async function ctrlReadManyItem(req: Request, res: Response, next: NextFunction) {
	try {
		let item = await readManyItem(req.body);
		if (res.locals.cacheKey) await res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(item), 60);
		serverLogger.info("Item Read Successfully");
		res.status(200).json({
			message: "Item Read Successfully",
			cache: false,
			data: item,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
}

export async function ctrlDeleteItem(req: Request, res: Response, next: NextFunction) {
	try {
		let item: any = await deleteOneItem(req.body);
		serverLogger.info("Item Deleted Successfully: " + item.id);
		res.status(200).json({
			message: "Item Deleted Successfully: " + item.id,
			cache: false,
			data: item,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
}

export async function ctrlDeleteManyItem(req: Request, res: Response, next: NextFunction) {
	try {
		let item: any = await mongo.item.deleteMany(req.body);
		serverLogger.info(item.count + " Item Deleted Successfully: ");
		res.status(200).json({
			message: item.count + " Item Deleted Successfully: ",
			cache: false,
			data: item,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
}

export async function ctrlUpdateItem(req: Request, res: Response, next: NextFunction) {
	try {
		let item: any = await updateOneItem(req.body);
		serverLogger.info("Item Deleted Successfully: " + item.id);
		res.status(200).json({
			message: "Item Updated Successfully: " + item.id,
			cache: false,
			data: item,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
}

export async function ctrlUpdateManyItem(req: Request, res: Response, next: NextFunction) {
	try {
		let item: any = await mongo.item.updateMany(req.body);
		serverLogger.info(item.count + " Item Updated Successfully: ");
		res.status(200).json({
			message: item.count + " Item Updated Successfully: ",
			cache: false,
			data: item,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
}

export async function ctrlCreateItemType(req: Request, res: Response, next: NextFunction) {
	try {
		let itemType = await createOneItemType(req.body);
		serverLogger.info("ItemType Successfully Generated:" + itemType.id);
		res.status(200).json({
			message: "ItemType Successfully Generated",
			data: itemType,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
}

export async function ctrlCreateManyItemType(req: Request, res: Response, next: NextFunction) {
	try {
		let itemType = await createManyItemType(req.body);
		serverLogger.info("ItemType Successfully Generated:" + itemType);
		res.status(200).json({
			message: "ItemType Successfully Generated",
			data: itemType,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
}

export async function ctrlReadItemType(req: Request, res: Response, next: NextFunction) {
	try {
		let itemType = await mongo.itemType.findFirst({
			where: {
				id: req.params.itemTypeId,
			},
		});
		await res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(itemType));
		serverLogger.info("ItemType: " + JSON.stringify(itemType));
		res.status(200).json({
			message: "ItemType Read Successfully",
			cache: false,
			data: itemType,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
}

export async function ctrlReadManyItemType(req: Request, res: Response, next: NextFunction) {
	try {
		let itemType = await readManyItemType(req.body);
		if (res.locals.cacheKey) await res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(itemType), 60);
		serverLogger.info("ItemType Read Successfully");
		res.status(200).json({
			message: "ItemType Read Successfully",
			cache: false,
			data: itemType,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
}

export async function ctrlDeleteItemType(req: Request, res: Response, next: NextFunction) {
	try {
		let itemType: any = await deleteOneItemType(req.body);
		serverLogger.info("ItemType Deleted Successfully: " + itemType.id);
		res.status(200).json({
			message: "ItemType Deleted Successfully: " + itemType.id,
			cache: false,
			data: itemType,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
}

export async function ctrlDeleteManyItemType(req: Request, res: Response, next: NextFunction) {
	try {
		let itemType: any = await mongo.itemType.deleteMany(req.body);
		serverLogger.info(itemType.count + " ItemType Deleted Successfully: ");
		res.status(200).json({
			message: itemType.count + " ItemType Deleted Successfully: ",
			cache: false,
			data: itemType,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
}

export async function ctrlUpdateItemType(req: Request, res: Response, next: NextFunction) {
	try {
		let itemType: any = await updateOneItemType(req.body);
		serverLogger.info("ItemType Deleted Successfully: " + itemType.id);
		res.status(200).json({
			message: "ItemType Updated Successfully: " + itemType.id,
			cache: false,
			data: itemType,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
}

export async function ctrlUpdateManyItemType(req: Request, res: Response, next: NextFunction) {
	try {
		let itemType: any = await mongo.itemType.updateMany(req.body);
		serverLogger.info(itemType.count + " ItemType Updated Successfully: ");
		res.status(200).json({
			message: itemType.count + " ItemType Updated Successfully: ",
			cache: false,
			data: itemType,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
}

export async function ctrlCreateMessagingPolicy(req: Request, res: Response, next: NextFunction) {
	try {
		let messagingPolicy = await createOneMessagingPolicy(req.body);
		serverLogger.info("MessagingPolicy Successfully Generated:" + messagingPolicy.id);
		res.status(200).json({
			message: "MessagingPolicy Successfully Generated",
			data: messagingPolicy,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
}

export async function ctrlCreateManyMessagingPolicy(req: Request, res: Response, next: NextFunction) {
	try {
		let messagingPolicy = await createManyMessagingPolicy(req.body);
		serverLogger.info("MessagingPolicy Successfully Generated:" + messagingPolicy);
		res.status(200).json({
			message: "MessagingPolicy Successfully Generated",
			data: messagingPolicy,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
}

export async function ctrlReadMessagingPolicy(req: Request, res: Response, next: NextFunction) {
	try {
		let messagingPolicy = await mongo.messagingPolicy.findFirst({
			where: {
				id: req.params.messagingPolicyId,
			},
		});
		await res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(messagingPolicy));
		serverLogger.info("MessagingPolicy: " + JSON.stringify(messagingPolicy));
		res.status(200).json({
			message: "MessagingPolicy Read Successfully",
			cache: false,
			data: messagingPolicy,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
}

export async function ctrlReadManyMessagingPolicy(req: Request, res: Response, next: NextFunction) {
	try {
		let messagingPolicy = await readManyMessagingPolicy(req.body);
		if (res.locals.cacheKey) await res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(messagingPolicy), 60);
		serverLogger.info("MessagingPolicy Read Successfully");
		res.status(200).json({
			message: "MessagingPolicy Read Successfully",
			cache: false,
			data: messagingPolicy,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
}

export async function ctrlDeleteMessagingPolicy(req: Request, res: Response, next: NextFunction) {
	try {
		let messagingPolicy: any = await deleteOneMessagingPolicy(req.body);
		serverLogger.info("MessagingPolicy Deleted Successfully: " + messagingPolicy.id);
		res.status(200).json({
			message: "MessagingPolicy Deleted Successfully: " + messagingPolicy.id,
			cache: false,
			data: messagingPolicy,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
}

export async function ctrlDeleteManyMessagingPolicy(req: Request, res: Response, next: NextFunction) {
	try {
		let messagingPolicy: any = await mongo.messagingPolicy.deleteMany(req.body);
		serverLogger.info(messagingPolicy.count + " MessagingPolicy Deleted Successfully: ");
		res.status(200).json({
			message: messagingPolicy.count + " MessagingPolicy Deleted Successfully: ",
			cache: false,
			data: messagingPolicy,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
}

export async function ctrlUpdateMessagingPolicy(req: Request, res: Response, next: NextFunction) {
	try {
		let messagingPolicy: any = await updateOneMessagingPolicy(req.body);
		serverLogger.info("MessagingPolicy Deleted Successfully: " + messagingPolicy.id);
		res.status(200).json({
			message: "MessagingPolicy Updated Successfully: " + messagingPolicy.id,
			cache: false,
			data: messagingPolicy,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
}

export async function ctrlUpdateManyMessagingPolicy(req: Request, res: Response, next: NextFunction) {
	try {
		let messagingPolicy: any = await mongo.messagingPolicy.updateMany(req.body);
		serverLogger.info(messagingPolicy.count + " MessagingPolicy Updated Successfully: ");
		res.status(200).json({
			message: messagingPolicy.count + " MessagingPolicy Updated Successfully: ",
			cache: false,
			data: messagingPolicy,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
}

export async function ctrlCreateTransaction(req: Request, res: Response, next: NextFunction) {
	try {
		let transaction = await createOneTransaction(req.body);
		serverLogger.info("Transaction Successfully Generated:" + transaction.id);
		res.status(200).json({
			message: "Transaction Successfully Generated",
			data: transaction,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
}

export async function ctrlCreateManyTransaction(req: Request, res: Response, next: NextFunction) {
	try {
		let transaction = await createManyTransaction(req.body);
		serverLogger.info("Transaction Successfully Generated:" + transaction);
		res.status(200).json({
			message: "Transaction Successfully Generated",
			data: transaction,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
}

export async function ctrlReadTransaction(req: Request, res: Response, next: NextFunction) {
	try {
		let transaction = await mongo.transaction.findFirst({
			where: {
				id: req.params.actionId,
			},
		});
		await res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(transaction));
		serverLogger.info("Transaction: " + JSON.stringify(transaction));
		res.status(200).json({
			message: "Transaction Read Successfully",
			cache: false,
			data: transaction,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
}

export async function ctrlReadManyTransaction(req: Request, res: Response, next: NextFunction) {
	try {
		let transaction = await readManyTransaction(req.body);
		if (res.locals.cacheKey) await res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(transaction), 60);
		serverLogger.info("Transaction Read Successfully");
		res.status(200).json({
			message: "Transaction Read Successfully",
			cache: false,
			data: transaction,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
}

export async function ctrlDeleteTransaction(req: Request, res: Response, next: NextFunction) {
	try {
		let transaction: any = await deleteOneTransaction(req.body);
		serverLogger.info("Transaction Deleted Successfully: " + transaction.id);
		res.status(200).json({
			message: "Transaction Deleted Successfully: " + transaction.id,
			cache: false,
			data: transaction,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
}

export async function ctrlDeleteManyTransaction(req: Request, res: Response, next: NextFunction) {
	try {
		let transaction: any = await mongo.transaction.deleteMany(req.body);
		serverLogger.info(transaction.count + " Transaction Deleted Successfully: ");
		res.status(200).json({
			message: transaction.count + " Transaction Deleted Successfully: ",
			cache: false,
			data: transaction,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
}

export async function ctrlUpdateTransaction(req: Request, res: Response, next: NextFunction) {
	try {
		let transaction: any = await updateOneTransaction(req.body);
		serverLogger.info("Transaction Deleted Successfully: " + transaction.id);
		res.status(200).json({
			message: "Transaction Updated Successfully: " + transaction.id,
			cache: false,
			data: transaction,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
}

export async function ctrlUpdateManyTransaction(req: Request, res: Response, next: NextFunction) {
	try {
		let transaction: any = await mongo.transaction.updateMany(req.body);
		serverLogger.info(transaction.count + " Transaction Updated Successfully: ");
		res.status(200).json({
			message: transaction.count + " Transaction Updated Successfully: ",
			cache: false,
			data: transaction,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
}