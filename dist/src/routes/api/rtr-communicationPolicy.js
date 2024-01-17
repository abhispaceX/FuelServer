"use strict";
/**
 * This file contains routes related to Communication Policy API router
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const ctrl_communicationPolicy_1 = require("../../controllers/api/ctrl-communicationPolicy");
const services_1 = require("../../data/services");
const rvs_communicationPolicy_1 = require("../../middleware/route-validations/rvs-communicationPolicy");
const mw_auth_1 = __importDefault(require("../../middleware/authentication/mw-auth"));
const mw_cache_1 = require("../../data/caching/mw-cache");
const prisma_1 = require("../../data/prisma");
const route_validations_1 = require("../../middleware/route-validations");
const serverLogger_1 = require("../../middleware/logger/serverLogger");
const router = express_1.default.Router({ mergeParams: true });
/*
 * Communication Policy Routers
 */
/**
 * @typedef {Object} communicationPolicyAndBaseMessagingPoliciesResult
 * @property {communicationPolicy} communicationPolicy - The Parameter object.
 * @property {baseMessagingPolicies} baseMessagingPolicies - The Vendor object.
 */
/**
 * This is a router which is used to perform a create operation on Communication Policy and return Communication Policy and Base Messaging Policies in response.
 *
 * @function
 * @name POST /api/communicationPolicy/create
 *
 * @property {string} name - The name of the communication policy. Must be a non-empty string.
 * @property {string} protocol - The communication protocol. Must be a non-empty string and one of the valid protocol types.
 * @property {string} itemTypeId - The ID of the associated item type. Must be a non-empty string.
 * @property {boolean | undefined} [isFirmwareControlled] - (Optional) Indicates whether firmware is controlled. Must be a boolean value (optional).
 *
 * @return {communicationPolicyAndBaseMessagingPoliciesResult} - Express Response object includes communication policy and Base Messaging policies for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */
router.post("/create/one", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_communicationPolicy_1.validateCommunicationPolicyCreate)())], async (req, res, next) => {
    try {
        let { communicationPolicy, baseMessagingPolicies, itemType } = await (0, ctrl_communicationPolicy_1.handleCommunicationPolicyCreate)(req.body, req);
        if (req.organization && communicationPolicy && itemType) {
            await (0, services_1.srvcCommunicationPolicyUpdateOrganization)(req.organization);
            await (0, services_1.srvcCommunicationPolicyUpdateVendor)(communicationPolicy.vendorId);
        }
        res.status(200).json({ data: { communicationPolicy, baseMessagingPolicies }, message: "Communication Policy Created Successfully" });
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ error: err, data: null });
    }
});
/**
 * This is a router which is used to perform a read operation on Communication Policy and return it in response.
 *
 * :communicationPolicyId should be replaced with the Id of the Communication Policy.
 *
 * @function
 * @name GET /api/communicationPolicy/read/:communicationPolicyId
 *
 * @return {CommunicationPolicy} - Express Response object includes Communication Policy for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */
router.get("/read/one/:communicationPolicyId", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_communicationPolicy_1.validateCommunicationPolicyRead)())], async (req, res, next) => {
    try {
        res.status(200).json({ data: req.communicationPolicy, message: "Communication Policy Retrieved Successfully" });
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ error: err, data: null });
    }
});
/**
 * This is a router which is used to perform an update operation on Communication Policy and return it in response.
 *
 * :communicationPolicyId should be replaced with the Id of the Communication Policy.
 *
 * @function
 * @name PATCH /api/communicationPolicy/update/:communicationPolicyId
 *
 * @property {string} [name] - (Optional) The name of the communication policy. Must be a non-empty string.
 * @property {string} [protocol] - (Optional) The communication protocol. Must be a non-empty string and one of the valid protocol types.
 * @property {string} [itemTypeId] - (Optional) The ID of the associated item type. Must be a non-empty string.
 * @property {boolean | undefined} [isFirmwareControlled] - (Optional) Indicates whether firmware is controlled. Must be a boolean value (optional).
 *
 * @return {CommunicationPolicy} - Express Response object includes Communication Policy for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */
router.patch("/update/one/:communicationPolicyId", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_communicationPolicy_1.validateCommunicationPolicyUpdate)())], async (req, res, next) => {
    try {
        if (req.communicationPolicy) {
            let communicationPolicy = await (0, ctrl_communicationPolicy_1.handleCommunicationPolicyUpdate)(req.communicationPolicy, req.body);
            await (0, services_1.srvcRevisionCreate)({
                data: {
                    documentId: communicationPolicy.id,
                    newDocument: communicationPolicy,
                    oldDocument: req.communicationPolicy,
                    requestedUpdate: req.body,
                    documentName: "COMMUNICATIONPOLICY",
                    accountId: req.account?.id,
                },
            });
            res.status(200).json({ data: communicationPolicy, message: "Communication Policy Updated Successfully" });
        }
        else {
            throw new Error("Could not find the specified CommunicationPolicy. Check your url parameters.");
        }
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        if (err.name === "Invalid Parameter Match") {
            res.status(400).json({ error: err, data: null });
        }
        else {
            res.status(400).json({ error: err, data: null });
        }
    }
});
/*
 * Protected Delete Routes
 */
