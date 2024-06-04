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
const route_validations_1 = require("../../middleware/route-validations");
const errorHandler_1 = require("../../middleware/errors/errorHandler");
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
 * @name POST /api/communicationPolicy/create/one
 *
 * @property {string} name - The name of the communication policy. Must be a non-empty string.
 * @property {string} protocol - The communication protocol. Must be a non-empty string and one of the valid protocol types.
 * @property {string} itemTypeId - The ID of the associated item type. Must be a non-empty string.
 * @property {boolean | undefined} [isFirmwareControlled] - (Optional) Indicates whether firmware is controlled. Must be a boolean value (optional).
 * @property {string} messageStructure - The message structure of communication Policy. Must be a non-empty string.
 * @property {string} confMessageStructure - The confirmation message structure of communication Policy. Must be a non-empty string.
 * @property {string} [defaultConfMessage] - (Optional) The default confirmation message structure of communication Policy.
 * @property {string} [messageFormat] - (Optional) The message format of communication Policy.
 *
 * @return {communicationPolicyAndBaseMessagingPoliciesResult} - Express Response object includes communication policy and Base Messaging policies for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */
router.post("/create/one", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_communicationPolicy_1.validateCommunicationPolicyCreate)())], async (req, res, next) => {
    try {
        if (!req.organization)
            throw new errorHandler_1.ServerError("Could not find Organization. Invalid Read operation", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
        let { communicationPolicy, baseMessagingPolicies, itemType } = await (0, ctrl_communicationPolicy_1.handleCommunicationPolicyCreate)(req.body, req.organization.id);
        if (req.organization && communicationPolicy && itemType) {
            await (0, services_1.srvcCommunicationPolicyUpdateOrganization)(req.organization);
            await (0, services_1.srvcCommunicationPolicyUpdateVendor)(communicationPolicy.vendorId);
        }
        res.status(200).json({ data: { communicationPolicy }, message: "Communication Policy Created Successfully" });
    }
    catch (err) {
        next(err);
    }
});
/**
 * This is a router which is used to perform a read operation on Communication Policy and return it in response.
 *
 * :communicationPolicyId should be replaced with the Id of the Communication Policy.
 *
 * @function
 * @name GET /api/communicationPolicy/read/one/:communicationPolicyId
 *
 * @return {CommunicationPolicy} - Express Response object includes Communication Policy for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */
router.get("/read/one/:communicationPolicyId", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_communicationPolicy_1.validateCommunicationPolicyRead)())], async (req, res, next) => {
    try {
        serverLogger_1.serverLogger.info("CommunicationPolicy Successfully Retrieved", {
            documentId: req?.communicationPolicy?.id,
            documentName: req?.communicationPolicy?.name,
            documentType: "COMMUNICATION_POLICY",
            operation: "READ",
            ref: {
                organizationId: req?.communicationPolicy?.organizationId,
                vendorId: req?.communicationPolicy?.vendorId,
                itemTypeId: req?.communicationPolicy?.itemTypeId,
                protocol: req?.communicationPolicy?.protocol,
                centric: req?.communicationPolicy?.centric,
                messageFormat: req?.communicationPolicy?.messageFormat,
            },
        });
        res.status(200).json({ data: req.communicationPolicy, message: "Communication Policy Retrieved Successfully" });
    }
    catch (err) {
        next(err);
    }
});
/**
 * This is a router which is used to perform an update operation on Communication Policy and return it in response.
 *
 * :communicationPolicyId should be replaced with the Id of the Communication Policy.
 *
 * @function
 * @name PATCH /api/communicationPolicy/update/one/:communicationPolicyId
 *
 * @property {string} [name] - (Optional) The name of the communication policy. Must be a non-empty string.
 * @property {string} [protocol] - (Optional) The communication protocol. Must be a non-empty string and one of the valid protocol types.
 * @property {string} [itemTypeId] - (Optional) The ID of the associated item type. Must be a non-empty string.
 * @property {boolean | undefined} [isFirmwareControlled] - (Optional) Indicates whether firmware is controlled. Must be a boolean value (optional).
 * @property {string} [messageStructure] - (Optional) The message structure of communication Policy.
 * @property {string} [confMessageStructure] - (Optional) The confirmation message structure of communication Policy.
 * @property {string} [defaultConfMessage] - (Optional) The default confirmation message structure of communication Policy.
 * @property {string} [messageFormat] - (Optional) The message format of communication Policy.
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
            throw new errorHandler_1.ServerError("Could not find the specified CommunicationPolicy. Check your url parameters.", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
        }
    }
    catch (err) {
        next(err);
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
 * @name DELETE /api/communicationPolicy/delete/one/:communicationPolicyId
 *
 * @return {CommunicationPolicy} - Express Response object includes Communication Policy for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */
router.delete("/delete/one/:communicationPolicyId", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_communicationPolicy_1.validateCommunicationPolicyDelete)())], async (req, res, next) => {
    try {
        if (req.communicationPolicy?.Items.length !== 0) {
            throw new errorHandler_1.ServerError("This Communication Policy has Dependencies that need to be removed before it can be deleted. Delete or update the Items associated with this Communication Policy.", errorHandler_1.ErrorCodes.FAILED_TO_DELETE_DOCUMENT);
        }
        let communicationPolicy = await (0, services_1.srvcCommunicationPolicyDelete)({
            where: { id: req.communicationPolicy?.id },
        });
        if (req.communicationPolicy.itemTypeId && communicationPolicy && req.organization) {
            await (0, services_1.srvcCommunicationPolicyUpdateOrganization)(req.organization);
            await (0, services_1.srvcCommunicationPolicyUpdateVendor)(req.communicationPolicy.vendorId);
        }
        serverLogger_1.serverLogger.info("CommunicationPolicy Successfully Deleted", {
            documentId: communicationPolicy?.id,
            documentName: communicationPolicy?.name,
            documentType: "COMMUNICATION_POLICY",
            operation: "DELETE",
            ref: {
                organizationId: communicationPolicy?.organizationId,
                vendorId: communicationPolicy?.vendorId,
                itemTypeId: communicationPolicy?.itemTypeId,
                protocol: communicationPolicy?.protocol,
                centric: communicationPolicy?.centric,
                messageFormat: communicationPolicy?.messageFormat,
            },
        });
        res.status(200).json({ data: communicationPolicy, message: "Communication Policy Deleted Successfully" });
    }
    catch (err) {
        next(err);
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
 * @name POST /api/communicationPolicy/create/one/:communicationPolicyId/messagingPolicy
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
            messagingPolicy = { ...messagingPolicy, Parameters: undefined };
            res.status(200).json({
                data: { messagingPolicy },
                message: "MessagingPolicy Created Successfully",
            });
        }
        else {
            throw new errorHandler_1.ServerError("Could not find the specified CommunicationPolicy. Check your url parameters.", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
        }
    }
    catch (err) {
        next(err);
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
 * @name GET /api/communicationPolicy/read/one/:communicationPolicyId/:messagingPolicyId
 *
 * @return {MessagingPolicy} - Express Response of object includes Messaging Policy for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */
router.get("/read/one/:communicationPolicyId/:messagingPolicyId", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_communicationPolicy_1.validateMessagingPolicyRead)())], async (req, res, next) => {
    try {
        let messagingPolicy = { ...req.messagingPolicy, Parameters: undefined };
        serverLogger_1.serverLogger.info("Messaging Policy Successfully Retrieved: " + messagingPolicy.id, {
            documentId: messagingPolicy.id,
            documentName: messagingPolicy.topic,
            documentType: "MESSAGING_POLICY",
            operation: "READ",
            ref: {
                organizationId: req?.communicationPolicy?.organizationId,
                vendorId: req?.communicationPolicy?.vendorId,
                itemTypeId: req?.communicationPolicy?.itemTypeId,
                protocol: req?.communicationPolicy?.protocol,
                topic: messagingPolicy.topic,
                isTopicUnique: messagingPolicy.isTopicUnique,
                commandType: messagingPolicy.commandType,
                messageType: messagingPolicy.messageType,
                qos: messagingPolicy.QOS,
            },
        });
        res.status(200).json({
            data: { messagingPolicy: messagingPolicy },
            message: "MessagingPolicy Retrieved Successfully",
            cache: true,
        });
    }
    catch (err) {
        next(err);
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
 * @name PATCH /api/communicationPolicy/update/one/:communicationPolicyId/:messagingPolicyId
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
            let updatedMessagingPolicy = await (0, ctrl_communicationPolicy_1.handleMessagingPolicyUpdate)(req.messagingPolicy, req.communicationPolicy, req.body);
            await (0, services_1.srvcRevisionCreate)({
                data: {
                    documentId: updatedMessagingPolicy.id,
                    newDocument: updatedMessagingPolicy,
                    oldDocument: req.messagingPolicy,
                    requestedUpdate: req.body,
                    documentName: "MESSAGINGPOLICY",
                    accountId: req.account?.id,
                },
            });
            let messagingPolicy = { ...updatedMessagingPolicy, Parameters: undefined };
            res.status(200).json({
                data: { messagingPolicy },
                message: "MessagingPolicy Updated Successfully",
                cache: true,
            });
        }
    }
    catch (err) {
        next(err);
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
 * @name DELETE /api/communicationPolicy/delete/one/:communicationPolicyId/:messagingPolicyId
 *
 * @return {MessagingPolicy} - Express Response of object includes Messaging Policy for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */
router.delete("/delete/one/:communicationPolicyId/:messagingPolicyId", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_communicationPolicy_1.validateMessagingPolicyDelete)())], async (req, res, next) => {
    try {
        let deletedMessagingPolicy = await (0, ctrl_communicationPolicy_1.handleMessagingPolicyDelete)(req.messagingPolicy);
        let messagingPolicy = { ...deletedMessagingPolicy, Parameters: undefined };
        res.status(200).json({ data: messagingPolicy, message: "MessagingPolicy Deleted Successfully" });
    }
    catch (err) {
        next(err);
    }
});
/**
 * This is a router which is used to perform a create operation on Messaging Policy and return it in response.
 *
 * :communicationPolicyId should be replaced with the Id of the Communication Policy.
 *
 * @function
 * @name POST /api/communicationPolicy/create/one/:communicationPolicyId/messagingPolicy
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
            sessionConfig = await (0, ctrl_communicationPolicy_1.handleSessionConfigCreate)(req.body);
            res.status(200).json({
                data: { communicationPolicy: req.communicationPolicy, sessionConfig },
                message: "Session Config Created Successfully",
            });
        }
        else {
            throw new errorHandler_1.ServerError("Could not find the specified CommunicationPolicy. Check your url parameters.", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
        }
    }
    catch (err) {
        next(err);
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
 * @name GET /api/communicationPolicy/read/one/:communicationPolicyId/:messagingPolicyId
 *
 * @return {MessagingPolicy} - Express Response of object includes Messaging Policy for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */
