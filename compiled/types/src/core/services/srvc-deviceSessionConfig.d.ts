import { DeviceSessionRelation, MongoPrismaTransaction } from "./index";
import { DeviceSessionConfig, Prisma as mongoPrisma } from "../prisma/generated/mongoClient";
export type DeviceSessionConfigRelation = {
    id: string;
};
export declare const deviceSessionConfigInclude: {
    select: {
        id: boolean;
    };
};
export type srvcDeviceSessionConfigCreateType = DeviceSessionConfig & {
    DeviceSessions: DeviceSessionRelation[];
};
export type srvcDeviceSessionConfigCreateManyType = srvcDeviceSessionConfigCreateType[];
export type srvcDeviceSessionConfigUpdateType = DeviceSessionConfig & {
    DeviceSessions: DeviceSessionRelation[];
};
export type srvcDeviceSessionConfigUpdateManyType = srvcDeviceSessionConfigUpdateType[];
export type srvcDeviceSessionConfigDeleteType = DeviceSessionConfig & {
    DeviceSessions: DeviceSessionRelation[];
};
export type srvcDeviceSessionConfigDeleteManyType = srvcDeviceSessionConfigDeleteType[];
export type srvcDeviceSessionConfigReadByIdType = (DeviceSessionConfig & {
    DeviceSessions: DeviceSessionRelation[];
}) | null;
export type srvcDeviceSessionConfigReadManyByIdType = srvcDeviceSessionConfigReadByIdType[];
export type srvcDeviceSessionConfigReadType = (DeviceSessionConfig & {
    DeviceSessions?: DeviceSessionRelation[];
}) | null;
export type srvcDeviceSessionConfigReadManyType = (DeviceSessionConfig & {
    DeviceSessions?: DeviceSessionRelation[];
})[];
export type srvcDeviceSessionConfigReadFirstorThrowType = DeviceSessionConfig & {
    DeviceSessions?: DeviceSessionRelation[];
};
export type srvcDeviceSessionConfigReadFirstType = srvcDeviceSessionConfigReadFirstorThrowType | null;
export declare function srvcDeviceSessionConfigCacheByObject(deviceSessionConfigs: any[]): void;
/**
 * Creates an deviceSessionConfig and an associated account in a database.
 *
 * @param {mongoPrisma.DeviceSessionConfigCreateArgs} query - An object containing deviceSessionConfig and account data.
 * @returns {Promise<srvcDeviceSessionConfigCreateType>} - A Promise that resolves to the created deviceSessionConfig.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcDeviceSessionConfigCreate(query: mongoPrisma.DeviceSessionConfigCreateArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcDeviceSessionConfigCreateType>;
/**
 * Creates an deviceSessionConfig and an associated account in a database.
 *
 * @param {mongoPrisma.DeviceSessionConfigCreateManyArgs} query - An object containing deviceSessionConfig and account data.
 * @returns {Promise<srvcDeviceSessionConfigCreateManyType>} - A Promise that resolves to the created deviceSessionConfig.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcDeviceSessionConfigCreateMany(query: mongoPrisma.DeviceSessionConfigCreateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcDeviceSessionConfigCreateManyType>;
/**
 * Deletes an deviceSessionConfig, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.DeviceSessionConfigDeleteArgs} query - An object containing information related to the deviceSessionConfig to be deleted.
 * @returns {Promise<srvcDeviceSessionConfigDeleteType>} - A Promise that resolves to the deleted deviceSessionConfig if successful.
 * @throws {Error} - If the deviceSessionConfig or associated entities are not found or the operation is not valid.
 */