/**
 * This is a router which is used to perform a delete operation on Communication Policy and return it in response.
 *
 * :communicationPolicyId should be replaced with the Id of the Communication Policy.
 *
 * @function
 * @name DELETE /api/communicationPolicy/delete/:communicationPolicyId
 *
 * @return {CommunicationPolicy} - Express Response object includes Communication Policy for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */
router.delete("/delete/one/:communicationPolicyId", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_communicationPolicy_1.validateCommunicationPolicyDelete)())], async (req, res, next) => {
    try {
        if (req.communicationPolicy?.Items.length !== 0) {
            throw new Error("This Communication Policy has Dependencies that need to be removed before it can be deleted. Delete or update the Items associated with this Communication Policy.");
        }
        let communicationPolicy = await (0, services_1.srvcCommunicationPolicyDelete)({
            where: { id: req.communicationPolicy?.id },
        });
        if (req.communicationPolicy.itemTypeId && communicationPolicy && req.organization) {
            await (0, services_1.srvcCommunicationPolicyUpdateOrganization)(req.organization);
            await (0, services_1.srvcCommunicationPolicyUpdateVendor)(req.communicationPolicy.vendorId);
        }
        res.status(200).json({ data: communicationPolicy, message: "Communication Policy Deleted Successfully" });
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ error: err, data: null });
    }
});
/*
 * Messaging Policy Routers
 */
/**
 * This is a router which is used to perform a create operation on Messaging Policy and return it in response.
 *
 * :communicationPolicyId should be replaced with the Id of the Communication Policy.
 *
 * @function
 * @name POST /api/communicationPolicy/create/:communicationPolicyId/messagingPolicy
 *
 * @property {string} topic - The topic name. Must be a non-empty string.
 * @property {number} QOS - The Quality of Service (QOS) level. Must be an integer in the range 0-3, and is required.
 * @property {("ON_OFF" | "SET_ADJUST" | "GETDATA" | "TOGGLE" | "CONTROL" | "CONNECTION" | "START_STOP" |
 *   "LOCK_UNLOCK" | "ARM_DISARM" | "EMERGENCY" | "PLAYBACK" | "QUERY" | "CALIBRATION" | "DIAGNOSTIC" |
 *   "UPDATE" | "STATUS" | "NOTIFICATION" | "CONFIGURATION" | "AUTHENTICATE" | "GROUPING" | "SCENE" | "GEOFENCING" | "SESSION")} messageType - The message type. Must be a non-empty string and one of the valid message types.
 * @property {("BOOT" | "SYNC" | "QUERY" | "EXECUTE")} policyType - The policy type. Must be a non-empty string and one of the valid policy types.
 * @property {string[]} parameterIds - An array of parameter IDs.
 * @property {string} payloadFormat - The payload format. Must be a string.
 * @property {string} confPayloadFormat - The confirmation payload format. Must be a string.
 * @property {("SUBSCRIBE" | "PUBLISH" | "POST" | "GET")} [commandType] - (Optional) The command type. Must be a string and one of the valid command types.
 * @property {boolean} [retain] - (Optional) Indicates whether the message should be retained.
 * @property {number} [messageExpiry] - (Optional) The message expiry. Must be an integer.
 * @property {string} [correlationData] - (Optional) The correlation data. Must be a string.
 * @property {number} [frequency] - (Optional) The frequency. Must be an integer.
 * @property {boolean} [isLoggedMessage] - (Optional) The frequency. Must be an integer.
 *
 * @return {MessagingPolicy} - Express Response object includes Messaging policy for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */
router.post("/create/one/:communicationPolicyId/messagingPolicy", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_communicationPolicy_1.validateMessagingPolicyCreate)())], async (req, res, next) => {
    try {
        let messagingPolicy;
        if (req.communicationPolicy) {
            messagingPolicy = await (0, ctrl_communicationPolicy_1.handleMessagingPolicyCreate)(req.communicationPolicy, req.body);
            res.status(200).json({
                data: { communicationPolicy: req.communicationPolicy, messagingPolicy },
                message: "MessagingPolicy Created Successfully",
            });
        }
        else {
            throw new Error("Could not find the specified CommunicationPolicy. Check your url parameters.");
        }
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ error: err, data: null });
    }
});
/**
 * This is a router which is used to perform a read operation on Messaging Policy and return it in response.
 *
 * :communicationPolicyId should be replaced with the Id of the Communication Policy.
 *
 * :messagingPolicyId should be replaced with the Id of the Messaging Policy.
 *
 * @function
 * @name GET /api/communicationPolicy/read/:communicationPolicyId/:messagingPolicyId
 *
 * @return {MessagingPolicy} - Express Response of object includes Messaging Policy for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */
