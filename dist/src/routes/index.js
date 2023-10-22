"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const api_1 = __importDefault(require("./api"));
/**
 * Sets up routes for the provided Express application
 *
 * @param {Application} server - The Express Application object
 */
const setRoutes = (server) => {
    /**
     * HTTP/HTTPS Router
     */
    //server.use("/protocol", protocolRouter);
    server.use("/api", api_1.default);
};
exports.default = setRoutes;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiaW5kZXguanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi9zcmMvcm91dGVzL2luZGV4LnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7Ozs7O0FBQ0EsZ0RBQThCO0FBRTlCOzs7O0dBSUc7QUFDSCxNQUFNLFNBQVMsR0FBRyxDQUFDLE1BQW1CLEVBQVEsRUFBRTtJQUMvQzs7T0FFRztJQUNILDBDQUEwQztJQUN2QyxNQUFNLENBQUMsR0FBRyxDQUFDLE1BQU0sRUFBRSxhQUFTLENBQUMsQ0FBQztBQUNsQyxDQUFDLENBQUM7QUFFRixrQkFBZSxTQUFTLENBQUMifQ==