export declare function srvcDeviceSessionConfigDelete(query: mongoPrisma.DeviceSessionConfigDeleteArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcDeviceSessionConfigDeleteType>;
/**
 * Deletes an deviceSessionConfig, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.DeviceSessionConfigDeleteManyArgs} query - An object containing information related to the deviceSessionConfig to be deleted.
 * @returns {Promise<srvcDeviceSessionConfigDeleteManyType>} - A Promise that resolves to the deleted deviceSessionConfig if successful.
 * @throws {Error} - If the deviceSessionConfig or associated entities are not found or the operation is not valid.
 */
export declare function srvcDeviceSessionConfigDeleteMany(query: mongoPrisma.DeviceSessionConfigDeleteManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcDeviceSessionConfigDeleteManyType>;
/**
 * Finds and retrieves an deviceSessionConfig from a database based on specified criteria.
 *
 * @param {mongoPrisma.DeviceSessionConfigFindUniqueArgs} query - An object containing search criteria and options for deviceSessionConfig retrieval.
 * @returns {Promise<srvcDeviceSessionConfigReadType>} - A Promise that resolves to an array of deviceSessionConfigs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcDeviceSessionConfigRead(query: mongoPrisma.DeviceSessionConfigFindUniqueArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcDeviceSessionConfigReadType>;
/**
 * Finds and retrieves an deviceSessionConfig from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for deviceSessionConfig retrieval.
 * @returns {Promise<srvcDeviceSessionConfigReadByIdType>} - A Promise that resolves to an array of deviceSessionConfigs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcDeviceSessionConfigReadById(id: string, mongoTx?: MongoPrismaTransaction): Promise<srvcDeviceSessionConfigReadByIdType>;
/**
 * Finds and retrieves deviceSessionConfigs from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for deviceSessionConfig retrieval.
 * @returns {Promise<srvcDeviceSessionConfigReadManyByIdType>} - A Promise that resolves to an array of deviceSessionConfigs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcDeviceSessionConfigReadManyById(ids: string[], mongoTx?: MongoPrismaTransaction): Promise<srvcDeviceSessionConfigReadManyByIdType>;
/**
 * Finds and retrieves first deviceSessionConfig from a database based on specified criteria.
 *
 * @param {mongoPrisma.DeviceSessionConfigFindFirstArgs} query - An object containing search criteria and options for deviceSessionConfig retrieval.
 * @returns {Promise<srvcDeviceSessionConfigReadFirstType>} - A Promise that resolves to an array of deviceSessionConfigs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcDeviceSessionConfigReadFirst(query: mongoPrisma.DeviceSessionConfigFindFirstArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcDeviceSessionConfigReadFirstType>;
/**
 * Finds and retrieves first deviceSessionConfig from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {mongoPrisma.DeviceSessionConfigFindFirstOrThrowArgs} query - An object containing search criteria and options for deviceSessionConfig retrieval.
 * @returns {Promise<srvcDeviceSessionConfigReadFirstorThrowType>} - A Promise that resolves to an array of deviceSessionConfigs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcDeviceSessionConfigReadFirstorThrow(query: mongoPrisma.DeviceSessionConfigFindFirstOrThrowArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcDeviceSessionConfigReadFirstorThrowType>;
/**
 * Finds and retrieves deviceSessionConfigs from a database based on specified criteria.
 *
 * @param {mongoPrisma.DeviceSessionConfigFindManyArgs} query - An object containing search criteria and options for deviceSessionConfig retrieval.
 * @returns {Promise<srvcDeviceSessionConfigReadManyType>} - A Promise that resolves to an array of deviceSessionConfigs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcDeviceSessionConfigReadMany(query: mongoPrisma.DeviceSessionConfigFindManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcDeviceSessionConfigReadManyType>;
/**
 * Updates a deviceSessionConfig in a database based on the provided data.
 *
 * @param {mongoPrisma.DeviceSessionConfigUpdateArgs} query - An object containing information for updating the deviceSessionConfig.
 * @returns {Promise<srvcDeviceSessionConfigUpdateType>} - A Promise that resolves to the updated deviceSessionConfig if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcDeviceSessionConfigUpdate(query: mongoPrisma.DeviceSessionConfigUpdateArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcDeviceSessionConfigUpdateType>;
/**
 * Updates deviceSessionConfigs in a database based on the provided data.
 *
 * @param {mongoPrisma.DeviceSessionConfigUpdateManyArgs} query - An object containing information for updating the deviceSessionConfig.
 * @returns {Promise<srvcDeviceSessionConfigUpdateManyType>} - A Promise that resolves to the updated deviceSessionConfig if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcDeviceSessionConfigUpdateMany(query: mongoPrisma.DeviceSessionConfigUpdateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcDeviceSessionConfigUpdateManyType>;
