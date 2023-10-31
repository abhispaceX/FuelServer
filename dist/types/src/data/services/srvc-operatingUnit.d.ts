import { PrismaClient as mongoClient } from "../prisma/generated/mongoClient";
import { PrismaClient as postgresClient, Prisma as postgresPrisma } from "../prisma/generated/postgresClient";
export interface CreateOperatingUnit {
    operatingUnit: postgresPrisma.XOR<postgresPrisma.OperatingUnitCreateInput, postgresPrisma.OperatingUnitUncheckedCreateInput>;
    [key: string]: any;
}
export interface DeleteOperatingUnit {
    operatingUnit: postgresPrisma.OperatingUnitDeleteArgs;
    segment: postgresPrisma.SegmentDeleteArgs;
    [key: string]: any;
}
export interface UpdateOperatingUnit {
    operatingUnit: postgresPrisma.OperatingUnitUpdateArgs;
    [key: string]: any;
}
export interface ReadOperatingUnit {
    operatingUnit: postgresPrisma.OperatingUnitFindManyArgs;
    [key: string]: any;
}
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateOperatingUnit} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function createOperatingUnit(data: CreateOperatingUnit, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    operatingUnitId: string;
    projectId: string;
    name: string;
    operatingUnitTypeId: string | null;
    assets: string[];
    addressId: string | null;
    isDeleted: boolean;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteOperatingUnit} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
export declare function deleteOperatingUnit(data: DeleteOperatingUnit, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    Project: {
        id: string;
        name: string;
        description: string | null;
        status: boolean | null;
        projectTypeId: string | null;
        assets: string[];
        accessCategory: string | null;
        installationDate: Date | null;
        serviceReport: string | null;
        isLocked: boolean;
        isDeleted: boolean;
        organizationId: string;
        addressId: string | null;
        createdAt: Date;
        updatedAt: Date;
    };
    OperatingUnitType: {
        id: string;
        name: string;
        projectId: string;
        createdAt: Date;
        updatedAt: Date;
    } | null;
    SegmentType: {
        id: string;
        name: string;
        operatingUnitId: string;
        projectId: string;
        createdAt: Date;
        updatedAt: Date;
    }[];
    Segment: {
        segmentId: string;
        operatingUnitId: string;
        projectId: string;
        name: string;
        segmentTypeId: string | null;
        asset: string[];
        isDeleted: boolean;
        createdAt: Date;
        updatedAt: Date;
    }[];
    Trigger: {
        id: string;
        name: string;
        eventId: string;
        projectId: string | null;
        operatingUnitId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }[];
    Address: {
        id: string;
        house: string | null;
        block: string | null;
        street: string | null;
        city: string | null;
        state: string | null;
        country: string | null;
        zip: number;
        isDeleted: boolean;
        createdAt: Date;
        updatedAt: Date;
    } | null;
    createdAt: Date;
    updatedAt: Date;
    _count: {
        Project: number;
        Address: number;
        OperatingUnitType: number;
        Segment: number;
        Trigger: number;
        SegmentType: number;
    };
    name: string;
    isDeleted: boolean;
    projectId: string;
    addressId: string | null;
    assets: string[];
    operatingUnitId: string;
    operatingUnitTypeId: string | null;
}>;
/**
 * Finds and retrieves organizations from a database based on specified criteria.
 *
 * @param {ReadOperatingUnit} data - An object containing search criteria and options for organization retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of organizations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function readAllOperatingUnit(data: ReadOperatingUnit, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    operatingUnitId: string;
    projectId: string;
    name: string;
    operatingUnitTypeId: string | null;
    assets: string[];
    addressId: string | null;
    isDeleted: boolean;
    createdAt: Date;
    updatedAt: Date;
}[]>;
/**
 * Updates an organization in a database based on the provided data.
 *
 * @param {UpdateOperatingUnit} data - An object containing information for updating the organization.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated organization if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function updateOperatingUnit(data: UpdateOperatingUnit, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    operatingUnitId: string;
    projectId: string;
    name: string;
    operatingUnitTypeId: string | null;
    assets: string[];
    addressId: string | null;
    isDeleted: boolean;
    createdAt: Date;
    updatedAt: Date;
}>;
