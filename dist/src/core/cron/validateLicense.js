"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.handleLicenseValidation = void 0;
const node_cron_1 = __importDefault(require("node-cron"));
const integrity_1 = require("../integrity");
function handleLicenseValidation() {
    node_cron_1.default.schedule('0 */6 * * *', () => {
        (0, integrity_1.validateLicense)();
    });
}
exports.handleLicenseValidation = handleLicenseValidation;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoidmFsaWRhdGVMaWNlbnNlLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2NvcmUvY3Jvbi92YWxpZGF0ZUxpY2Vuc2UudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7Ozs7O0FBQUEsMERBQTZCO0FBQzdCLDRDQUErQztBQUUvQyxTQUFnQix1QkFBdUI7SUFDbkMsbUJBQUksQ0FBQyxRQUFRLENBQUMsYUFBYSxFQUFFLEdBQUcsRUFBRTtRQUM5QixJQUFBLDJCQUFlLEdBQUUsQ0FBQztJQUN0QixDQUFDLENBQUMsQ0FBQztBQUNQLENBQUM7QUFKRCwwREFJQyJ9