router.get("/read/one/:communicationPolicyId/:messagingPolicyId", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_communicationPolicy_1.validateMessagingPolicyRead)())], async (req, res, next) => {
    try {
        res.status(200).json({
            data: { messagingPolicy: req.messagingPolicy },
            message: "MessagingPolicy Retrieved Successfully",
            cache: true,
        });
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ error: err, data: null });
    }
});
/**
 * This is a router which is used to perform a update operation on Messaging Policy and return it in response.
 *
 * :communicationPolicyId should be replaced with the Id of the Communication Policy.
 *
 * :messagingPolicyId should be replaced with the Id of the Messaging Policy.
 *
 * @function
 * @name PATCH /api/communicationPolicy/update/:communicationPolicyId/:messagingPolicyId
 *
 * @property {string} [topic] - (Optional) The topic name. Must be a non-empty string.
 * @property {number} [QOS] - (Optional) The Quality of Service (QOS) level. Must be an integer in the range 0-3, and is required.
 * @property {("ON_OFF" | "SET_ADJUST" | "GETDATA" | "TOGGLE" | "CONTROL" | "CONNECTION" | "START_STOP" |
 *   "LOCK_UNLOCK" | "ARM_DISARM" | "EMERGENCY" | "PLAYBACK" | "QUERY" | "CALIBRATION" | "DIAGNOSTIC" |
 *   "UPDATE" | "STATUS" | "NOTIFICATION" | "CONFIGURATION" | "AUTHENTICATE" | "GROUPING" | "SCENE" | "GEOFENCING" | "SESSION")} [messageType] - (Optional) The message type. Must be a non-empty string and one of the valid message types.
 * @property {("BOOT" | "SYNC" | "QUERY" | "EXECUTE")} [policyType] - (Optional) The policy type. Must be a non-empty string and one of the valid policy types.
 * @property {string[]} [parameterIds] - (Optional) An array of parameter IDs.
 * @property {string} [payloadFormat] - (Optional) The payload format. Must be a string.
 * @property {string} [confPayloadFormat] - (Optional) The confirmation payload format. Must be a string.
 * @property {("SUBSCRIBE" | "PUBLISH" | "POST" | "GET")} [commandType] - (Optional) The command type. Must be a string and one of the valid command types.
 * @property {boolean} [retain] - (Optional) Indicates whether the message should be retained.
 * @property {number} [messageExpiry] - (Optional) The message expiry. Must be an integer.
 * @property {string} [correlationData] - (Optional) The correlation data. Must be a string.
 * @property {number} [frequency] - (Optional) The frequency. Must be an integer.
 * @property {boolean} [isLoggedMessage] - (Optional) The frequency. Must be an integer.
 *
 * @return {MessagingPolicy} - Express Response object includes Messaging policy for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */
router.patch("/update/one/:communicationPolicyId/:messagingPolicyId", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_communicationPolicy_1.validateMessagingPolicyUpdate)())], async (req, res, next) => {
    try {
        if (req.communicationPolicy && req.messagingPolicy) {
            let messagingPolicy = await (0, ctrl_communicationPolicy_1.handleMessagingPolicyUpdate)(req.messagingPolicy, req.communicationPolicy, req.body);
            await (0, services_1.srvcRevisionCreate)({
                data: {
                    documentId: messagingPolicy.id,
                    newDocument: messagingPolicy,
                    oldDocument: req.messagingPolicy,
                    requestedUpdate: req.body,
                    documentName: "MESSAGINGPOLICY",
                    accountId: req.account?.id,
                },
            });
            res.status(200).json({
                data: { communicationPolicy: req.communicationPolicy, messagingPolicy },
                message: "MessagingPolicy Updated Successfully",
                cache: true,
            });
        }
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ error: err, data: null });
    }
});
/**
 * This is a router which is used to perform a delete operation on Messaging Policy and return it in response.
 *
 * :communicationPolicyId should be replaced with the Id of the Communication Policy.
 *
 * :messagingPolicyId should be replaced with the Id of the Messaging Policy.
 *
 * @function
 * @name DELETE /api/communicationPolicy/delete/:communicationPolicyId/:messagingPolicyId
 *
 * @return {MessagingPolicy} - Express Response of object includes Messaging Policy for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */
