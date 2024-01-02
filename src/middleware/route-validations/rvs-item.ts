import { body, param } from "express-validator";

import { $Enums } from "../../data/prisma/generated/mongoClient";

export const validateCreateItemType = () => {
	return [
        body("deviceName").isString().notEmpty().withMessage("DeviceName must be a non-empty string"),
        body("itemId").isString().notEmpty().withMessage("ItemId must be a non-empty string"),
        body("projectId").isString().notEmpty().withMessage("ProjectId must be a non-empty string"),
        body("deviceStatus").optional().isIn(Object.keys($Enums.ProtocolType)).withMessage("Invalid DeviceStatus"),
        body("serialNumber").isString().notEmpty().withMessage("SerialNumber must be a non-empty string"),
        body("pricingPolicyId").optional().isString().withMessage("PricingPolicyId Value needs to be a String"),
        body("metadata").optional().isObject().notEmpty().withMessage("Metadata  Value needs to be a Object"),
        body("isFirmwareGenerated").optional().isBoolean().withMessage("IsFirmwareGenerated Value needs to be a Boolean"),
        body("isSecure").optional().isBoolean().withMessage("IsSecure Value needs to be a Boolean"),
        body("locationId").optional().isString().withMessage("LocationId Value needs to be a String"),
        body("components").isArray().notEmpty().withMessage("Components Array must not be Empty"),
        body("components.*.componentState").isIn(Object.keys($Enums.ComponentState)).withMessage("Invalid ComponentState"),
        body("components.*.activeActionId").optional().isString().withMessage("ActiveActionId Value needs to be a String"),
        body("components.*.metadata").optional().isObject().notEmpty().withMessage("Metadata  Value needs to be a Object"),
        body("components.*.itemConfigurationId").isString().notEmpty().withMessage("ItemConfigurationId must be a non-empty string"),
        body("components.*.deviceId").isString().notEmpty().withMessage("DeviceId must be a non-empty string"),
	];
};