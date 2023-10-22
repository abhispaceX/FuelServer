"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.postgres = exports.mongo = void 0;
var mongoClient_1 = require("./generated/mongoClient");
var postgresClient_1 = require("./generated/postgresClient");
var mongoPrismaClient;
var postgresPrismaClient;
if (process.env.NODE_ENV === 'production') {
    mongoPrismaClient = new mongoClient_1.PrismaClient();
    postgresPrismaClient = new postgresClient_1.PrismaClient();
}
else {
    if (!global.mongoClient) {
        global.mongoClient = new mongoClient_1.PrismaClient();
    }
    if (!global.postgresClient) {
        global.postgresClient = new postgresClient_1.PrismaClient();
    }
    mongoPrismaClient = global.mongoClient;
    postgresPrismaClient = global.postgresClient;
}
exports.mongo = mongoPrismaClient;
exports.postgres = postgresPrismaClient;
