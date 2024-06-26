import { AccessContext, Organization, ProjectType, Role, Prisma as postgresPrisma } from "../prisma/generated/postgresClient";
import { AccountRelation, PostgresPrismaTransaction, ProjectRelation, VendorRelation } from "./index";
export type OrganizationRelation = {
    id: string;
    name: string;
};
export type srvcOrganizationCreateType = Organization & {
    Accounts: AccountRelation[];
} & {
    Projects: ProjectRelation[];
} & {
    ProjectTypes: ProjectType[];
} & {
    Roles: Role[];
} & {
    AccessContext: AccessContext[];
} & {
    Vendors: VendorRelation[];
};
export type srvcOrganizationCreateManyType = srvcOrganizationCreateType[];
export type srvcOrganizationUpdateType = Organization & {
    Accounts: AccountRelation[];
} & {
    Projects: ProjectRelation[];
} & {
    ProjectTypes: ProjectType[];
} & {
    Roles: Role[];
} & {
    AccessContext: AccessContext[];
} & {
    Vendors: VendorRelation[];
};
export type srvcOrganizationUpdateManyType = srvcOrganizationUpdateType[];
export type srvcOrganizationDeleteType = Organization & {
    Accounts: AccountRelation[];
} & {
    Projects: ProjectRelation[];
} & {
    ProjectTypes: ProjectType[];
} & {
    Roles: Role[];
} & {
    AccessContext: AccessContext[];
} & {
    Vendors: VendorRelation[];
};
export type srvcOrganizationDeleteManyType = srvcOrganizationDeleteType[];
export type srvcOrganizationReadByIdType = (Organization & {
    Accounts: AccountRelation[];
} & {
    Projects: ProjectRelation[];
} & {
    ProjectTypes: ProjectType[];
} & {
    Roles: Role[];
} & {
    AccessContext: AccessContext[];
} & {
    Vendors: VendorRelation[];
}) | null;
export type srvcOrganizationReadManyByIdType = srvcOrganizationReadByIdType[];
export type srvcOrganizationReadType = (Organization & {
    Accounts?: AccountRelation[];
} & {
    Projects?: ProjectRelation[];
} & {
    ProjectTypes?: ProjectType[];
} & {
    Roles?: Role[];
} & {
    AccessContext?: AccessContext[];
} & {
    Vendors?: VendorRelation[];
}) | null;
export type srvcOrganizationReadManyType = (Organization & {
    Accounts?: AccountRelation[];
} & {
    Projects?: ProjectRelation[];
} & {
    ProjectTypes?: ProjectType[];
} & {
    Roles?: Role[];
} & {
    AccessContext?: AccessContext[];
} & {
    Vendors?: VendorRelation[];
})[];
export type srvcOrganizationReadFirstorThrowType = Organization & {
    Accounts?: AccountRelation[];
} & {
    Projects?: ProjectRelation[];
} & {
    ProjectTypes?: ProjectType[];
} & {
    Roles?: Role[];
} & {
    AccessContext?: AccessContext[];
} & {
    Vendors?: VendorRelation[];
};
export type srvcOrganizationReadFirstType = srvcOrganizationReadFirstorThrowType | null;
export declare function srvcOrganizationCacheByObject(organizations: any[]): void;
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {postgresPrisma.OrganizationCreateArgs} query - An object containing organization and account data.
 * @returns {Promise<srvcOrganizationCreateType>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcOrganizationCreate(query: postgresPrisma.OrganizationCreateArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcOrganizationCreateType>;
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {postgresPrisma.OrganizationCreateManyArgs} query - An object containing organization and account data.
 * @returns {Promise<srvcOrganizationCreateManyType>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcOrganizationCreateMany(query: postgresPrisma.OrganizationCreateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcOrganizationCreateManyType>;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.OrganizationDeleteArgs} query - An object containing information related to the organization to be deleted.
 * @returns {Promise<srvcOrganizationDeleteType>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
export declare function srvcOrganizationDelete(query: postgresPrisma.OrganizationDeleteArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcOrganizationDeleteType>;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.OrganizationDeleteManyArgs} query - An object containing information related to the organization to be deleted.
 * @returns {Promise<srvcOrganizationDeleteManyType>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
export declare function srvcOrganizationDeleteMany(query: postgresPrisma.OrganizationDeleteManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcOrganizationDeleteManyType>;
/**
 * Finds and retrieves an organization from a database based on specified criteria.
 *
 * @param {postgresPrisma.OrganizationFindUniqueArgs} query - An object containing search criteria and options for organization retrieval.
 * @returns {Promise<srvcOrganizationReadType>} - A Promise that resolves to an array of organizations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcOrganizationRead(query: postgresPrisma.OrganizationFindUniqueArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcOrganizationReadType>;
/**
 * Finds and retrieves an organization from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for organization retrieval.
 * @returns {Promise<srvcOrganizationReadByIdType>} - A Promise that resolves to an array of organizations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcOrganizationReadById(id: string, postgresTx?: PostgresPrismaTransaction): Promise<srvcOrganizationReadByIdType>;
/**
 * Finds and retrieves organizations from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for organization retrieval.
 * @returns {Promise<srvcOrganizationReadManyByIdType>} - A Promise that resolves to an array of organizations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcOrganizationReadManyById(ids: string[], postgresTx?: PostgresPrismaTransaction): Promise<srvcOrganizationReadManyByIdType>;
/**
 * Finds and retrieves first organization from a database based on specified criteria.
 *
 * @param {postgresPrisma.OrganizationFindFirstArgs} query - An object containing search criteria and options for organization retrieval.
 * @returns {Promise<srvcOrganizationReadFirstType>} - A Promise that resolves to an array of organizations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcOrganizationReadFirst(query: postgresPrisma.OrganizationFindFirstArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcOrganizationReadFirstType>;
/**
 * Finds and retrieves first organization from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.OrganizationFindFirstOrThrowArgs} query - An object containing search criteria and options for organization retrieval.
 * @returns {Promise<srvcOrganizationReadFirstorThrowType>} - A Promise that resolves to an array of organizations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcOrganizationReadFirstorThrow(query: postgresPrisma.OrganizationFindFirstOrThrowArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcOrganizationReadFirstorThrowType>;
/**
 * Finds and retrieves organizations from a database based on specified criteria.
 *
 * @param {postgresPrisma.OrganizationFindManyArgs} query - An object containing search criteria and options for organization retrieval.
 * @returns {Promise<srvcOrganizationReadManyType>} - A Promise that resolves to an array of organizations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcOrganizationReadMany(query: postgresPrisma.OrganizationFindManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcOrganizationReadManyType>;
/**
 * Updates a organization in a database based on the provided data.
 *
 * @param {postgresPrisma.OrganizationUpdateArgs} query - An object containing information for updating the organization.
 * @returns {Promise<srvcOrganizationUpdateType>} - A Promise that resolves to the updated organization if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcOrganizationUpdate(query: postgresPrisma.OrganizationUpdateArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcOrganizationUpdateType>;
/**
 * Updates organizations in a database based on the provided data.
 *
 * @param {postgresPrisma.OrganizationUpdateManyArgs} query - An object containing information for updating the organization.
 * @returns {Promise<srvcOrganizationUpdateManyType>} - A Promise that resolves to the updated organization if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcOrganizationUpdateMany(query: postgresPrisma.OrganizationUpdateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcOrganizationUpdateManyType>;
