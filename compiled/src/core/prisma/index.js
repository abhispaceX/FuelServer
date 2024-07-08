"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.initiateDynamicPrismaConnectors = exports.initiatePrismaConnectors = exports.postgres = exports.mongo = void 0;
const serverLogger_1 = require("../utils/logger/serverLogger");
const mongoClient_1 = require("./generated/mongoClient");
const postgresClient_1 = require("./generated/postgresClient");
const mongoPrismaClient = globalThis.mongoClient ?? new mongoClient_1.PrismaClient();
const postgresPrismaClient = globalThis.postgresClient ?? new postgresClient_1.PrismaClient();
exports.mongo = mongoPrismaClient;
exports.postgres = postgresPrismaClient;
if (process.env.NODE_ENV !== 'production') {
    globalThis.mongoClient = mongoPrismaClient;
    globalThis.postgresClient = postgresPrismaClient;
}
async function initiatePrismaConnectors() {
    await mongoPrismaClient.$connect();
    await postgresPrismaClient.$connect();
    let mongo = mongoPrismaClient;
    let postgres = postgresPrismaClient;
    return { mongo, postgres };
}
exports.initiatePrismaConnectors = initiatePrismaConnectors;
function initiateDynamicPrismaConnectors(type, datasourceUrl) {
    try {
        if (type === 'mongo') {
            const _mongoPrismaClient = new mongoClient_1.PrismaClient({
                log: ["info", "query"],
                datasources: { db: { url: datasourceUrl } }
            });
            mongoPrismaClient.$connect();
            let mongo = _mongoPrismaClient;
            return mongo;
        }
        if (type === 'postgres') {
            const _postgresPrismaClient = new postgresClient_1.PrismaClient({
                datasources: { db: { url: datasourceUrl } },
                log: ["info", "query"]
            });
            postgresPrismaClient.$connect();
            let postgres = _postgresPrismaClient;
            return postgres;
        }
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
    }
}
exports.initiateDynamicPrismaConnectors = initiateDynamicPrismaConnectors;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiaW5kZXguanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvY29yZS9wcmlzbWEvaW5kZXgudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQUEsK0RBQTREO0FBQzVELHlEQUFzRTtBQUN0RSwrREFBNEU7QUFPNUUsTUFBTSxpQkFBaUIsR0FBZ0IsVUFBVSxDQUFDLFdBQVcsSUFBSSxJQUFJLDBCQUFXLEVBQUUsQ0FBQztBQUNuRixNQUFNLG9CQUFvQixHQUFtQixVQUFVLENBQUMsY0FBYyxJQUFJLElBQUksNkJBQWMsRUFBRSxDQUFDO0FBRWxGLFFBQUEsS0FBSyxHQUFHLGlCQUFpQixDQUFDO0FBQzFCLFFBQUEsUUFBUSxHQUFHLG9CQUFvQixDQUFDO0FBRTdDLElBQUksT0FBTyxDQUFDLEdBQUcsQ0FBQyxRQUFRLEtBQUssWUFBWSxFQUFFLENBQUM7SUFDMUMsVUFBVSxDQUFDLFdBQVcsR0FBRyxpQkFBaUIsQ0FBQTtJQUMxQyxVQUFVLENBQUMsY0FBYyxHQUFHLG9CQUFvQixDQUFBO0FBQ2xELENBQUM7QUFFTSxLQUFLLFVBQVUsd0JBQXdCO0lBQzVDLE1BQU0saUJBQWlCLENBQUMsUUFBUSxFQUFFLENBQUM7SUFDbkMsTUFBTSxvQkFBb0IsQ0FBQyxRQUFRLEVBQUUsQ0FBQztJQUV0QyxJQUFJLEtBQUssR0FBRyxpQkFBaUIsQ0FBQztJQUM5QixJQUFJLFFBQVEsR0FBRyxvQkFBb0IsQ0FBQztJQUNwQyxPQUFPLEVBQUUsS0FBSyxFQUFFLFFBQVEsRUFBRSxDQUFBO0FBQzVCLENBQUM7QUFQRCw0REFPQztBQUVELFNBQWdCLCtCQUErQixDQUFDLElBQTBCLEVBQUUsYUFBcUI7SUFDL0YsSUFBSSxDQUFDO1FBQ0gsSUFBSSxJQUFJLEtBQUssT0FBTyxFQUFFLENBQUM7WUFDckIsTUFBTSxrQkFBa0IsR0FBRyxJQUFJLDBCQUFXLENBQUM7Z0JBQ3pDLEdBQUcsRUFBRSxDQUFDLE1BQU0sRUFBRSxPQUFPLENBQUM7Z0JBQ3RCLFdBQVcsRUFBRSxFQUFFLEVBQUUsRUFBRSxFQUFFLEdBQUcsRUFBRSxhQUFhLEVBQUUsRUFBRTthQUM1QyxDQUFDLENBQUE7WUFDRixpQkFBaUIsQ0FBQyxRQUFRLEVBQUUsQ0FBQztZQUM3QixJQUFJLEtBQUssR0FBRyxrQkFBa0IsQ0FBQTtZQUM5QixPQUFPLEtBQUssQ0FBQTtRQUNkLENBQUM7UUFDRCxJQUFJLElBQUksS0FBSyxVQUFVLEVBQUUsQ0FBQztZQUN4QixNQUFNLHFCQUFxQixHQUFHLElBQUksNkJBQWMsQ0FBQztnQkFDL0MsV0FBVyxFQUFFLEVBQUUsRUFBRSxFQUFFLEVBQUUsR0FBRyxFQUFFLGFBQWEsRUFBRSxFQUFFO2dCQUMzQyxHQUFHLEVBQUUsQ0FBQyxNQUFNLEVBQUUsT0FBTyxDQUFDO2FBQ3ZCLENBQUMsQ0FBQTtZQUNGLG9CQUFvQixDQUFDLFFBQVEsRUFBRSxDQUFDO1lBQ2hDLElBQUksUUFBUSxHQUFHLHFCQUFxQixDQUFBO1lBQ3BDLE9BQU8sUUFBUSxDQUFBO1FBQ2pCLENBQUM7SUFDSCxDQUFDO0lBQ0QsT0FBTyxHQUFHLEVBQUUsQ0FBQztRQUNYLDJCQUFZLENBQUMsS0FBSyxDQUFDLEdBQUcsQ0FBQyxDQUFDO0lBQzFCLENBQUM7QUFDSCxDQUFDO0FBeEJELDBFQXdCQyJ9