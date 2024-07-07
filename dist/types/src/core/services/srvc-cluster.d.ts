import { $Enums, AccessContext, Cluster, ProjectType, Role, Prisma as postgresPrisma } from "../prisma/generated/postgresClient";
import { AccountRelation, ApplicationRelation, PostgresPrismaTransaction, ProjectRelation, VendorRelation } from "./index";
export type ClusterRelation = {
    id: string;
    name: string;
    domain: string;
    paymentPlan: $Enums.SubscriptionPlan;
    clusterType: $Enums.ClusterType;
};
export declare const clusterInclude: {
    select: {
        id: boolean;
        name: boolean;
        domain: boolean;
        paymentPlan: boolean;
        clusterType: boolean;
    };
};
export type srvcClusterCreateType = Cluster & {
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
} & {
    Applications: ApplicationRelation[];
};
export type srvcClusterCreateManyType = srvcClusterCreateType[];
export type srvcClusterUpdateType = Cluster & {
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
} & {
    Applications: ApplicationRelation[];
};
export type srvcClusterUpdateManyType = srvcClusterUpdateType[];
export type srvcClusterDeleteType = Cluster & {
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
} & {
    Applications: ApplicationRelation[];
};
export type srvcClusterDeleteManyType = srvcClusterDeleteType[];
export type srvcClusterReadByIdType = (Cluster & {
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
} & {
    Applications: ApplicationRelation[];
}) | null;
export type srvcClusterReadManyByIdType = srvcClusterReadByIdType[];
export type srvcClusterReadType = (Cluster & {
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
} & {
    Applications?: ApplicationRelation[];
}) | null;
export type srvcClusterReadManyType = (Cluster & {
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
} & {
    Applications?: ApplicationRelation[];
})[];
export type srvcClusterReadFirstorThrowType = Cluster & {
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
} & {
    Applications?: ApplicationRelation[];
};
export type srvcClusterReadFirstType = srvcClusterReadFirstorThrowType | null;
export declare function srvcClusterCacheByObject(clusters: any[]): void;
/**
 * Creates an cluster and an associated account in a database.
 *
 * @param {postgresPrisma.ClusterCreateArgs} query - An object containing cluster and account data.
 * @returns {Promise<srvcClusterCreateType>} - A Promise that resolves to the created cluster.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcClusterCreate(query: postgresPrisma.ClusterCreateArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcClusterCreateType>;
/**
 * Creates an cluster and an associated account in a database.
 *
 * @param {postgresPrisma.ClusterCreateManyArgs} query - An object containing cluster and account data.
 * @returns {Promise<srvcClusterCreateManyType>} - A Promise that resolves to the created cluster.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcClusterCreateMany(query: postgresPrisma.ClusterCreateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcClusterCreateManyType>;
/**
 * Deletes an cluster, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.ClusterDeleteArgs} query - An object containing information related to the cluster to be deleted.
 * @returns {Promise<srvcClusterDeleteType>} - A Promise that resolves to the deleted cluster if successful.
 * @throws {Error} - If the cluster or associated entities are not found or the operation is not valid.
 */
export declare function srvcClusterDelete(query: postgresPrisma.ClusterDeleteArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcClusterDeleteType>;
/**
 * Deletes an cluster, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.ClusterDeleteManyArgs} query - An object containing information related to the cluster to be deleted.
 * @returns {Promise<srvcClusterDeleteManyType>} - A Promise that resolves to the deleted cluster if successful.
 * @throws {Error} - If the cluster or associated entities are not found or the operation is not valid.
 */
export declare function srvcClusterDeleteMany(query: postgresPrisma.ClusterDeleteManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcClusterDeleteManyType>;
/**
 * Finds and retrieves an cluster from a database based on specified criteria.
 *
 * @param {postgresPrisma.ClusterFindUniqueArgs} query - An object containing search criteria and options for cluster retrieval.
 * @returns {Promise<srvcClusterReadType>} - A Promise that resolves to an array of clusters that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcClusterRead(query: postgresPrisma.ClusterFindUniqueArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcClusterReadType>;
/**
 * Finds and retrieves an cluster from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for cluster retrieval.
 * @returns {Promise<srvcClusterReadByIdType>} - A Promise that resolves to an array of clusters that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcClusterReadById(id: string, postgresTx?: PostgresPrismaTransaction): Promise<srvcClusterReadByIdType>;
/**
 * Finds and retrieves clusters from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for cluster retrieval.
 * @returns {Promise<srvcClusterReadManyByIdType>} - A Promise that resolves to an array of clusters that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcClusterReadManyById(ids: string[], postgresTx?: PostgresPrismaTransaction): Promise<srvcClusterReadManyByIdType>;
/**
 * Finds and retrieves first cluster from a database based on specified criteria.
 *
 * @param {postgresPrisma.ClusterFindFirstArgs} query - An object containing search criteria and options for cluster retrieval.
 * @returns {Promise<srvcClusterReadFirstType>} - A Promise that resolves to an array of clusters that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcClusterReadFirst(query: postgresPrisma.ClusterFindFirstArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcClusterReadFirstType>;
/**
 * Finds and retrieves first cluster from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.ClusterFindFirstOrThrowArgs} query - An object containing search criteria and options for cluster retrieval.
 * @returns {Promise<srvcClusterReadFirstorThrowType>} - A Promise that resolves to an array of clusters that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcClusterReadFirstorThrow(query: postgresPrisma.ClusterFindFirstOrThrowArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcClusterReadFirstorThrowType>;
/**
 * Finds and retrieves clusters from a database based on specified criteria.
 *
 * @param {postgresPrisma.ClusterFindManyArgs} query - An object containing search criteria and options for cluster retrieval.
 * @returns {Promise<srvcClusterReadManyType>} - A Promise that resolves to an array of clusters that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcClusterReadMany(query: postgresPrisma.ClusterFindManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcClusterReadManyType>;
/**
 * Updates a cluster in a database based on the provided data.
 *
 * @param {postgresPrisma.ClusterUpdateArgs} query - An object containing information for updating the cluster.
 * @returns {Promise<srvcClusterUpdateType>} - A Promise that resolves to the updated cluster if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcClusterUpdate(query: postgresPrisma.ClusterUpdateArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcClusterUpdateType>;
/**
 * Updates clusters in a database based on the provided data.
 *
 * @param {postgresPrisma.ClusterUpdateManyArgs} query - An object containing information for updating the cluster.
 * @returns {Promise<srvcClusterUpdateManyType>} - A Promise that resolves to the updated cluster if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcClusterUpdateMany(query: postgresPrisma.ClusterUpdateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcClusterUpdateManyType>;
