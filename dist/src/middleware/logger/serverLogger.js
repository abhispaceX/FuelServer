"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.serverLogger = void 0;
const wavefuel_utils_1 = require("wavefuel-utils");
const path_1 = __importDefault(require("path"));
const projectRoot = path_1.default.join(__dirname, `../../../logs/server/PID_${process.pid}`);
exports.serverLogger = wavefuel_utils_1.logger.initiateLogger(projectRoot, true);
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic2VydmVyTG9nZ2VyLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL21pZGRsZXdhcmUvbG9nZ2VyL3NlcnZlckxvZ2dlci50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7Ozs7QUFBQSxtREFBd0M7QUFDeEMsZ0RBQXdCO0FBRXhCLE1BQU0sV0FBVyxHQUFHLGNBQUksQ0FBQyxJQUFJLENBQUMsU0FBUyxFQUFFLDRCQUE0QixPQUFPLENBQUMsR0FBRyxFQUFFLENBQUMsQ0FBQztBQUN2RSxRQUFBLFlBQVksR0FBRyx1QkFBTSxDQUFDLGNBQWMsQ0FBQyxXQUFXLEVBQUUsSUFBSSxDQUFDLENBQUMifQ==