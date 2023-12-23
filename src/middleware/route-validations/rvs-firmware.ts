import { body, param } from "express-validator";

import { query } from "express";

export const validateGenerate = () => {
	return [
		param("deviceId").isString().notEmpty().withMessage("DeviceId must be a non-empty string"),
		body("wifiPassword").isString().notEmpty().withMessage("WifiPassword must be a non-empty string"),
		body("ssid").isString().notEmpty().withMessage("SSID must be a non-empty string"),
	];
};

export const validateDownloadRecent = () => {
	return [param("deviceId").isString().notEmpty().withMessage("DeviceId must be a non-empty string")];
};
