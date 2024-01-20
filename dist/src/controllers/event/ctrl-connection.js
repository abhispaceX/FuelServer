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
        const deviceLogger = (0, serverLogger_1.getDeviceLogger)(name);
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC1jb25uZWN0aW9uLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2NvbnRyb2xsZXJzL2V2ZW50L2N0cmwtY29ubmVjdGlvbi50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7Ozs7QUFHQSx1RUFBcUY7QUFDckYsZ0VBQStDO0FBQy9DLDhDQUE4RjtBQUM5RixrREFRNkI7QUFJN0IsOENBQTBDO0FBc0IxQzs7Ozs7Ozs7R0FRRztBQUNILFNBQWdCLHVCQUF1QixDQUFDLE1BQW1CO0lBQzFEOztRQUVJO0lBQ0osTUFBTSxRQUFRLEdBQVcsVUFBVSxDQUFDLE9BQU8sQ0FBQyxHQUFHLENBQUMsUUFBUSxJQUFJLE1BQU0sQ0FBQyxDQUFDO0lBRXBFLElBQUksWUFBWSxHQUFXLE1BQU0sQ0FBQyxNQUFNLENBQUMsUUFBUSxHQUFHLElBQUksRUFBRSxHQUFHLEVBQUU7UUFDOUQsMkJBQVksQ0FBQyxJQUFJLENBQUMsaUNBQWlDLFFBQVEsRUFBRSxDQUFDLENBQUM7SUFDaEUsQ0FBQyxDQUFDLENBQUM7SUFFSCxZQUFZLENBQUMsRUFBRSxDQUFDLFNBQVMsRUFBRSxTQUFTLE9BQU8sQ0FBQyxPQUFnQixFQUFFLE1BQVcsRUFBRSxJQUFZO1FBQ3RGOzs7Ozs7Ozs7V0FTRztRQUNILElBQUksQ0FBQztZQUNKLE1BQU0sV0FBVyxHQUFHLE9BQU8sQ0FBQyxPQUFPLENBQUMsZUFBZSxDQUFDLENBQUM7WUFDckQsc0JBQXNCO1lBQ3RCLElBQUksUUFBUSxHQUFXLE9BQU8sQ0FBQyxHQUFHLENBQUMsT0FBTyxDQUFDLEtBQUssRUFBRSxFQUFFLENBQUMsQ0FBQztZQUN0RCwyQkFBWSxDQUFDLElBQUksQ0FBQyxRQUFRLEdBQUcsc0NBQXNDLENBQUMsQ0FBQztZQUNyRSwrREFBK0Q7WUFDL0QsSUFBSSxNQUFNLENBQUMsT0FBTyxDQUFDLFFBQVEsQ0FBQyxJQUFJLFdBQVcsRUFBRSxDQUFDO2dCQUM3QyxNQUFNLENBQUMsT0FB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