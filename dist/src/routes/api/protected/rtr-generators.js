"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const prisma_1 = require("../../../data/prisma");
const serverLogger_1 = require("../../../middleware/logger/serverLogger");
const router = express_1.default.Router();
router.post("/WebsocketGenerator", async (req, res, next) => {
    try {
        await prisma_1.mongo.$transaction(async (prismaTx) => {
            let batchSize = 100;
            let body = req.body;
            serverLogger_1.serverLogger.info(JSON.stringify(body, null, 2));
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
                throw new Error("Item not found!");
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
        serverLogger_1.serverLogger.error(err);
    }
});
exports.default = router;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoicnRyLWdlbmVyYXRvcnMuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi8uLi9zcmMvcm91dGVzL2FwaS9wcm90ZWN0ZWQvcnRyLWdlbmVyYXRvcnMudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7Ozs7QUFDQSxzREFBbUU7QUFFbkUsaURBQTZDO0FBQzdDLDBFQUF1RTtBQUV2RSxNQUFNLE1BQU0sR0FBRyxpQkFBTyxDQUFDLE1BQU0sRUFBRSxDQUFDO0FBQ2hDLE1BQU0sQ0FBQyxJQUFJLENBQUMscUJBQXFCLEVBQUUsS0FBSyxFQUFFLEdBQVksRUFBRSxHQUFhLEVBQUUsSUFBa0IsRUFBRSxFQUFFO0lBQzVGLElBQUksQ0FBQztRQUNKLE1BQU0sY0FBSyxDQUFDLFlBQVksQ0FBQyxLQUFLLEVBQUUsUUFBUSxFQUFFLEVBQUU7WUFDM0MsSUFBSSxTQUFTLEdBQUcsR0FBRyxDQUFBO1lBQ25CLElBQUksSUFBSSxHQVNKLEdBQUcsQ0FBQyxJQUFJLENBQUM7WUFDYiwyQkFBWSxDQUFDLElBQUksQ0FBQyxJQUFJLENBQUMsU0FBUyxDQUFDLElBQUksRUFBRSxJQUFJLEVBQUUsQ0FBQyxDQUFDLENBQUMsQ0FBQztZQUNqRCxJQUFJLGNBQWMsR0FBbUIsRUFBRSxDQUFDO1lBQ3hDLElBQUksSUFBSSxHQUFHLE1BQU0sUUFBUSxDQUFDLElBQUksQ0FBQyxTQUFTLENBQUM7Z0JBQ3hDLEtBQUssRUFBRTtvQkFDTixFQUFFLEVBQUUsSUFBSSxDQUFDLE1BQU07aUJBQ2Y7Z0JBQ0QsT0FBTyxFQUFFO29CQUNSLGlCQUFpQixFQUFFLElBQUk7aUJBQ3ZCO2FBQ0QsQ0FBQyxDQUFBO1lBQ0YsSUFBRyxDQUFDLElBQUksRUFBQyxDQUFDO2dCQUNULE1BQU0sSUFBSSxLQUFLLENBQUMsaUJBQWlCLENBQUMsQ0FBQztZQUNwQyxDQUFDO1lBQ0QsSUFBSSxPQUFPLEdBQWEsRUFBRSxDQUFDO1lBQzNCLDJCQUFZLENBQUMsSUFBSSxDQUFDLDBCQUEwQixDQUFDLENBQUE7WUFDN0MsS0FBSyxJQUFJLENBQUMsR0FBRyxJQUFJLENBQUMsVUFBVSxJQUFJLENBQUMsRUFBRSxDQUFDLEdBQUcsQ0FBQyxDQUFDLElBQUksQ0FBQyxVQUFVLElBQUksQ0FBQyxDQUFDLEdBQUcsSUFBSSxDQUFDLGVBQWUsQ0FBQyxFQUFFLEVBQUUsQ0FBQyxFQUFFLENBQUM7Z0JBQzdGLDJCQUFZLENBQUMsSUFBSSxDQUFDLENBQUMsQ0FBQyxDQUFDO2dCQUNyQixjQUFjLENBQUMsSUFBSSxDQUNsQixRQUFRLENBQUMsTUFBTSxDQUFDLE1BQU0sQ0FBQztvQkFDdEIsSUFBSSxFQUFFO3dCQUNMLFVBQVUsRUFBRSxJQUFJLENBQUMsY0FBYyxHQUFHLENBQUMsQ0FBQyxjQUFjLENBQUMsU0FBUyxFQUFFLEVBQUUsb0JBQW9CLEVBQUUsQ0FBQyxFQUFFLENBQUMsQ0FBQyxPQUFPLENBQUMsR0FBRyxFQUFFLEVBQUUsQ0FBQzt3QkFDM0csU0FBUyxFQUFFLElBQUksQ0FBQyxTQUFTO3dCQUN6QixjQUFjLEVBQUUsSUFBSSxDQUFDLGNBQWM7d0JBQ25DLFlBQVksRUFBRSxJQUFJLENBQUMsZ0JBQWdCLEdBQUcsQ0FBQyxDQUFDLGNBQWMsQ0FBQyxTQUFTLEVBQUUsRUFBRSxvQkFBb0IsRUFBRSxDQUFDLEVBQUUsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxHQUFHLEVBQUUsRUFBRSxDQUFDO3dCQUMvRyxJQUFJLEVBQUU7NEJBQ0wsT0FBTyxFQUFFO2dDQUNSLEVBQUUsRUFBRSxJQUFJLENBQUMsTUFBTTs2QkFDZjt5QkFDRCxFQUFFLDBCQUEwQjtxQkFDN0I7aUJBQ0QsQ0FBQyxDQUNGLENBQUM7Z0JBQ0YsSUFBRyxDQUFDLEdBQUMsU0FBUyxLQUFHLENBQUMsRUFBQyxDQUFDO29CQUNuQixPQUFPLEdBQUcsQ0FBQyxHQUFHLE9BQU8sRUFBRSxHQUFHLENBQUMsTUFBTSxPQUFPLENBQUMsR0FBRyxDQUFDLGNBQWMsQ0FBQyxDQUFDLENBQUMsQ0FBQTtvQkFDOUQsMkJBQVksQ0FBQyxJQUFJLENBQUMsZ0JBQWdCLEdBQUcsQ0FBQyxDQUFDLEdBQUMsU0FBUyxDQUFDLEdBQUcsbUJBQW1CLENBQUMsQ0FBQztvQkFDMUUsY0FBYyxHQUFHLEVBQUUsQ0FBQztnQkFDckIsQ0FBQztZQUNGLENBQUM7WUFDRCxJQUFHLGNBQWMsQ0FBQyxNQUFNLEVBQUMsQ0FBQztnQkFDekIsT0FBTyxHQUFHLENBQUMsR0FBRyxPQUFPLEVBQUUsR0FBRyxDQUFDLE1BQU0sT0FBTyxDQUFDLEdBQUcsQ0FBQyxjQUFjLENBQUMsQ0FBQyxDQUFDLENBQUE7WUFDL0QsQ0FBQztZQUNELDJCQUFZLENBQUMsSUFBSSxDQUFDLCtCQUErQixDQUFDLENBQUM7WUFDbkQsSUFBSSxRQUFRLEdBQW1CLEVBQUUsQ0FBQztZQUNsQywyQkFBWSxDQUFDLElBQUksQ0FBQyxtREFBbUQsQ0FBQyxDQUFBO1lBQ3RFLEtBQUssSUFBSSxLQUFLLEdBQUcsQ0FBQyxFQUFFLEtBQUssR0FBQyxPQUFPLENBQUMsTUFBTSxFQUFFLEtBQUssRUFBRSxFQUFFLENBQUM7Z0JBQ25ELFFBQVEsQ0FBQyxJQUFJLENBQ1osUUFBUSxDQUFDLGdCQUFnQixDQUFDLE1BQU0sQ0FBQztvQkFDaEMsSUFBSSxFQUFFO3dCQUNMLGdCQUFnQixFQUFFLG9CQUFvQixHQUFHLE9BQU8sQ0FBQyxLQUFLLENBQUMsQ0FBQyxFQUFFO3dCQUMxRCxRQUFRLEVBQUUsT0FBTyxDQUFDLEtBQUssQ0FBQyxDQUFDLEVBQUU7d0JBQzNCLHFCQUFxQixFQUFFLElBQUksQ0FBQyxxQkFBcUI7d0JBQ2pELGlCQUFpQixFQUFFLFdBQVc7d0JBQzlCLGNBQWMsRUFBRSxXQUFXO3FCQUMzQjtpQkFDRCxDQUFDLENBQ0YsQ0FBQztnQkFDRixJQUFHLElBQUksQ0FBQyxpQkFBaUIsRUFBQyxDQUFDO29CQUMxQixLQUFLLElBQUksQ0FBQyxHQUFHLENBQUMsRUFBRSxDQUFDLElBQUksQ0FBQyxJQUFJLENBQUMsaUJBQWlCLEVBQUUsY0FBYyxJQUFJLENBQUMsQ0FBQyxFQUFFLEVBQUUsQ0FBQyxFQUFFLENBQUM7d0JBQ3pFLFFBQVEsQ0FBQyxJQUFJLENBQ1osUUFBUSxDQUFDLFNBQVMsQ0FBQyxNQUFNLENBQUM7NEJBQ3pCLElBQUksRUFBRTtnQ0FDTCxRQUFRLEVBQUUsT0FBTyxDQUFDLEtBQUssQ0FBQyxDQUFDLEVBQUU7Z0NBQzNCLGNBQWMsRUFBRSxXQUFXO2dDQUMzQixlQUFlLEVBQUUsQ0FBQzs2QkFDbEI7eUJBQ0QsQ0FBQyxDQUNGLENBQUM7b0JBQ0gsQ0FBQztnQkFDRixDQUFDO2dCQUNELElBQUcsS0FBSyxHQUFDLFNBQVMsS0FBSyxDQUFDLElBQUksS0FBSyxLQUFHLENBQUMsRUFBQyxDQUFDO29CQUN0QyxNQUFNLE9BQU8sQ0FBQyxHQUFHLENBQUMsUUFBUSxDQUFDLENBQUM7b0JBQzVCLDJCQUFZLENBQUMsSUFBSSxDQUFDLHlDQUF5QyxHQUFHLENBQUMsS0FBSyxHQUFDLFNBQVMsQ0FBQyxHQUFHLG1CQUFtQixDQUFDLENBQUM7b0JBQ3ZHLFFBQVEsR0FBRyxFQUFFLENBQUM7Z0JBQ2YsQ0FBQztZQUNGLENBQUM7WUFDRCxJQUFHLFFBQVEsQ0FBQyxNQUFNLEVBQUMsQ0FBQztnQkFDbkIsTUFBTSxPQUFPLENBQUMsR0FBRyxDQUFDLFFBQVEsQ0FBQyxDQUFDO1lBQzdCLENBQUM7WUFDRCwyQkFBWSxDQUFDLElBQUksQ0FBQyxzQ0FBc0MsQ0FBQyxDQUFDO1lBQzFELEdBQUcsQ0FBQyxNQUFNLENBQUMsR0FBRyxDQUFDLENBQUMsSUFBSSxDQUFDLEVBQUUsT0FBTyxFQUFFLHNDQUFzQyxFQUFFLE9BQU8sRUFBRSxPQUFPLEVBQUUsQ0FBQyxDQUFDO1FBQzdGLENBQUMsRUFBRTtZQUNGLE9BQU8sRUFBRSxRQUFRO1lBQ2pCLE9BQU8sRUFBRSxRQUFRO1NBQ2pCLENBQUMsQ0FBQztJQUNKLENBQUM7SUFBQyxPQUFPLEdBQUcsRUFBRSxDQUFDO1FBQ2QsMkJBQVksQ0FBQyxLQUFLLENBQUMsR0FBRyxDQUFDLENBQUM7SUFDekIsQ0FBQztBQUNGLENBQUMsQ0FBQyxDQUFDO0FBRUgsa0JBQWUsTUFBTSxDQUFDIn0=