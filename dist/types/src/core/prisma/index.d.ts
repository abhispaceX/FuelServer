import { PrismaClient as MongoClient } from "./generated/mongoClient";
import { PrismaClient as PostgresClient } from "./generated/postgresClient";
export declare const mongo: MongoClient<import("./generated/mongoClient").Prisma.PrismaClientOptions, never, import("./generated/mongoClient/runtime/library").DefaultArgs>;
export declare const postgres: PostgresClient<import("./generated/postgresClient").Prisma.PrismaClientOptions, never, import("./generated/postgresClient/runtime/library").DefaultArgs>;
export declare function initiatePrismaConnectors(): Promise<{
    mongo: MongoClient<import("./generated/mongoClient").Prisma.PrismaClientOptions, never, import("./generated/mongoClient/runtime/library").DefaultArgs>;
    postgres: PostgresClient<import("./generated/postgresClient").Prisma.PrismaClientOptions, never, import("./generated/postgresClient/runtime/library").DefaultArgs>;
}>;
export declare function initiateDynamicPrismaConnectors(type: "mongo" | "postgres", datasourceUrl: string): MongoClient<{
    log: ("info" | "query")[];
    datasources: {
        db: {
            url: string;
        };
    };
}, never, import("./generated/mongoClient/runtime/library").DefaultArgs> | PostgresClient<{
    datasources: {
        db: {
            url: string;
        };
    };
    log: ("info" | "query")[];
}, never, import("./generated/postgresClient/runtime/library").DefaultArgs> | undefined;