router.delete("/delete/one/:communicationPolicyId/:messagingPolicyId", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_communicationPolicy_1.validateMessagingPolicyDelete)())], async (req, res, next) => {
    try {
        let communicationPolicy = await (0, services_1.srvcMessagingPolicyDelete)({ where: { id: req.messagingPolicy?.id } });
        res.status(200).json({ data: communicationPolicy, message: "MessagingPolicy Deleted Successfully" });
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ error: err, data: null });
    }
});
/**
 * This is a router which is used to perform a create operation on Messaging Policy and return it in response.
 *
 * :communicationPolicyId should be replaced with the Id of the Communication Policy.
 *
 * @function
 * @name POST /api/communicationPolicy/create/:communicationPolicyId/messagingPolicy
 *
 * @property {string} topic - The topic name. Must be a non-empty string.
 * @property {number} QOS - The Quality of Service (QOS) level. Must be an integer in the range 0-3, and is required.
 * @property {("ON_OFF" | "SET_ADJUST" | "GETDATA" | "TOGGLE" | "CONTROL" | "CONNECTION" | "START_STOP" |
 *   "LOCK_UNLOCK" | "ARM_DISARM" | "EMERGENCY" | "PLAYBACK" | "QUERY" | "CALIBRATION" | "DIAGNOSTIC" |
 *   "UPDATE" | "STATUS" | "NOTIFICATION" | "CONFIGURATION" | "AUTHENTICATE" | "GROUPING" | "SCENE" | "GEOFENCING" | "SESSION")} messageType - The message type. Must be a non-empty string and one of the valid message types.
 * @property {("BOOT" | "SYNC" | "QUERY" | "EXECUTE")} policyType - The policy type. Must be a non-empty string and one of the valid policy types.
 * @property {string[]} parameterIds - An array of parameter IDs.
 * @property {string} payloadFormat - The payload format. Must be a string.
 * @property {string} confPayloadFormat - The confirmation payload format. Must be a string.
 * @property {("SUBSCRIBE" | "PUBLISH" | "POST" | "GET")} [commandType] - (Optional) The command type. Must be a string and one of the valid command types.
 * @property {boolean} [retain] - (Optional) Indicates whether the message should be retained.
 * @property {number} [messageExpiry] - (Optional) The message expiry. Must be an integer.
 * @property {string} [correlationData] - (Optional) The correlation data. Must be a string.
 * @property {number} [frequency] - (Optional) The frequency. Must be an integer.
 * @property {boolean} [isLoggedMessage] - (Optional) The frequency. Must be an integer.
 *
 * @return {MessagingPolicy} - Express Response object includes Messaging policy for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */
router.post("/create/one/:communicationPolicyId/sessionConfig", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_communicationPolicy_1.validateSessionConfigCreate)())], async (req, res, next) => {
    try {
        let sessionConfig;
        if (req.communicationPolicy) {
            sessionConfig = await (0, ctrl_communicationPolicy_1.handleSessionConfigCreate)(req.sessionConfig, req.body);
            res.status(200).json({
                data: { communicationPolicy: req.communicationPolicy, sessionConfig },
                message: "Session Config Created Successfully",
            });
        }
        else {
            throw new Error("Could not find the specified CommunicationPolicy. Check your url parameters.");
        }
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ error: err, data: null });
    }
});
/**
 * This is a router which is used to perform a read operation on Messaging Policy and return it in response.
 *
 * :communicationPolicyId should be replaced with the Id of the Communication Policy.
 *
 * :messagingPolicyId should be replaced with the Id of the Messaging Policy.
 *
 * @function
 * @name GET /api/communicationPolicy/read/:communicationPolicyId/:messagingPolicyId
 *
 * @return {MessagingPolicy} - Express Response of object includes Messaging Policy for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */
router.get("/read/one/:communicationPolicyId/sessionConfig/:sessionConfigId", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_communicationPolicy_1.validateSessionConfigRead)())], async (req, res, next) => {
    try {
        res.status(200).json({
            data: { sessionConfig: req.sessionConfig },
            message: "SessionConfig Retrieved Successfully",
            cache: true,
        });
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ error: err, data: null });
    }
});
/**
 * This is a router which is used to perform a delete operation on Messaging Policy and return it in response.
 *
 * :communicationPolicyId should be replaced with the Id of the Communication Policy.
 *
 * :messagingPolicyId should be replaced with the Id of the Messaging Policy.
 *
 * @function
 * @name DELETE /api/communicationPolicy/delete/:communicationPolicyId/:messagingPolicyId
 *
 * @return {MessagingPolicy} - Express Response of object includes Messaging Policy for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */
router.delete("/delete/one/:communicationPolicyId/sessionConfig/:sessionConfigId", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_communicationPolicy_1.validateSessionConfigDelete)())], async (req, res, next) => {
    try {
        let sessionConfig = await (0, ctrl_communicationPolicy_1.handleSessionConfigDelete)(req.sessionConfig);
        res.status(200).json({ data: sessionConfig, message: "Session Config Deleted Successfully" });
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ error: err, data: null });
    }
});
/*
 * Protected Many Operation Routes
 */
/**
 * This is a router which is used to perform a create operation on multiple Communication Policies and return array of Communication Policy and Messaging Policies in response.
 *
 * @function
 * @name POST /api/communicationPolicy/createMany
 *
 * @property {object[]} data - The array of communication policy input object.
 * @property {string} [data[].name] - The name of the communication policy. Must be a non-empty string.
 * @property {string} [data[].protocol] - The communication protocol. Must be a non-empty string and one of the valid protocol types.
 * @property {string} [data[].itemTypeId] - The ID of the associated item type. Must be a non-empty string.
 * @property {boolean | undefined} [data[].isFirmwareControlled] - (Optional) Indicates whether firmware is controlled. Must be a boolean value (optional).
 *
 * @return {communicationPolicyAndBaseMessagingPoliciesResult[]} - Express Response array of objects includes Communication Policy and Messaging Policies for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */
