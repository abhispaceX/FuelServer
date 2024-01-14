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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoicnRyLWdlbmVyYXRvcnMuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi8uLi9zcmMvcm91dGVzL2FwaS9wcm90ZWN0ZWQvcnRyLWdlbmVyYXRvcnMudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7Ozs7QUFDQSxzREFBbUU7QUFFbkUsaURBQTZDO0FBQzdDLDBFQUF1RTtBQUV2RSxNQUFNLE1BQU0sR0FBRyxpQkFBTyxDQUFDLE1BQU0sRUFBRSxDQUFDO0FBQ2hDLE1BQU0sQ0FBQyxJQUFJLENBQUMscUJBQXFCLEVBQUUsS0FBSyxFQUFFLEdBQVksRUFBRSxHQUFhLEVBQUUsSUFBa0IsRUFBRSxFQUFFO0lBQzVGLElBQUk7UUFDSCxNQUFNLGNBQUssQ0FBQyxZQUFZLENBQUMsS0FBSyxFQUFFLFFBQVEsRUFBRSxFQUFFO1lBQzNDLElBQUksU0FBUyxHQUFHLEdBQUcsQ0FBQTtZQUNuQixJQUFJLElBQUksR0FRSixHQUFHLENBQUMsSUFBSSxDQUFDO1lBQ2IsMkJBQVksQ0FBQyxJQUFJLENBQUMsSUFBSSxDQUFDLFNBQVMsQ0FBQyxJQUFJLEVBQUUsSUFBSSxFQUFFLENBQUMsQ0FBQyxDQUFDLENBQUM7WUFDakQsSUFBSSxjQUFjLEdBQW1CLEVBQUUsQ0FBQztZQUN4QyxJQUFJLElBQUksR0FBRyxNQUFNLFFBQVEsQ0FBQyxJQUFJLENBQUMsU0FBUyxDQUFDO2dCQUN4QyxLQUFLLEVBQUU7b0JBQ04sRUFBRSxFQUFFLElBQUksQ0FBQyxNQUFNO2lCQUNmO2dCQUNELE9BQU8sRUFBRTtvQkFDUixpQkFBaUIsRUFBRSxJQUFJO2lCQUN2QjthQUNELENBQUMsQ0FBQTtZQUNGLElBQUcsQ0FBQyxJQUFJLEVBQUM7Z0JBQ1IsTUFBTSxJQUFJLEtBQUssQ0FBQyxpQkFBaUIsQ0FBQyxDQUFDO2FBQ25DO1lBQ0QsSUFBSSxPQUFPLEdBQWEsRUFBRSxDQUFDO1lBQzNCLDJCQUFZLENBQUMsSUFBSSxDQUFDLDBCQUEwQixDQUFDLENBQUE7WUFDN0MsS0FBSyxJQUFJLENBQUMsR0FBRyxJQUFJLENBQUMsVUFBVSxJQUFJLENBQUMsRUFBRSxDQUFDLEdBQUcsQ0FBQyxDQUFDLElBQUksQ0FBQyxVQUFVLElBQUksQ0FBQyxDQUFDLEdBQUcsSUFBSSxDQUFDLGVBQWUsQ0FBQyxFQUFFLEVBQUUsQ0FBQyxFQUFFO2dCQUM1RiwyQkFBWSxDQUFDLElBQUksQ0FBQyxDQUFDLENBQUMsQ0FBQztnQkFDckIsY0FBYyxDQUFDLElBQUksQ0FDbEIsUUFBUSxDQUFDLE1BQU0sQ0FBQyxNQUFNLENBQUM7b0JBQ3RCLElBQUksRUFBRTt3QkFDTCxVQUFVLEVBQUUsSUFBSSxDQUFDLGNBQWMsR0FBRyxDQUFDLENBQUMsY0FBYyxDQUFDLFNBQVMsRUFBRSxFQUFFLG9CQUFvQixFQUFFLENBQUMsRUFBRSxDQUFDLENBQUMsT0FBTyxDQUFDLEdBQUcsRUFBRSxFQUFFLENBQUM7d0JBQzNHLFNBQVMsRUFBRSxJQUFJLENBQUMsU0FBUzt3QkFDekIsWUFBWSxFQUFFLElBQUksQ0FBQyxnQkFBZ0IsR0FBRyxDQUFDLENBQUMsY0FBYyxDQUFDLFNBQVMsRUFBRSxFQUFFLG9CQUFvQixFQUFFLENBQUMsRUFBRSxDQUFDLENBQUMsT0FBTyxDQUFDLEdBQUcsRUFBRSxFQUFFLENBQUM7d0JBQy9HLElBQUksRUFBRTs0QkFDTCxPQUFPLEVBQUU7Z0NBQ1IsRUFBRSxFQUFFLElBQUksQ0FBQyxNQUFNOzZCQUNmO3lCQUNELEVBQUUsMEJBQTBCO3FCQUM3QjtpQkFDRCxDQUFDLENBQ0YsQ0FBQztnQkFDRixJQUFHLENBQUMsR0FBQyxTQUFTLEtBQUcsQ0FBQyxFQUFDO29CQUNsQixPQUFPLEdBQUcsQ0FBQyxHQUFHLE9BQU8sRUFBRSxHQUFHLENBQUMsTUFBTSxPQUFPLENBQUMsR0FBRyxDQUFDLGNBQWMsQ0FBQyxDQUFDLENBQUMsQ0FBQTtvQkFDOUQsMkJBQVksQ0FBQyxJQUFJLENBQUMsZ0JBQWdCLEdBQUcsQ0FBQyxDQUFDLEdBQUMsU0FBUyxDQUFDLEdBQUcsbUJBQW1CLENBQUMsQ0FBQztvQkFDMUUsY0FBYyxHQUFHLEVBQUUsQ0FBQztpQkFDcEI7YUFDRDtZQUNELElBQUcsY0FBYyxDQUFDLE1BQU0sRUFBQztnQkFDeEIsT0FBTyxHQUFHLENBQUMsR0FBRyxPQUFPLEVBQUUsR0FBRyxDQUFDLE1BQU0sT0FBTyxDQUFDLEdBQUcsQ0FBQyxjQUFjLENBQUMsQ0FBQyxDQUFDLENBQUE7YUFDOUQ7WUFDRCwyQkFBWSxDQUFDLElBQUksQ0FBQywrQkFBK0IsQ0FBQyxDQUFDO1lBQ25ELElBQUksUUFBUSxHQUFtQixFQUFFLENBQUM7WUFDbEMsMkJBQVksQ0FBQyxJQUFJLENBQUMsbURBQW1ELENBQUMsQ0FBQTtZQUN0RSxLQUFLLElBQUksS0FBSyxHQUFHLENBQUMsRUFBRSxLQUFLLEdBQUMsT0FBTyxDQUFDLE1BQU0sRUFBRSxLQUFLLEVBQUUsRUFBRTtnQkFDbEQsUUFBUSxDQUFDLElBQUksQ0FDWixRQUFRLENBQUMsZ0JBQWdCLENBQUMsTUFBTSxDQUFDO29CQUNoQyxJQUFJLEVBQUU7d0JBQ0wsZ0JBQWdCLEVBQUUsb0JBQW9CLEdBQUcsT0FBTyxDQUFDLEtBQUssQ0FBQyxDQUFDLEVBQUU7d0JBQzFELFFBQVEsRUFBRSxPQUFPLENBQUMsS0FBSyxDQUFDLENBQUMsRUFBRTt3QkFDM0IscUJBQXFCLEVBQUUsSUFBSSxDQUFDLHFCQUFxQjt3QkFDakQsaUJBQWlCLEVBQUUsV0FBVzt3QkFDOUIsY0FBYyxFQUFFLFdBQVc7cUJBQzNCO2lCQUNELENBQUMsQ0FDRixDQUFDO2dCQUNGLElBQUcsSUFBSSxDQUFDLGlCQUFpQixFQUFDO29CQUN6QixLQUFLLElBQUksQ0FBQyxHQUFHLENBQUMsRUFBRSxDQUFDLElBQUksQ0FBQyxJQUFJLENBQUMsaUJBQWlCLEVBQUUsY0FBYyxJQUFJLENBQUMsQ0FBQyxFQUFFLEVBQUUsQ0FBQyxFQUFFO3dCQUN4RSxRQUFRLENBQUMsSUFBSSxDQUNaLFFBQVEsQ0FBQyxTQUFTLENBQUMsTUFBTSxDQUFDOzRCQUN6QixJQUFJLEVBQUU7Z0NBQ0wsUUFBUSxFQUFFLE9BQU8sQ0FBQyxLQUFLLENBQUMsQ0FBQyxFQUFFO2dDQUMzQixjQUFjLEVBQUUsV0FBVztnQ0FDM0IsZUFBZSxFQUFFLENBQUM7NkJBQ2xCO3lCQUNELENBQUMsQ0FDRixDQUFDO3FCQUNGO2lCQUNEO2dCQUNELElBQUcsS0FBSyxHQUFDLFNBQVMsS0FBSyxDQUFDLElBQUksS0FBSyxLQUFHLENBQUMsRUFBQztvQkFDckMsTUFBTSxPQUFPLENBQUMsR0FBRyxDQUFDLFFBQVEsQ0FBQyxDQUFDO29CQUM1QiwyQkFBWSxDQUFDLElBQUksQ0FBQyx5Q0FBeUMsR0FBRyxDQUFDLEtBQUssR0FBQyxTQUFTLENBQUMsR0FBRyxtQkFBbUIsQ0FBQyxDQUFDO29CQUN2RyxRQUFRLEdBQUcsRUFBRSxDQUFDO2lCQUNkO2FBQ0Q7WUFDRCxJQUFHLFFBQVEsQ0FBQyxNQUFNLEVBQUM7Z0JBQ2xCLE1BQU0sT0FBTyxDQUFDLEdBQUcsQ0FBQyxRQUFRLENBQUMsQ0FBQzthQUM1QjtZQUNELDJCQUFZLENBQUMsSUFBSSxDQUFDLHNDQUFzQyxDQUFDLENBQUM7WUFDMUQsR0FBRyxDQUFDLE1BQU0sQ0FBQyxHQUFHLENBQUMsQ0FBQyxJQUFJLENBQUMsRUFBRSxPQUFPLEVBQUUsc0NBQXNDLEVBQUUsT0FBTyxFQUFFLE9BQU8sRUFBRSxDQUFDLENBQUM7UUFDN0YsQ0FBQyxFQUFFO1lBQ0YsT0FBTyxFQUFFLFFBQVE7WUFDakIsT0FBTyxFQUFFLFFBQVE7U0FDakIsQ0FBQyxDQUFDO0tBQ0g7SUFBQyxPQUFPLEdBQUcsRUFBRTtRQUNiLDJCQUFZLENBQUMsS0FBSyxDQUFDLEdBQUcsQ0FBQyxDQUFDO0tBQ3hCO0FBQ0YsQ0FBQyxDQUFDLENBQUM7QUFFSCxrQkFBZSxNQUFNLENBQUMifQ==