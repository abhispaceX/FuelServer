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
const router = express_1.default.Router();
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
router.post("/create", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_communicationPolicy_1.validateCommunicationPolicyCreate)())], async (req, res, next) => {
    try {
        let { communicationPolicy, baseMessagingPolicies } = await (0, ctrl_communicationPolicy_1.handleCommunicationPolicyCreate)(req.body);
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
router.get("/read/:communicationPolicyId", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_communicationPolicy_1.validateCommunicationPolicyRead)())], async (req, res, next) => {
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
router.patch("/update/:communicationPolicyId", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_communicationPolicy_1.validateCommunicationPolicyUpdate)())], async (req, res, next) => {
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
router.delete("/delete/:communicationPolicyId", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_communicationPolicy_1.validateCommunicationPolicyDelete)())], async (req, res, next) => {
    try {
        if (req.communicationPolicy?.Items.length !== 0) {
            throw new Error("This Communication Policy has Dependencies that need to be removed before it can be deleted. Delete or update the Items associated with this Communication Policy.");
        }
        let communicationPolicy = await (0, services_1.srvcCommunicationPolicyDelete)({
            where: { id: req.communicationPolicy?.id },
        });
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
router.post("/create/:communicationPolicyId/messagingPolicy", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_communicationPolicy_1.validateMessagingPolicyCreate)())], async (req, res, next) => {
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
router.get("/read/:communicationPolicyId/:messagingPolicyId", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_communicationPolicy_1.validateMessagingPolicyRead)())], async (req, res, next) => {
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
router.patch("/update/:communicationPolicyId/:messagingPolicyId", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_communicationPolicy_1.validateMessagingPolicyUpdate)())], async (req, res, next) => {
    try {
        if (req.communicationPolicy && req.messagingPolicy) {
            let messagingPolicy = await (0, ctrl_communicationPolicy_1.handleMessagingPolicyUpdate)(req.messagingPolicy?.id, req.communicationPolicy, req.body);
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
router.delete("/delete/:communicationPolicyId/:messagingPolicyId", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_communicationPolicy_1.validateMessagingPolicyDelete)())], async (req, res, next) => {
    try {
        let communicationPolicy = await (0, services_1.srvcMessagingPolicyDelete)({ where: { id: req.messagingPolicy?.id } });
        res.status(200).json({ data: communicationPolicy, message: "MessagingPolicy Deleted Successfully" });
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
router.post("/createMany", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_communicationPolicy_1.validateCommunicationPoliciesCreateMany)())], async (req, res, next) => {
    try {
        if (req.body.data.length > 10) {
            throw new Error("Max Limit Breach: No More than 10 Documents can be created at one time.");
        }
        let communicationPolicies = await (0, ctrl_communicationPolicy_1.handleCommunicationPolicyCreateMany)(req.body.data);
        res.status(200).json({
            data: communicationPolicies,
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
router.post("/readMany", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_communicationPolicy_1.validateCommunicationPoliciesReadMany)()), (0, mw_cache_1.cacheRoute)()], async (req, res, next) => {
    try {
        let communicationPolicies = await (0, services_1.srvcCommunicationPolicyReadMany)({
            where: { ...req.body.where, vendorId: { in: [req.organization?.VendorIds] } },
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
router.patch("/updateMany", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_communicationPolicy_1.validateCommunicationPoliciesUpdateMany)())], async (req, res, next) => {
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
router.delete("/deleteMany", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_communicationPolicy_1.validateCommunicationPoliciesDeleteMany)())], async (req, res, next) => {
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
            await (0, services_1.srvcCommunicationPolicyDeleteMany)({ where: { id: { in: req.body.data.ids } } });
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
router.post("/createMany/:communicationPolicyId/messagingPolicy", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_communicationPolicy_1.validateMessagingPolicyCreateMany)())], async (req, res, next) => {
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
router.patch("/updateMany/:communicationPolicyId/messagingPolicy", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_communicationPolicy_1.validateMessagingPoliciesUpdateMany)())], async (req, res, next) => {
    try {
        let documentStore = [];
        let messagingPolicies = (await Promise.allSettled(req.body.data.map(async (e) => {
            if (req.communicationPolicy) {
                let messagingPolicy = await (0, services_1.srvcMessagingPolicyReadById)(e.id);
                if (!messagingPolicy)
                    throw new Error("Could not find the specified MessagingPolicy. Check your url parameters.");
                let updatedMessagingPolicy = await (0, ctrl_communicationPolicy_1.handleMessagingPolicyUpdate)(e.id, req.communicationPolicy, e);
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
router.delete("/deleteMany/:communicationPolicyId/messagingPolicy", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_communicationPolicy_1.validateMessagingPoliciesDeleteMany)())], async (req, res, next) => {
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
exports.default = router;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoicnRyLWNvbW11bmljYXRpb25Qb2xpY3kuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvcm91dGVzL2FwaS9ydHItY29tbXVuaWNhdGlvblBvbGljeS50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiO0FBQUE7O0dBRUc7Ozs7O0FBRUgsc0RBQW1FO0FBQ25FLDZGQU93RDtBQUN4RCxrREFVNkI7QUFDN0Isd0dBZ0JvRTtBQUdwRSxzRkFBcUU7QUFDckUsMERBQXlEO0FBQ3pELDhDQUEwQztBQUMxQywwRUFBeUU7QUFDekUsdUVBQW9FO0FBRXBFLE1BQU0sTUFBTSxHQUFHLGlCQUFPLENBQUMsTUFBTSxFQUFFLENBQUM7QUFFaEM7O0dBRUc7QUFFSDs7OztHQUlHO0FBRUg7Ozs7Ozs7Ozs7Ozs7O0dBY0c7QUFFSCxNQUFNLENBQUMsSUFBSSxDQUNWLFNBQVMsRUFDVCxDQUFDLGlCQUFjLEVBQUUsSUFBQSx1Q0FBbUIsRUFBQyxJQUFBLDJEQUFpQyxHQUFFLENBQUMsQ0FBQyxFQUMxRSxLQUFLLEVBQUUsR0FBWSxFQUFFLEdBQWEsRUFBRSxJQUFrQixFQUFFLEVBQUU7SUFDekQsSUFBSTtRQUNILElBQUksRUFBRSxtQkFBbUIsRUFBRSxxQkFBcUIsRUFBRSxHQUFHLE1BQU0sSUFBQSwwREFBK0IsRUFBQyxHQUFHLENBQUMsSUFBSSxDQUFDLENBQUM7UUFDckcsR0FBRyxDQUFDLE1BQU0sQ0FBQyxHQUFHLENBQUMsQ0FBQyxJQUFJLENBQUMsRUFBRSxJQUFJLEVBQUUsRUFBRSxtQkFBbUIsRUFBRSxxQkFBcUIsRUFBRSxFQUFFLE9BQU8sRUFBRSwyQ0FBMkMsRUFBRSxDQUFDLENBQUM7S0FDckk7SUFBQyxPQUFPLEdBQUcsRUFBRTtRQUNiLDJCQUFZLENBQUMsS0FBSyxDQUFDLEdBQUcsQ0FBQyxDQUFDO1FBQ3hCLEdBQUcsQ0FBQyxNQUFNLENBQUMsR0FBRyxDQUFDLENBQUMsSUFBSSxDQUFDLEVBQUUsS0FBSyxFQUFFLEdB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