router.post("/create/many", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_communicationPolicy_1.validateCommunicationPoliciesCreateMany)())], async (req, res, next) => {
    try {
        if (req.body.data.length > 10) {
            throw new Error("Max Limit Breach: No More than 10 Documents can be created at one time.");
        }
        let resp = await (0, ctrl_communicationPolicy_1.handleCommunicationPolicyCreateMany)(req.body.data);
        const response = resp.filter((res) => res.status === "fulfilled");
        if (!response)
            throw {
                status: 400,
                err: new Error("No ItemTypes were created, something went wrong."),
                data: resp,
            };
        let vendorIds = [...new Set(response.map((e) => e.value.communicationPolicy?.vendorId).filter((e) => e !== null || e !== undefined))];
        if (req.organization && vendorIds.length !== 0) {
            await (0, services_1.srvcCommunicationPolicyUpdateOrganization)(req.organization);
            await Promise.all(vendorIds.map(async (e) => {
                if (e) {
                    return await (0, services_1.srvcCommunicationPolicyUpdateVendor)(e);
                }
            }));
        }
        res.status(200).json({
            data: resp,
            message: "CommunicationPolicies Created Successfully",
        });
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ error: err, data: null });
    }
});
/**
 * This is a router which is used to perform a read operation on multiple Communication Policies and return Communication Policies in response.
 *
 *
 * @function
 * @name POST /api/communicationPolicy/readMany
 *
 * @property {object} where - The condition object for querying records with Communication Policy fields.
 * @property {object} [orderBy] - Use orderBy to sort a list of records or a nested list of records by a particular field or set of fields.
 * @property {object} [select] - Use select to return specific fields by assigning true to it.
 * @property {number} [skip] - uses skip to skip a certain number of results.
 * @property {number} [take] - uses take to  select a limited range.
 *
 * @return {CommunicationPolicy[]} - Express Response object includes Communication Policy for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */
router.post("/read/many", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_communicationPolicy_1.validateCommunicationPoliciesReadMany)()), (0, mw_cache_1.cacheRoute)()], async (req, res, next) => {
    try {
        let communicationPolicies = await (0, services_1.srvcCommunicationPolicyReadMany)({
            where: { ...req.body.where },
            select: req.body.select,
            orderBy: req.body.orderBy,
            skip: req.body.skip,
            take: req.body.take,
        });
        res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(communicationPolicies), 90);
        res.status(200).json({ data: communicationPolicies, message: "CommunicationPolicies Read Successfully" });
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ error: err, data: null });
    }
});
/**
 * This is a router which is used to perform a update operation on multiple Communication Policies and return Communication Policies in response.
 *
 * @function
 * @name PATCH /api/communicationPolicy/updateMany
 *
 * @property {object[]} data - The array of communication policy input object.
 * @property {string} data[].id - The Id of the communication policy. Must be a non-empty string.
 * @property {string} [data[].name] - The name of the communication policy. Must be a non-empty string.
 * @property {string} [data[].protocol] - The communication protocol. Must be a non-empty string and one of the valid protocol types.
 * @property {string} [data[].itemTypeId] - The ID of the associated item type. Must be a non-empty string.
 * @property {boolean | undefined} [data[].isFirmwareControlled] - (Optional) Indicates whether firmware is controlled. Must be a boolean value (optional).
 *
 * @return {CommunicationPolicy[]} - Express Response array of objects includes Communication Policies for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */
router.patch("/update/many", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_communicationPolicy_1.validateCommunicationPoliciesUpdateMany)())], async (req, res, next) => {
    try {
        let documentStore = [];
        let communicationPolicies = (await Promise.allSettled(req.body.data.map(async (e) => {
            let communicationPolicy = await (0, services_1.srvcCommunicationPolicyReadById)(e.id);
            if (!communicationPolicy)
                throw new Error("Could not find the specified CommunicationPolicy. Check your url parameters.");
            let updatedCommunicationPolicy = await (0, ctrl_communicationPolicy_1.handleCommunicationPolicyUpdate)(communicationPolicy, e);
            documentStore.push({
                documentId: updatedCommunicationPolicy.id,
                newDocument: updatedCommunicationPolicy,
                oldDocument: communicationPolicy,
                requestedUpdate: e,
                documentName: "COMMUNICATIONPOLICY",
                accountId: req.account?.id,
            });
            return updatedCommunicationPolicy;
        }))).map((communicationPolicy) => {
            if (communicationPolicy.status === "rejected" && communicationPolicy.reason) {
                communicationPolicy.reason = { message: communicationPolicy.reason.message, stack: communicationPolicy.reason.stack };
            }
            return communicationPolicy;
        });
        await (0, services_1.srvcRevisionCreateMany)({ data: documentStore });
        res.status(200).json({ data: communicationPolicies, message: "CommunicationPolicies Updated Successfully" });
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ error: err, data: null });
    }
});
/**
 * This is a router which is used to perform a delete operation on multiple Communication Policies and return Communication Policies in response.
 *
 * @function
 * @name DELETE /api/communicationPolicy/deleteMany
 *
 * @property {string[]} ids - Array of Communication Policy Ids to be deleted.
 *
 * @return {CommunicationPolicy[]} - Express Response array of objects includes Communication Policy for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */
