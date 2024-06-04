"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerDevice = exports.deActivateDeviceConnections = exports.initiateDeviceConnections = exports.initiateWebsocketServer = void 0;
const serverLogger_1 = require("../../middleware/logger/serverLogger");
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const websockets_1 = require("../websockets");
const services_1 = require("../../data/services");
const prisma_1 = require("../../data/prisma");
const route_validations_1 = require("../../middleware/route-validations");
const deviceLogger_1 = require("../../middleware/logger/deviceLogger");
const action_1 = require("../api/action");
const errorHandler_1 = require("../../middleware/errors/errorHandler");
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
        serverLogger_1.serverLogger.trace(`Socket Server started on port ${ocppPort}`);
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
                throw new errorHandler_1.ServerError("Invalid DeviceID sent in the URL!", errorHandler_1.ErrorCodes.UNIQUE_KEY_VALIDATION);
            }
            const device = await (0, services_1.srvcDeviceReadById)(deviceId);
            if (device?.Item?.isSecure) {
                if (accessToken) {
                    let decoded = jsonwebtoken_1.default.verify(accessToken, process.env.AUTH_SECRET);
                    if (typeof decoded === "string")
                        throw new errorHandler_1.ServerError("Unauthorized Connection, Invalid Authorization Token. Structure Invalid.", errorHandler_1.ErrorCodes.AUTHENTICATION_FAILED, { request: request.url, accessToken: accessToken });
                    if (!(decoded.deviceId &&
                        decoded.certificateARN &&
                        decoded.certificateId &&
                        decoded.certificatePEM &&
                        decoded.connectionString &&
                        decoded.deviceId &&
                        decoded.connectionPolicyId &&
                        decoded.privateKey &&
                        decoded.publicKey)) {
                        throw new errorHandler_1.ServerError("Unauthorized Connection, Invalid Authorization Token. Structure Invalid.", errorHandler_1.ErrorCodes.AUTHENTICATION_FAILED, { request: request.url, accessToken: decoded });
                    }
                    else if (decoded.connectionString !== request.url.replace(/\/$/, "")) {
                        throw new errorHandler_1.ServerError("Unauthorized connection, Invalid Authorization Token. Connection String is not associated with this token.", errorHandler_1.ErrorCodes.AUTHENTICATION_FAILED, { request: request.url, accessToken: decoded.connectionString });
                    }
                    else {
                        let certificate = await (0, services_1.srvcCertificateReadFirstorThrow)({ where: { certificateId: decoded.certificateId } });
                        if (!(certificate &&
                            certificate.accessToken === accessToken &&
                            decoded.privateKey === certificate.privateKey &&
                            decoded.certificatePEM === certificate.certificatePEM &&
                            decoded.publicKey === certificate.publicKey)) {
                            throw new errorHandler_1.ServerError("Unauthorized Connection, Invalid Authorization Token. Certificate could not be authenticated.", errorHandler_1.ErrorCodes.AUTHENTICATION_FAILED, { request: request.url, accessToken: decoded.certificateId });
                        }
                        else if (global.wssDict[pathname] && global.wssDict[pathname].clients.size > 2) {
                            throw new errorHandler_1.ServerError(pathname + " connection is not unauthorized, multiple logger connections tried to be established.", errorHandler_1.ErrorCodes.ACCESS_DENIED);
                        }
                    }
                }
                else {
                    socket.destroy();
                    throw new errorHandler_1.ServerError(pathname + " connection is not valid or unauthorized, socket connection destroyed.", errorHandler_1.ErrorCodes.AUTHENTICATION_FAILED);
                }
            }
            if (!global.wssDict[pathname]) {
                if (!device || !device.ConnectionPolicy?.connectionString) {
                    throw new errorHandler_1.ServerError("Unauthorized Connection, Device is not recognized in the server.", errorHandler_1.ErrorCodes.ACCESS_DENIED);
                }
                if (device.provisionState !== "COMPLETED") {
                    throw new errorHandler_1.ServerError("Unprovisioned device is trying to connect to the server. First provision the device and then try connecting again.", errorHandler_1.ErrorCodes.ACCESS_DENIED);
                }
                const logger = (0, deviceLogger_1.getDeviceLogger)(device);
                serverLogger_1.serverLogger.trace(`Initializing Websocket Server for Websocket Connection: ${device.ConnectionPolicy?.connectionString}`, { operation: 'CONNECTION', context: { deviceId: device.id } });
                logger?.trace(`Initializing Websocket Server for Websocket Connection: ${device.ConnectionPolicy?.connectionString}`, { operation: 'CONNECTION' });
                let wss = await (0, websockets_1.spawnWebsocketClient)(device.ConnectionPolicy.connectionString, device, websockets_1.pushWebsocketClient, websockets_1.popWebsocketClient, logger);
                global.wssDict[pathname] = wss;
            }
            global.wssDict[pathname].handleUpgrade(request, socket, head, async function done(ws) {
                try {
                    global.wssDict[pathname].emit("connection", ws, request);
                }
                catch (err) {
                    let msg = err ? err : new errorHandler_1.ServerError("Something went wrong when connecting to Server. Try reconnecting...", errorHandler_1.ErrorCodes.BAD_GATEWAY);
                    if (typeof msg === "string") {
                        ws.send(msg);
                    }
                    ws.close();
                    (0, errorHandler_1.handleError)({ err, metadata: { ref: 'Websocket Connection Emit Failed', connectionString: pathname }, shouldThrow: false });
                }
            });
        }
        catch (err) {
            (0, errorHandler_1.handleError)({ err, metadata: { headers: request.headers, ip: request.ip, url: request.url }, shouldThrow: false });
        }
    });
}
exports.initiateWebsocketServer = initiateWebsocketServer;
async function initiateDeviceConnections() {
    try {
        let devices = await (0, services_1.srvcDeviceReadMany)({
            where: {
                provisionState: "COMPLETED",
            }
        });
        const deviceIds = devices.map((device) => {
            return device.id;
        });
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
        (0, errorHandler_1.handleError)({ err, shouldThrow: false, isFatal: true });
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
        (0, errorHandler_1.handleError)({ err, shouldThrow: false, shouldLog: true });
    }
}
exports.deActivateDeviceConnections = deActivateDeviceConnections;
async function registerDevice(device, request) {
    try {
        if (!device || !device.id || !device.ConnectionPolicy?.connectionString) {
            throw new errorHandler_1.ServerError("Device Configuration is invalid, Something went Wrong.");
        }
        serverLogger_1.serverLogger.info('Registration Request Initiated by device: ' + device.id);
        let messagingPolicy = await (0, services_1.srvcMessagingPolicyReadFirst)({
            where: { communicationPolicyId: device?.Item?.communicationPolicyId, policyType: "REGISTER" },
            select: {
                topic: true,
            },
        });
        if (!messagingPolicy)
            throw new errorHandler_1.ServerError('Invalid Device Configuration, Could not find Appropriate Messaging Policy of type "Register".');
        const payloadData = {
            // Data to be used for replacing values in the payload template
            device: device.id,
            deviceId: device.id,
            operation: {
                removeQuotes: (string) => {
                    return string;
                },
            },
        };
        let topic = messagingPolicy?.topic ? (0, action_1.fillPayloadTemplateValues)(messagingPolicy?.topic, payloadData).result : null;
        if (!topic)
            throw new errorHandler_1.ServerError("Invalid Messaging Policy topic format. Something went Wrong.");
        let actionPayload = {
            action: [
                {
                    topic: topic,
                    payload: {
                        ...request.query,
                        ...request.body,
                    },
                    options: {
                        qos: 1,
                        retain: true,
                        isForwardPayload: false,
                    },
                },
            ],
            isUserGenerated: true,
            isAutomated: false,
            actionType: "CONNECTION",
        };
        let action = await (0, action_1.handleActionRouting)(actionPayload);
        if (!action)
            throw new errorHandler_1.ServerError("Action Could not be processed, Something went Wrong.");
        serverLogger_1.serverLogger.info('Registration Action Successful', { operation: 'REGISTRATION', context: { confMessage: action[0]?.value[0]?.value?.confMessage } });
        return action;
    }
    catch (err) {
        (0, errorHandler_1.handleError)({ err, shouldThrow: true });
    }
}
exports.registerDevice = registerDevice;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC1jb25uZWN0aW9uLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2NvbnRyb2xsZXJzL2V2ZW50L2N0cmwtY29ubmVjdGlvbi50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7Ozs7QUFHQSx1RUFBb0U7QUFDcEUsZ0VBQStCO0FBQy9CLDhDQUE4RjtBQUM5RixrREFRNkI7QUFHN0IsOENBQTBDO0FBQzFDLDBFQUErRDtBQUMvRCx1RUFBdUU7QUFDdkUsMENBQW9HO0FBQ3BHLHVFQUE0RjtBQXFCNUY7Ozs7Ozs7O0dBUUc7QUFDSCxTQUFnQix1QkFBdUIsQ0FBQyxNQUFtQjtJQUMxRDs7UUFFSTtJQUNKLE1BQU0sUUFBUSxHQUFXLFVBQVUsQ0FBQyxPQUFPLENBQUMsR0FBRyxDQUFDLFFBQVEsSUFBSSxNQUFNLENBQUMsQ0FBQztJQUVwRSxJQUFJLFlBQVksR0FBVyxNQUFNLENBQUMsTUFBTSxDQUFDLFFBQVEsRUFBRSxHQUFHLEVBQUU7UUFDdkQsMkJBQVksQ0FBQyxLQUFLLENBQUMsaUNBQWlDLFFBQVEsRUFBRSxDQUFDLENBQUM7SUFDakUsQ0FBQyxDQUFDLENBQUM7SUFFSCxZQUFZLENBQUMsRUFBRSxDQUFDLFNBQVMsRUFBRSxLQUFLLFVBQVUsT0FBTyxDQUFDLE9BQWdCLEVBQUUsTUFBVyxFQUFFLElBQVk7UUFDNUY7Ozs7Ozs7OztXQVNHO1FBQ0gsSUFBSSxDQUFDO1lBQ0osTUFBTSxXQUFXLEdBQUcsT0FBTyxDQUFDLE9BQU8sQ0FBQyxlQUFlLENBQUMsQ0FBQztZQUNyRCxzQkFBc0I7WUFDdEIsSUFBSSxRQUFRLEdBQVcsT0FBTyxDQUFDLEdBQUcsQ0FBQyxPQUFPLENBQUMsS0FBSyxFQUFFLEVBQUUsQ0FBQyxDQUFDO1lBQ3RELDJCQUFZLENBQUMsSUFBSSxDQUFDLFFBQVEsR0FBRyxzQ0FBc0MsQ0FBQyxDQUFDO1lBQ3JFLCtEQUErRDtZQUMvRCxNQUFNLFFBQVEsR0FBRyxRQUFRO2lCQUN2QixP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