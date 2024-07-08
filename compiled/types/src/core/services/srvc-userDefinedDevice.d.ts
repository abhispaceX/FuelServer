import { UserDefinedDevice, Prisma as mongoPrisma } from "../prisma/generated/mongoClient";
import { DeviceRelation, MongoPrismaTransaction } from "./index";
export type UserDefinedDeviceRelation = {
    id: string;
    name: string;
    deviceId: string;
};
export declare const userDefinedDeviceInclude: {
    select: {
        id: boolean;
        name: boolean;
        deviceId: boolean;
    };
};
export type srvcUserDefinedDeviceCreateType = UserDefinedDevice & {
    Device: DeviceRelation;
};
export type srvcUserDefinedDeviceCreateManyType = srvcUserDefinedDeviceCreateType[];
export type srvcUserDefinedDeviceUpdateType = UserDefinedDevice & {
    Device: DeviceRelation;
};
export type srvcUserDefinedDeviceUpdateManyType = srvcUserDefinedDeviceUpdateType[];
export type srvcUserDefinedDeviceDeleteType = UserDefinedDevice & {
    Device: DeviceRelation;
};
export type srvcUserDefinedDeviceDeleteManyType = srvcUserDefinedDeviceDeleteType[];
export type srvcUserDefinedDeviceReadByIdType = (UserDefinedDevice & {
    Device: DeviceRelation;
}) | null;
export type srvcUserDefinedDeviceReadManyByIdType = srvcUserDefinedDeviceReadByIdType[];
export type srvcUserDefinedDeviceReadType = (UserDefinedDevice & {
    Device?: DeviceRelation;
}) | null;
export type srvcUserDefinedDeviceReadManyType = (UserDefinedDevice & {
    Device?: DeviceRelation;
})[];
export type srvcUserDefinedDeviceReadFirstorThrowType = UserDefinedDevice & {
    Device?: DeviceRelation;
};
export type srvcUserDefinedDeviceReadFirstType = srvcUserDefinedDeviceReadFirstorThrowType | null;
export declare function srvcUserDefinedDeviceCacheByObject(userDefinedDevices: any[]): void;
/**
 * Creates an userDefinedDevice and an associated account in a database.
 *
 * @param {mongoPrisma.UserDefinedDeviceCreateArgs} query - An object containing userDefinedDevice and account data.
 * @returns {Promise<srvcUserDefinedDeviceCreateType>} - A Promise that resolves to the created userDefinedDevice.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcUserDefinedDeviceCreate(query: mongoPrisma.UserDefinedDeviceCreateArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcUserDefinedDeviceCreateType>;
/**
 * Creates an userDefinedDevice and an associated account in a database.
 *
 * @param {mongoPrisma.UserDefinedDeviceCreateManyArgs} query - An object containing userDefinedDevice and account data.
 * @returns {Promise<srvcUserDefinedDeviceCreateManyType>} - A Promise that resolves to the created userDefinedDevice.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcUserDefinedDeviceCreateMany(query: mongoPrisma.UserDefinedDeviceCreateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcUserDefinedDeviceCreateManyType>;
/**
 * Deletes an userDefinedDevice, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.UserDefinedDeviceDeleteArgs} query - An object containing information related to the userDefinedDevice to be deleted.
 * @returns {Promise<srvcUserDefinedDeviceDeleteType>} - A Promise that resolves to the deleted userDefinedDevice if successful.
 * @throws {Error} - If the userDefinedDevice or associated entities are not found or the operation is not valid.
 */