router.delete("/delete/many", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_communicationPolicy_1.validateCommunicationPoliciesDeleteMany)())], async (req, res, next) => {
    try {
        let communicationPolicies = await prisma_1.mongo.communicationPolicy.findMany({
            where: { id: { in: req.body.data.ids } },
            include: { Items: true },
        });
        if (communicationPolicies && communicationPolicies.length > 0) {
            communicationPolicies.map((e) => {
                if (e.Items.length !== 0) {
                    throw new Error(`Communication Policy: ${e.name} has Dependencies that need to be removed before it can be deleted. Delete or update the Items associated with this Communication Policy.`);
                }
                else
                    return e;
            });
            let deletedCommPolicies = await (0, services_1.srvcCommunicationPolicyDeleteMany)({ where: { id: { in: req.body.data.ids } } });
            let vendorIds = [...new Set(deletedCommPolicies.map((e) => e.vendorId).filter((e) => e !== null || e !== undefined))];
            if (req.organization && vendorIds.length !== 0 && deletedCommPolicies.length !== 0) {
                await (0, services_1.srvcCommunicationPolicyUpdateOrganization)(req.organization);
                await Promise.all(vendorIds.map(async (e) => {
                    return await (0, services_1.srvcCommunicationPolicyUpdateVendor)(e);
                }));
            }
        }
        res.status(200).json({ data: communicationPolicies, message: "CommunicationPolicies Deleted Successfully" });
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ error: err, data: null });
    }
});
/**
 * This is a router which is used to perform a create operation on multiple Messaging Policies and return all Messaging Policies in response.
 *
 * :communicationPolicyId should be replaced with the Id of the Communication Policy.
 *
 * @function
 * @name POST /api/communicationPolicy/createMany/:communicationPolicyId/messagingPolicy
 *
 * @property {object[]} data - The array of messaging policy input object.
 * @property {string} data[].topic - The topic name. Must be a non-empty string.
 * @property {number} data[].QOS - The Quality of Service (QOS) level. Must be an integer in the range 0-3, and is required.
 * @property {("ON_OFF" | "SET_ADJUST" | "GETDATA" | "TOGGLE" | "CONTROL" | "CONNECTION" | "START_STOP" |
 *   "LOCK_UNLOCK" | "ARM_DISARM" | "EMERGENCY" | "PLAYBACK" | "QUERY" | "CALIBRATION" | "DIAGNOSTIC" |
 *   "UPDATE" | "STATUS" | "NOTIFICATION" | "CONFIGURATION" | "AUTHENTICATE" | "GROUPING" | "SCENE" | "GEOFENCING" | "SESSION")} data[].messageType - The message type. Must be a non-empty string and one of the valid message types.
 * @property {("BOOT" | "SYNC" | "QUERY" | "EXECUTE")} data[].policyType - The policy type. Must be a non-empty string and one of the valid policy types.
 * @property {string[]} data[].parameterIds - An array of parameter IDs.
 * @property {string} data[].payloadFormat - The payload format. Must be a string.
 * @property {string} data[].confPayloadFormat - The confirmation payload format. Must be a string.
 * @property {("SUBSCRIBE" | "PUBLISH" | "POST" | "GET")} [data[].commandType] - (Optional) The command type. Must be a string and one of the valid command types.
 * @property {boolean} [data[].retain] - (Optional) Indicates whether the message should be retained.
 * @property {number} [data[].messageExpiry] - (Optional) The message expiry. Must be an integer.
 * @property {string} [data[].correlationData] - (Optional) The correlation data. Must be a string.
 * @property {number} [data[].frequency] - (Optional) The frequency. Must be an integer.
 * @property {boolean} [data[].isLoggedMessage] - (Optional) The frequency. Must be an integer.
 *
 * @return {MessagingPolicy[]} - Express Response object includes Messaging policy for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */
