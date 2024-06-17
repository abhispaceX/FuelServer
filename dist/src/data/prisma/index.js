"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.initiateDynamicPrismaConnectors = exports.initiatePrismaConnectors = exports.postgres = exports.mongo = void 0;
const mongoClient_1 = require("./generated/mongoClient");
const postgresClient_1 = require("./generated/postgresClient");
const serverLogger_1 = require("../../middleware/logger/serverLogger");
const index_1 = require("@prisma/extension-optimize/dist/index");
const extension_accelerate_1 = require("@prisma/extension-accelerate");
function mongoClientWithAccelerate() {
    return new mongoClient_1.PrismaClient().$extends((0, extension_accelerate_1.withAccelerate)());
}
function postgresClientWithAccelerate() {
    return new postgresClient_1.PrismaClient().$extends((0, extension_accelerate_1.withAccelerate)());
}
const mongoPrismaClient = globalThis.mongoClient ?? mongoClientWithAccelerate();
const postgresPrismaClient = globalThis.postgresClient ?? postgresClientWithAccelerate();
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
            }).$extends((0, index_1.withOptimize)());
            mongoPrismaClient.$connect();
            let mongo = _mongoPrismaClient;
            return mongo;
        }
        if (type === 'postgres') {
            const _postgresPrismaClient = new postgresClient_1.PrismaClient({
                datasources: { db: { url: datasourceUrl } },
                log: ["info", "query"]
            }).$extends((0, index_1.withOptimize)());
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiaW5kZXguanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvZGF0YS9wcmlzbWEvaW5kZXgudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQUEseURBQXNFO0FBQ3RFLCtEQUE0RTtBQUM1RSx1RUFBb0U7QUFDcEUsaUVBQXFFO0FBQ3JFLHVFQUE2RDtBQUU3RCxTQUFTLHlCQUF5QjtJQUNoQyxPQUFPLElBQUksMEJBQVcsRUFBRSxDQUFDLFFBQVEsQ0FBQyxJQUFBLHFDQUFjLEdBQUUsQ0FBQyxDQUFDO0FBQ3RELENBQUM7QUFFRCxTQUFTLDRCQUE0QjtJQUNuQyxPQUFPLElBQUksNkJBQWMsRUFBRSxDQUFDLFFBQVEsQ0FBQyxJQUFBLHFDQUFjLEdBQUUsQ0FBQyxDQUFDO0FBQ3pELENBQUM7QUFVRCxNQUFNLGlCQUFpQixHQUE4QixVQUFVLENBQUMsV0FBVyxJQUFJLHlCQUF5QixFQUFFLENBQUM7QUFDM0csTUFBTSxvQkFBb0IsR0FBaUMsVUFBVSxDQUFDLGNBQWMsSUFBSSw0QkFBNEIsRUFBRSxDQUFDO0FBRTFHLFFBQUEsS0FBSyxHQUFHLGlCQUFpQixDQUFDO0FBQzFCLFFBQUEsUUFBUSxHQUFHLG9CQUFvQixDQUFDO0FBRTdDLElBQUksT0FBTyxDQUFDLEdBQUcsQ0FBQyxRQUFRLEtBQUssWUFBWSxFQUFFLENBQUM7SUFDMUMsVUFBVSxDQUFDLFdBQVcsR0FBRyxpQkFBaUIsQ0FBQTtJQUMxQyxVQUFVLENBQUMsY0FBYyxHQUFHLG9CQUFvQixDQUFBO0FBQ2xELENBQUM7QUFFTSxLQUFLLFVBQVUsd0JBQXdCO0lBQzVDLE1BQU0saUJBQWlCLENBQUMsUUFBUSxFQUFFLENBQUM7SUFDbkMsTUFBTSxvQkFBb0IsQ0FBQyxRQUFRLEVBQUUsQ0FBQztJQUV0QyxJQUFJLEtBQUssR0FBRyxpQkFBaUIsQ0FBQztJQUM5QixJQUFJLFFBQVEsR0FBRyxvQkFBb0IsQ0FBQztJQUNwQyxPQUFPLEVBQUUsS0FBSyxFQUFFLFFBQVEsRUFBRSxDQUFBO0FBQzVCLENBQUM7QUFQRCw0REFPQztBQUVELFNBQWdCLCtCQUErQixDQUFDLElBQTBCLEVBQUUsYUFBcUI7SUFDL0YsSUFBSSxDQUFDO1FBQ0gsSUFBSSxJQUFJLEtBQUssT0FBTyxFQUFFLENBQUM7WUFDckIsTUFBTSxrQkFBa0IsR0FBRyxJQUFJLDBCQUFXLENBQUM7Z0JBQ3pDLEdBQUcsRUFBRSxDQUFDLE1BQU0sRUFBRSxPQUFPLENBQUM7Z0JBQ3RCLFdBQVcsRUFBRSxFQUFFLEVBQUUsRUFBRSxFQUFFLEdBQUcsRUFBRSxhQUFhLEVBQUUsRUFBRTthQUM1QyxDQUFDLENBQUMsUUFBUSxDQUFDLElBQUEsb0JBQVksR0FBRSxDQUFDLENBQUE7WUFDM0IsaUJBQWlCLENBQUMsUUFBUSxFQUFFLENBQUM7WUFDN0IsSUFBSSxLQUFLLEdBQUcsa0JBQWtCLENBQUE7WUFDOUIsT0FBTyxLQUFLLENBQUE7UUFDZCxDQUFDO1FBQ0QsSUFBSSxJQUFJLEtBQUssVUFBVSxFQUFFLENBQUM7WUFDeEIsTUFBTSxxQkFBcUIsR0FBRyxJQUFJLDZCQUFjLENBQUM7Z0JBQy9DLFdBQVcsRUFBRSxFQUFFLEVBQUUsRUFBRSxFQUFFLEdBQUcsRUFBRSxhQUFhLEVBQUUsRUFBRTtnQkFDM0MsR0FBRyxFQUFFLENBQUMsTUFBTSxFQUFFLE9BQU8sQ0FBQzthQUN2QixDQUFDLENBQUMsUUFBUSxDQUFDLElBQUEsb0JBQVksR0FBRSxDQUFDLENBQUE7WUFDM0Isb0JBQW9CLENBQUMsUUFBUSxFQUFFLENBQUM7WUFDaEMsSUFBSSxRQUFRLEdBQUcscUJBQXFCLENBQUE7WUFDcEMsT0FBTyxRQUFRLENBQUE7UUFDakIsQ0FBQztJQUNILENBQUM7SUFDRCxPQUFPLEdBQUcsRUFBRSxDQUFDO1FBQ1gsMkJBQVksQ0FBQyxLQUFLLENBQUMsR0FBRyxDQUFDLENBQUM7SUFDMUIsQ0FBQztBQUNILENBQUM7QUF4QkQsMEVBd0JDIn0=