import { AccessContextRelation, ApplicationRoleContextReturn, OrganizationRelation, PostgresPrismaTransaction } from "./index";
import { Role, Prisma as postgresPrisma } from "../prisma/generated/postgresClient";
export type srvcRoleCreateType = Role & {
    AccessContext: AccessContextRelation;
} & {
    PSMApplicationRoleContexts: ApplicationRoleContextReturn[];
} & {
    LHTApplicationRoleContexts: ApplicationRoleContextReturn[];
} & {
    FUSApplicationRoleContexts: ApplicationRoleContextReturn[];
} & {
    HLOApplicationRoleContexts: ApplicationRoleContextReturn[];
} & {
    Organization: OrganizationRelation;
};
export type srvcRoleCreateManyType = srvcRoleCreateType[];
export type srvcRoleUpdateType = Role & {
    AccessContext: AccessContextRelation;
} & {
    PSMApplicationRoleContexts: ApplicationRoleContextReturn[];
} & {
    LHTApplicationRoleContexts: ApplicationRoleContextReturn[];
} & {
    FUSApplicationRoleContexts: ApplicationRoleContextReturn[];
} & {
    HLOApplicationRoleContexts: ApplicationRoleContextReturn[];
} & {
    Organization: OrganizationRelation;
};
export type srvcRoleUpdateManyType = srvcRoleUpdateType[];
export type srvcRoleDeleteType = Role & {
    AccessContext: AccessContextRelation;
} & {
    PSMApplicationRoleContexts: ApplicationRoleContextReturn[];
} & {
    LHTApplicationRoleContexts: ApplicationRoleContextReturn[];
} & {
    FUSApplicationRoleContexts: ApplicationRoleContextReturn[];
} & {
    HLOApplicationRoleContexts: ApplicationRoleContextReturn[];
} & {
    Organization: OrganizationRelation;
};
export type srvcRoleDeleteManyType = srvcRoleDeleteType[];
export type srvcRoleReadByIdType = (Role & {
    AccessContext: AccessContextRelation;
} & {
    PSMApplicationRoleContexts: ApplicationRoleContextReturn[];
} & {
    LHTApplicationRoleContexts: ApplicationRoleContextReturn[];
} & {
    FUSApplicationRoleContexts: ApplicationRoleContextReturn[];
} & {
    HLOApplicationRoleContexts: ApplicationRoleContextReturn[];
} & {
    Organization: OrganizationRelation;
}) | null;
export type srvcRoleReadManyByIdType = srvcRoleReadByIdType[];
export type srvcRoleReadType = (Role & {
    AccessContext?: AccessContextRelation;
} & {
    PSMApplicationRoleContexts?: ApplicationRoleContextReturn[];
} & {
    LHTApplicationRoleContexts?: ApplicationRoleContextReturn[];
} & {
    FUSApplicationRoleContexts?: ApplicationRoleContextReturn[];
} & {
    HLOApplicationRoleContexts?: ApplicationRoleContextReturn[];
} & {
    Organization?: OrganizationRelation;
}) | null;
export type srvcRoleReadManyType = (Role & {
    AccessContext?: AccessContextRelation;
} & {
    PSMApplicationRoleContexts?: ApplicationRoleContextReturn[];
} & {
    LHTApplicationRoleContexts?: ApplicationRoleContextReturn[];
} & {
    FUSApplicationRoleContexts?: ApplicationRoleContextReturn[];
} & {
    HLOApplicationRoleContexts?: ApplicationRoleContextReturn[];
} & {
    Organization?: OrganizationRelation;
})[];
export type srvcRoleReadFirstorThrowType = Role & {
    AccessContext?: AccessContextRelation;
} & {
    PSMApplicationRoleContexts?: ApplicationRoleContextReturn[];
} & {
    LHTApplicationRoleContexts?: ApplicationRoleContextReturn[];
} & {
    FUSApplicationRoleContexts?: ApplicationRoleContextReturn[];
} & {
    HLOApplicationRoleContexts?: ApplicationRoleContextReturn[];
} & {
    Organization?: OrganizationRelation;
};
export type srvcRoleReadFirstType = srvcRoleReadFirstorThrowType | null;
export declare function srvcRoleCacheByObject(roles: srvcRoleReadType[]): void;
/**
 * Creates an role and an associated account in a database.
 *
 * @param {postgresPrisma.RoleCreateArgs} query - An object containing role and account data.
 * @returns {Promise<srvcRoleCreateType>} - A Promise that resolves to the created role.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcRoleCreate(query: postgresPrisma.RoleCreateArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcRoleCreateType>;
/**
 * Creates an role and an associated account in a database.
 *
 * @param {postgresPrisma.RoleCreateManyArgs} query - An object containing role and account data.
 * @returns {Promise<srvcRoleCreateManyType>} - A Promise that resolves to the created role.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcRoleCreateMany(query: postgresPrisma.RoleCreateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcRoleCreateManyType>;
/**
 * Deletes an role, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.RoleDeleteArgs} query - An object containing information related to the role to be deleted.
 * @returns {Promise<srvcRoleDeleteType>} - A Promise that resolves to the deleted role if successful.
 * @throws {Error} - If the role or associated entities are not found or the operation is not valid.
 */
