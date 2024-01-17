import { MongoPrismaTransaction } from "./index";
import { Session, SessionConfig, Prisma as mongoPrisma } from "../prisma/generated/mongoClient";
export type srvcSessionConfigCreateType = SessionConfig & {
    Sessions: Session[];
};
export type srvcSessionConfigCreateManyType = srvcSessionConfigCreateType[];
export type srvcSessionConfigUpdateType = SessionConfig & {
    Sessions: Session[];
};
export type srvcSessionConfigUpdateManyType = srvcSessionConfigUpdateType[];
export type srvcSessionConfigDeleteType = SessionConfig & {
    Sessions: Session[];
};
export type srvcSessionConfigDeleteManyType = srvcSessionConfigDeleteType[];
export type srvcSessionConfigReadByIdType = (SessionConfig & {
    Sessions: Session[];
}) | null;
export type srvcSessionConfigReadManyByIdType = srvcSessionConfigReadByIdType[];
export type srvcSessionConfigReadType = (SessionConfig & {
    Sessions?: Session[];
}) | null;
export type srvcSessionConfigReadManyType = (SessionConfig & {
    Sessions?: Session[];
})[];
export type srvcSessionConfigReadFirstorThrowType = SessionConfig & {
    Sessions?: Session[];
};
export type srvcSessionConfigReadFirstType = srvcSessionConfigReadFirstorThrowType | null;
export declare function srvcSessionConfigCacheByObject(sessionConfigs: srvcSessionConfigReadType[]): void;
/**
 * Creates an sessionConfig and an associated account in a database.
 *
 * @param {mongoPrisma.SessionConfigCreateArgs} query - An object containing sessionConfig and account data.
 * @returns {Promise<srvcSessionConfigCreateType>} - A Promise that resolves to the created sessionConfig.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcSessionConfigCreate(query: mongoPrisma.SessionConfigCreateArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcSessionConfigCreateType>;
/**
 * Creates an sessionConfig and an associated account in a database.
 *
 * @param {mongoPrisma.SessionConfigCreateManyArgs} query - An object containing sessionConfig and account data.
 * @returns {Promise<srvcSessionConfigCreateManyType>} - A Promise that resolves to the created sessionConfig.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcSessionConfigCreateMany(query: mongoPrisma.SessionConfigCreateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcSessionConfigCreateManyType>;
/**
 * Deletes an sessionConfig, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.SessionConfigDeleteArgs} query - An object containing information related to the sessionConfig to be deleted.
 * @returns {Promise<srvcSessionConfigDeleteType>} - A Promise that resolves to the deleted sessionConfig if successful.
 * @throws {Error} - If the sessionConfig or associated entities are not found or the operation is not valid.
 */
export declare function srvcSessionConfigDelete(query: mongoPrisma.SessionConfigDeleteArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcSessionConfigDeleteType>;
/**
 * Deletes an sessionConfig, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.SessionConfigDeleteManyArgs} query - An object containing information related to the sessionConfig to be deleted.
 * @returns {Promise<srvcSessionConfigDeleteManyType>} - A Promise that resolves to the deleted sessionConfig if successful.
 * @throws {Error} - If the sessionConfig or associated entities are not found or the operation is not valid.
 */
export declare function srvcSessionConfigDeleteMany(query: mongoPrisma.SessionConfigDeleteManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcSessionConfigDeleteManyType>;
/**
 * Finds and retrieves an sessionConfig from a database based on specified criteria.
 *
 * @param {mongoPrisma.SessionConfigFindUniqueArgs} query - An object containing search criteria and options for sessionConfig retrieval.
 * @returns {Promise<srvcSessionConfigReadType>} - A Promise that resolves to an array of sessionConfigs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcSessionConfigRead(query: mongoPrisma.SessionConfigFindUniqueArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcSessionConfigReadType>;
/**
 * Finds and retrieves an sessionConfig from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for sessionConfig retrieval.
 * @returns {Promise<srvcSessionConfigReadByIdType>} - A Promise that resolves to an array of sessionConfigs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcSessionConfigReadById(id: string, mongoTx?: MongoPrismaTransaction): Promise<srvcSessionConfigReadByIdType>;
/**
 * Finds and retrieves sessionConfigs from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for sessionConfig retrieval.
 * @returns {Promise<srvcSessionConfigReadManyByIdType>} - A Promise that resolves to an array of sessionConfigs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcSessionConfigReadManyById(ids: string[], mongoTx?: MongoPrismaTransaction): Promise<srvcSessionConfigReadManyByIdType>;
/**
 * Finds and retrieves first sessionConfig from a database based on specified criteria.
 *
 * @param {mongoPrisma.SessionConfigFindFirstArgs} query - An object containing search criteria and options for sessionConfig retrieval.
 * @returns {Promise<srvcSessionConfigReadFirstType>} - A Promise that resolves to an array of sessionConfigs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcSessionConfigReadFirst(query: mongoPrisma.SessionConfigFindFirstArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcSessionConfigReadFirstType>;
/**
 * Finds and retrieves first sessionConfig from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {mongoPrisma.SessionConfigFindFirstOrThrowArgs} query - An object containing search criteria and options for sessionConfig retrieval.
 * @returns {Promise<srvcSessionConfigReadFirstorThrowType>} - A Promise that resolves to an array of sessionConfigs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcSessionConfigReadFirstorThrow(query: mongoPrisma.SessionConfigFindFirstOrThrowArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcSessionConfigReadFirstorThrowType>;
/**
 * Finds and retrieves sessionConfigs from a database based on specified criteria.
 *
 * @param {mongoPrisma.SessionConfigFindManyArgs} query - An object containing search criteria and options for sessionConfig retrieval.
 * @returns {Promise<srvcSessionConfigReadManyType>} - A Promise that resolves to an array of sessionConfigs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcSessionConfigReadMany(query: mongoPrisma.SessionConfigFindManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcSessionConfigReadManyType>;
/**
 * Updates a sessionConfig in a database based on the provided data.
 *
 * @param {mongoPrisma.SessionConfigUpdateArgs} query - An object containing information for updating the sessionConfig.
 * @returns {Promise<srvcSessionConfigUpdateType>} - A Promise that resolves to the updated sessionConfig if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcSessionConfigUpdate(query: mongoPrisma.SessionConfigUpdateArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcSessionConfigUpdateType>;
/**
 * Updates sessionConfigs in a database based on the provided data.
 *
 * @param {mongoPrisma.SessionConfigUpdateManyArgs} query - An object containing information for updating the sessionConfig.
 * @returns {Promise<srvcSessionConfigUpdateManyType>} - A Promise that resolves to the updated sessionConfig if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcSessionConfigUpdateMany(query: mongoPrisma.SessionConfigUpdateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcSessionConfigUpdateManyType>;
