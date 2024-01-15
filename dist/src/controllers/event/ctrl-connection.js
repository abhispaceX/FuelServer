"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deActivateDeviceConnections = exports.initiateDeviceConnections = exports.generateDeviceConnections = exports.initiateWebsocketServer = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const websockets_1 = require("../websockets");
const services_1 = require("../../data/services");
const wavefuel_utils_1 = require("wavefuel-utils");
const prisma_1 = require("../../data/prisma");
const path_1 = __importDefault(require("path"));
const serverLogger_1 = require("../../middleware/logger/serverLogger");
/**
 * It initiates websocket server based on the port specified in the environment variable OCPPPORT. Else, it is defaulted to port 3080.
 *
 * @function
 * @exports
 * @param {Application} server - Express Server Application.
 *
 * @throws {Error} If there is an error while initiating websockets, it will throw an error.
 */
function initiateWebsocketServer(server) {
    /**
     * Websocket Server Initialization
     **/
    const ocppPort = parseFloat(process.env.OCPPPORT || "3080");
    let socketServer = server.listen(ocppPort | 3080, () => {
        serverLogger_1.serverLogger.info(`Socket Server started on port ${ocppPort}`);
    });
    socketServer.on("upgrade", function upgrade(request, socket, head) {
        /**
         * Whenever a websocket connects to server, this function will verify if the connection is valid or not. If valid, it will connect the websocket to its respective server.
         *
         * @function
         * @param {Request} request - Express Request object containing client request information.
         * @param {any} socket - Express Request object containing client reqveruest information.
         * @param {Application} server - Express Request object containing client request information.
         *
         * @throws {Error} If there is an error while initiating websockets, it will throw an error.
         */
        try {
            const accessToken = request.headers["authorization"];
            // Verifying the token
            let pathname = request.url.replace(/\/$/, "");
            serverLogger_1.serverLogger.info(pathname + " is trying to connect to the server.");
            //wsrateLimit(socket) //!Needs to be Reviewed before Production
            if (global.wssDict[pathname] && accessToken) {
                global.wssDict[pathname].handleUpgrade(request, socket, head, async function done(ws) {
                    try {
                        let decoded = jsonwebtoken_1.default.verify(accessToken, process.env.AUTH_SECRET);
                        if (typeof decoded === "string")
                            throw new Error("Unauthorized Connection, Invalid Authorization Token. Structure Invalid.");
                        if (!(decoded.deviceId &&
                            decoded.certificateARN &&
                            decoded.certificateId &&
                            decoded.certificatePEM &&
                            decoded.connectionString &&
                            decoded.deviceId &&
                            decoded.connectionPolicyId &&
                            decoded.privateKey &&
                            decoded.publicKey)) {
                            throw new Error("Unauthorized Connection, Invalid Authorization Token. Structure Invalid.");
                        }
                        else if (decoded.connectionString !== request.url.replace(/\/$/, "")) {
                            throw new Error("Unauthorized connection, Invalid Authorization Token. Connection String is not associated with this token.");
                        }
                        else {
                            let certificate = await (0, services_1.srvcCertificateReadFirstorThrow)({ where: { certificateId: decoded.certificateId } });
                            if (!(certificate &&
                                certificate.accessToken === accessToken &&
                                decoded.privateKey === certificate.privateKey &&
                                decoded.certificatePEM === certificate.certificatePEM &&
                                decoded.publicKey === certificate.publicKey)) {
                                throw new Error("Unauthorized Connection, Invalid Authorization Token.");
                            }
                            else if (global.wssDict[pathname].clients.size > 2) {
                                throw new Error(pathname + " connection is not unauthorized, multiple logger connections tried to be established.");
                            }
                            else {
                                global.wssDict[pathname].emit("connection", ws, request);
                            }
                        }
                    }
                    catch (err) {
                        let msg = err ? err : "Something went wrong when connecting to Server. Try reconnecting...";
                        if (typeof msg === "string") {
                            ws.send(msg);
                        }
                        ws.close();
                        serverLogger_1.serverLogger.error(err);
                    }
                });
            }
            else {
                socket.destroy();
                serverLogger_1.serverLogger.info(pathname + " connection is not valid or unauthorized, socket connection destroyed.");
            }
        }
        catch (err) {
            serverLogger_1.serverLogger.error(err);
        }
    });
}
exports.initiateWebsocketServer = initiateWebsocketServer;
/**
 * It spawns various types of connection means through which devices can connect to the server.
 * Example: Websockets
 *
 * @function
 * @exports
 *
 * @throws {Error} If there is an error while initiating websockets, it will throw an error.
 */