export declare function srvcRoleDelete(query: postgresPrisma.RoleDeleteArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcRoleDeleteType>;
/**
 * Deletes an role, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.RoleDeleteManyArgs} query - An object containing information related to the role to be deleted.
 * @returns {Promise<srvcRoleDeleteManyType>} - A Promise that resolves to the deleted role if successful.
 * @throws {Error} - If the role or associated entities are not found or the operation is not valid.
 */
export declare function srvcRoleDeleteMany(query: postgresPrisma.RoleDeleteManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcRoleDeleteManyType>;
/**
 * Finds and retrieves an role from a database based on specified criteria.
 *
 * @param {postgresPrisma.RoleFindUniqueArgs} query - An object containing search criteria and options for role retrieval.
 * @returns {Promise<srvcRoleReadType>} - A Promise that resolves to an array of roles that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcRoleRead(query: postgresPrisma.RoleFindUniqueArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcRoleReadType>;
/**
 * Finds and retrieves an role from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for role retrieval.
 * @returns {Promise<srvcRoleReadByIdType>} - A Promise that resolves to an array of roles that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcRoleReadById(id: string, postgresTx?: PostgresPrismaTransaction): Promise<srvcRoleReadByIdType>;
/**
 * Finds and retrieves roles from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for role retrieval.
 * @returns {Promise<srvcRoleReadManyByIdType>} - A Promise that resolves to an array of roles that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcRoleReadManyById(ids: string[], postgresTx?: PostgresPrismaTransaction): Promise<srvcRoleReadManyByIdType>;
/**
 * Finds and retrieves first role from a database based on specified criteria.
 *
 * @param {postgresPrisma.RoleFindFirstArgs} query - An object containing search criteria and options for role retrieval.
 * @returns {Promise<srvcRoleReadFirstType>} - A Promise that resolves to an array of roles that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcRoleReadFirst(query: postgresPrisma.RoleFindFirstArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcRoleReadFirstType>;
/**
 * Finds and retrieves first role from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.RoleFindFirstOrThrowArgs} query - An object containing search criteria and options for role retrieval.
 * @returns {Promise<srvcRoleReadFirstorThrowType>} - A Promise that resolves to an array of roles that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcRoleReadFirstorThrow(query: postgresPrisma.RoleFindFirstOrThrowArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcRoleReadFirstorThrowType>;
/**
 * Finds and retrieves roles from a database based on specified criteria.
 *
 * @param {postgresPrisma.RoleFindManyArgs} query - An object containing search criteria and options for role retrieval.
 * @returns {Promise<srvcRoleReadManyType>} - A Promise that resolves to an array of roles that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcRoleReadMany(query: postgresPrisma.RoleFindManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcRoleReadManyType>;
/**
 * Updates a role in a database based on the provided data.
 *
 * @param {postgresPrisma.RoleUpdateArgs} query - An object containing information for updating the role.
 * @returns {Promise<srvcRoleUpdateType>} - A Promise that resolves to the updated role if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcRoleUpdate(query: postgresPrisma.RoleUpdateArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcRoleUpdateType>;
/**
 * Updates roles in a database based on the provided data.
 *
 * @param {postgresPrisma.RoleUpdateManyArgs} query - An object containing information for updating the role.
 * @returns {Promise<srvcRoleUpdateManyType>} - A Promise that resolves to the updated role if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcRoleUpdateMany(query: postgresPrisma.RoleUpdateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcRoleUpdateManyType>;
