import { body } from "express-validator";

export const validategenerateInoFile = () => {
	return [
        body("deviceId").isString().notEmpty().withMessage("DeviceId must be a non-empty string"),
        body("wifiPassword").isString().notEmpty().withMessage("WifiPassword must be a non-empty string"),
        body("ssid").isString().notEmpty().withMessage("SSID must be a non-empty string")
	];
};