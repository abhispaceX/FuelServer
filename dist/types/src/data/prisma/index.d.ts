import { PrismaClient as _mongoClient } from "./generated/mongoClient";
import { PrismaClient as _postgresClient } from "./generated/postgresClient";
declare global {
    var mongoClient: _mongoClient;
    var postgresClient: _postgresClient;
}
export declare function initiatePrismaConnectors(): Promise<{
    mongo: _mongoClient<import("./generated/mongoClient").Prisma.PrismaClientOptions, never, import("./generated/mongoClient/runtime/library").DefaultArgs>;
    postgres: _postgresClient<import("./generated/postgresClient").Prisma.PrismaClientOptions, never, import("./generated/postgresClient/runtime/library").DefaultArgs>;
}>;
export declare let mongo: _mongoClient<import("./generated/mongoClient").Prisma.PrismaClientOptions, never, import("./generated/mongoClient/runtime/library").DefaultArgs>;
export declare let postgres: _postgresClient<import("./generated/postgresClient").Prisma.PrismaClientOptions, never, import("./generated/postgresClient/runtime/library").DefaultArgs>;