export declare function srvcUserDefinedDeviceDelete(query: mongoPrisma.UserDefinedDeviceDeleteArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcUserDefinedDeviceDeleteType>;
/**
 * Deletes an userDefinedDevice, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.UserDefinedDeviceDeleteManyArgs} query - An object containing information related to the userDefinedDevice to be deleted.
 * @returns {Promise<srvcUserDefinedDeviceDeleteManyType>} - A Promise that resolves to the deleted userDefinedDevice if successful.
 * @throws {Error} - If the userDefinedDevice or associated entities are not found or the operation is not valid.
 */
export declare function srvcUserDefinedDeviceDeleteMany(query: mongoPrisma.UserDefinedDeviceDeleteManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcUserDefinedDeviceDeleteManyType>;
/**
 * Finds and retrieves an userDefinedDevice from a database based on specified criteria.
 *
 * @param {mongoPrisma.UserDefinedDeviceFindUniqueArgs} query - An object containing search criteria and options for userDefinedDevice retrieval.
 * @returns {Promise<srvcUserDefinedDeviceReadType>} - A Promise that resolves to an array of userDefinedDevices that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcUserDefinedDeviceRead(query: mongoPrisma.UserDefinedDeviceFindUniqueArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcUserDefinedDeviceReadType>;
/**
 * Finds and retrieves an userDefinedDevice from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for userDefinedDevice retrieval.
 * @returns {Promise<srvcUserDefinedDeviceReadByIdType>} - A Promise that resolves to an array of userDefinedDevices that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcUserDefinedDeviceReadById(id: string, mongoTx?: MongoPrismaTransaction): Promise<srvcUserDefinedDeviceReadByIdType>;
/**
 * Finds and retrieves userDefinedDevices from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for userDefinedDevice retrieval.
 * @returns {Promise<srvcUserDefinedDeviceReadManyByIdType>} - A Promise that resolves to an array of userDefinedDevices that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcUserDefinedDeviceReadManyById(ids: string[], mongoTx?: MongoPrismaTransaction): Promise<srvcUserDefinedDeviceReadManyByIdType>;
/**
 * Finds and retrieves first userDefinedDevice from a database based on specified criteria.
 *
 * @param {mongoPrisma.UserDefinedDeviceFindFirstArgs} query - An object containing search criteria and options for userDefinedDevice retrieval.
 * @returns {Promise<srvcUserDefinedDeviceReadFirstType>} - A Promise that resolves to an array of userDefinedDevices that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcUserDefinedDeviceReadFirst(query: mongoPrisma.UserDefinedDeviceFindFirstArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcUserDefinedDeviceReadFirstType>;
/**
 * Finds and retrieves first userDefinedDevice from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {mongoPrisma.UserDefinedDeviceFindFirstOrThrowArgs} query - An object containing search criteria and options for userDefinedDevice retrieval.
 * @returns {Promise<srvcUserDefinedDeviceReadFirstorThrowType>} - A Promise that resolves to an array of userDefinedDevices that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcUserDefinedDeviceReadFirstorThrow(query: mongoPrisma.UserDefinedDeviceFindFirstOrThrowArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcUserDefinedDeviceReadFirstorThrowType>;
/**
 * Finds and retrieves userDefinedDevices from a database based on specified criteria.
 *
 * @param {mongoPrisma.UserDefinedDeviceFindManyArgs} query - An object containing search criteria and options for userDefinedDevice retrieval.
 * @returns {Promise<srvcUserDefinedDeviceReadManyType>} - A Promise that resolves to an array of userDefinedDevices that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcUserDefinedDeviceReadMany(query: mongoPrisma.UserDefinedDeviceFindManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcUserDefinedDeviceReadManyType>;
/**
 * Updates a userDefinedDevice in a database based on the provided data.
 *
 * @param {mongoPrisma.UserDefinedDeviceUpdateArgs} query - An object containing information for updating the userDefinedDevice.
 * @returns {Promise<srvcUserDefinedDeviceUpdateType>} - A Promise that resolves to the updated userDefinedDevice if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcUserDefinedDeviceUpdate(query: mongoPrisma.UserDefinedDeviceUpdateArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcUserDefinedDeviceUpdateType>;
/**
 * Updates userDefinedDevices in a database based on the provided data.
 *
 * @param {mongoPrisma.UserDefinedDeviceUpdateManyArgs} query - An object containing information for updating the userDefinedDevice.
 * @returns {Promise<srvcUserDefinedDeviceUpdateManyType>} - A Promise that resolves to the updated userDefinedDevice if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcUserDefinedDeviceUpdateMany(query: mongoPrisma.UserDefinedDeviceUpdateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcUserDefinedDeviceUpdateManyType>;
