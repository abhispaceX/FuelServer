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
async function generateDeviceConnections(device, transaction) {
    if (device.ConnectionPolicy?.connectionString) {
        let name = device.ConnectionPolicy?.connectionString;
        const deviceRoot = path_1.default.join(__dirname, "../../../logs/" + device.ConnectionPolicy.connectionString);
        const deviceLogger = wavefuel_utils_1.logger.initiateLogger(deviceRoot, true);
        if (device.ConnectionPolicy.communicationType === "WEBSOCKET" && device.ConnectionPolicy.connectionType === "WEBSOCKET") {
            let wss = await (0, websockets_1.spawnWebsocketClient)(device.ConnectionPolicy?.connectionString, device, websockets_1.pushWebsocketClient, websockets_1.popWebsocketClient, deviceLogger);
            global.wssDict[name] = wss;
        }
        serverLogger_1.serverLogger.info(`Available ${device.ConnectionPolicy.communicationType} Connection: ${name}`);
        deviceLogger.info(`Connection Initiated ${device.ConnectionPolicy.communicationType} Connection: ${name}`);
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
        await prisma_1.mongo.$transaction(async (transaction) => {
            const deviceIds = await Promise.all(devices.map(async (device) => {
                return await generateDeviceConnections(device, transaction);
            }));
            const filteredDevices = deviceIds.filter((element) => element !== null);
            await (0, services_1.srvcDeviceUpdateMany)({
                data: {
                    deviceStatus: "AVAILABLE",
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
            const deviceIds = devices.map(e => e.id);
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC1jb25uZWN0aW9uLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2NvbnRyb2xsZXJzL2V2ZW50L2N0cmwtY29ubmVjdGlvbi50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7Ozs7QUFHQSxnRUFBK0M7QUFDL0MsOENBQThGO0FBQzlGLGtEQVE2QjtBQUc3QixtREFBd0M7QUFDeEMsOENBQTBDO0FBQzFDLGdEQUF3QjtBQUN4Qix1RUFBb0U7QUFxQnBFOzs7Ozs7OztHQVFHO0FBQ0gsU0FBZ0IsdUJBQXVCLENBQUMsTUFBbUI7SUFDMUQ7O1FBRUk7SUFDSixNQUFNLFFBQVEsR0FBVyxVQUFVLENBQUMsT0FBTyxDQUFDLEdBQUcsQ0FBQyxRQUFRLElBQUksTUFBTSxDQUFDLENBQUM7SUFFcEUsSUFBSSxZQUFZLEdBQVcsTUFBTSxDQUFDLE1BQU0sQ0FBQyxRQUFRLEdBQUcsSUFBSSxFQUFFLEdBQUcsRUFBRTtRQUM5RCwyQkFBWSxDQUFDLElBQUksQ0FBQyxpQ0FBaUMsUUFBUSxFQUFFLENBQUMsQ0FBQztJQUNoRSxDQUFDLENBQUMsQ0FBQztJQUVILFlBQVksQ0FBQyxFQUFFLENBQUMsU0FBUyxFQUFFLFNBQVMsT0FBTyxDQUFDLE9BQWdCLEVBQUUsTUFBVyxFQUFFLElBQVk7UUFDdEY7Ozs7Ozs7OztXQVNHO1FBQ0gsSUFBSTtZQUNILE1BQU0sV0FBVyxHQUFHLE9BQU8sQ0FBQyxPQUFPLENBQUMsZUFBZSxDQUFDLENBQUM7WUFDckQsc0JBQXNCO1lBQ3RCLElBQUksUUFBUSxHQUFXLE9BQU8sQ0FBQyxHQUFHLENBQUMsT0FBTyxDQUFDLEtBQUssRUFBRSxFQUFFLENBQUMsQ0FBQztZQUN0RCwyQkFBWSxDQUFDLElBQUksQ0FBQyxRQUFRLEdBQUcsc0NBQXNDLENBQUMsQ0FBQztZQUNyRSwrREFBK0Q7WUFDL0QsSUFBSSxNQUFNLENBQUMsT0FBTyxDQUFDLFFBQVEsQ0FBQyxJQUFJLFdBQVcsRUFBRTtnQkFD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