router.post("/create/many/:communicationPolicyId/messagingPolicy", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_communicationPolicy_1.validateMessagingPolicyCreateMany)())], async (req, res, next) => {
    try {
        if (req.body.data.length > 20) {
            throw new Error("Max Limit Breach: No More than 20 Documents can be created at one time.");
        }
        if (!req.communicationPolicy) {
            throw new Error("Invalid Communication Policy was sent!");
        }
        let messagingPolicies = await (0, ctrl_communicationPolicy_1.handleMessagingPolicyCreateMany)(req.communicationPolicy, req.body.data);
        res.status(200).json({
            data: { messagingPolicies },
            message: "MessagingPolicy Created Successfully",
        });
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ error: err, data: null });
    }
});
/**
 * This is a router which is used to perform a update operation on multiple Messaging Policies and return all Messaging Policies in response.
 *
 * :communicationPolicyId should be replaced with the Id of the Communication Policy.
 *
 * @function
 * @name PATCH /api/communicationPolicy/updateMany/:communicationPolicyId/messagingPolicy
 *
 * @property {object[]} data -  - The array of messaging policy input object.
 * @property {string} data[].id - The Id of messaging policy to be updated. Must be a non-empty string.
 * @property {string} [data[].topic] - (Optional) The topic name. Must be a non-empty string.
 * @property {number} [data[].QOS] - (Optional) The Quality of Service (QOS) level. Must be an integer in the range 0-3, and is required.
 * @property {("ON_OFF" | "SET_ADJUST" | "GETDATA" | "TOGGLE" | "CONTROL" | "CONNECTION" | "START_STOP" |
 *   "LOCK_UNLOCK" | "ARM_DISARM" | "EMERGENCY" | "PLAYBACK" | "QUERY" | "CALIBRATION" | "DIAGNOSTIC" |
 *   "UPDATE" | "STATUS" | "NOTIFICATION" | "CONFIGURATION" | "AUTHENTICATE" | "GROUPING" | "SCENE" | "GEOFENCING" | "SESSION")} [data[].messageType] - (Optional) The message type. Must be a non-empty string and one of the valid message types.
 * @property {("BOOT" | "SYNC" | "QUERY" | "EXECUTE")} [data[].policyType] - (Optional) The policy type. Must be a non-empty string and one of the valid policy types.
 * @property {string[]} [data[].parameterIds] - (Optional) An array of parameter IDs.
 * @property {string} [data[].payloadFormat] - (Optional) The payload format. Must be a string.
 * @property {string} [data[].confPayloadFormat] - (Optional) The confirmation payload format. Must be a string.
 * @property {("SUBSCRIBE" | "PUBLISH" | "POST" | "GET")} [data[].commandType] - (Optional) The command type. Must be a string and one of the valid command types.
 * @property {boolean} [data[].retain] - (Optional) Indicates whether the message should be retained.
 * @property {number} [data[].messageExpiry] - (Optional) The message expiry. Must be an integer.
 * @property {string} [data[].correlationData] - (Optional) The correlation data. Must be a string.
 * @property {number} [data[].frequency] - (Optional) The frequency. Must be an integer.
 * @property {boolean} [data[].isLoggedMessage] - (Optional) The frequency. Must be an integer.
 *
 * @return {MessagingPolicy[]} - Express Response array object includes Messaging policy for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */
router.patch("/update/many/:communicationPolicyId/messagingPolicy", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_communicationPolicy_1.validateMessagingPoliciesUpdateMany)())], async (req, res, next) => {
    try {
        let documentStore = [];
        let messagingPolicies = (await Promise.allSettled(req.body.data.map(async (e) => {
            if (req.communicationPolicy) {
                let messagingPolicy = await (0, services_1.srvcMessagingPolicyReadById)(e.id);
                if (!messagingPolicy)
                    throw new Error("Could not find the specified MessagingPolicy. Check your url parameters.");
                let updatedMessagingPolicy = await (0, ctrl_communicationPolicy_1.handleMessagingPolicyUpdate)(e, req.communicationPolicy, e);
                documentStore.push({
                    documentId: updatedMessagingPolicy.id,
                    newDocument: updatedMessagingPolicy,
                    oldDocument: messagingPolicy,
                    requestedUpdate: e,
                    documentName: "MESSAGINGPOLICY",
                    accountId: req.account?.id,
                });
                return updatedMessagingPolicy;
            }
        }))).map((messagingPolicy) => {
            if (messagingPolicy.status === "rejected" && messagingPolicy.reason) {
                messagingPolicy.reason = { message: messagingPolicy.reason.message, stack: messagingPolicy.reason.stack };
            }
            return messagingPolicy;
        });
        await (0, services_1.srvcRevisionCreateMany)({ data: documentStore });
        // let messagingPolicies = await srvcMessagingPolicyUpdateMany({ where: {communicationPolicyId: req.communicationPolicy, ...req.body.where}, data: req.body.data });
        res.status(200).json({ data: messagingPolicies, message: "MessagingPolicies Updated Successfully" });
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ error: err, data: null });
    }
});
/**
 * This is a router which is used to perform a delete operation on multiple Messaging Policies and return Messaging Policies in response.
 *
 * :communicationPolicyId should be replaced with the Id of the Communication Policy.
 *
 * @function
 * @name DELETE /api/communicationPolicy/deleteMany/:communicationPolicyId/messagingPolicy
 *
 * @property {string[]} ids - Array of Messaging Policy Ids to be deleted.
 *
 * @return {MessagingPolicy[]} - Express Response array of objects includes Messaging Policy for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */
router.delete("/delete/many/:communicationPolicyId/messagingPolicy", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_communicationPolicy_1.validateMessagingPoliciesDeleteMany)())], async (req, res, next) => {
    try {
        let messagingPolicies = await prisma_1.mongo.messagingPolicy.findMany({
            where: { id: { in: req.body.data.ids } },
        });
        if (messagingPolicies && messagingPolicies.length > 0) {
            await (0, services_1.srvcMessagingPolicyDeleteMany)({
                where: {
                    communicationPolicyId: req.communicationPolicy.id,
                    id: {
                        in: [...req.body.data.ids],
                    },
                },
            });
        }
        res.status(200).json({ data: messagingPolicies, message: "MessagingPolicies Deleted Successfully" });
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ error: err, data: null });
    }
});
/*
 * Route Params
 * Communication & Messaging Policy Id Param Handlers
 */
