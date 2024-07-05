import { body, param } from "express-validator";

import { isDeviceValid } from ".";

export const validateGenerate = () => {
	return [
		param("deviceId")
			.isString()
			.notEmpty()
			.withMessage("DeviceId must be a non-empty string")
			.custom(isDeviceValid)
			.withMessage("Unauthorized Request: Invalid Device Id, This Device Does not exist within Cluster"),
		body("wifiPassword").isString().notEmpty().withMessage("WifiPassword must be a non-empty string"),
		body("ssid").isString().notEmpty().withMessage("SSID must be a non-empty string"),
	];
};

export const validateDownloadRecent = () => {
	return [
		param("deviceId")
			.isString()
			.notEmpty()
			.withMessage("DeviceId must be a non-empty string")
			.custom(isDeviceValid)
			.withMessage("Unauthorized Request: Invalid Device Id, This Device Does not exist within Cluster"),
	];
};

export const validateUpload = () => {
	return [
		param("deviceId")
			.isString()
			.notEmpty()
			.withMessage("DeviceId must be a non-empty string")
			.custom(isDeviceValid)
			.withMessage("Unauthorized Request: Invalid Device Id, This Device Does not exist within Cluster"),
		body("filePath").isString().notEmpty().withMessage("Filepath must be a non-empty string"),
	];
};
