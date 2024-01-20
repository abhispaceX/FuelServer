"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getDeviceLogger = exports.getFormattedDateForLogger = exports.serverLogger = void 0;
const wavefuel_utils_1 = require("wavefuel-utils");
const path_1 = __importDefault(require("path"));
const projectRoot = path_1.default.join(__dirname, `../../../logs/PID_${process.pid}`);
exports.serverLogger = wavefuel_utils_1.logger.initiateLogger(projectRoot, true);
function getFormattedDateForLogger() {
    const currentDate = new Date();
    const year = currentDate.getFullYear();
    const month = String(currentDate.getMonth() + 1).padStart(2, "0"); // Months are zero-indexed
    const day = String(currentDate.getDate()).padStart(2, "0");
    // Format the date as "yyyy-mm-dd"
    return `${year}-${month}-${day}`;
}
exports.getFormattedDateForLogger = getFormattedDateForLogger;
function getDeviceLogger(connectionString) {
    const deviceRoot = path_1.default.join(__dirname, `../../../logs/PID_${process.pid}/${getFormattedDateForLogger()}/${connectionString}`);
    return wavefuel_utils_1.logger.initiateLogger(deviceRoot, false);
}
exports.getDeviceLogger = getDeviceLogger;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic2VydmVyTG9nZ2VyLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL21pZGRsZXdhcmUvbG9nZ2VyL3NlcnZlckxvZ2dlci50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7Ozs7QUFBQSxtREFBd0M7QUFDeEMsZ0RBQXdCO0FBRXhCLE1BQU0sV0FBVyxHQUFHLGNBQUksQ0FBQyxJQUFJLENBQUMsU0FBUyxFQUFFLHFCQUFxQixPQUFPLENBQUMsR0FBRyxFQUFFLENBQUMsQ0FBQztBQUNoRSxRQUFBLFlBQVksR0FBRyx1QkFBTSxDQUFDLGNBQWMsQ0FBQyxXQUFXLEVBQUUsSUFBSSxDQUFDLENBQUM7QUFFckUsU0FBZ0IseUJBQXlCO0lBQ3hDLE1BQU0sV0FBVyxHQUFHLElBQUksSUFBSSxFQUFFLENBQUM7SUFDL0IsTUFBTSxJQUFJLEdBQUcsV0FBVyxDQUFDLFdBQVcsRUFBRSxDQUFDO0lBQ3ZDLE1BQU0sS0FBSyxHQUFHLE1BQU0sQ0FBQyxXQUFXLENBQUMsUUFBUSxFQUFFLEdBQUcsQ0FBQyxDQUFDLENBQUMsUUFBUSxDQUFDLENBQUMsRUFBRSxHQUFHLENBQUMsQ0FBQyxDQUFDLDBCQUEwQjtJQUM3RixNQUFNLEdBQUcsR0FBRyxNQUFNLENBQUMsV0FBVyxDQUFDLE9BQU8sRUFBRSxDQUFDLENBQUMsUUFBUSxDQUFDLENBQUMsRUFBRSxHQUFHLENBQUMsQ0FBQztJQUUzRCxrQ0FBa0M7SUFDbEMsT0FBTyxHQUFHLElBQUksSUFBSSxLQUFLLElBQUksR0FBRyxFQUFFLENBQUM7QUFDbEMsQ0FBQztBQVJELDhEQVFDO0FBRUQsU0FBZ0IsZUFBZSxDQUFDLGdCQUF3QjtJQUN2RCxNQUFNLFVBQVUsR0FBRyxjQUFJLENBQUMsSUFBSSxDQUFDLFNBQVMsRUFBRSxxQkFBcUIsT0FBTyxDQUFDLEdBQUcsSUFBSSx5QkFBeUIsRUFBRSxJQUFJLGdCQUFnQixFQUFFLENBQUMsQ0FBQztJQUMvSCxPQUFPLHVCQUFNLENBQUMsY0FBYyxDQUFDLFVBQVUsRUFBRSxLQUFLLENBQUMsQ0FBQztBQUNqRCxDQUFDO0FBSEQsMENBR0MifQ==