/**
 * This is a middleware to retrieve a CommunicationPolicy by ID and attach it to the request object.
 *
 * @function
 * @name communicationPolicyIdMiddleware
 * @memberof router
 * @param {Request} req - Express Request object containing client request information.
 * @param {Response} res - Express Response object for sending the server response.
 * @param {NextFunction} next - Express NextFunction to pass control to the next middleware.
 *
 * @throws {Error} If the specified CommunicationPolicy is not found.
 *
 */
router.param("communicationPolicyId", async (req, res, next) => {
    try {
        let communicationPolicy = await (0, services_1.srvcCommunicationPolicyReadById)(req.params.communicationPolicyId);
        if (!communicationPolicy)
            throw new Error("Could not find the specified CommunicationPolicy. Check your url parameters.");
        else {
            req.communicationPolicy = communicationPolicy;
            next();
        }
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ err: err, message: "Could not find the specified CommunicationPolicy. Check your url parameters." });
    }
});
/**
 * This is a middleware to handle the retrieval of a Messaging Policy based on the provided messagingPolicyId parameter and attach it to the request object.
 *
 * @function
 * @name handleMessagingPolicyParam
 * @memberof router
 * @param {Request} req - Express Request object containing client request information.
 * @param {Response} res - Express Response object for sending the server response.
 * @param {NextFunction} next - Express NextFunction to pass control to the next middleware.
 *
 * @throws {Error} If there is an error while retrieving the Messaging Policy.
 *
 */
router.param("messagingPolicyId", async (req, res, next) => {
    try {
        let messagingPolicy = await (0, services_1.srvcMessagingPolicyReadById)(req.params.messagingPolicyId);
        if (!messagingPolicy)
            throw new Error("Could not find the specified MessagingPolicy. Check your url parameters.");
        else {
            req.messagingPolicy = messagingPolicy;
            next();
        }
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ err: err, message: "Could not find the specified MessagingPolicy. Check your url parameters." });
    }
});
router.param("sessionConfigId", async (req, res, next) => {
    try {
        let sessionConfig = await prisma_1.mongo.sessionConfig.findFirst({
            where: {
                id: req.params.sessionConfigId,
            },
        });
        if (!sessionConfig)
            throw new Error("Could not find the specified sessionConfig. Check your url parameters.");
        else {
            req.sessionConfig = sessionConfig;
            next();
        }
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ err: err, message: "Could not find the specified sessionConfig. Check your url parameters." });
    }
});
exports.default = router;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoicnRyLWNvbW11bmljYXRpb25Qb2xpY3kuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvcm91dGVzL2FwaS9ydHItY29tbXVuaWNhdGlvblBvbGljeS50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiO0FBQUE7O0dBRUc7Ozs7O0FBRUgsc0RBQW1FO0FBQ25FLDZGQVN3RDtBQUN4RCxrREFpQjZCO0FBQzdCLHdHQW1Cb0U7QUFHcEUsc0ZBQXFFO0FBQ3JFLDBEQUF5RDtBQUN6RCw4Q0FBMEM7QUFDMUMsMEVBQXlFO0FBQ3pFLHVFQUFvRTtBQUVwRSxNQUFNLE1BQU0sR0FBRyxpQkFBTyxDQUFDLE1BQU0sQ0FBQyxFQUFFLFdBQVcsRUFBRSxJQUFJLEVBQUUsQ0FBQyxDQUFDO0FBRXJEOztHQUVHO0FBRUg7Ozs7R0FJRztBQUVIOzs7Ozs7Ozs7Ozs7OztHQWNHO0FBRUgsTUFBTSxDQUFDLElBQUksQ0FDVixhQUFhLEVBQ2IsQ0FBQyxpQkFBYyxFQUFFLElBQUEsdUNBQW1CLEVBQUMsSUFBQSwyREFBaUMsR0FBRSxDQUFDLENBQUMsRUFDMUUsS0FBSyxFQUFFLEdBQVksRUFBRSxHQUFhLEVBQUUsSUFBa0IsRUFBRSxFQUFFO0lBQ3pELElBQUksQ0FBQztRQUNKLElBQUksRUFBRSxtQkFBbUIsRUFBRSxxQkFBcUIsRUFBRSxRQUFRLEVBQUUsR0FBRyxNQUFNLElBQUEsMERBQStCLEVBQUMsR0FBRyxDQUFDLElBQUksRUFBRSxHQUFHLENBQUMsQ0FBQztRQUNwSCxJQUFJLEdBQUcsQ0FBQyxZQUFZLElBQUksbUJBQW1CLElBQUksUUFBUSxFQUFFLENBQUM7WUFDekQsTUFBTSxJQUFBLG9EQUF5QyxFQUFDLEdBQUcsQ0FBQyxZQUFZLENBQUMsQ0FBQztZQUNsRSxNQUFNLElBQUEsOENBQW1DLEVBQUMsbUJBQW1CLENBQUMsUUFBUSxDQUFDLENBQUM7UUFDekUsQ0FBQztRQUNELEdBQUcsQ0FBQyxNQUFNLENBQUMsR0FBRyxDQUFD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