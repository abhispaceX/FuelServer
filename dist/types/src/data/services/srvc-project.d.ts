import { PrismaClient as mongoClient } from "../prisma/generated/mongoClient";
import { PrismaClient as postgresClient, Prisma as postgresPrisma } from "../prisma/generated/postgresClient";
export interface CreateProject {
    project: postgresPrisma.XOR<postgresPrisma.ProjectCreateInput, postgresPrisma.ProjectUncheckedCreateInput>;
    [key: string]: any;
}
export interface DeleteProject {
    project: postgresPrisma.ProjectDeleteArgs;
    [key: string]: any;
}
export interface UpdateProject {
    project: postgresPrisma.ProjectUpdateArgs;
    [key: string]: any;
}
export interface ReadProject {
    project: postgresPrisma.ProjectFindManyArgs;
    [key: string]: any;
}
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateProject} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function createProject(data: CreateProject, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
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
}>;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteProject} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
export declare function deleteProject(data: DeleteProject, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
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
}>;
/**
 * Finds and retrieves organizations from a database based on specified criteria.
 *
 * @param {ReadProject} data - An object containing search criteria and options for organization retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of organizations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function readAllProject(data: ReadProject, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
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
}[]>;
/**
 * Updates an organization in a database based on the provided data.
 *
 * @param {UpdateProject} data - An object containing information for updating the organization.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated organization if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function updateProject(data: UpdateProject, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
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
}>;
