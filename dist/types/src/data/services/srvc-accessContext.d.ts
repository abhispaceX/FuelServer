import { PrismaClient as postgresClient, Prisma as postgresPrisma } from "../prisma/generated/postgresClient";
import { PrismaClient as mongoClient } from "../prisma/generated/mongoClient";
export interface CreateAccessContext {
    accessContext: postgresPrisma.XOR<postgresPrisma.AccessContextCreateInput, postgresPrisma.AccessContextUncheckedCreateInput> | Record<string, never>;
    [key: string]: any;
}
export interface DeleteAccessContext {
    accessContext: postgresPrisma.AccessContextDeleteArgs;
    [key: string]: any;
}
export interface UpdateAccessContext {
    accessContext: postgresPrisma.AccessContextUpdateArgs;
    [key: string]: any;
}
export interface ReadAccessContext {
    accessContext: postgresPrisma.AccessContextFindManyArgs;
    [key: string]: any;
}
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateAccessContext} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {AccessContext} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function createAccessContext(data: CreateAccessContext, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    routes: postgresPrisma.JsonValue[];
    methods: postgresPrisma.JsonValue[];
    actions: postgresPrisma.JsonValue[];
    params: postgresPrisma.JsonValue[];
    query: postgresPrisma.JsonValue[];
    expirationDate: Date | null;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteAccessContext} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
export declare function deleteAccessContext(data: DeleteAccessContext, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    routes: postgresPrisma.JsonValue[];
    methods: postgresPrisma.JsonValue[];
    actions: postgresPrisma.JsonValue[];
    params: postgresPrisma.JsonValue[];
    query: postgresPrisma.JsonValue[];
    expirationDate: Date | null;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Finds and retrieves organizations from a database based on specified criteria.
 *
 * @param {ReadAccessContext} data - An object containing search criteria and options for organization retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of organizations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function readAllAccessContext(data: ReadAccessContext, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    routes: postgresPrisma.JsonValue[];
    methods: postgresPrisma.JsonValue[];
    actions: postgresPrisma.JsonValue[];
    params: postgresPrisma.JsonValue[];
    query: postgresPrisma.JsonValue[];
    expirationDate: Date | null;
    createdAt: Date;
    updatedAt: Date;
}[]>;
/**
 * Updates an organization in a database based on the provided data.
 *
 * @param {UpdateAccessContext} data - An object containing information for updating the organization.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated organization if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function updateAccessContext(data: UpdateAccessContext, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    routes: postgresPrisma.JsonValue[];
    methods: postgresPrisma.JsonValue[];
    actions: postgresPrisma.JsonValue[];
    params: postgresPrisma.JsonValue[];
    query: postgresPrisma.JsonValue[];
    expirationDate: Date | null;
    createdAt: Date;
    updatedAt: Date;
}>;
