"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateUpload = exports.validateDownloadRecent = exports.validateGenerate = void 0;
const express_validator_1 = require("express-validator");
const _1 = require(".");
const validateGenerate = () => {
    return [
        (0, express_validator_1.param)("deviceId")
            .isString()
            .notEmpty()
            .withMessage("DeviceId must be a non-empty string")
            .custom(_1.isDeviceValid)
            .withMessage("Unauthorized Request: Invalid Device Id, This Device Does not exist within Organization"),
        (0, express_validator_1.body)("wifiPassword").isString().notEmpty().withMessage("WifiPassword must be a non-empty string"),
        (0, express_validator_1.body)("ssid").isString().notEmpty().withMessage("SSID must be a non-empty string"),
    ];
};
exports.validateGenerate = validateGenerate;
const validateDownloadRecent = () => {
    return [
        (0, express_validator_1.param)("deviceId")
            .isString()
            .notEmpty()
            .withMessage("DeviceId must be a non-empty string")
            .custom(_1.isDeviceValid)
            .withMessage("Unauthorized Request: Invalid Device Id, This Device Does not exist within Organization"),
    ];
};
exports.validateDownloadRecent = validateDownloadRecent;
const validateUpload = () => {
    return [
        (0, express_validator_1.param)("deviceId")
            .isString()
            .notEmpty()
            .withMessage("DeviceId must be a non-empty string")
            .custom(_1.isDeviceValid)
            .withMessage("Unauthorized Request: Invalid Device Id, This Device Does not exist within Organization"),
        (0, express_validator_1.body)("filePath").isString().notEmpty().withMessage("Filepath must be a non-empty string"),
    ];
};
exports.validateUpload = validateUpload;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoicnZzLWZpcm13YXJlLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL21pZGRsZXdhcmUvcm91dGUtdmFsaWRhdGlvbnMvcnZzLWZpcm13YXJlLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUFBLHlEQUFnRDtBQUVoRCx3QkFBa0M7QUFFM0IsTUFBTSxnQkFBZ0IsR0FBRyxHQUFHLEVBQUU7SUFDcEMsT0FBTztRQUNOLElBQUEseUJBQUssRUFBQyxVQUFVLENBQUM7YUFDZixRQUFRLEVBQUU7YUFDVixRQUFRLEVBQUU7YUFDVixXQUFXLENBQUMscUNBQXFDLENBQUM7YUFDbEQsTUFBTSxDQUFDLGdCQUFhLENBQUM7YUFDckIsV0FBVyxDQUFDLHlGQUF5RixDQUFDO1FBQ3hHLElBQUEsd0JBQUksRUFBQyxjQUFjLENBQUMsQ0FBQyxRQUFRLEVBQUUsQ0FBQyxRQUFRLEVBQUUsQ0FBQyxXQUFXLENBQUMseUNBQXlDLENBQUM7UUFDakcsSUFBQSx3QkFBSSxFQUFDLE1BQU0sQ0FBQyxDQUFDLFFBQVEsRUFBRSxDQUFDLFFBQVEsRUFBRSxDQUFDLFdBQVcsQ0FBQyxpQ0FBaUMsQ0FBQztLQUNqRixDQUFDO0FBQ0gsQ0FBQyxDQUFDO0FBWFcsUUFBQSxnQkFBZ0Isb0JBVzNCO0FBRUssTUFBTSxzQkFBc0IsR0FBRyxHQUFHLEVBQUU7SUFDMUMsT0FBTztRQUNOLElBQUEseUJBQUssRUFBQyxVQUFVLENBQUM7YUFDZixRQUFRLEVBQUU7YUFDVixRQUFRLEVBQUU7YUFDVixXQUFXLENBQUMscUNBQXFDLENBQUM7YUFDbEQsTUFBTSxDQUFDLGdCQUFhLENBQUM7YUFDckIsV0FBVyxDQUFDLHlGQUF5RixDQUFDO0tBQ3hHLENBQUM7QUFDSCxDQUFDLENBQUM7QUFUVyxRQUFBLHNCQUFzQiwwQkFTakM7QUFFSyxNQUFNLGNBQWMsR0FBRyxHQUFHLEVBQUU7SUFDbEMsT0FBTztRQUNOLElBQUEseUJBQUssRUFBQyxVQUFVLENBQUM7YUFDZixRQUFRLEVBQUU7YUFDVixRQUFRLEVBQUU7YUFDVixXQUFXLENBQUMscUNBQXFDLENBQUM7YUFDbEQsTUFBTSxDQUFDLGdCQUFhLENBQUM7YUFDckIsV0FBVyxDQUFDLHlGQUF5RixDQUFDO1FBQ3hHLElBQUEsd0JBQUksRUFBQyxVQUFVLENBQUMsQ0FBQyxRQUFRLEVBQUUsQ0FBQyxRQUFRLEVBQUUsQ0FBQyxXQUFXLENBQUMscUNBQXFDLENBQUM7S0FDekYsQ0FBQztBQUNILENBQUMsQ0FBQztBQVZXLFFBQUEsY0FBYyxrQkFVekIifQ==