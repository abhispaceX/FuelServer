import { ActionRelation, DeviceRelation, MongoPrismaTransaction, DeviceSessionConfigRelation, TransactionRelation } from "./index";
import { DeviceSession, Prisma as mongoPrisma } from "../prisma/generated/mongoClient";
export type DeviceSessionRelation = {
    id: string;
    deviceSessionConfigId: string;
    deviceId: string;
    activeActionId: string;
};
export declare const deviceSessionInclude: {
    select: {
        id: boolean;
        deviceSessionConfigId: boolean;
        deviceId: boolean;
        activeActionId: boolean;
    };
};
export type srvcDeviceSessionCreateType = DeviceSession & {
    DeviceSessionConfig: DeviceSessionConfigRelation;
} & {
    Device: DeviceRelation;
} & {
    ActiveAction: ActionRelation;
} & {
    Transactions: TransactionRelation[];
};
export type srvcDeviceSessionCreateManyType = srvcDeviceSessionCreateType[];
export type srvcDeviceSessionUpdateType = DeviceSession & {
    DeviceSessionConfig: DeviceSessionConfigRelation;
} & {
    Device: DeviceRelation;
} & {
    ActiveAction: ActionRelation;
} & {
    Transactions: TransactionRelation[];
};
export type srvcDeviceSessionUpdateManyType = srvcDeviceSessionUpdateType[];
export type srvcDeviceSessionDeleteType = DeviceSession & {
    DeviceSessionConfig: DeviceSessionConfigRelation;
} & {
    Device: DeviceRelation;
} & {
    ActiveAction: ActionRelation;
} & {
    Transactions: TransactionRelation[];
};
export type srvcDeviceSessionDeleteManyType = srvcDeviceSessionDeleteType[];
export type srvcDeviceSessionReadByIdType = (DeviceSession & {
    DeviceSessionConfig: DeviceSessionConfigRelation;
} & {
    Device: DeviceRelation;
} & {
    ActiveAction: ActionRelation;
} & {
    Transactions: TransactionRelation[];
}) | null;
export type srvcDeviceSessionReadManyByIdType = srvcDeviceSessionReadByIdType[];
export type srvcDeviceSessionReadType = (DeviceSession & {
    DeviceSessionConfig?: DeviceSessionConfigRelation;
} & {
    Device?: DeviceRelation;
} & {
    ActiveAction?: ActionRelation;
} & {
    Transactions?: TransactionRelation[];
}) | null;
export type srvcDeviceSessionReadManyType = (DeviceSession & {
    DeviceSessionConfig?: DeviceSessionConfigRelation;
} & {
    Device?: DeviceRelation;
} & {
    ActiveAction?: ActionRelation;
} & {
    Transactions?: TransactionRelation[];
})[];
export type srvcDeviceSessionReadFirstorThrowType = DeviceSession & {
    DeviceSessionConfig?: DeviceSessionConfigRelation;
} & {
    Device?: DeviceRelation;
} & {
    ActiveAction?: ActionRelation;
} & {
    Transactions?: TransactionRelation[];
};
export type srvcDeviceSessionReadFirstType = srvcDeviceSessionReadFirstorThrowType | null;
export declare function srvcDeviceSessionCacheByObject(deviceSessions: any[]): void;
/**
 * Creates an deviceSession and an associated account in a database.
 *
 * @param {mongoPrisma.DeviceSessionCreateArgs} query - An object containing deviceSession and account data.
 * @returns {Promise<srvcDeviceSessionCreateType>} - A Promise that resolves to the created deviceSession.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcDeviceSessionCreate(query: mongoPrisma.DeviceSessionCreateArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcDeviceSessionCreateType>;
/**
 * Creates an deviceSession and an associated account in a database.
 *
 * @param {mongoPrisma.DeviceSessionCreateManyArgs} query - An object containing deviceSession and account data.
 * @returns {Promise<srvcDeviceSessionCreateManyType>} - A Promise that resolves to the created deviceSession.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcDeviceSessionCreateMany(query: mongoPrisma.DeviceSessionCreateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcDeviceSessionCreateManyType>;
/**
 * Deletes an deviceSession, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.DeviceSessionDeleteArgs} query - An object containing information related to the deviceSession to be deleted.
 * @returns {Promise<srvcDeviceSessionDeleteType>} - A Promise that resolves to the deleted deviceSession if successful.
 * @throws {Error} - If the deviceSession or associated entities are not found or the operation is not valid.
 */
