import { Address, Document, OperatingUnit, OperatingUnitType, Organization, PricingPolicy, Project, ProjectType, ServiceReport, Ticket, Prisma as postgresPrisma } from "../prisma/generated/postgresClient";
import { PostgresPrismaTransaction } from "./index";
export type srvcProjectCreateType = Project & {
    Address: Address | null;
} & {
    Documents: Document[];
} & {
    OperatingUnits: OperatingUnit[];
} & {
    OperatingUnitTypes: OperatingUnitType[];
} & {
    Organization: Organization;
} & {
    ProjectType: ProjectType | null;
} & {
    ServiceReports: ServiceReport[];
} & {
    Tickets: Ticket[];
} & {
    PricingPolicy: PricingPolicy;
};
export type srvcProjectCreateManyType = srvcProjectCreateType[];
export type srvcProjectUpdateType = Project & {
    Address: Address | null;
} & {
    Documents: Document[];
} & {
    OperatingUnits: OperatingUnit[];
} & {
    OperatingUnitTypes: OperatingUnitType[];
} & {
    Organization: Organization;
} & {
    ProjectType: ProjectType | null;
} & {
    ServiceReports: ServiceReport[];
} & {
    Tickets: Ticket[];
} & {
    PricingPolicy: PricingPolicy;
};
export type srvcProjectUpdateManyType = srvcProjectUpdateType[];
export type srvcProjectDeleteType = Project & {
    Address: Address | null;
} & {
    Documents: Document[];
} & {
    OperatingUnits: OperatingUnit[];
} & {
    OperatingUnitTypes: OperatingUnitType[];
} & {
    Organization: Organization;
} & {
    ProjectType: ProjectType | null;
} & {
    ServiceReports: ServiceReport[];
} & {
    Tickets: Ticket[];
} & {
    PricingPolicy: PricingPolicy;
};
export type srvcProjectDeleteManyType = srvcProjectDeleteType[];
export type srvcProjectReadByIdType = (Project & {
    Address: Address | null;
} & {
    Documents: Document[];
} & {
    OperatingUnits: OperatingUnit[];
} & {
    OperatingUnitTypes: OperatingUnitType[];
} & {
    Organization: Organization;
} & {
    ProjectType: ProjectType | null;
} & {
    ServiceReports: ServiceReport[];
} & {
    Tickets: Ticket[];
} & {
    PricingPolicy: PricingPolicy;
}) | null;
export type srvcProjectReadManyByIdType = srvcProjectReadByIdType[];
export type srvcProjectReadType = (Project & {
    Address?: Address | null;
} & {
    Documents?: Document[];
} & {
    OperatingUnits?: OperatingUnit[];
} & {
    OperatingUnitTypes?: OperatingUnitType[];
} & {
    Organization?: Organization;
} & {
    ProjectType?: ProjectType | null;
} & {
    ServiceReports?: ServiceReport[];
} & {
    Tickets?: Ticket[];
} & {
    PricingPolicy?: PricingPolicy;
}) | null;
export type srvcProjectReadManyType = (Project & {
    Address?: Address | null;
} & {
    Documents?: Document[];
} & {
    OperatingUnits?: OperatingUnit[];
} & {
    OperatingUnitTypes?: OperatingUnitType[];
} & {
    Organization?: Organization;
} & {
    ProjectType?: ProjectType | null;
} & {
    ServiceReports?: ServiceReport[];
} & {
    Tickets?: Ticket[];
} & {
    PricingPolicy?: PricingPolicy;
})[];
export type srvcProjectReadFirstorThrowType = Project & {
    Address?: Address | null;
} & {
    Documents?: Document[];
} & {
    OperatingUnits?: OperatingUnit[];
} & {
    OperatingUnitTypes?: OperatingUnitType[];
} & {
    Organization?: Organization;
} & {
    ProjectType?: ProjectType | null;
} & {
    ServiceReports?: ServiceReport[];
} & {
    Tickets?: Ticket[];
} & {
    PricingPolicy?: PricingPolicy;
};
export type srvcProjectReadFirstType = srvcProjectReadFirstorThrowType | null;
export declare function srvcProjectCacheByObject(projects: srvcProjectReadType[]): void;
/**
 * Creates an project and an associated account in a database.
 *
 * @param {postgresPrisma.ProjectCreateArgs} query - An object containing project and account data.
 * @returns {Promise<srvcProjectCreateType>} - A Promise that resolves to the created project.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcProjectCreate(query: postgresPrisma.ProjectCreateArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcProjectCreateType>;
/**
 * Creates an project and an associated account in a database.
 *
 * @param {postgresPrisma.ProjectCreateManyArgs} query - An object containing project and account data.
 * @returns {Promise<srvcProjectCreateManyType>} - A Promise that resolves to the created project.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcProjectCreateMany(query: postgresPrisma.ProjectCreateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcProjectCreateManyType>;
/**
 * Deletes an project, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.ProjectDeleteArgs} query - An object containing information related to the project to be deleted.
 * @returns {Promise<srvcProjectDeleteType>} - A Promise that resolves to the deleted project if successful.
 * @throws {Error} - If the project or associated entities are not found or the operation is not valid.
 */
