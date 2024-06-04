"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const prisma_1 = require("../../../data/prisma");
const serverLogger_1 = require("../../../middleware/logger/serverLogger");
const errorHandler_1 = require("../../../middleware/errors/errorHandler");
const router = express_1.default.Router();
router.post("/WebsocketGenerator", async (req, res, next) => {
    try {
        await prisma_1.mongo.$transaction(async (prismaTx) => {
            let batchSize = 100;
            let body = req.body;
            serverLogger_1.serverLogger.info(JSON.stringify(body));
            let devicePromises = [];
            let item = await prismaTx.item.findFirst({
                where: {
                    id: body.itemId,
                },
                include: {
                    ItemConfiguration: true,
                }
            });
            if (!item) {
                throw new errorHandler_1.ServerError("Item not found!");
            }
            let devices = [];
            serverLogger_1.serverLogger.info("Device Creation started!");
            for (let i = body.startIndex || 1; i < ((body.startIndex || 1) + body.numberOfDevices); ++i) {
                serverLogger_1.serverLogger.info(i);
                devicePromises.push(prismaTx.device.create({
                    data: {
                        deviceName: body.deviceBaseName + i.toLocaleString(undefined, { minimumIntegerDigits: 3 }).replace(",", ""),
                        projectId: body.projectId,
                        organizationId: body.organizationId,
                        serialNumber: body.baseSerialNumber + i.toLocaleString(undefined, { minimumIntegerDigits: 3 }).replace(",", ""),
                        Item: {
                            connect: {
                                id: body.itemId,
                            },
                        }, //! Add AccessPolicy here!
                    },
                }));
                if (i % batchSize === 0) {
                    devices = [...devices, ...(await Promise.all(devicePromises))];
                    serverLogger_1.serverLogger.info("Device Batch #" + (i / batchSize) + " has been created");
                    devicePromises = [];
                }
            }
            if (devicePromises.length) {
                devices = [...devices, ...(await Promise.all(devicePromises))];
            }
            serverLogger_1.serverLogger.info("Devices Successfully created!");
            let promises = [];
            serverLogger_1.serverLogger.info("Connection policy and component Creation started!");
            for (let index = 0; index < devices.length; index++) {
                promises.push(prismaTx.connectionPolicy.create({
                    data: {
                        connectionString: "/websocket/device/" + devices[index].id,
                        deviceId: devices[index].id,
                        communicationPolicyId: item.communicationPolicyId,
                        communicationType: "WEBSOCKET",
                        connectionType: "WEBSOCKET",
                    },
                }));
                if (item.ItemConfiguration) {
                    for (let j = 1; j <= (item.ItemConfiguration?.componentCount || 1); ++j) {
                        promises.push(prismaTx.component.create({
                            data: {
                                deviceId: devices[index].id,
                                componentState: "AVAILABLE",
                                componentNumber: j
                            },
                        }));
                    }
                }
                if (index % batchSize === 0 && index !== 0) {
                    await Promise.all(promises);
                    serverLogger_1.serverLogger.info("Connection policy and component Batch #" + (index / batchSize) + " has been created");
                    promises = [];
                }
            }
            if (promises.length) {
                await Promise.all(promises);
            }
            serverLogger_1.serverLogger.info("All Ocpp devices have been generated");
            res.status(200).json({ message: "All Ocpp devices have been generated", devices: devices });
        }, {
            timeout: 30000000,
            maxWait: 30000000
        });
    }
    catch (err) {
    }
});
exports.default = router;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoicnRyLWdlbmVyYXRvcnMuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi8uLi9zcmMvcm91dGVzL2FwaS9wcm90ZWN0ZWQvcnRyLWdlbmVyYXRvcnMudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7Ozs7QUFDQSxzREFBbUU7QUFFbkUsaURBQTZDO0FBQzdDLDBFQUF1RTtBQUN2RSwwRUFBbUY7QUFFbkYsTUFBTSxNQUFNLEdBQUcsaUJBQU8sQ0FBQyxNQUFNLEVBQUUsQ0FBQztBQUNoQyxNQUFNLENBQUMsSUFBSSxDQUFDLHFCQUFxQixFQUFFLEtBQUssRUFBRSxHQUFZLEVBQUUsR0FBYSxFQUFFLElBQWtCLEVBQUUsRUFBRTtJQUM1RixJQUFJLENBQUM7UUFDSixNQUFNLGNBQUssQ0FBQyxZQUFZLENBQUMsS0FBSyxFQUFFLFFBQVEsRUFBRSxFQUFFO1lBQzNDLElBQUksU0FBUyxHQUFHLEdBQUcsQ0FBQTtZQUNuQixJQUFJLElBQUksR0FTSixHQUFHLENBQUMsSUFBSSxDQUFDO1lBQ2IsMkJBQVksQ0FBQyxJQUFJLENBQUMsSUFBSSxDQUFDLFNBQVMsQ0FBQyxJQUFJLENBQUMsQ0FBQyxDQUFDO1lBQ3hDLElBQUksY0FBYyxHQUFtQixFQUFFLENBQUM7WUFDeEMsSUFBSSxJQUFJLEdBQUcsTUFBTSxRQUFRLENBQUMsSUFBSSxDQUFDLFNBQVMsQ0FBQztnQkFDeEMsS0FBSyxFQUFFO29CQUNOLEVBQUUsRUFBRSxJQUFJLENBQUMsTUFBTTtpQkFDZjtnQkFDRCxPQUFPLEVBQUU7b0JBQ1IsaUJBQWlCLEVBQUUsSUFBSTtpQkFDdkI7YUFDRCxDQUFDLENBQUE7WUFDRixJQUFJLENBQUMsSUFBSSxFQUFFLENBQUM7Z0JBQ1gsTUFBTSxJQUFJLDBCQUFXLENBQUMsaUJBQWlCLENBQUMsQ0FBQztZQUMxQyxDQUFDO1lBQ0QsSUFBSSxPQUFPLEdBQWEsRUFBRSxDQUFDO1lBQzNCLDJCQUFZLENBQUMsSUFBSSxDQUFDLDBCQUEwQixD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