router.get("/read/one/:communicationPolicyId/sessionConfig/:sessionConfigId", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_communicationPolicy_1.validateSessionConfigRead)())], async (req, res, next) => {
    try {
        serverLogger_1.serverLogger.info("Session Successfully Generated: " + req?.sessionConfig?.id, {
            documentId: req?.sessionConfig?.id,
            documentType: "DEVICE_SESSION_CONFIG",
            operation: "CREATE",
        });
        res.status(200).json({
            data: { sessionConfig: req.sessionConfig },
            message: "SessionConfig Retrieved Successfully",
            cache: true,
        });
    }
    catch (err) {
        next(err);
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
 * @name DELETE /api/communicationPolicy/delete/one/:communicationPolicyId/:messagingPolicyId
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
        next(err);
    }
});
/*
 * Protected Many Operation Routes
 */
/**
 * This is a router which is used to perform a create operation on multiple Communication Policies and return array of Communication Policy and Messaging Policies in response.
 *
 * @function
 * @name POST /api/communicationPolicy/create/many
 *
 * @property {object[]} data - The array of communication policy input object.
 * @property {string} data[].name - The name of the communication policy. Must be a non-empty string.
 * @property {string} data[].protocol - The communication protocol. Must be a non-empty string and one of the valid protocol types.
 * @property {string} data[].itemTypeId - The ID of the associated item type. Must be a non-empty string.
 * @property {boolean | undefined} [data[].isFirmwareControlled] - (Optional) Indicates whether firmware is controlled. Must be a boolean value (optional).
 * @property {string} data[].messageStructure - The message structure of communication Policy. Must be a non-empty string.
 * @property {string} data[].confMessageStructure - The confirmation message structure of communication Policy. Must be a non-empty string.
 * @property {string} [data[].defaultConfMessage] - (Optional) The default confirmation message structure of communication Policy.
 * @property {string} [data[].messageFormat] - (Optional) The message format of communication Policy.
 *
 * @return {communicationPolicyAndBaseMessagingPoliciesResult[]} - Express Response array of objects includes Communication Policy and Messaging Policies for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */
router.post("/create/many", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_communicationPolicy_1.validateCommunicationPoliciesCreateMany)())], async (req, res, next) => {
    try {
        if (req.body.data.length > 10) {
            throw new errorHandler_1.ServerError("Max Limit Breach: No More than 10 Documents can be created at one time.", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
        }
        if (!req.organization)
            throw new errorHandler_1.ServerError("Could not find Organization. Invalid Read operation", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
        let resp = await (0, ctrl_communicationPolicy_1.handleCommunicationPolicyCreateMany)(req.body.data, req.organization.id);
        const response = resp.filter((res) => res.status === "fulfilled");
        if (!response)
            throw new errorHandler_1.ServerError("No CommunicationPolicies were created, something went wrong.", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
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
        next(err);
    }
});
/**
 * This is a router which is used to perform a read operation on multiple Communication Policies and return Communication Policies in response.
 *
 *
 * @function
 * @name POST /api/communicationPolicy/read/many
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
        serverLogger_1.serverLogger.info("CommunicationPolicies Successfully Retrieved", {
            documentType: "COMMUNICATION_POLICY",
            operation: "READMANY",
            context: {
                query: JSON.stringify({
                    where: { ...req.body.where },
                    select: req.body.select,
                    orderBy: req.body.orderBy,
                    skip: req.body.skip,
                    take: req.body.take,
                }),
            },
        });
        res.status(200).json({ data: communicationPolicies, message: "CommunicationPolicies Read Successfully" });
    }
    catch (err) {
        next(err);
    }
});
/**
 * This is a router which is used to perform a update operation on multiple Communication Policies and return Communication Policies in response.
 *
 * @function
 * @name PATCH /api/communicationPolicy/update/many
 *
 * @property {object[]} data - The array of communication policy input object.
 * @property {string} data[].id - The Id of the communication policy. Must be a non-empty string.
 * @property {string} [data[].name] - The name of the communication policy. Must be a non-empty string.
 * @property {string} [data[].protocol] - The communication protocol. Must be a non-empty string and one of the valid protocol types.
 * @property {string} [data[].itemTypeId] - The ID of the associated item type. Must be a non-empty string.
 * @property {boolean | undefined} [data[].isFirmwareControlled] - (Optional) Indicates whether firmware is controlled. Must be a boolean value (optional).
 * @property {string} [data[].messageStructure] - (Optional) The message structure of communication Policy.
 * @property {string} [data[].confMessageStructure] - (Optional) The confirmation message structure of communication Policy.
 * @property {string} [data[].defaultConfMessage] - (Optional) The default confirmation message structure of communication Policy.
 * @property {string} [data[].messageFormat] - (Optional) The message format of communication Policy.
 *
 * @return {CommunicationPolicy[]} - Express Response array of objects includes Communication Policies for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */
router.patch("/update/many", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_communicationPolicy_1.validateCommunicationPoliciesUpdateMany)())], async (req, res, next) => {
    try {
        let documentStore = [];
        let communicationPolicies = (await Promise.allSettled(req.body.data.map(async (e) => {
            try {
                let communicationPolicy = await (0, services_1.srvcCommunicationPolicyReadById)(e.id);
                if (!communicationPolicy)
                    throw new errorHandler_1.ServerError("Could not find the specified CommunicationPolicy. Check your url parameters.", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
                let updatedCommunicationPolicy = await (0, ctrl_communicationPolicy_1.handleCommunicationPolicyUpdate)(communicationPolicy, e);
                documentStore.push({
                    documentId: updatedCommunicationPolicy.id,
                    newDocument: updatedCommunicationPolicy,
                    oldDocument: communicationPolicy,
                    requestedUpdate: e,
                    documentName: "COMMUNICATION_POLICY",
                    accountId: req.account?.id,
                });
                return updatedCommunicationPolicy;
            }
            catch (err) {
                (0, errorHandler_1.handleError)({ err, shouldLog: true, shouldThrow: true });
            }
        }))).map((communicationPolicy) => {
            if (communicationPolicy.status === "rejected" && communicationPolicy.reason) {
                communicationPolicy.reason = { message: communicationPolicy.reason.message, stack: communicationPolicy.reason.stack };
            }
            return communicationPolicy;
        });
        // await srvcRevisionCreateMany({ data: documentStore });
        res.status(200).json({ data: communicationPolicies, message: "CommunicationPolicies Updated Successfully" });
    }
    catch (err) {
        next(err);
    }
});
/**
 * This is a router which is used to perform a delete operation on multiple Communication Policies and return Communication Policies in response.
 *
 * @function
 * @name DELETE /api/communicationPolicy/delete/many
 *
 * @property {string[]} ids - Array of Communication Policy Ids to be deleted.
 *
 * @return {CommunicationPolicy[]} - Express Response array of objects includes Communication Policy for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */
