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
            const deviceId = pathname
                .replace(/^\/+|\/+$/g, "")
                .split("/")
                .pop();
            if (!(0, route_validations_1.isMongoId)(deviceId)) {
                throw new Error("Invalid DeviceID sent in the URL!");
            }
            const device = await (0, services_1.srvcDeviceReadById)(deviceId);
            if (device?.Item?.isSecure) {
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
                        }
                    }
                    catch (err) {
                        serverLogger_1.serverLogger.error(err);
                    }
                }
                else {
                    socket.destroy();
                    serverLogger_1.serverLogger.error(pathname + " connection is not valid or unauthorized, socket connection destroyed.");
                }
            }
            if (!global.wssDict[pathname]) {
                if (!device) {
                    throw new Error("Unauthorized Connection, Device is not recognized in the server.");
                }
                if (device.provisionState !== "COMPLETED") {
                    throw new Error("Unprovisioned device is trying to connect to the server. First provision the device and then try connecting again.");
                }
                const deviceLogger = (0, serverLogger_1.getDeviceLogger)(device.ConnectionPolicy.connectionString);
                let wss = await (0, websockets_1.spawnWebsocketClient)(device.ConnectionPolicy.connectionString, device, websockets_1.pushWebsocketClient, websockets_1.popWebsocketClient, deviceLogger);
                global.wssDict[pathname] = wss;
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC1jb25uZWN0aW9uLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2NvbnRyb2xsZXJzL2V2ZW50L2N0cmwtY29ubmVjdGlvbi50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7Ozs7QUFHQSx1RUFBcUY7QUFDckYsZ0VBQStDO0FBQy9DLDhDQUE4RjtBQUM5RixrREFRNkI7QUFJN0IsOENBQTBDO0FBRTFDLDBFQUErRDtBQXFCL0Q7Ozs7Ozs7O0dBUUc7QUFDSCxTQUFnQix1QkFBdUIsQ0FBQyxNQUFtQjtJQUMxRDs7UUFFSTtJQUNKLE1BQU0sUUFBUSxHQUFXLFVBQVUsQ0FBQyxPQUFPLENBQUMsR0FBRyxDQUFDLFFBQVEsSUFBSSxNQUFNLENBQUMsQ0FBQztJQUVwRSxJQUFJLFlBQVksR0FBVyxNQUFNLENBQUMsTUFBTSxDQUFDLFFBQVEsRUFBRSxHQUFHLEVBQUU7UUFDdkQsMkJBQVksQ0FBQyxJQUFJLENBQUMsaUNBQWlDLFFBQVEsRUFBRSxDQUFDLENBQUM7SUFDaEUsQ0FBQyxDQUFDLENBQUM7SUFFSCxZQUFZLENBQUMsRUFBRSxDQUFDLFNBQVMsRUFBRSxLQUFLLFVBQVUsT0FBTyxDQUFDLE9BQWdCLEVBQUUsTUFBVyxFQUFFLElBQVk7UUFDNUY7Ozs7Ozs7OztXQVNHO1FBQ0gsSUFBSSxDQUFDO1lBQ0osTUFBTSxXQUFXLEdBQUcsT0FBTyxDQUFDLE9BQU8sQ0FBQyxlQUFlLENBQUMsQ0FBQztZQUNyRCxzQkFBc0I7WUFDdEIsSUFBSSxRQUFRLEdBQVcsT0FBTyxDQUFDLEdBQUcsQ0FBQyxPQUFPLENBQUMsS0FBSyxFQUFFLEVBQUUsQ0FBQyxDQUFDO1lBQ3RELDJCQUFZLENBQUMsSUFBSSxDQUFDLFFBQVEsR0FBRyxzQ0FBc0MsQ0FBQyxDQUFDO1lBQ3JFLCtEQUErRDtZQUMvRCxNQUFNLFFBQVEsR0FBRyxRQUFRO2lCQUN2QixPQUFPLENBQUMsWUFBWSxFQUFFLEVBQUUsQ0FBQztpQkFDekIsS0FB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