export declare function srvcProjectDelete(query: postgresPrisma.ProjectDeleteArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcProjectDeleteType>;
/**
 * Deletes an project, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.ProjectDeleteManyArgs} query - An object containing information related to the project to be deleted.
 * @returns {Promise<srvcProjectDeleteManyType>} - A Promise that resolves to the deleted project if successful.
 * @throws {Error} - If the project or associated entities are not found or the operation is not valid.
 */
export declare function srvcProjectDeleteMany(query: postgresPrisma.ProjectDeleteManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcProjectDeleteManyType>;
/**
 * Finds and retrieves an project from a database based on specified criteria.
 *
 * @param {postgresPrisma.ProjectFindUniqueArgs} query - An object containing search criteria and options for project retrieval.
 * @returns {Promise<srvcProjectReadType>} - A Promise that resolves to an array of projects that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcProjectRead(query: postgresPrisma.ProjectFindUniqueArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcProjectReadType>;
/**
 * Finds and retrieves an project from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for project retrieval.
 * @returns {Promise<srvcProjectReadByIdType>} - A Promise that resolves to an array of projects that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcProjectReadById(id: string, postgresTx?: PostgresPrismaTransaction): Promise<srvcProjectReadByIdType>;
/**
 * Finds and retrieves projects from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for project retrieval.
 * @returns {Promise<srvcProjectReadManyByIdType>} - A Promise that resolves to an array of projects that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcProjectReadManyById(ids: string[], postgresTx?: PostgresPrismaTransaction): Promise<srvcProjectReadManyByIdType>;
/**
 * Finds and retrieves first project from a database based on specified criteria.
 *
 * @param {postgresPrisma.ProjectFindFirstArgs} query - An object containing search criteria and options for project retrieval.
 * @returns {Promise<srvcProjectReadFirstType>} - A Promise that resolves to an array of projects that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcProjectReadFirst(query: postgresPrisma.ProjectFindFirstArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcProjectReadFirstType>;
/**
 * Finds and retrieves first project from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.ProjectFindFirstOrThrowArgs} query - An object containing search criteria and options for project retrieval.
 * @returns {Promise<srvcProjectReadFirstorThrowType>} - A Promise that resolves to an array of projects that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcProjectReadFirstorThrow(query: postgresPrisma.ProjectFindFirstOrThrowArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcProjectReadFirstorThrowType>;
/**
 * Finds and retrieves projects from a database based on specified criteria.
 *
 * @param {postgresPrisma.ProjectFindManyArgs} query - An object containing search criteria and options for project retrieval.
 * @returns {Promise<srvcProjectReadManyType>} - A Promise that resolves to an array of projects that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcProjectReadMany(query: postgresPrisma.ProjectFindManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcProjectReadManyType>;
/**
 * Updates a project in a database based on the provided data.
 *
 * @param {postgresPrisma.ProjectUpdateArgs} query - An object containing information for updating the project.
 * @returns {Promise<Object>} - A Promise that resolves to the updated project if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcProjectUpdate(query: postgresPrisma.ProjectUpdateArgs, postgresTx?: PostgresPrismaTransaction): Promise<Project & {
    Address: Address | null;
} & {
    Documents: Document[];
} & {
    OperatingUnits: OperatingUnit[];
} & {
    OperatingUnitTypes: OperatingUnitType[];
} & {
    Organization: Organization | null;
} & {
    ProjectType: ProjectType | null;
} & {
    ServiceReports: ServiceReport[];
} & {
    Tickets: Ticket[];
} & {
    PricingPolicy: PricingPolicy | null;
}>;
/**
 * Updates projects in a database based on the provided data.
 *
 * @param {postgresPrisma.ProjectUpdateManyArgs} query - An object containing information for updating the project.
 * @returns {Promise<srvcProjectUpdateManyType>} - A Promise that resolves to the updated project if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcProjectUpdateMany(query: postgresPrisma.ProjectUpdateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcProjectUpdateManyType>;
