"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deActivateDeviceConnections = exports.initiateDeviceConnections = exports.generateDeviceConnections = exports.initiateWebsocketServer = void 0;
const serverLogger_1 = require("../../middleware/logger/serverLogger");
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const websockets_1 = require("../websockets");
const services_1 = require("../../data/services");
const prisma_1 = require("../../data/prisma");
const route_validations_1 = require("../../middleware/route-validations");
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
    let socketServer = server.listen(ocppPort, () => {
        serverLogger_1.serverLogger.info(`Socket Server started on port ${ocppPort}`);
    });
    socketServer.on("upgrade", async function upgrade(request, socket, head) {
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
            if (accessToken) {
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
                        else if (global.wssDict[pathname] && global.wssDict[pathname].clients.size > 2) {
                            throw new Error(pathname + " connection is not unauthorized, multiple logger connections tried to be established.");
                        }
                        else {
                            if (!global.wssDict[pathname]) {
                                const deviceId = pathname
                                    .replace(/^\/+|\/+$/g, "")
                                    .split("/")
                                    .pop();
                                if (!(0, route_validations_1.isMongoId)(deviceId)) {
                                    throw new Error("Invalid DeviceID sent in the URL!");
                                }
                                const device = await (0, services_1.srvcDeviceReadById)(deviceId);
                                if (device) {
                                    if (device.provisionState !== "COMPLETED") {
                                        throw new Error("Unprovisioned device is trying to connect to the server. First provision the device and then try connecting again.");
                                    }
                                    const deviceLogger = (0, serverLogger_1.getDeviceLogger)(device.ConnectionPolicy.connectionString);
                                    let wss = await (0, websockets_1.spawnWebsocketClient)(device.ConnectionPolicy.connectionString, device, websockets_1.pushWebsocketClient, websockets_1.popWebsocketClient, deviceLogger);
                                    global.wssDict[pathname] = wss;
                                }
                                else {
                                    throw new Error("Unauthorized Connection, Device is not recognized in the server.");
                                }
                            }
                            global.wssDict[pathname].handleUpgrade(request, socket, head, async function done(ws) {
                                try {
                                    global.wssDict[pathname].emit("connection", ws, request);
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
                    }
                }
                catch (err) {
                    serverLogger_1.serverLogger.error(err);
                }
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
        const deviceLogger = (0, serverLogger_1.getDeviceLogger)(name);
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
            where: {
                provisionState: "COMPLETED",
            },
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
                provisionState: "COMPLETED",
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
            where: {
                provisionState: "COMPLETED",
            },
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
                    provisionState: "COMPLETED",
                },
            }, transaction);
        }, { maxWait: 3000, timeout: 20000 });
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
    }
}
exports.deActivateDeviceConnections = deActivateDeviceConnections;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC1jb25uZWN0aW9uLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2NvbnRyb2xsZXJzL2V2ZW50L2N0cmwtY29ubmVjdGlvbi50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7Ozs7QUFHQSx1RUFBcUY7QUFDckYsZ0VBQStDO0FBQy9DLDhDQUE4RjtBQUM5RixrREFRNkI7QUFJN0IsOENBQTBDO0FBRTFDLDBFQUErRDtBQXFCL0Q7Ozs7Ozs7O0dBUUc7QUFDSCxTQUFnQix1QkFBdUIsQ0FBQyxNQUFtQjtJQUMxRDs7UUFFSTtJQUNKLE1BQU0sUUFBUSxHQUFXLFVBQVUsQ0FBQyxPQUFPLENBQUMsR0FBRyxDQUFDLFFBQVEsSUFBSSxNQUFNLENBQUMsQ0FBQztJQUVwRSxJQUFJLFlBQVksR0FBVyxNQUFNLENBQUMsTUFBTSxDQUFDLFFBQVEsRUFBRSxHQUFHLEVBQUU7UUFDdkQsMkJBQVksQ0FBQyxJQUFJLENBQUMsaUNBQWlDLFFBQVEsRUFBRSxDQUFDLENBQUM7SUFDaEUsQ0FBQyxDQUFDLENBQUM7SUFFSCxZQUFZLENBQUMsRUFBRSxDQUFDLFNBQVMsRUFBRSxLQUFLLFVBQVUsT0FBTyxDQUFDLE9BQWdCLEVBQUUsTUFBVyxFQUFFLElBQVk7UUFDNUY7Ozs7Ozs7OztXQVNHO1FBQ0gsSUFBSSxDQUFDO1lBQ0osTUFBTSxXQUFXLEdBQUcsT0FBTyxDQUFDLE9BQU8sQ0FBQyxlQUFlLENBQUMsQ0FBQztZQUNyRCxzQkFBc0I7WUFDdEIsSUFBSSxRQUFRLEdBQVcsT0FBTyxDQUFDLEdBQUcsQ0FBQyxPQUFPLENBQUMsS0FBSyxFQUFFLEVBQUUsQ0FBQyxDQUFDO1lBQ3RELDJCQUFZLENBQUMsSUFBSSxDQUFDLFFBQVEsR0FBRyxzQ0FBc0MsQ0FBQyxDQUFDO1lBQ3JFLCtEQUErRDtZQUMvRCxJQUFJLFdBQVcsRUFBRSxDQUFDO2dCQUNqQixJQUFJLENBQUM7b0JBQ0osSUFBSSxPQUFPLEdBQTRCLHNCQUFHLENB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