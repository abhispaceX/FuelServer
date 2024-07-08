"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.handleLogArchival = void 0;
const path_1 = __importDefault(require("path"));
const archiveLogger_1 = require("../utils/logger/archiveLogger");
const node_cron_1 = __importDefault(require("node-cron"));
function handleLogArchival() {
    const projectRoot = path_1.default.join(__dirname, `./logs`);
    // Schedule the task to run daily at midnight
    node_cron_1.default.schedule("0 0 * * *", () => {
        (0, archiveLogger_1.uploadFilesRecursivelyToS3)(projectRoot, "fus-archived-logs");
    });
}
exports.handleLogArchival = handleLogArchival;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoibG9nQXJjaGl2ZXIuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvY29yZS9jcm9uL2xvZ0FyY2hpdmVyLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7Ozs7OztBQUNBLGdEQUF3QjtBQUN4QixpRUFBMkU7QUFDM0UsMERBQTZCO0FBRTdCLFNBQWdCLGlCQUFpQjtJQUM3QixNQUFNLFdBQVcsR0FBRyxjQUFJLENBQUMsSUFBSSxDQUFDLFNBQVMsRUFBRSxRQUFRLENBQUMsQ0FBQztJQUNuRCw2Q0FBNkM7SUFDN0MsbUJBQUksQ0FBQyxRQUFRLENBQUMsV0FBVyxFQUFFLEdBQUcsRUFBRTtRQUM1QixJQUFBLDBDQUEwQixFQUFDLFdBQVcsRUFBRSxtQkFBbUIsQ0FBQyxDQUFDO0lBQ2pFLENBQUMsQ0FBQyxDQUFDO0FBQ1AsQ0FBQztBQU5ELDhDQU1DIn0=