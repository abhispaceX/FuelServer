"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.postgres = exports.mongo = exports.initiateDynamicPrismaConnectors = exports.initiatePrismaConnectors = void 0;
const mongoClient_1 = require("./generated/mongoClient");
const postgresClient_1 = require("./generated/postgresClient");
const serverLogger_1 = require("../../middleware/logger/serverLogger");
let mongoPrismaClient;
let postgresPrismaClient;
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
exports.mongo = mongoPrismaClient;
exports.postgres = postgresPrismaClient;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiaW5kZXguanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvZGF0YS9wcmlzbWEvaW5kZXgudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQUEseURBQXVFO0FBQ3ZFLCtEQUE2RTtBQUM3RSx1RUFBb0U7QUFFcEUsSUFBSSxpQkFBK0IsQ0FBQztBQUNwQyxJQUFJLG9CQUFxQyxDQUFDO0FBUTFDLElBQUksT0FBTyxDQUFDLEdBQUcsQ0FBQyxRQUFRLEtBQUssWUFBWSxFQUFFLENBQUM7SUFDMUMsaUJBQWlCLEdBQUcsSUFBSSwwQkFBWSxFQUFFLENBQUE7SUFDdEMsb0JBQW9CLEdBQUcsSUFBSSw2QkFBZSxFQUFFLENBQUE7QUFDOUMsQ0FBQztLQUNJLENBQUM7SUFDSixJQUFJLENBQUMsTUFBTSxDQUFDLFdBQVcsRUFBRSxDQUFDO1FBQ3hCLE1BQU0sQ0FBQyxXQUFXLEdBQUcsSUFBSSwwQkFBWSxFQUFFLENBQUE7SUFDekMsQ0FBQztJQUNELElBQUksQ0FBQyxNQUFNLENBQUMsY0FBYyxFQUFFLENBQUM7UUFDM0IsTUFBTSxDQUFDLGNBQWMsR0FBRyxJQUFJLDZCQUFlLEVBQUUsQ0FBQTtJQUMvQyxDQUFDO0lBQ0QsaUJBQWlCLEdBQUcsTUFBTSxDQUFDLFdBQVcsQ0FBQTtJQUN0QyxvQkFBb0IsR0FBRyxNQUFNLENBQUMsY0FBYyxDQUFBO0FBQzlDLENBQUM7QUFFTSxLQUFLLFVBQVUsd0JBQXdCO0lBQzVDLE1BQU0saUJBQWlCLENBQUMsUUFBUSxFQUFFLENBQUM7SUFDbkMsTUFBTSxvQkFBb0IsQ0FBQyxRQUFRLEVBQUUsQ0FBQztJQUV0QyxJQUFJLEtBQUssR0FBRyxpQkFBaUIsQ0FBQTtJQUM3QixJQUFJLFFBQVEsR0FBRyxvQkFBb0IsQ0FBQTtJQUNuQyxPQUFPLEVBQUUsS0FBSyxFQUFFLFFBQVEsRUFBRSxDQUFBO0FBQzVCLENBQUM7QUFQRCw0REFPQztBQUVELFNBQWdCLCtCQUErQixDQUFDLElBQTBCLEVBQUUsYUFBcUI7SUFDL0YsSUFBSSxDQUFDO1FBQ0gsSUFBSSxJQUFJLEtBQUssT0FBTyxFQUFFLENBQUM7WUFDckIsTUFBTSxrQkFBa0IsR0FBRyxJQUFJLDBCQUFZLENBQUM7Z0JBQzFDLEdBQUcsRUFBRSxDQUFDLE1BQU0sRUFBRSxPQUFPLENBQUM7Z0JBQ3RCLFdBQVcsRUFBRSxFQUFFLEVBQUUsRUFBRSxFQUFFLEdBQUcsRUFBRSxhQUFhLEVBQUUsRUFBRTthQUM1QyxDQUFDLENBQUE7WUFDRixpQkFBaUIsQ0FBQyxRQUFRLEVBQUUsQ0FBQztZQUM3QixJQUFJLEtBQUssR0FBRyxrQkFBa0IsQ0FBQTtZQUM5QixPQUFPLEtBQUssQ0FBQTtRQUNkLENBQUM7UUFDRCxJQUFJLElBQUksS0FBSyxVQUFVLEVBQUUsQ0FBQztZQUN4QixNQUFNLHFCQUFxQixHQUFHLElBQUksNkJBQWUsQ0FBQztnQkFDaEQsV0FBVyxFQUFFLEVBQUUsRUFBRSxFQUFFLEVBQUUsR0FBRyxFQUFFLGFBQWEsRUFBRSxFQUFFO2dCQUMzQyxHQUFHLEVBQUUsQ0FBQyxNQUFNLEVBQUUsT0FBTyxDQUFDO2FBQ3ZCLENBQUMsQ0FBQTtZQUNGLG9CQUFvQixDQUFDLFFBQVEsRUFBRSxDQUFDO1lBQ2hDLElBQUksUUFBUSxHQUFHLHFCQUFxQixDQUFBO1lBQ3BDLE9BQU8sUUFBUSxDQUFBO1FBQ2pCLENBQUM7SUFDSCxDQUFDO0lBQ0QsT0FBTyxHQUFHLEVBQUUsQ0FBQztRQUNYLDJCQUFZLENBQUMsS0FBSyxDQUFDLEdBQUcsQ0FBQyxDQUFDO0lBQzFCLENBQUM7QUFDSCxDQUFDO0FBeEJELDBFQXdCQztBQUVVLFFBQUEsS0FBSyxHQUFHLGlCQUFpQixDQUFBO0FBQ3pCLFFBQUEsUUFBUSxHQUFHLG9CQUFvQixDQUFBIn0=