async function generateDeviceConnections(device) {
    if (device.ConnectionPolicy?.connectionString) {
        let name = device.ConnectionPolicy?.connectionString;
        const deviceRoot = path_1.default.join(__dirname, "../../../logs/" + device.ConnectionPolicy.connectionString);
        const deviceLogger = wavefuel_utils_1.logger.initiateLogger(deviceRoot, true);
        if (device.ConnectionPolicy.communicationType === "WEBSOCKET" && device.ConnectionPolicy.connectionType === "WEBSOCKET") {
            let wss = await (0, websockets_1.spawnWebsocketClient)(device.ConnectionPolicy?.connectionString, device, websockets_1.pushWebsocketClient, websockets_1.popWebsocketClient, deviceLogger);
            global.wssDict[name] = wss;
        }
        serverLogger_1.serverLogger.info(`Available ${device.ConnectionPolicy.communicationType} Connection: ${name}`);
        deviceLogger.info(`${device.ConnectionPolicy.communicationType} Connection: ${name} Initialized...`);
        return device.id;
    }
    else {
        serverLogger_1.serverLogger.error(device.deviceName + " has no appropriate Connection String, cannot create a Sync Event.");
        return null;
    }
}
exports.generateDeviceConnections = generateDeviceConnections;
async function initiateDeviceConnections() {
    try {
        let devices = await (0, services_1.srvcDeviceReadMany)({
            where: {},
            include: {
                ConnectionPolicy: true,
            },
        });
        const deviceIds = await Promise.all(devices.map(async (device) => {
            return await generateDeviceConnections(device);
        }));
        const filteredDevices = deviceIds.filter((element) => element !== null);
        await (0, services_1.srvcDeviceUpdateMany)({
            data: {
                deviceStatus: "AVAILABLE",
            },
            where: {
                id: { in: filteredDevices },
            },
        });
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
    }
}
exports.initiateDeviceConnections = initiateDeviceConnections;
async function deActivateDeviceConnections() {
    try {
        let devices = await (0, services_1.srvcDeviceReadMany)({
            where: {},
            include: {
                ConnectionPolicy: true,
            },
        });
        await prisma_1.mongo.$transaction(async (transaction) => {
            const deviceIds = devices.map((e) => e.id);
            const filteredDevices = deviceIds.filter((element) => element !== null);
            await (0, services_1.srvcDeviceUpdateMany)({
                data: {
                    deviceStatus: "UNAVAILABLE",
                },
                where: {
                    id: { in: filteredDevices },
                },
            }, transaction);
        }, { maxWait: 3000, timeout: 20000 });
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
    }
}
exports.deActivateDeviceConnections = deActivateDeviceConnections;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC1jb25uZWN0aW9uLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2NvbnRyb2xsZXJzL2V2ZW50L2N0cmwtY29ubmVjdGlvbi50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7Ozs7QUFHQSxnRUFBK0M7QUFDL0MsOENBQThGO0FBQzlGLGtEQVE2QjtBQUc3QixtREFBd0M7QUFDeEMsOENBQTBDO0FBQzFDLGdEQUF3QjtBQUN4Qix1RUFBb0U7QUFxQnBFOzs7Ozs7OztHQVFHO0FBQ0gsU0FBZ0IsdUJBQXVCLENBQUMsTUFBbUI7SUFDMUQ7O1FBRUk7SUFDSixNQUFNLFFBQVEsR0FBVyxVQUFVLENBQUMsT0FBTyxDQUFDLEdBQUcsQ0FBQyxRQUFRLElBQUksTUFBTSxDQUFDLENBQUM7SUFFcEUsSUFBSSxZQUFZLEdBQVcsTUFBTSxDQUFDLE1BQU0sQ0FBQyxRQUFRLEdBQUcsSUFBSSxFQUFFLEdBQUcsRUFBRTtRQUM5RCwyQkFBWSxDQUFDLElBQUksQ0FBQyxpQ0FBaUMsUUFBUSxFQUFFLENBQUMsQ0FBQztJQUNoRSxDQUFDLENBQUMsQ0FBQztJQUVILFlBQVksQ0FBQyxFQUFFLENBQUMsU0FBUyxFQUFFLFNBQVMsT0FBTyxDQUFDLE9BQWdCLEVBQUUsTUFBVyxFQUFFLElBQVk7UUFDdEY7Ozs7Ozs7OztXQVNHO1FBQ0gsSUFBSSxDQUFDO1lBQ0osTUFBTSxXQUFXLEdBQUcsT0FBTyxDQUFDLE9BQU8sQ0FBQyxlQUFlLENBQUMsQ0FBQztZQUNyRCxzQkFBc0I7WUFDdEIsSUFBSSxRQUFRLEdBQVcsT0FBTyxDQUFDLEdBQUcsQ0FBQyxPQUFPLENBQUMsS0FBSyxFQUFFLEVBQUUsQ0FBQyxDQUFDO1lBQ3RELDJCQUFZLENBQUMsSUFBSSxDQUFDLFFBQVEsR0FBRyxzQ0FBc0MsQ0FBQyxDQUFDO1lBQ3JFLCtEQUErRDtZQUMvRCxJQUFJLE1BQU0sQ0FBQyxPQUFPLENBQUMsUUFBUSxDQUFDLElBQUksV0FBVyxFQUFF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