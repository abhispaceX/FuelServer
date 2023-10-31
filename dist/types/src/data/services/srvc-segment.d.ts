import { PrismaClient as mongoClient } from "../prisma/generated/mongoClient";
import { PrismaClient as postgresClient, Prisma as postgresPrisma } from "../prisma/generated/postgresClient";
export interface CreateSegment {
    segment: postgresPrisma.XOR<postgresPrisma.SegmentCreateInput, postgresPrisma.SegmentUncheckedCreateInput>;
    [key: string]: any;
}
export interface DeleteSegment {
    segment: postgresPrisma.SegmentDeleteArgs;
    [key: string]: any;
}
export interface UpdateSegment {
    segment: postgresPrisma.SegmentUpdateArgs;
    [key: string]: any;
}
export interface ReadSegment {
    segment: postgresPrisma.SegmentFindManyArgs;
    [key: string]: any;
}
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateSegment} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function createSegment(data: CreateSegment, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    segmentId: string;
    operatingUnitId: string;
    projectId: string;
    name: string;
    segmentTypeId: string | null;
    asset: string[];
    isDeleted: boolean;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteSegment} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
export declare function deleteSegment(data: DeleteSegment, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    segmentId: string;
    operatingUnitId: string;
    projectId: string;
    name: string;
    segmentTypeId: string | null;
    asset: string[];
    isDeleted: boolean;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Finds and retrieves organizations from a database based on specified criteria.
 *
 * @param {ReadSegment} data - An object containing search criteria and options for organization retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of organizations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function readAllSegment(data: ReadSegment, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    segmentId: string;
    operatingUnitId: string;
    projectId: string;
    name: string;
    segmentTypeId: string | null;
    asset: string[];
    isDeleted: boolean;
    createdAt: Date;
    updatedAt: Date;
}[]>;
/**
 * Updates an organization in a database based on the provided data.
 *
 * @param {UpdateSegment} data - An object containing information for updating the organization.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated organization if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function updateSegment(data: UpdateSegment, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    segmentId: string;
    operatingUnitId: string;
    projectId: string;
    name: string;
    segmentTypeId: string | null;
    asset: string[];
    isDeleted: boolean;
    createdAt: Date;
    updatedAt: Date;
}>;