router.delete("/delete/many", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_communicationPolicy_1.validateCommunicationPoliciesDeleteMany)())], async (req, res, next) => {
    try {
        let communicationPolicies = await (0, services_1.srvcCommunicationPolicyReadManyById)(req.body.data.ids);
        if (communicationPolicies && communicationPolicies.length > 0) {
            communicationPolicies.map((e) => {
                if (e && e.Items.length !== 0) {
                    throw new errorHandler_1.ServerError(`Communication Policy: ${e.name} has Dependencies that need to be removed before it can be deleted. Delete or update the Items associated with this Communication Policy.`, errorHandler_1.ErrorCodes.FAILED_TO_DELETE_DOCUMENT);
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
            serverLogger_1.serverLogger.info("CommunicationPolicies Successfully Deleted", {
                documentIds: req.body.data.ids,
                documentType: "COMMUNICATION_POLICY",
                operation: "DELETEMANY",
            });
        }
        res.status(200).json({ data: communicationPolicies, message: "CommunicationPolicies Deleted Successfully" });
    }
    catch (err) {
        next(err);
    }
});
/**
 * This is a router which is used to perform a create operation on multiple Messaging Policies and return all Messaging Policies in response.
 *
 * :communicationPolicyId should be replaced with the Id of the Communication Policy.
 *
 * @function
 * @name POST /api/communicationPolicy/create/many/:communicationPolicyId/messagingPolicy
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
            throw new errorHandler_1.ServerError("Max Limit Breach: No More than 20 Documents can be created at one time.", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
        }
        if (!req.communicationPolicy) {
            throw new errorHandler_1.ServerError("Invalid Communication Policy was sent!", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
        }
        let messagingPolicies = await (0, ctrl_communicationPolicy_1.handleMessagingPolicyCreateMany)(req.communicationPolicy, req.body.data);
        res.status(200).json({
            data: { messagingPolicies },
            message: "MessagingPolicy Created Successfully",
        });
    }
    catch (err) {
        next(err);
    }
});
/**
 * This is a router which is used to perform a update operation on multiple Messaging Policies and return all Messaging Policies in response.
 *
 * :communicationPolicyId should be replaced with the Id of the Communication Policy.
 *
 * @function
 * @name PATCH /api/communicationPolicy/update/many/:communicationPolicyId/messagingPolicy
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
            try {
                if (req.communicationPolicy) {
                    let messagingPolicy = await (0, services_1.srvcMessagingPolicyReadById)(e.id);
                    if (!messagingPolicy)
                        throw new errorHandler_1.ServerError("Could not find the specified MessagingPolicy. Check your url parameters.", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
                    let updatedMessagingPolicy = await (0, ctrl_communicationPolicy_1.handleMessagingPolicyUpdate)(messagingPolicy, req.communicationPolicy, e);
                    documentStore.push({
                        documentId: updatedMessagingPolicy.id,
                        newDocument: updatedMessagingPolicy,
                        oldDocument: messagingPolicy,
                        requestedUpdate: e,
                        documentName: "MESSAGING_POLICY",
                        accountId: req.account?.id,
                    });
                    return updatedMessagingPolicy;
                }
            }
            catch (err) {
                (0, errorHandler_1.handleError)({ err, shouldLog: true, shouldThrow: true });
            }
        }))).map((messagingPolicy) => {
            if (messagingPolicy.status === "rejected" && messagingPolicy.reason) {
                messagingPolicy.reason = { message: messagingPolicy.reason.message, stack: messagingPolicy.reason.stack };
            }
            return messagingPolicy;
        });
        await (0, services_1.srvcRevisionCreateMany)({ data: documentStore });
        res.status(200).json({ data: messagingPolicies, message: "MessagingPolicies Updated Successfully" });
    }
    catch (err) {
        next(err);
    }
});
/**
 * This is a router which is used to perform a delete operation on multiple Messaging Policies and return Messaging Policies in response.
 *
 * :communicationPolicyId should be replaced with the Id of the Communication Policy.
 *
 * @function
 * @name DELETE /api/communicationPolicy/delete/many/:communicationPolicyId/messagingPolicy
 *
 * @property {string[]} ids - Array of Messaging Policy Ids to be deleted.
 *
 * @return {MessagingPolicy[]} - Express Response array of objects includes Messaging Policy for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */
router.delete("/delete/many/:communicationPolicyId/messagingPolicy", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_communicationPolicy_1.validateMessagingPoliciesDeleteMany)())], async (req, res, next) => {
    try {
        let messagingPolicies = await (0, services_1.srvcMessagingPolicyReadManyById)(req.body.data.ids);
        let result = [];
        let response = [];
        if (messagingPolicies && messagingPolicies.length > 0) {
            response = await Promise.allSettled(messagingPolicies.map((e) => {
                try {
                    if (e) {
                        (0, ctrl_communicationPolicy_1.handleMessagingPolicyDelete)(e);
                        result.push(e);
                    }
                }
                catch (err) {
                    (0, errorHandler_1.handleError)({ err, shouldLog: true, shouldThrow: true });
                }
            }));
        }
        res.status(200).json({ data: result, message: "MessagingPolicies Deleted Successfully" });
    }
    catch (err) {
        next(err);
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
            throw new errorHandler_1.ServerError("Could not find the specified CommunicationPolicy. Check your url parameters.", errorHandler_1.ErrorCodes.FAILED_TO_READ_DOCUMENT);
        else {
            req.communicationPolicy = communicationPolicy;
            next();
        }
    }
    catch (err) {
        next(err);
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
            throw new errorHandler_1.ServerError("Could not find the specified MessagingPolicy. Check your url parameters.", errorHandler_1.ErrorCodes.FAILED_TO_READ_DOCUMENT);
        if (messagingPolicy.communicationPolicyId !== req.communicationPolicy?.id)
            throw new errorHandler_1.ServerError("MessagingPolicy does not belongs to the provided CommunicationPolicy. Check your url parameters.", errorHandler_1.ErrorCodes.FAILED_TO_READ_DOCUMENT);
        else {
            req.messagingPolicy = messagingPolicy;
            next();
        }
    }
    catch (err) {
        next(err);
    }
});
router.param("sessionConfigId", async (req, res, next) => {
    try {
        let sessionConfig = await (0, services_1.srvcDeviceSessionConfigReadById)(req.params.sessionConfigId);
        if (!sessionConfig)
            throw new errorHandler_1.ServerError("Could not find the specified sessionConfig. Check your url parameters.", errorHandler_1.ErrorCodes.FAILED_TO_READ_DOCUMENT);
        else {
            req.sessionConfig = sessionConfig;
            next();
        }
    }
    catch (err) {
        next(err);
    }
});
exports.default = router;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoicnRyLWNvbW11bmljYXRpb25Qb2xpY3kuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvcm91dGVzL2FwaS9ydHItY29tbXVuaWNhdGlvblBvbGljeS50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiO0FBQUE7O0dBRUc7Ozs7O0FBRUgsc0RBQW1FO0FBQ25FLDZGQVV3RDtBQUN4RCxrREFjNkI7QUFDN0Isd0dBbUJvRTtBQUVwRSxzRkFBcUU7QUFDckUsMERBQXlEO0FBQ3pELDBFQUF5RTtBQUN6RSx1RUFBNEY7QUFDNUYsdUVBQW9FO0FBRXBFLE1BQU0sTUFBTSxHQUFHLGlCQUFPLENBQUMsTUFBTSxDQUFDLEVBQUUsV0FBVyxFQUFFLElBQUksRUFBRSxDQUFDLENBQUM7QUFFckQ7O0dBRUc7QUFFSDs7OztHQUlHO0FBRUg7Ozs7Ozs7Ozs7Ozs7Ozs7OztHQWtCRztBQUVILE1BQU0sQ0FBQyxJQUFJLENBQ1YsYUFBYSxFQUNiLENBQUMsaUJBQWMsRUFBRSxJQUFBLHVDQUFtQixFQUFDLElBQUEsMkRBQWlDLEdBQUUsQ0FBQyxDQUFDLEVBQzFFLEtBQUssRUFBRSxHQUFZLEVBQUUsR0FBYSxFQUFFLElBQWtCLEVBQUUsRUFBRTtJQUN6RCxJQUFJLENBQUM7UUFDSixJQUFJLENBQUMsR0FBRyxDQUFDLFlBQVk7WUFBRSxNQUFNLElBQUksMEJBQVcsQ0FBQyxxREFBcUQsRUFBRSx5QkFBVSxDQUFDLHlCQUF5QixDQUFDLENBQUM7UUFDMUksSUFBSSxFQUFFLG1CQUFtQixFQUFFLHFCQUFxQixFQUFFLFFBQVEsRUFBRSxHQUFHLE1BQU0sSUFBQSwwREFBK0IsRUFBQyxHQUFHLENBQUMsSUFBSSxFQUFFLEdBQUcsQ0FBQyxZQUFZLENBQUMsRUFBRSxDQUFDLENBQUM7UUFDcEksSUFBSSxHQUFHLENBQUMsWUFBWSxJQUFJLG1CQUFtQixJQUFJLFFBQVEsRUFBRSxDQUFDO1lBQ3pELE1BQU0sSUFBQSxvREFBeUMsRUFBQyxHQUFHLENBQUMsWUFBWSxDQUFDLENBQUM7WUFDbEUsTUFBTSxJQUFBLDhDQUFtQyxFQUFDLG1CQUFtQixDQUFDLFFBQVEsQ0FBQyxDQUFDO1FBQ3pFLENBQUM7UUFDRCxHQUFHLENBQUMsTUFBTSxDQUFDLEdBQUcsQ0FBQyxDQUFDLElBQUksQ0FBQyxFQUFFLElBQUksRUFBRSxFQUFFLG1CQUFtQixFQUFFLEVBQUUsT0FBTyxFQUFFLDJDQUEyQyxFQUFFLENBQUMsQ0FBQztJQUMvRyxDQUFDO0lBQUMsT0FBTyxHQUFHLEVBQUUsQ0FBQztRQUNkLElBQUksQ0FBQyxHQUFHLENBQUMsQ0FBQztJQUNYLENBQUM7QUFDRixDQUFDLENBQ0QsQ0FBQztBQUVGOzs7Ozs7Ozs7OztHQVdHO0FBRUgsTUFBTSxDQUFDLEdBQUcsQ0FDVCxrQ0FBa0MsRUFDbEMsQ0FBQyxpQkFBYyxFQUFFLElBQUEsdUNBQW1CLEVBQUMsSUFBQSx5REFBK0IsR0FBRSxDQUFDLENBQUMsRUFDeEUsS0FBSyxFQUFFLEdBQVksRUFBRSxHQUFhLEVBQUUsSUFBa0IsRUFBRSxFQUFFO0lBQ3pELElBQUksQ0FBQztRQUNKLDJCQUFZLENBQUMsSUFBSSxDQUFDLDRDQUE0QyxFQUFFO1lBQy9ELFVBQVUsRUFBRSxHQUFHLEVBQUUsbUJBQW1CLEVBQUUsRUFBRTtZQUN4QyxZQUFZLEVBQUUsR0FBRyxFQUFFLG1CQUFtQixFQUFFLElBQUk7WUFDNUMsWUFBWSxFQUFFLHNCQUFzQjtZQUNwQyxTQUFTLEVBQUUsTUFBTTtZQUNqQixHQUFHLEVBQUU7Z0JBQ0osY0FBYyxFQUFFLEdBQUcsRUFBRSxtQkFBbUIsRUFBRSxjQUFjO2dCQUN4RCxRQUFRLEVBQUUsR0FBRyxFQUFFLG1CQUFtQixFQUFFLFFBQVE7Z0JBQzVDLFVBQVUsRUFBRSxHQUFHLEVBQUUsbUJBQW1CLEVBQUUsVUFBVTtnQkFDaEQsUUFBUSxFQUFFLEdBQUcsRUFBRSxtQkFBbUIsRUFBRSxRQUFRO2dCQUM1QyxPQUFPLEVBQUUsR0FBRyxFQUFFLG1CQUFtQixFQUFFLE9BQU87Z0JBQzFDLGFBQWEsRUFBRSxHQUFHLEVBQUUsbUJBQW1CLEVBQUUsYUFBYTthQUN0RDtTQUNELENBQUMsQ0FBQztRQUNILEdBQUcsQ0FBQyxNQUFNLENBQUMsR0FBRyxDQUFDLENBQUMsSUFBSSxDQUFDLEVBQUUsSUFBSSxFQUFFLEdBQUcsQ0FBQyxtQkFBbUIsRUFBRSxPQUFPLEVBQUUsNkNBQTZDLEVBQUUsQ0FBQyxDQUFDO0lBQ2pILENBQUM7SUFBQyxPQUFPLEdBQUcsRUFBRSxDQUFDO1FBQ2QsSUFBSSxDQUFDLEdBQUcsQ0FBQyxDQUFDO0lBQ1gsQ0FBQztBQUNGLENBQUMsQ0FDRCxDQUFDO0FBRUY7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0dBb0JHO0FBRUgsTUFBTSxDQUFDLEtBQUssQ0FDWCxvQ0FBb0MsRUFDcEMsQ0FBQyxpQkFBYyxFQUFFLElBQUEsdUNBQW1CLEVBQUMsSUFBQSwyREFBaUMsR0FBRSxDQUFDLENBQUMsRUFDMUUsS0FBSyxFQUFFLEdBQVksRUFBRSxHQUFhLEVBQUUsSUFBa0IsRUFBRSxFQUFFO0lBQ3pELElBQUksQ0FBQztRQUNKLElBQUksR0FBRyxDQUFDLG1CQUFtQixFQUFFLENBQUM7WUFDN0IsSUFBSSxtQkFBbUIsR0FBRyxNQUFNLElBQUEsMERBQStCLEVBQUMsR0FBRyxDQUFDLG1CQUFtQixFQUFFLEdBQUcsQ0FBQyxJQUFJLENBQUMsQ0FBQztZQUNuRyxNQUFNLElBQUEsNkJBQWtCLEVBQUM7Z0JBQ3hCLElBQUksRUFBRTtvQkFDTCxVQUFVLEVBQUUsbUJBQW1CLENBQUMsRUFBRTtvQkFDbEMsV0FBVyxFQUFFLG1CQUFtQjtvQkFDaEMsV0FBVyxFQUFFLEdBQUcsQ0FBQyxtQkFBbUI7b0JBQ3BDLGVBQWUsRUFBRSxHQUFHLENBQUMsSUFBSTtvQkFDekIsWUFBWSxFQUFFLHFCQUFxQjtvQkFDbkMsU0FBUyxFQUFFLEdBQUcsQ0FBQyxPQUFPLEVBQUUsRUFBRTtpQkFDMUI7YUFDRCxDQUFDLENBQUM7WUFDSCxHQUFHLENBQUMsTUFBTSxDQUFDLEdBQUcsQ0FBQyxDQUFDLElBQUksQ0FBQyxFQUFFLElBQUksRUFBRSxtQkFBbUIsRUFBRSxPQUFPLEVBQUUsMkNBQTJDLEVBQUUsQ0FBQyxDQUFDO1FBQzNHLENBQUM7YUFBTSxDQUFDO1lBQ1AsTUFBTSxJQUFJLDBCQUFXLENBQ3BCLDhFQUE4RSxFQUM5RSx5QkFBVSxDQUFDLHlCQUF5QixDQUNwQyxDQUFDO1FBQ0gsQ0FBQztJQUNGLENBQUM7SUFBQyxPQUFPLEdBQUcsRUFBRSxDQUFDO1FBQ2QsSUFBSSxDQUFDLEdBQUcsQ0FBQyxDQUFDO0lBQ1gsQ0FBQztBQUNGLENBQUMsQ0FDRCxDQUFDO0FBRUY7O0dBRUc7QUFFSDs7Ozs7Ozs7Ozs7R0FXRztBQUVILE1BQU0sQ0FBQyxNQUFNLENBQ1osb0NBQW9DLEVBQ3BDLENBQUMsaUJBQWMsRUFBRSxJQUFBLHVDQUFtQixFQUFDLElBQUEsMkRBQWlDLEdBQUUsQ0FBQyxDQUFDLEVBQzFFLEtBQUssRUFBRSxHQUFZLEVBQUUsR0FBYSxFQUFFLElBQWtCLEVBQUUsRUFBRTtJQUN6RCxJQUFJLENBQUM7UUFDSixJQUFJLEdBQUcsQ0FBQyxtQkFBbUIsRUFBRSxLQUFLLENBQUMsTUFBTSxLQUFLLENBQUMsRUFBRSxDQUFDO1lBQ2pELE1BQU0sSUFBSSwwQkFBVyxDQUNwQixvS0FBb0ssRUFDcEsseUJBQVUsQ0FBQyx5QkFBeUIsQ0FDcEMsQ0FBQztRQUNILENBQUM7UUFDRCxJQUFJLG1CQUFtQixHQUFHLE1BQU0sSUFBQSx3Q0FBNkIsRUFBQztZQUM3RCxLQUFLLEVBQUUsRUFBRSxFQUFFLEVBQUUsR0FBRyxDQUFDLG1CQUFtQixFQUFFLEVBQUUsRUFBRTtTQUMxQyxDQUFDLENBQUM7UUFDSCxJQUFJLEdBQUcsQ0FBQyxtQkFBbUIsQ0FBQyxVQUFVLElBQUksbUJBQW1CLElBQUksR0FBRyxDQUFDLFlBQVksRUFBRSxDQUFDO1lBQ25GLE1BQU0sSUFBQSxvREFBeUMsRUFBQyxHQUFHLENBQUMsWUFBWSxDQUFDLENBQUM7WUFDbEUsTUFBTSxJQUFBLDhDQUFtQyxFQUFDLEdBQUcsQ0FBQyxtQkFBbUIsQ0FBQyxRQUFRLENBQUMsQ0FBQztRQUM3RSxDQUFDO1FBQ0QsMkJBQVksQ0FBQyxJQUFJLENBQUMsMENBQTBDLEVBQUU7WUFDN0QsVUFBVSxFQUFFLG1CQUFtQixFQUFFLEVBQUU7WUFDbkMsWUFBWSxFQUFFLG1CQUFtQixFQUFFLElBQUk7WUFDdkMsWUFBWSxFQUFFLHNCQUFzQjtZQUNwQyxTQUFTLEVBQUUsUUFBUTtZQUNuQixHQUFHLEVBQUU7Z0JBQ0osY0FBYyxFQUFFLG1CQUFtQixFQUFFLGNBQWM7Z0JBQ25ELFFBQVEsRUFBRSxtQkFBbUIsRUFBRSxRQUFRO2dCQUN2QyxVQUFVLEVBQUUsbUJBQW1CLEVBQUUsVUFBVTtnQkFDM0MsUUFBUSxFQUFFLG1CQUFtQixFQUFFLFFBQVE7Z0JBQ3ZDLE9BQU8sRUFBRSxtQkFBbUIsRUFBRSxPQUFPO2dCQUNyQyxhQUFhLEVBQUUsbUJBQW1CLEVBQUUsYUFBYTthQUNqRDtTQUNELENBQUMsQ0FBQztRQUNILEdBQUcsQ0FBQyxNQUFNLENBQUMsR0FBRyxDQUFDLENBQUMsSUFBSSxDQUFDLEVBQUUsSUFBSSxFQUFFLG1CQUFtQixFQUFFLE9BQU8sRUFBRSwyQ0FBMkMsRUFBRSxDQUFDLENBQUM7SUFDM0csQ0FBQztJQUFDLE9BQU8sR0FBRyxFQUFFLENBQUM7UUFDZCxJQUFJLENBQUMsR0FBRyxDQUFDLENBQUM7SUFDWCxDQUFDO0FBQ0YsQ0FBQyxDQUNELENBQUM7QUFFRjs7R0FFRztBQUVIOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7R0EyQkc7QUFFSCxNQUFNLENBQUMsSUFBSSxDQUNWLG9EQUFvRCxFQUNwRCxDQUFDLGlCQUFjLEVBQUUsSUFBQSx1Q0FBbUIsRUFBQyxJQUFBLHVEQUE2QixHQUFFLENBQUMsQ0FBQyxFQUN0RSxLQUFLLEVBQUUsR0FBWSxFQUFFLEdBQWEsRUFBRSxJQUFrQixFQUFFLEVBQUU7SUFDekQsSUFBSSxDQUFDO1FBQ0osSUFBSSxlQUFlLENBQUM7UUFDcEIsSUFBSSxHQUFHLENBQUMsbUJBQW1CLEVBQUUsQ0FBQztZQUM3QixlQUFlLEdBQUcsTUFBTSxJQUFBLHNEQUEyQixFQUFDLEdBQUcsQ0FBQyxtQkFBbUIsRUFBRSxHQUFHLENBQUMsSUFBSSxDQUFDLENBQUM7WUFDdkYsZUFBZSxHQUFHLEVBQUUsR0FBRyxlQUFlLEVBQUUsVUFBVSxFQUFFLFNBQVMsRUFBRSxDQUFDO1lBQ2hFLEdBQUcsQ0FBQyxNQUFNLENBQUMsR0FBRyxDQUFDLENBQUMsSUFBSSxDQUFDO2dCQUNwQixJQUFJLEVBQUUsRUFBRSxlQUFlLEVBQUU7Z0JBQ3pCLE9BQU8sRUFBRSxzQ0FBc0M7YUFDL0MsQ0FBQyxDQUFDO1FBQ0osQ0FBQzthQUFNLENBQUM7WUFDUCxNQUFNLElBQUksMEJBQVcsQ0FDcEIsOEVBQThFLEVBQzlFLHlCQUFVLENBQUMseUJBQXlCLENBQ3BDLENBQUM7UUFDSCxDQUFDO0lBQ0YsQ0FBQztJQUFDLE9BQU8sR0FBRyxFQUFFLENBQUM7UUFDZCxJQUFJLENBQUMsR0FBRyxDQUFDLENBQUM7SUFDWCxDQUFDO0FBQ0YsQ0FBQyxDQUNELENBQUM7QUFFRjs7Ozs7Ozs7Ozs7OztHQWFHO0FBRUgsTUFBTSxDQUFDLEdBQUcsQ0FDVCxxREFBcUQsRUFDckQsQ0FBQyxpQkFBYyxFQUFFLElBQUEsdUNBQW1CLEVBQUMsSUFBQSxxREFBMkIsR0FBRSxDQUFDLENBQUMsRUFDcEUsS0FBSyxFQUFFLEdBQVksRUFBRSxHQUFhLEVBQUUsSUFBa0IsRUFBRSxFQUFFO0lBQ3pELElBQUksQ0FBQztRQUNKLElBQUksZUFBZSxHQUFHLEVBQUUsR0FBRyxHQUFHLENBQUMsZUFBZSxFQUFFLFVBQVUsRUFBRSxTQUFTLEVBQUUsQ0FBQztRQUN4RSwyQkFBWSxDQUFDLElBQUksQ0FBQywyQ0FBMkMsR0FBRyxlQUFlLENBQUMsRUFBRSxFQUFFO1lBQ25GLFVBQVUsRUFBRSxlQUFlLENBQUMsRUFBRTtZQUM5QixZQUFZLEVBQUUsZUFBZSxDQUFDLEtBQUs7WUFDbkMsWUFBWSxFQUFFLGtCQUFrQjtZQUNoQyxTQUFTLEVBQUUsTUFBTTtZQUNqQixHQUFHLEVBQUU7Z0JBQ0osY0FBYyxFQUFFLEdBQUcsRUFBRSxtQkFBbUIsRUFBRSxjQUFjO2dCQUN4RCxRQUFRLEVBQUUsR0FBRyxFQUFFLG1CQUFtQixFQUFFLFFBQVE7Z0JBQzVDLFVBQVUsRUFBRSxHQUFHLEVBQUUsbUJBQW1CLEVBQUUsVUFBVTtnQkFDaEQsUUFBUSxFQUFFLEdBQUcsRUFBRSxtQkFBbUIsRUFBRSxRQUFRO2dCQUM1QyxLQUFLLEVBQUUsZUFBZSxDQUFDLEtBQUs7Z0JBQzVCLGFBQWEsRUFBRSxlQUFlLENBQUMsYUFBYTtnQkFDNUMsV0FBVyxFQUFFLGVBQWUsQ0FBQyxXQUFXO2dCQUN4QyxXQUFXLEVBQUUsZUFBZSxDQUFDLFdBQVc7Z0JBQ3hDLEdBQUcsRUFBRSxlQUFlLENBQUMsR0FBRzthQUN4QjtTQUNELENBQUMsQ0FBQztRQUNILEdBQUcsQ0FBQyxNQUFNLENBQUMsR0FBRyxDQUFDLENBQUMsSUFBSSxDQUFDO1lBQ3BCLElBQUksRUFBRSxFQUFFLGVBQWUsRUFBRSxlQUFlLEVBQUU7WUFDMUMsT0FBTyxFQUFFLHdDQUF3QztZQUNqRCxLQUFLLEVBQUUsSUFBSTtTQUNYLENBQUMsQ0FBQztJQUNKLENBQUM7SUFBQyxPQUFPLEdBQUcsRUFBRSxDQUFDO1FBQ2QsSUFBSSxDQUFDLEdBQUcsQ0FBQyxDQUFDO0lBQ1gsQ0FBQztBQUNGLENBQUMsQ0FDRCxDQUFDO0FBRUY7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0dBNkJHO0FBRUgsTUFBTSxDQUFDLEtBQUssQ0FDWCx1REFBdUQsRUFDdkQsQ0FBQyxpQkFBYyxFQUFFLElBQUEsdUNBQW1CLEVBQUMsSUFBQSx1REFBNkIsR0FBRSxDQUFDLENBQUMsRUFDdEUsS0FBSyxFQUFFLEdBQVksRUFBRSxHQUFhLEVBQUUsSUFBa0IsRUFBRSxFQUFFO0lBQ3pELElBQUksQ0FBQztRQUNKLElBQUksR0FBRyxDQUFDLG1CQUFtQixJQUFJLEdBQUcsQ0FBQyxlQUFlLEVBQUUsQ0FBQztZQUNwRCxJQUFJLHNCQUFzQixHQUFHLE1BQU0sSUFBQSxzREFBMkIsRUFBQyxHQUFHLENBQUMsZUFBZ0IsRUFBRSxHQUFHLENBQUMsbUJBQW1CLEVBQUUsR0FBRyxDQUFDLElBQUksQ0FBQyxDQUFDO1lBQ3hILE1BQU0sSUFBQSw2QkFBa0IsRUFBQztnQkFDeEIsSUFBSSxFQUFFO29CQUNMLFVBQVUsRUFBRSxzQkFBc0IsQ0FBQyxFQUFFO29CQUNyQyxXQUFXLEVBQUUsc0JBQXNCO29CQUNuQyxXQUFXLEVBQUUsR0FBRyxDQUFDLGVBQWU7b0JBQ2hDLGVBQWUsRUFBRSxHQUFHLENBQUMsSUFBSTtvQkFDekIsWUFBWSxFQUFFLGlCQUFpQjtvQkFDL0IsU0FBUyxFQUFFLEdBQUcsQ0FBQyxPQUFPLEVBQUUsRUFBRTtpQkFDMUI7YUFDRCxDQUFDLENBQUM7WUFDSCxJQUFJLGVBQWUsR0FBRyxFQUFFLEdBQUcsc0JBQXNCLEVBQUUsVUFBVSxFQUFFLFNBQVMsRUFBRSxDQUFDO1lBQzNFLEdBQUcsQ0FBQyxNQUFNLENBQUMsR0FBRyxDQUFDLENBQUMsSUFBSSxDQUFDO2dCQUNwQixJQUFJLEVBQUUsRUFBRSxlQUFlLEVBQUU7Z0JBQ3pCLE9BQU8sRUFBRSxzQ0FBc0M7Z0JBQy9DLEtBQUssRUFBRSxJQUFJO2FBQ1gsQ0FBQyxDQUFDO1FBQ0osQ0FBQztJQUNGLENBQUM7SUFBQyxPQUFPLEdBQUcsRUFBRSxDQUFDO1FBQ2QsSUFBSSxDQUFDLEdBQUcsQ0FBQyxDQUFDO0lBQ1gsQ0FBQztBQUNGLENBQUMsQ0FDRCxDQUFDO0FBRUY7Ozs7Ozs7Ozs7Ozs7R0FhRztBQUNILE1BQU0sQ0FBQyxNQUFNLENBQ1osdURBQXVELEVBQ3ZELENBQUMsaUJBQWMsRUFBRSxJQUFBLHVDQUFtQixFQUFDLElBQUEsdURBQTZCLEdBQUUsQ0FBQyxDQUFDLEVBQ3RFLEtBQUssRUFBRSxHQUFZLEVBQUUsR0FBYSxFQUFFLElBQWtCLEVBQUUsRUFBRTtJQUN6RCxJQUFJLENBQUM7UUFDSixJQUFJLHNCQUFzQixHQUFHLE1BQU0sSUFBQSxzREFBMkIsRUFBQyxHQUFHLENBQUMsZUFBZ0IsQ0FBQyxDQUFDO1FBQ3JGLElBQUksZUFBZSxHQUFHLEVBQUUsR0FBRyxzQkFBc0IsRUFBRSxVQUFVLEVBQUUsU0FBUyxFQUFFLENBQUM7UUFDM0UsR0FBRyxDQUFDLE1BQU0sQ0FBQyxHQUFHLENBQUMsQ0FBQyxJQUFJLENBQUMsRUFBRSxJQUFJLEVBQUUsZUFBZSxFQUFFLE9BQU8sRUFBRSxzQ0FBc0MsRUFBRSxDQUFDLENBQUM7SUFDbEcsQ0FBQztJQUFDLE9BQU8sR0FBRyxFQUFFLENBQUM7UUFDZCxJQUFJLENBQUMsR0FBRyxDQUFDLENBQUM7SUFDWCxDQUFDO0FBQ0YsQ0FBQyxDQUNELENBQUM7QUFFRjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0dBMkJHO0FBRUgsTUFBTSxDQUFDLElBQUksQ0FDVixrREFBa0QsRUFDbEQsQ0FBQyxpQkFBYyxFQUFFLElBQUEsdUNBQW1CLEVBQUMsSUFBQSxxREFBMkIsR0FBRSxDQUFDLENBQUMsRUFDcEUsS0FBSyxFQUFFLEdBQVksRUFBRSxHQUFhLEVBQUUsSUFBa0IsRUFBRSxFQUFFO0lBQ3pELElBQUksQ0FBQztRQUNKLElBQUksYUFBYSxDQUFDO1FBQ2xCLElBQUksR0FBRyxDQUFDLG1CQUFtQixFQUFFLENBQUM7WUFDN0IsYUFBYSxHQUFHLE1BQU0sSUFBQSxvREFBeUIsRUFBQyxHQUFHLENBQUMsSUFBSSxDQUFDLENBQUM7WUFDMUQsR0FBRyxDQUFDLE1BQU0sQ0FBQyxHQUFHLENBQUMsQ0FBQyxJQUFJLENBQUM7Z0JBQ3BCLElBQUksRUFBRSxFQUFFLG1CQUFtQixFQUFFLEdBQUcsQ0FBQyxtQkFBbUIsRUFBRSxhQUFhLEVBQUU7Z0JBQ3JFLE9BQU8sRUFBRSxxQ0FBcUM7YUFDOUMsQ0FBQyxDQUFDO1FBQ0osQ0FBQzthQUFNLENBQUM7WUFDUCxNQUFNLElBQUksMEJBQVcsQ0FDcEIsOEVBQThFLEVBQzlFLHlCQUFVLENBQUMseUJBQXlCLENBQ3BDLENBQUM7UUFDSCxDQUFDO0lBQ0YsQ0FBQztJQUFDLE9BQU8sR0FBRyxFQUFFLENBQUM7UUFDZCxJQUFJLENBQUMsR0FBRyxDQUFDLENBQUM7SUFDWCxDQUFDO0FBQ0YsQ0FBQyxDQUNELENBQUM7QUFFRjs7Ozs7Ozs7Ozs7OztHQWFHO0FBRUgsTUFBTSxDQUFDLEdBQUcsQ0FDVCxpRUFBaUUsRUFDakUsQ0FBQyxpQkFBYyxFQUFFLElBQUEsdUNBQW1CLEVBQUMsSUFBQSxtREFBeUIsR0FBRSxDQUFDLENBQUMsRUFDbEUsS0FBSyxFQUFFLEdBQVksRUFBRSxHQUFhLEVBQUUsSUFBa0IsRUFBRSxFQUFFO0lBQ3pELElBQUksQ0FBQztRQUNKLDJCQUFZLENBQUMsSUFBSSxDQUFDLGtDQUFrQyxHQUFHLEdBQUcsRUFBRSxhQUFhLEVBQUUsRUFBRSxFQUFFO1lBQzlFLFVBQVUsRUFBRSxHQUFHLEVBQUUsYUFBYSxFQUFFLEVBQUU7WUFDbEMsWUFBWSxFQUFFLHVCQUF1QjtZQUNyQyxTQUFTLEVBQUUsUUFBUTtTQUNuQixDQUFDLENBQUM7UUFDSCxHQUFHLENBQUMsTUFBTSxDQUFDLEdBQUcsQ0FBQyxDQUFDLElBQUksQ0FBQztZQUNwQixJQUFJLEVBQUUsRUFBRSxhQUFhLEVBQUUsR0FBRyxDQUFDLGFBQWEsRUFBRTtZQUMxQyxPQUFPLEVBQUUsc0NBQXNDO1lBQy9DLEtBQUssRUFBRSxJQUFJO1NBQ1gsQ0FBQyxDQUFDO0lBQ0osQ0FBQztJQUFDLE9BQU8sR0FBRyxFQUFFLENBQUM7UUFDZCxJQUFJLENBQUMsR0FBRyxDQUFDLENBQUM7SUFDWCxDQUFDO0FBQ0YsQ0FBQyxDQUNELENBQUM7QUFFRjs7Ozs7Ozs7Ozs7OztHQWFHO0FBQ0gsTUFBTSxDQUFDLE1BQU0sQ0FDWixtRUFBbUUsRUFDbkUsQ0FBQyxpQkFBYyxFQUFFLElBQUEsdUNBQW1CLEVBQUMsSUFBQSxxREFBMkIsR0FBRSxDQUFDLENBQUMsRUFDcEUsS0FBSyxFQUFFLEdBQVksRUFBRSxHQUFhLEVBQUUsSUFBa0IsRUFBRSxFQUFFO0lBQ3pELElBQUksQ0FBQztRQUNKLElBQUksYUFBYSxHQUFHLE1BQU0sSUFBQSxvREFBeUIsRUFBQyxHQUFHLENBQUMsYUFBYSxDQUFDLENBQUM7UUFDdkUsR0FBRyxDQUFDLE1BQU0sQ0FBQyxHQUFHLENBQUMsQ0FBQyxJQUFJLENBQUMsRUFBRSxJQUFJLEVBQUUsYUFBYSxFQUFFLE9BQU8sRUFBRSxxQ0FBcUMsRUFBRSxDQUFDLENBQUM7SUFDL0YsQ0FBQztJQUFDLE9BQU8sR0FBRyxFQUFFLENBQUM7UUFDZCxJQUFJLENBQUMsR0FBRyxDQUFDLENBQUM7SUFDWCxDQUFDO0FBQ0YsQ0FBQyxDQUNELENBQUM7QUFFRjs7R0FFRztBQUVIOzs7Ozs7Ozs7Ozs7Ozs7Ozs7O0dBbUJHO0FBRUgsTUFBTSxDQUFDLElBQUksQ0FDVixjQUFjLEVBQ2QsQ0FBQyxpQkFBYyxFQUFFLElBQUEsdUNBQW1CLEVBQUMsSUFBQSxpRUFBdUMsR0FBRSxDQUFDLENBQUMsRUFDaEYsS0FBSyxFQUFFLEdBQVksRUFBRSxHQUFhLEVBQUUsSUFBa0IsRUFBRSxFQUFFO0lBQ3pELElBQUksQ0FBQztRQUNKLElBQUksR0FBRyxDQUFDLElBQUksQ0FBQyxJQUFJLENBQUMsTUFBTSxHQUFHLEVBQUUsRUFBRSxDQUFDO1lBQy9CLE1BQU0sSUFBSSwwQkFBVyxDQUNwQix5RUFBeUUsRUFDekUseUJBQVUsQ0FBQyx5QkFBeUIsQ0FDcEMsQ0FBQztRQUNILENBQUM7UUFDRCxJQUFJLENBQUMsR0FBRyxDQUFDLFlBQVk7WUFBRSxNQUFNLElBQUksMEJBQVcsQ0FBQyxxREFBcUQsRUFBRSx5QkFBVSxDQUFDLHlCQUF5QixDQUFDLENBQUM7UUFDMUksSUFBSSxJQUFJLEdBQUcsTUFBTSxJQUFBLDhEQUFtQyxFQUFDLEdBQUcsQ0FBQyxJQUFJLENBQUMsSUFBSSxFQUFFLEdBQUcsQ0FBQyxZQUFZLENBQUMsRUFBRSxDQUFDLENBQUM7UUFDekYsTUFBTSxRQUFRLEdBQUcsSUFBSSxDQUFDLE1BQU0sQ0FBQyxDQUFDLEdBQUcsRUFBRSxFQUFFLENBQUMsR0FBRyxDQUFDLE1BQU0sS0FBSyxXQUFXLENBSXBELENBQUM7UUFDYixJQUFJLENBQUMsUUFBUTtZQUNaLE1BQU0sSUFBSSwwQkFBVyxDQUFDLDhEQUE4RCxFQUFFLHlCQUFVLENBQUMseUJBQXlCLENBQUMsQ0FBQztRQUM3SCxJQUFJLFNBQVMsR0FBRyxDQUFDLEdBQUcsSUFBSSxHQUFHLENBQUMsUUFBUSxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQUMsRUFBRSxFQUFFLENBQUMsQ0FBQyxDQUFDLEtBQUssQ0FBQyxtQkFBbUIsRUFBRSxRQUFRLENBQUMsQ0FBQyxNQUFNLENBQUMsQ0FBQyxDQUFDLEVBQUUsRUFBRSxDQUFDLENBQUMsS0FBSyxJQUFJLElBQUksQ0FBQyxLQUFLLFNBQVMsQ0FBQyxDQUFDLENBQUMsQ0FBQztRQUN0SSxJQUFJLEdBQUcsQ0FBQyxZQUFZLElBQUksU0FBUyxDQUFDLE1BQU0sS0FBSyxDQUFDLEVBQUUsQ0FBQztZQUNoRCxNQUFNLElBQUEsb0RBQXlDLEVBQUMsR0FBRyxDQUFDLFlBQVksQ0FBQyxDQUFDO1lBQ2xFLE1BQU0sT0FBTyxDQUFDLEdBQUcsQ0FDaEIsU0FBUyxDQUFDLEdBQUcsQ0FBQyxLQUFLLEVBQUUsQ0FBQyxFQUFFLEVBQUU7Z0JBQ3pCLElBQUksQ0FBQyxFQUFFLENBQUM7b0JBQ1AsT0FBTyxNQUFNLElBQUEsOENBQW1DLEVBQUMsQ0FBQyxDQUFDLENBQUM7Z0JBQ3JELENBQUM7WUFDRixDQUFDLENBQUMsQ0FDRixDQUFDO1FBQ0gsQ0FBQztRQUNELEdBQUcsQ0FBQyxNQUFNLENBQUMsR0FBRyxDQUFDLENBQUMsSUFBSSxDQUFDO1lBQ3BCLElBQUksRUFBRSxJQUFJO1lBQ1YsT0FBTyxFQUFFLDRDQUE0QztTQUNyRCxDQUFDLENBQUM7SUFDSixDQUFDO0lBQUMsT0FBTyxHQUFHLEVBQUUsQ0FBQztRQUNkLElBQUksQ0FBQyxHQUFHLENBQUMsQ0FBQztJQUNYLENBQUM7QUFDRixDQUFDLENBQ0QsQ0FBQztBQUVGOzs7Ozs7Ozs7Ozs7Ozs7O0dBZ0JHO0FBRUgsTUFBTSxDQUFDLElBQUksQ0FDVixZQUFZLEVBQ1osQ0FBQyxpQkFBYyxFQUFFLElBQUEsdUNBQW1CLEVBQUMsSUFBQSwrREFBcUMsR0FBRSxDQUFDLEVBQUUsSUFBQSxxQkFBVSxHQUFFLENBQUMsRUFDNUYsS0FBSyxFQUFFLEdBQVksRUFBRSxHQUFhLEVBQUUsSUFBa0IsRUFBRSxFQUFFO0lBQ3pELElBQUksQ0FBQztRQUNKLElBQUkscUJBQXFCLEdBQUcsTUFBTSxJQUFBLDBDQUErQixFQUFDO1lBQ2pFLEtBQUssRUFBRSxFQUFFLEdBQUcsR0FBRyxDQUFDLElBQUksQ0FBQyxLQUFLLEVBQUU7WUFDNUIsTUFBTSxFQUFFLEdBQUcsQ0FBQyxJQUFJLENBQUMsTUFBTTtZQUN2QixPQUFPLEVBQUUsR0FBRyxDQUFDLElBQUksQ0FBQyxPQUFPO1lBQ3pCLElBQUksRUFBRSxHQUFHLENBQUMsSUFBSSxDQUFDLElBQUk7WUFDbkIsSUFBSSxFQUFFLEdBQUcsQ0FBQyxJQUFJLENBQUMsSUFBSTtTQUNuQixDQUFDLENBQUM7UUFDSCxHQUFHLENBQUMsTUFBTSxDQUFDLFdBQVcsQ0FBQyxVQUFVLENBQUMsR0FBRyxDQUFDLE1BQU0sQ0FBQyxRQUFRLEVBQUUsSUFBSSxDQUFDLEdBQUcsRUFBRSxFQUFFLElBQUksQ0FBQyxTQUFTLENBQUMscUJBQXFCLENBQUMsRUFBRSxFQUFFLENBQUMsQ0FBQztRQUM5RywyQkFBWSxDQUFDLElBQUksQ0FBQyw4Q0FBOEMsRUFBRTtZQUNqRSxZQUFZLEVBQUUsc0JBQXNCO1lBQ3BDLFNBQVMsRUFBRSxVQUFVO1lBQ3JCLE9BQU8sRUFBRTtnQkFDUixLQUFLLEVBQUUsSUFBSSxDQUFDLFNBQVMsQ0FBQztvQkFDckIsS0FBSyxFQUFFLEVBQUUsR0FBRyxHQUFHLENBQUMsSUFBSSxDQUFDLEtBQUssRUFBRTtvQkFDNUIsTUFBTSxFQUFFLEdBQUcsQ0FBQyxJQUFJLENBQUMsTUFBTTtvQkFDdkIsT0FBTyxFQUFFLEdBQUcsQ0FBQyxJQUFJLENBQUMsT0FBTztvQkFDekIsSUFBSSxFQUFFLEdBQUcsQ0FBQyxJQUFJLENBQUMsSUFBSTtvQkFDbkIsSUFBSSxFQUFFLEdBQUcsQ0FBQyxJQUFJLENBQUMsSUFBSTtpQkFDbkIsQ0FBQzthQUNGO1NBQ0QsQ0FBQyxDQUFDO1FBQ0gsR0FBRyxDQUFDLE1BQU0sQ0FBQyxHQUFHLENBQUMsQ0FBQyxJQUFJLENBQUMsRUFBRSxJQUFJLEVBQUUscUJBQXFCLEVBQUUsT0FBTyxFQUFFLHlDQUF5QyxFQUFFLENBQUMsQ0FBQztJQUMzRyxDQUFDO0lBQUMsT0FBTyxHQUFHLEVBQUUsQ0FBQztRQUNkLElBQUksQ0FBQyxHQUFHLENBQUMsQ0FBQztJQUNYLENBQUM7QUFDRixDQUFDLENBQ0QsQ0FBQztBQUVGOzs7Ozs7Ozs7Ozs7Ozs7Ozs7OztHQW9CRztBQUVILE1BQU0sQ0FBQyxLQUFLLENBQ1gsY0FBYyxFQUNkLENBQUMsaUJBQWMsRUFBRSxJQUFBLHVDQUFtQixFQUFDLElBQUEsaUVBQXVDLEdBQUUsQ0FBQyxDQUFDLEVBQ2hGLEtBQUssRUFBRSxHQUFZLEVBQUUsR0FBYSxFQUFFLElBQWtCLEVBQUUsRUFBRTtJQUN6RCxJQUFJLENBQUM7UUFDSixJQUFJLGFBQWEsR0FBVSxFQUFFLENBQUM7UUFDOUIsSUFBSSxxQkFBcUIsR0FBRyxDQUMzQixNQUFNLE9BQU8sQ0FBQyxVQUFVLENBQ3ZCLEdBQUcsQ0FBQyxJQUFJLENBQUMsSUFBSSxDQUFDLEdBQUcsQ0FBQyxLQUFLLEVBQUUsQ0FBTSxFQUFFLEVBQUU7WUFDbEMsSUFBSSxDQUFDO2dCQUNKLElBQUksbUJBQW1CLEdBQUcsTUFBTSxJQUFBLDBDQUErQixFQUFDLENBQUMsQ0FBQyxFQUFFLENBQUMsQ0FBQztnQkFDdEUsSUFBSSxDQUFDLG1CQUFtQjtvQkFDdkIsTUFBTSxJQUFJLDBCQUFXLENBQ3BCLDhFQUE4RSxFQUM5RSx5QkFBVSxDQUFDLHlCQUF5QixDQUNwQyxDQUFDO2dCQUNILElBQUksMEJBQTBCLEdBQUcsTUFBTSxJQUFBLDBEQUErQixFQUFDLG1CQUFtQixFQUFFLENBQUMsQ0FBQyxDQUFDO2dCQUMvRixhQUFhLENBQUMsSUFBSSxDQUFDO29CQUNsQixVQUFVLEVBQUUsMEJBQTBCLENBQUMsRUFBRTtvQkFDekMsV0FBVyxFQUFFLDBCQUEwQjtvQkFDdkMsV0FBVyxFQUFFLG1CQUFtQjtvQkFDaEMsZUFBZSxFQUFFLENBQUM7b0JBQ2xCLFlBQVksRUFBRSxzQkFBc0I7b0JBQ3BDLFNBQVMsRUFBRSxHQUFHLENBQUMsT0FBTyxFQUFFLEVBQUU7aUJBQzFCLENBQUMsQ0FBQztnQkFDSCxPQUFPLDBCQUEwQixDQUFDO1lBQ25DLENBQUM7WUFBQyxPQUFPLEdBQUcsRUFBRSxDQUFDO2dCQUNkLElBQUEsMEJBQVcsRUFBQyxFQUFFLEdBQUcsRUFBRSxTQUFTLEVBQUUsSUFBSSxFQUFFLFdBQVcsRUFBRSxJQUFJLEVBQUUsQ0FBQyxDQUFDO1lBQzFELENBQUM7UUFDRixDQUFDLENBQUMsQ0FDRixDQUNELENBQUMsR0FBRyxDQUFDLENBQUMsbUJBQW1CLEVBQUUsRUFBRTtZQUM3QixJQUFJLG1CQUFtQixDQUFDLE1BQU0sS0FBSyxVQUFVLElBQUksbUJBQW1CLENBQUMsTUFBTSxFQUFFLENBQUM7Z0JBQzdFLG1CQUFtQixDQUFDLE1BQU0sR0FBRyxFQUFFLE9BQU8sRUFBRSxtQkFBbUIsQ0FBQyxNQUFNLENBQUMsT0FBTyxFQUFFLEtBQUssRUFBRSxtQkFBbUIsQ0FBQyxNQUFNLENBQUMsS0FBSyxFQUFFLENBQUM7WUFDdkgsQ0FBQztZQUNELE9BQU8sbUJBQW1CLENBQUM7UUFDNUIsQ0FBQyxDQUFDLENBQUM7UUFDSCx5REFBeUQ7UUFDekQsR0FBRyxDQUFDLE1BQU0sQ0FBQyxHQUFHLENBQUMsQ0FBQyxJQUFJLENBQUMsRUFBRSxJQUFJLEVBQUUscUJBQXFCLEVBQUUsT0FBTyxFQUFFLDRDQUE0QyxFQUFFLENBQUMsQ0FBQztJQUM5RyxDQUFDO0lBQUMsT0FBTyxHQUFHLEVBQUUsQ0FBQztRQUNkLElBQUksQ0FBQyxHQUFHLENBQUMsQ0FBQztJQUNYLENBQUM7QUFDRixDQUFDLENBQ0QsQ0FBQztBQUVGOzs7Ozs7Ozs7OztHQVdHO0FBRUgsTUFBTSxDQUFDLE1BQU0sQ0FDWixjQUFjLEVBQ2QsQ0FBQyxpQkFBYyxFQUFFLElBQUEsdUNBQW1CLEVBQUMsSUFBQSxpRUFBdUMsR0FBRSxDQUFDLENBQUMsRUFDaEYsS0FBSyxFQUFFLEdBQVksRUFBRSxHQUFhLEVBQUUsSUFBa0IsRUFBRSxFQUFFO0lBQ3pELElBQUksQ0FBQztRQUNKLElBQUkscUJBQXFCLEdBQUcsTUFBTSxJQUFBLDhDQUFtQyxFQUFDLEdBQUcsQ0FBQyxJQUFJLENBQUMsSUFBSSxDQUFDLEdBQUcsQ0FBQyxDQUFDO1FBQ3pGLElBQUkscUJBQXFCLElBQUkscUJBQXFCLENBQUMsTUFBTSxHQUFHLENBQUMsRUFBRSxDQUFDO1lBQy9ELHFCQUFxQixDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQUMsRUFBRSxFQUFFO2dCQUMvQixJQUFJLENBQUMsSUFBSSxDQUFDLENBQUMsS0FBSyxDQUFDLE1BQU0sS0FBSyxDQUFDLEVBQUUsQ0FBQztvQkFDL0IsTUFBTSxJQUFJLDBCQUFXLENBQ3BCLHlCQUF5QixDQUFDLENBQUMsSUFBSSwySUFBMkksRUFDMUsseUJBQVUsQ0FBQyx5QkFBeUIsQ0FDcEMsQ0FBQztnQkFDSCxDQUFDOztvQkFBTSxPQUFPLENBQUMsQ0FBQztZQUNqQixDQUFDLENBQUMsQ0FBQztZQUNILElBQUksbUJBQW1CLEdBQUcsTUFBTSxJQUFBLDRDQUFpQyxFQUFDLEVBQUUsS0FBSyxFQUFFLEVBQUUsRUFBRSxFQUFFLEVBQUUsRUFBRSxFQUFFLEdBQUcsQ0FBQyxJQUFJLENBQUMsSUFBSSxDQUFDLEdBQUcsRUFBRSxFQUFFLEVBQUUsQ0FBQyxDQUFDO1lBQ2hILElBQUksU0FBUyxHQUFHLENBQUMsR0FBRyxJQUFJLEdBQUcsQ0FBQyxtQkFBbUIsQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFDLEVBQUUsRUFBRSxDQUFDLENBQUMsQ0FBQyxRQUFRLENBQUMsQ0FBQyxNQUFNLENBQUMsQ0FBQyxDQUFDLEVBQUUsRUFBRSxDQUFDLENBQUMsS0FBSyxJQUFJLElBQUksQ0FBQyxLQUFLLFNBQVMsQ0FBQyxDQUFDLENBQUMsQ0FBQztZQUN0SCxJQUFJLEdBQUcsQ0FBQyxZQUFZLElBQUksU0FBUyxDQUFDLE1BQU0sS0FBSyxDQUFDLElBQUksbUJBQW1CLENBQUMsTUFBTSxLQUFLLENBQUMsRUFBRSxDQUFDO2dCQUNwRixNQUFNLElBQUEsb0RBQXlDLEVBQUMsR0FBRyxDQUFDLFlBQVksQ0FBQyxDQUFDO2dCQUNsRSxNQUFNLE9BQU8sQ0FBQyxHQUFHLENBQ2hCLFNBQVMsQ0FBQyxHQUFHLENBQUMsS0FBSyxFQUFFLENBQUMsRUFBRSxFQUFFO29CQUN6QixPQUFPLE1BQU0sSUFBQSw4Q0FBbUMsRUFBQyxDQUFDLENBQUMsQ0FBQztnQkFDckQsQ0FBQyxDQUFDLENBQ0YsQ0FBQztZQUNILENBQUM7WUFDRCwyQkFBWSxDQUFDLElBQUksQ0FBQyw0Q0FBNEMsRUFBRTtnQkFDL0QsV0FBVyxFQUFFLEdBQUcsQ0FBQyxJQUFJLENBQUMsSUFBSSxDQUFDLEdBQUc7Z0JBQzlCLFlBQVksRUFBRSxzQkFBc0I7Z0JBQ3BDLFNBQVMsRUFBRSxZQUFZO2FBQ3ZCLENBQUMsQ0FBQztRQUNKLENBQUM7UUFDRCxHQUFHLENBQUMsTUFBTSxDQUFDLEdBQUcsQ0FBQyxDQUFDLElBQUksQ0FBQyxFQUFFLElBQUksRUFBRSxxQkFBcUIsRUFBRSxPQUFPLEVBQUUsNENBQTRDLEVBQUUsQ0FBQyxDQUFDO0lBQzlHLENBQUM7SUFBQyxPQUFPLEdBQUcsRUFBRSxDQUFDO1FBQ2QsSUFBSSxDQUFDLEdBQUcsQ0FBQyxDQUFDO0lBQ1gsQ0FBQztBQUNGLENBQUMsQ0FDRCxDQUFDO0FBRUY7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7R0E0Qkc7QUFFSCxNQUFNLENBQUMsSUFBSSxDQUNWLHFEQUFxRCxFQUNyRCxDQUFDLGlCQUFjLEVBQUUsSUFBQSx1Q0FBbUIsRUFBQyxJQUFBLDJEQUFpQyxHQUFFLENBQUMsQ0FBQyxFQUMxRSxLQUFLLEVBQUUsR0FBWSxFQUFFLEdBQWEsRUFBRSxJQUFrQixFQUFFLEVBQUU7SUFDekQsSUFBSSxDQUFDO1FBQ0osSUFBSSxHQUFHLENBQUMsSUFBSSxDQUFDLElBQUksQ0FBQyxNQUFNLEdBQUcsRUFBRSxFQUFFLENBQUM7WUFDL0IsTUFBTSxJQUFJLDBCQUFXLENBQ3BCLHlFQUF5RSxFQUN6RSx5QkFBVSxDQUFDLHlCQUF5QixDQUNwQyxDQUFDO1FBQ0gsQ0FBQztRQUNELElBQUksQ0FBQyxHQUFHLENBQUMsbUJBQW1CLEVBQUUsQ0FBQztZQUM5QixNQUFNLElBQUksMEJBQVcsQ0FBQyx3Q0FBd0MsRUFBRSx5QkFBVSxDQUFDLHlCQUF5QixDQUFDLENBQUM7UUFDdkcsQ0FBQztRQUNELElBQUksaUJBQWlCLEdBQUcsTUFBTSxJQUFBLDBEQUErQixFQUFDLEdBQUcsQ0FBQyxtQkFBbUIsRUFBRSxHQUFHLENBQUMsSUFBSSxDQUFDLElBQUksQ0FBQyxDQUFDO1FBQ3RHLEdBQUcsQ0FBQyxNQUFNLENBQUMsR0FBRyxDQUFDLENBQUMsSUFBSSxDQUFDO1lBQ3BCLElBQUksRUFBRSxFQUFFLGlCQUFpQixFQUFFO1lBQzNCLE9BQU8sRUFBRSxzQ0FBc0M7U0FDL0MsQ0FBQyxDQUFDO0lBQ0osQ0FBQztJQUFDLE9BQU8sR0FBRyxFQUFFLENBQUM7UUFDZCxJQUFJLENBQUMsR0FBRyxDQUFDLENBQUM7SUFDWCxDQUFDO0FBQ0YsQ0FBQyxDQUNELENBQUM7QUFFRjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7R0E2Qkc7QUFFSCxNQUFNLENBQUMsS0FBSyxDQUNYLHFEQUFxRCxFQUNyRCxDQUFDLGlCQUFjLEVBQUUsSUFBQSx1Q0FBbUIsRUFBQyxJQUFBLDZEQUFtQyxHQUFFLENBQUMsQ0FBQyxFQUM1RSxLQUFLLEVBQUUsR0FBWSxFQUFFLEdBQWEsRUFBRSxJQUFrQixFQUFFLEVBQUU7SUFDekQsSUFBSSxDQUFDO1FBQ0osSUFBSSxhQUFhLEdBQVUsRUFBRSxDQUFDO1FBQzlCLElBQUksaUJBQWlCLEdBQUcsQ0FDdkIsTUFBTSxPQUFPLENBQUMsVUFBVSxDQUN2QixHQUFHLENBQUMsSUFBSSxDQUFDLElBQUksQ0FBQyxHQUFHLENBQUMsS0FBSyxFQUFFLENBQU0sRUFBRSxFQUFFO1lBQ2xDLElBQUksQ0FBQztnQkFDSixJQUFJLEdBQUcsQ0FBQyxtQkFBbUIsRUFBRSxDQUFDO29CQUM3QixJQUFJLGVBQWUsR0FBRyxNQUFNLElBQUEsc0NBQTJCLEVBQUMsQ0FBQyxDQUFDLEVBQUUsQ0FBQyxDQUFDO29CQUM5RCxJQUFJLENBQUMsZUFBZTt3QkFDbkIsTUFBTSxJQUFJLDBCQUFXLENBQ3BCLDBFQUEwRSxFQUMxRSx5QkFBVSxDQUFDLHlCQUF5QixDQUNwQyxDQUFDO29CQUNILElBQUksc0JBQXNCLEdBQUcsTUFBTSxJQUFBLHNEQUEyQixFQUFDLGVBQWUsRUFBRSxHQUFHLENBQUMsbUJBQW1CLEVBQUUsQ0FBQyxDQUFDLENBQUM7b0JBQzVHLGFBQWEsQ0FBQyxJQUFJLENBQUM7d0JBQ2xCLFVBQVUsRUFBRSxzQkFBc0IsQ0FBQyxFQUFFO3dCQUNyQyxXQUFXLEVBQUUsc0JBQXNCO3dCQUNuQyxXQUFXLEVBQUUsZUFBZTt3QkFDNUIsZUFBZSxFQUFFLENBQUM7d0JBQ2xCLFlBQVksRUFBRSxrQkFBa0I7d0JBQ2hDLFNBQVMsRUFBRSxHQUFHLENBQUMsT0FBTyxFQUFFLEVBQUU7cUJBQzFCLENBQUMsQ0FBQztvQkFDSCxPQUFPLHNCQUFzQixDQUFDO2dCQUMvQixDQUFDO1lBQ0YsQ0FBQztZQUFDLE9BQU8sR0FBRyxFQUFFLENBQUM7Z0JBQ2QsSUFBQSwwQkFBVyxFQUFDLEVBQUUsR0FBRyxFQUFFLFNBQVMsRUFBRSxJQUFJLEVBQUUsV0FBVyxFQUFFLElBQUksRUFBRSxDQUFDLENBQUM7WUFDMUQsQ0FBQztRQUNGLENBQUMsQ0FBQyxDQUNGLENBQ0QsQ0FBQyxHQUFHLENBQUMsQ0FBQyxlQUFlLEVBQUUsRUFBRTtZQUN6QixJQUFJLGVBQWUsQ0FBQyxNQUFNLEtBQUssVUFBVSxJQUFJLGVBQWUsQ0FBQyxNQUFNLEVBQUUsQ0FBQztnQkFDckUsZUFBZSxDQUFDLE1BQU0sR0FBRyxFQUFFLE9BQU8sRUFBRSxlQUFlLENBQUMsTUFBTSxDQUFDLE9BQU8sRUFBRSxLQUFLLEVBQUUsZUFBZSxDQUFDLE1BQU0sQ0FBQyxLQUFLLEVBQUUsQ0FBQztZQUMzRyxDQUFDO1lBQ0QsT0FBTyxlQUFlLENBQUM7UUFDeEIsQ0FBQyxDQUFDLENBQUM7UUFDSCxNQUFNLElBQUEsaUNBQXNCLEVBQUMsRUFBRSxJQUFJLEVBQUUsYUFBYSxFQUFFLENBQUMsQ0FBQztRQUN0RCxHQUFHLENBQUMsTUFBTSxDQUFDLEdBQUcsQ0FBQyxDQUFDLElBQUksQ0FBQyxFQUFFLElBQUksRUFBRSxpQkFBaUIsRUFBRSxPQUFPLEVBQUUsd0NBQXdDLEVBQUUsQ0FBQyxDQUFDO0lBQ3RHLENBQUM7SUFBQyxPQUFPLEdBQUcsRUFBRSxDQUFDO1FBQ2QsSUFBSSxDQUFDLEdBQUcsQ0FBQyxDQUFDO0lBQ1gsQ0FBQztBQUNGLENBQUMsQ0FDRCxDQUFDO0FBRUY7Ozs7Ozs7Ozs7Ozs7R0FhRztBQUVILE1BQU0sQ0FBQyxNQUFNLENBQ1oscURBQXFELEVBQ3JELENBQUMsaUJBQWMsRUFBRSxJQUFBLHVDQUFtQixFQUFDLElBQUEsNkRBQW1DLEdBQUUsQ0FBQyxDQUFDLEVBQzVFLEtBQUssRUFBRSxHQUFZLEVBQUUsR0FBYSxFQUFFLElBQWtCLEVBQUUsRUFBRTtJQUN6RCxJQUFJLENBQUM7UUFDSixJQUFJLGlCQUFpQixHQUFHLE1BQU0sSUFBQSwwQ0FBK0IsRUFBQyxHQUFHLENBQUMsSUFBSSxDQUFDLElBQUksQ0FBQyxHQUFHLENBQUMsQ0FBQztRQUNqRixJQUFJLE1BQU0sR0FBVSxFQUFFLENBQUM7UUFDdkIsSUFBSSxRQUFRLEdBQVUsRUFBRSxDQUFDO1FBQ3pCLElBQUksaUJBQWlCLElBQUksaUJBQWlCLENBQUMsTUFBTSxHQUFHLENBQUMsRUFBRSxDQUFDO1lBQ3ZELFFBQVEsR0FBRyxNQUFNLE9BQU8sQ0FBQyxVQUFVLENBQ2xDLGlCQUFpQixDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQUMsRUFBRSxFQUFFO2dCQUMzQixJQUFJLENBQUM7b0JBQ0osSUFBSSxDQUFDLEVBQUUsQ0FBQzt3QkFDUCxJQUFBLHNEQUEyQixFQUFDLENBQUMsQ0FBQyxDQUFDO3dCQUMvQixNQUFNLENBQUMsSUFBSSxDQUFDLENBQUMsQ0FBQyxDQUFDO29CQUNoQixDQUFDO2dCQUNGLENBQUM7Z0JBQUMsT0FBTyxHQUFHLEVBQUUsQ0FBQztvQkFDZCxJQUFBLDBCQUFXLEVBQUMsRUFBRSxHQUFHLEVBQUUsU0FBUyxFQUFFLElBQUksRUFBRSxXQUFXLEVBQUUsSUFBSSxFQUFFLENBQUMsQ0FBQztnQkFDMUQsQ0FBQztZQUNGLENBQUMsQ0FBQyxDQUNGLENBQUM7UUFDSCxDQUFDO1FBQ0QsR0FBRyxDQUFDLE1BQU0sQ0FBQyxHQUFHLENBQUMsQ0FBQyxJQUFJLENBQUMsRUFBRSxJQUFJLEVBQUUsTUFBTSxFQUFFLE9BQU8sRUFBRSx3Q0FBd0MsRUFBRSxDQUFDLENBQUM7SUFDM0YsQ0FBQztJQUFDLE9BQU8sR0FBRyxFQUFFLENBQUM7UUFDZCxJQUFJLENBQUMsR0FBRyxDQUFDLENBQUM7SUFDWCxDQUFDO0FBQ0YsQ0FBQyxDQUNELENBQUM7QUFFRjs7O0dBR0c7QUFFSDs7Ozs7Ozs7Ozs7O0dBWUc7QUFFSCxNQUFNLENBQUMsS0FBSyxDQUFDLHVCQUF1QixFQUFFLEtBQUssRUFBRSxHQUFHLEVBQUUsR0FBRyxFQUFFLElBQUksRUFBRSxFQUFFO0lBQzlELElBQUksQ0FBQztRQUNKLElBQUksbUJBQW1CLEdBQUcsTUFBTSxJQUFBLDBDQUErQixFQUFDLEdBQUcsQ0FBQyxNQUFNLENBQUMscUJBQXFCLENBQUMsQ0FBQztRQUNsRyxJQUFJLENBQUMsbUJBQW1CO1lBQ3ZCLE1BQU0sSUFBSSwwQkFBVyxDQUFDLDhFQUE4RSxFQUFFLHlCQUFVLENBQUMsdUJBQXVCLENBQUMsQ0FBQzthQUN0SSxDQUFDO1lBQ0wsR0FBRyxDQUFDLG1CQUFtQixHQUFHLG1CQUFtQixDQUFDO1lBQzlDLElBQUksRUFBRSxDQUFDO1FBQ1IsQ0FBQztJQUNGLENBQUM7SUFBQyxPQUFPLEdBQUcsRUFBRSxDQUFDO1FBQ2QsSUFBSSxDQUFDLEdBQUcsQ0FBQyxDQUFDO0lBQ1gsQ0FBQztBQUNGLENBQUMsQ0FBQyxDQUFDO0FBRUg7Ozs7Ozs7Ozs7OztHQVlHO0FBRUgsTUFBTSxDQUFDLEtBQUssQ0FBQyxtQkFBbUIsRUFBRSxLQUFLLEVBQUUsR0FBRyxFQUFFLEdBQUcsRUFBRSxJQUFJLEVBQUUsRUFBRTtJQUMxRCxJQUFJLENBQUM7UUFDSixJQUFJLGVBQWUsR0FBRyxNQUFNLElBQUEsc0NBQTJCLEVBQUMsR0FBRyxDQUFDLE1BQU0sQ0FBQyxpQkFBaUIsQ0FBQyxDQUFDO1FBQ3RGLElBQUksQ0FBQyxlQUFlO1lBQ25CLE1BQU0sSUFBSSwwQkFBVyxDQUFDLDBFQUEwRSxFQUFFLHlCQUFVLENBQUMsdUJBQXVCLENBQUMsQ0FBQztRQUN2SSxJQUFJLGVBQWUsQ0FBQyxxQkFBcUIsS0FBSyxHQUFHLENBQUMsbUJBQW1CLEVBQUUsRUFBRTtZQUN4RSxNQUFNLElBQUksMEJBQVcsQ0FDcEIsa0dBQWtHLEVBQ2xHLHlCQUFVLENBQUMsdUJBQXVCLENBQ2xDLENBQUM7YUFDRSxDQUFDO1lBQ0wsR0FBRyxDQUFDLGVBQWUsR0FBRyxlQUFlLENBQUM7WUFDdEMsSUFBSSxFQUFFLENBQUM7UUFDUixDQUFDO0lBQ0YsQ0FBQztJQUFDLE9BQU8sR0FBRyxFQUFFLENBQUM7UUFDZCxJQUFJLENBQUMsR0FBRyxDQUFDLENBQUM7SUFDWCxDQUFDO0FBQ0YsQ0FBQyxDQUFDLENBQUM7QUFFSCxNQUFNLENBQUMsS0FBSyxDQUFDLGlCQUFpQixFQUFFLEtBQUssRUFBRSxHQUFHLEVBQUUsR0FBRyxFQUFFLElBQUksRUFBRSxFQUFFO0lBQ3hELElBQUksQ0FBQztRQUNKLElBQUksYUFBYSxHQUFHLE1BQU0sSUFBQSwwQ0FBK0IsRUFBQyxHQUFHLENBQUMsTUFBTSxDQUFDLGVBQWUsQ0FBQyxDQUFDO1FBQ3RGLElBQUksQ0FBQyxhQUFhO1lBQ2pCLE1BQU0sSUFBSSwwQkFBVyxDQUFDLHdFQUF3RSxFQUFFLHlCQUFVLENBQUMsdUJBQXVCLENBQUMsQ0FBQzthQUNoSSxDQUFDO1lBQ0wsR0FBRyxDQUFDLGFBQWEsR0FBRyxhQUFhLENBQUM7WUFDbEMsSUFBSSxFQUFFLENBQUM7UUFDUixDQUFDO0lBQ0YsQ0FBQztJQUFDLE9BQU8sR0FBRyxFQUFFLENBQUM7UUFDZCxJQUFJLENBQUMsR0FBRyxDQUFDLENBQUM7SUFDWCxDQUFDO0FBQ0YsQ0FBQyxDQUFDLENBQUM7QUFFSCxrQkFBZSxNQUFNLENBQUMifQ==