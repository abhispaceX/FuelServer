import { CertificateRelation, CommunicationPolicyRelation, DeviceRelation, MongoPrismaTransaction } from "./index";
import { $Enums, ConnectionPolicy, Prisma as mongoPrisma } from "../prisma/generated/mongoClient";
export type ConnectionPolicyRelation = {
    id: string;
    connectionString: string;
    connectionType: $Enums.ConnectionType;
    communicationType: $Enums.ProtocolType;
    deviceId: string;
};
export declare const connectionPolicyInlucde: {
    select: {
        id: boolean;
        connectionString: boolean;
        connectionType: boolean;
        communicationType: boolean;
        deviceId: boolean;
    };
};
export type srvcConnectionPolicyCreateType = ConnectionPolicy & {
    Certificate: CertificateRelation | null;
} & {
    CommunicationPolicy: CommunicationPolicyRelation;
} & {
    Device: DeviceRelation;
};
export type srvcConnectionPolicyCreateManyType = srvcConnectionPolicyCreateType[];
export type srvcConnectionPolicyUpdateType = ConnectionPolicy & {
    Certificate: CertificateRelation | null;
} & {
    CommunicationPolicy: CommunicationPolicyRelation;
} & {
    Device: DeviceRelation;
};
export type srvcConnectionPolicyUpdateManyType = srvcConnectionPolicyUpdateType[];
export type srvcConnectionPolicyDeleteType = ConnectionPolicy & {
    Certificate: CertificateRelation | null;
} & {
    CommunicationPolicy: CommunicationPolicyRelation;
} & {
    Device: DeviceRelation;
};
export type srvcConnectionPolicyDeleteManyType = srvcConnectionPolicyDeleteType[];
export type srvcConnectionPolicyReadByIdType = (ConnectionPolicy & {
    Certificate: CertificateRelation | null;
} & {
    CommunicationPolicy: CommunicationPolicyRelation;
} & {
    Device: DeviceRelation;
}) | null;
export type srvcConnectionPolicyReadManyByIdType = srvcConnectionPolicyReadByIdType[];
export type srvcConnectionPolicyReadType = (ConnectionPolicy & {
    Certificate?: CertificateRelation | null;
} & {
    CommunicationPolicy?: CommunicationPolicyRelation;
} & {
    Device?: DeviceRelation;
}) | null;
export type srvcConnectionPolicyReadManyType = (ConnectionPolicy & {
    Certificate?: CertificateRelation | null;
} & {
    CommunicationPolicy?: CommunicationPolicyRelation;
} & {
    Device?: DeviceRelation;
})[];
export type srvcConnectionPolicyReadFirstorThrowType = ConnectionPolicy & {
    Certificate?: CertificateRelation | null;
} & {
    CommunicationPolicy?: CommunicationPolicyRelation;
} & {
    Device?: DeviceRelation;
};
export type srvcConnectionPolicyReadFirstType = srvcConnectionPolicyReadFirstorThrowType | null;
export declare function srvcConnectionPolicyCacheByObject(connectionPolicies: any[]): void;
/**
 * Creates an connectionPolicy and an associated account in a database.
 *
 * @param {mongoPrisma.ConnectionPolicyCreateArgs} query - An object containing connectionPolicy and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created connectionPolicy.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcConnectionPolicyCreate(query: mongoPrisma.ConnectionPolicyCreateArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcConnectionPolicyCreateType>;
/**
 * Creates an connectionPolicy and an associated account in a database.
 *
 * @param {mongoPrisma.ConnectionPolicyCreateManyArgs} query - An object containing connectionPolicy and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created connectionPolicy.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcConnectionPolicyCreateMany(query: mongoPrisma.ConnectionPolicyCreateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcConnectionPolicyCreateManyType>;
/**
 * Deletes an connectionPolicy, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.ConnectionPolicyDeleteArgs} query - An object containing information related to the connectionPolicy to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted connectionPolicy if successful.
 * @throws {Error} - If the connectionPolicy or associated entities are not found or the operation is not valid.
 */
export declare function srvcConnectionPolicyDelete(query: mongoPrisma.ConnectionPolicyDeleteArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcConnectionPolicyDeleteType>;
/**
 * Deletes an connectionPolicy, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.ConnectionPolicyDeleteManyArgs} query - An object containing information related to the connectionPolicy to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted connectionPolicy if successful.
 * @throws {Error} - If the connectionPolicy or associated entities are not found or the operation is not valid.
 */
export declare function srvcConnectionPolicyDeleteMany(query: mongoPrisma.ConnectionPolicyDeleteManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcConnectionPolicyDeleteManyType>;
/**
 * Finds and retrieves an connectionPolicy from a database based on specified criteria.
 *
 * @param {mongoPrisma.ConnectionPolicyFindUniqueArgs} query - An object containing search criteria and options for connectionPolicy retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of connectionPolicys that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcConnectionPolicyRead(query: mongoPrisma.ConnectionPolicyFindUniqueArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcConnectionPolicyReadType>;
/**
 * Finds and retrieves an connectionPolicy from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for connectionPolicy retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of connectionPolicys that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcConnectionPolicyReadById(id: string, mongoTx?: MongoPrismaTransaction): Promise<srvcConnectionPolicyReadByIdType>;
/**
 * Finds and retrieves connectionPolicys from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for connectionPolicy retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of connectionPolicys that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcConnectionPolicyReadManyById(ids: string[], mongoTx?: MongoPrismaTransaction): Promise<srvcConnectionPolicyReadManyByIdType>;
/**
 * Finds and retrieves first connectionPolicy from a database based on specified criteria.
 *
 * @param {mongoPrisma.ConnectionPolicyFindFirstArgs} query - An object containing search criteria and options for connectionPolicy retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of connectionPolicys that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcConnectionPolicyReadFirst(query: mongoPrisma.ConnectionPolicyFindFirstArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcConnectionPolicyReadFirstType>;
/**
 * Finds and retrieves first connectionPolicy from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {mongoPrisma.ConnectionPolicyFindFirstOrThrowArgs} query - An object containing search criteria and options for connectionPolicy retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of connectionPolicys that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcConnectionPolicyReadFirstorThrow(query: mongoPrisma.ConnectionPolicyFindFirstOrThrowArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcConnectionPolicyReadFirstorThrowType>;
/**
 * Finds and retrieves connectionPolicys from a database based on specified criteria.
 *
 * @param {mongoPrisma.ConnectionPolicyFindManyArgs} query - An object containing search criteria and options for connectionPolicy retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of connectionPolicys that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcConnectionPolicyReadMany(query: mongoPrisma.ConnectionPolicyFindManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcConnectionPolicyReadManyType>;
/**
 * Updates a connectionPolicy in a database based on the provided data.
 *
 * @param {mongoPrisma.ConnectionPolicyUpdateArgs} query - An object containing information for updating the connectionPolicy.
 * @returns {Promise<Object>} - A Promise that resolves to the updated connectionPolicy if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcConnectionPolicyUpdate(query: mongoPrisma.ConnectionPolicyUpdateArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcConnectionPolicyUpdateType>;
/**
 * Updates connectionPolicys in a database based on the provided data.
 *
 * @param {mongoPrisma.ConnectionPolicyUpdateManyArgs} query - An object containing information for updating the connectionPolicy.
 * @returns {Promise<Object>} - A Promise that resolves to the updated connectionPolicy if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcConnectionPolicyUpdateMany(query: mongoPrisma.ConnectionPolicyUpdateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcConnectionPolicyUpdateManyType>;
