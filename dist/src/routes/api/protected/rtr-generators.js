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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoicnRyLWdlbmVyYXRvcnMuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi8uLi9zcmMvcm91dGVzL2FwaS9wcm90ZWN0ZWQvcnRyLWdlbmVyYXRvcnMudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7Ozs7QUFDQSxzREFBbUU7QUFFbkUsaURBQTZDO0FBQzdDLDBFQUF1RTtBQUV2RSxNQUFNLE1BQU0sR0FBRyxpQkFBTyxDQUFDLE1BQU0sRUFBRSxDQUFDO0FBQ2hDLE1BQU0sQ0FBQyxJQUFJLENBQUMscUJBQXFCLEVBQUUsS0FBSyxFQUFFLEdBQVksRUFBRSxHQUFhLEVBQUUsSUFBa0IsRUFBRSxFQUFFO0lBQzVGLElBQUksQ0FBQztRQUNKLE1BQU0sY0FBSyxDQUFDLFlBQVksQ0FBQyxLQUFLLEVBQUUsUUFBUSxFQUFFLEVBQUU7WUFDM0MsSUFBSSxTQUFTLEdBQUcsR0FBRyxDQUFBO1lBQ25CLElBQUksSUFBSSxHQVFKLEdBQUcsQ0FBQyxJQUFJLENBQUM7WUFDYiwyQkFBWSxDQUFDLElBQUksQ0FBQyxJQUFJLENBQUMsU0FBUyxDQUFDLElBQUksRUFBRSxJQUFJLEVBQUUsQ0FBQyxDQUFDLENBQUMsQ0FBQztZQUNqRCxJQUFJLGNBQWMsR0FBbUIsRUFBRSxDQUFDO1lBQ3hDLElBQUksSUFBSSxHQUFHLE1BQU0sUUFBUSxDQUFDLElBQUksQ0FBQyxTQUFTLENBQUM7Z0JBQ3hDLEtBQUssRUFBRTtvQkFDTixFQUFFLEVBQUUsSUFBSSxDQUFDLE1BQU07aUJBQ2Y7Z0JBQ0QsT0FBTyxFQUFFO29CQUNSLGlCQUFpQixFQUFFLElBQUk7aUJBQ3ZCO2FBQ0QsQ0FBQyxDQUFBO1lBQ0YsSUFBRyxDQUFDLElBQUksRUFBQyxDQUFDO2dCQUNULE1BQU0sSUFBSSxLQUFLLENBQUMsaUJBQWlCLENBQUMsQ0FBQztZQUNwQyxDQUFDO1lBQ0QsSUFBSSxPQUFPLEdBQWEsRUFBRSxDQUFDO1lBQzNCLDJCQUFZLENBQUMsSUFBSSxDQUFDLDBCQUEwQixDQUFDLENBQUE7WUFDN0MsS0FBSyxJQUFJLENBQUMsR0FBRyxJQUFJLENBQUMsVUFBVSxJQUFJLENBQUMsRUFBRSxDQUFDLEdBQUcsQ0FBQyxDQUFDLElBQUksQ0FBQyxVQUFVLElBQUksQ0FBQyxDQUFDLEdBQUcsSUFBSSxDQUFDLGVBQWUsQ0FBQyxFQUFFLEVBQUUsQ0FBQyxFQUFFLENBQUM7Z0JBQzdGLDJCQUFZLENBQUMsSUFBSSxDQUFDLENBQUMsQ0FBQyxDQUFDO2dCQUNyQixjQUFjLENBQUMsSUFBSSxDQUNsQixRQUFRLENBQUMsTUFBTSxDQUFDLE1BQU0sQ0FBQztvQkFDdEIsSUFBSSxFQUFFO3dCQUNMLFVBQVUsRUFBRSxJQUFJLENBQUMsY0FBYyxHQUFHLENBQUMsQ0FBQyxjQUFjLENBQUMsU0FBUyxFQUFFLEVBQUUsb0JBQW9CLEVBQUUsQ0FBQyxFQUFFLENBQUMsQ0FBQyxPQUFPLENBQUMsR0FBRyxFQUFFLEVBQUUsQ0FBQzt3QkFDM0csU0FBUyxFQUFFLElBQUksQ0FBQyxTQUFTO3dCQUN6QixZQUFZLEVBQUUsSUFBSSxDQUFDLGdCQUFnQixHQUFHLENBQUMsQ0FBQyxjQUFjLENBQUMsU0FBUyxFQUFFLEVBQUUsb0JBQW9CLEVBQUUsQ0FBQyxFQUFFLENBQUMsQ0FBQyxPQUFPLENBQUMsR0FBRyxFQUFFLEVBQUUsQ0FBQzt3QkFDL0csSUFBSSxFQUFFOzRCQUNMLE9BQU8sRUFBRTtnQ0FDUixFQUFFLEVBQUUsSUFBSSxDQUFDLE1BQU07NkJBQ2Y7eUJBQ0QsRUFBRSwwQkFBMEI7cUJBQzdCO2lCQUNELENBQUMsQ0FDRixDQUFDO2dCQUNGLElBQUcsQ0FBQyxHQUFDLFNBQVMsS0FBRyxDQUFDLEVBQUMsQ0FBQztvQkFDbkIsT0FBTyxHQUFHLENBQUMsR0FBRyxPQUFPLEVBQUUsR0FBRyxDQUFDLE1BQU0sT0FBTyxDQUFDLEdBQUcsQ0FBQyxjQUFjLENBQUMsQ0FBQyxDQUFDLENBQUE7b0JBQzlELDJCQUFZLENBQUMsSUFBSSxDQUFDLGdCQUFnQixHQUFHLENBQUMsQ0FBQyxHQUFDLFNBQVMsQ0FBQyxHQUFHLG1CQUFtQixDQUFDLENBQUM7b0JBQzFFLGNBQWMsR0FBRyxFQUFFLENBQUM7Z0JBQ3JCLENBQUM7WUFDRixDQUFDO1lBQ0QsSUFBRyxjQUFjLENBQUMsTUFBTSxFQUFDLENBQUM7Z0JBQ3pCLE9BQU8sR0FBRyxDQUFDLEdBQUcsT0FBTyxFQUFFLEdBQUcsQ0FBQyxNQUFNLE9BQU8sQ0FBQyxHQUFHLENBQUMsY0FBYyxDQUFDLENBQUMsQ0FBQyxDQUFBO1lBQy9ELENBQUM7WUFDRCwyQkFBWSxDQUFDLElBQUksQ0FBQywrQkFBK0IsQ0FBQyxDQUFDO1lBQ25ELElBQUksUUFBUSxHQUFtQixFQUFFLENBQUM7WUFDbEMsMkJBQVksQ0FBQyxJQUFJLENBQUMsbURBQW1ELENBQUMsQ0FBQTtZQUN0RSxLQUFLLElBQUksS0FBSyxHQUFHLENBQUMsRUFBRSxLQUFLLEdBQUMsT0FBTyxDQUFDLE1BQU0sRUFBRSxLQUFLLEVBQUUsRUFBRSxDQUFDO2dCQUNuRCxRQUFRLENBQUMsSUFBSSxDQUNaLFFBQVEsQ0FBQyxnQkFBZ0IsQ0FBQyxNQUFNLENBQUM7b0JBQ2hDLElBQUksRUFBRTt3QkFDTCxnQkFBZ0IsRUFBRSxvQkFBb0IsR0FBRyxPQUFPLENBQUMsS0FBSyxDQUFDLENBQUMsRUFBRTt3QkFDMUQsUUFBUSxFQUFFLE9BQU8sQ0FBQyxLQUFLLENBQUMsQ0FBQyxFQUFFO3dCQUMzQixxQkFBcUIsRUFBRSxJQUFJLENBQUMscUJBQXFCO3dCQUNqRCxpQkFBaUIsRUFBRSxXQUFXO3dCQUM5QixjQUFjLEVBQUUsV0FBVztxQkFDM0I7aUJBQ0QsQ0FBQyxDQUNGLENBQUM7Z0JBQ0YsSUFBRyxJQUFJLENBQUMsaUJBQWlCLEVBQUMsQ0FBQztvQkFDMUIsS0FBSyxJQUFJLENBQUMsR0FBRyxDQUFDLEVBQUUsQ0FBQyxJQUFJLENBQUMsSUFBSSxDQUFDLGlCQUFpQixFQUFFLGNBQWMsSUFBSSxDQUFDLENBQUMsRUFBRSxFQUFFLENBQUMsRUFBRSxDQUFDO3dCQUN6RSxRQUFRLENBQUMsSUFBSSxDQUNaLFFBQVEsQ0FBQyxTQUFTLENBQUMsTUFBTSxDQUFDOzRCQUN6QixJQUFJLEVBQUU7Z0NBQ0wsUUFBUSxFQUFFLE9BQU8sQ0FBQyxLQUFLLENBQUMsQ0FBQyxFQUFFO2dDQUMzQixjQUFjLEVBQUUsV0FBVztnQ0FDM0IsZUFBZSxFQUFFLENBQUM7NkJBQ2xCO3lCQUNELENBQUMsQ0FDRixDQUFDO29CQUNILENBQUM7Z0JBQ0YsQ0FBQztnQkFDRCxJQUFHLEtBQUssR0FBQyxTQUFTLEtBQUssQ0FBQyxJQUFJLEtBQUssS0FBRyxDQUFDLEVBQUMsQ0FBQztvQkFDdEMsTUFBTSxPQUFPLENBQUMsR0FBRyxDQUFDLFFBQVEsQ0FBQyxDQUFDO29CQUM1QiwyQkFBWSxDQUFDLElBQUksQ0FBQyx5Q0FBeUMsR0FBRyxDQUFDLEtBQUssR0FBQyxTQUFTLENBQUMsR0FBRyxtQkFBbUIsQ0FBQyxDQUFDO29CQUN2RyxRQUFRLEdBQUcsRUFBRSxDQUFDO2dCQUNmLENBQUM7WUFDRixDQUFDO1lBQ0QsSUFBRyxRQUFRLENBQUMsTUFBTSxFQUFDLENBQUM7Z0JBQ25CLE1BQU0sT0FBTyxDQUFDLEdBQUcsQ0FBQyxRQUFRLENBQUMsQ0FBQztZQUM3QixDQUFDO1lBQ0QsMkJBQVksQ0FBQyxJQUFJLENBQUMsc0NBQXNDLENBQUMsQ0FBQztZQUMxRCxHQUFHLENBQUMsTUFBTSxDQUFDLEdBQUcsQ0FBQyxDQUFDLElBQUksQ0FBQyxFQUFFLE9BQU8sRUFBRSxzQ0FBc0MsRUFBRSxPQUFPLEVBQUUsT0FBTyxFQUFFLENBQUMsQ0FBQztRQUM3RixDQUFDLEVBQUU7WUFDRixPQUFPLEVBQUUsUUFBUTtZQUNqQixPQUFPLEVBQUUsUUFBUTtTQUNqQixDQUFDLENBQUM7SUFDSixDQUFDO0lBQUMsT0FBTyxHQUFHLEVBQUUsQ0FBQztRQUNkLDJCQUFZLENBQUMsS0FBSyxDQUFDLEdBQUcsQ0FBQyxDQUFDO0lBQ3pCLENBQUM7QUFDRixDQUFDLENBQUMsQ0FBQztBQUVILGtCQUFlLE1BQU0sQ0FBQyJ9