export declare function srvcDeviceSessionDelete(query: mongoPrisma.DeviceSessionDeleteArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcDeviceSessionDeleteType>;
/**
 * Deletes an deviceSession, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.DeviceSessionDeleteManyArgs} query - An object containing information related to the deviceSession to be deleted.
 * @returns {Promise<srvcDeviceSessionDeleteManyType>} - A Promise that resolves to the deleted deviceSession if successful.
 * @throws {Error} - If the deviceSession or associated entities are not found or the operation is not valid.
 */
export declare function srvcDeviceSessionDeleteMany(query: mongoPrisma.DeviceSessionDeleteManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcDeviceSessionDeleteManyType>;
/**
 * Finds and retrieves an deviceSession from a database based on specified criteria.
 *
 * @param {mongoPrisma.DeviceSessionFindUniqueArgs} query - An object containing search criteria and options for deviceSession retrieval.
 * @returns {Promise<srvcDeviceSessionReadType>} - A Promise that resolves to an array of deviceSessions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcDeviceSessionRead(query: mongoPrisma.DeviceSessionFindUniqueArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcDeviceSessionReadType>;
/**
 * Finds and retrieves an deviceSession from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for deviceSession retrieval.
 * @returns {Promise<srvcDeviceSessionReadByIdType>} - A Promise that resolves to an array of deviceSessions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcDeviceSessionReadById(id: string, mongoTx?: MongoPrismaTransaction): Promise<srvcDeviceSessionReadByIdType>;
/**
 * Finds and retrieves deviceSessions from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for deviceSession retrieval.
 * @returns {Promise<srvcDeviceSessionReadManyByIdType>} - A Promise that resolves to an array of deviceSessions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcDeviceSessionReadManyById(ids: string[], mongoTx?: MongoPrismaTransaction): Promise<srvcDeviceSessionReadManyByIdType>;
/**
 * Finds and retrieves first deviceSession from a database based on specified criteria.
 *
 * @param {mongoPrisma.DeviceSessionFindFirstArgs} query - An object containing search criteria and options for deviceSession retrieval.
 * @returns {Promise<srvcDeviceSessionReadFirstType>} - A Promise that resolves to an array of deviceSessions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcDeviceSessionReadFirst(query: mongoPrisma.DeviceSessionFindFirstArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcDeviceSessionReadFirstType>;
/**
 * Finds and retrieves first deviceSession from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {mongoPrisma.DeviceSessionFindFirstOrThrowArgs} query - An object containing search criteria and options for deviceSession retrieval.
 * @returns {Promise<srvcDeviceSessionReadFirstorThrowType>} - A Promise that resolves to an array of deviceSessions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcDeviceSessionReadFirstorThrow(query: mongoPrisma.DeviceSessionFindFirstOrThrowArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcDeviceSessionReadFirstorThrowType>;
/**
 * Finds and retrieves deviceSessions from a database based on specified criteria.
 *
 * @param {mongoPrisma.DeviceSessionFindManyArgs} query - An object containing search criteria and options for deviceSession retrieval.
 * @returns {Promise<srvcDeviceSessionReadManyType>} - A Promise that resolves to an array of deviceSessions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcDeviceSessionReadMany(query: mongoPrisma.DeviceSessionFindManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcDeviceSessionReadManyType>;
/**
 * Updates a deviceSession in a database based on the provided data.
 *
 * @param {mongoPrisma.DeviceSessionUpdateArgs} query - An object containing information for updating the deviceSession.
 * @returns {Promise<srvcDeviceSessionUpdateType>} - A Promise that resolves to the updated deviceSession if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcDeviceSessionUpdate(query: mongoPrisma.DeviceSessionUpdateArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcDeviceSessionUpdateType>;
/**
 * Updates deviceSessions in a database based on the provided data.
 *
 * @param {mongoPrisma.DeviceSessionUpdateManyArgs} query - An object containing information for updating the deviceSession.
 * @returns {Promise<srvcDeviceSessionUpdateManyType>} - A Promise that resolves to the updated deviceSession if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcDeviceSessionUpdateMany(query: mongoPrisma.DeviceSessionUpdateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcDeviceSessionUpdateManyType>;
