import { MongoPrismaTransaction } from "./index";
import { Silhouette, Prisma as mongoPrisma } from "../prisma/generated/mongoClient";
export type SilhouetteRelation = {
    id: string;
    viewlogId: string;
    activityLogId: string;
};
export type silhouetteInclude = {
    select: {
        id: true;
        viewlogId: true;
        activityLogId: true;
    };
};
export type srvcSilhouetteCreateType = Silhouette;
export type srvcSilhouetteCreateManyType = srvcSilhouetteCreateType[] | null;
export type srvcSilhouetteUpdateType = Silhouette;
export type srvcSilhouetteUpdateManyType = srvcSilhouetteUpdateType[];
export type srvcSilhouetteDeleteType = Silhouette;
export type srvcSilhouetteDeleteManyType = srvcSilhouetteDeleteType[];
export type srvcSilhouetteReadByIdType = Silhouette | null;
export type srvcSilhouetteReadManyByIdType = srvcSilhouetteReadByIdType[];
export type srvcSilhouetteReadType = Silhouette | null;
export type srvcSilhouetteReadManyType = Silhouette[];
export type srvcSilhouetteReadFirstorThrowType = Silhouette;
export type srvcSilhouetteReadFirstType = srvcSilhouetteReadFirstorThrowType | null;
export declare function srvcSilhouetteCacheByObject(silhouettes: any[]): void;
/**
 * Creates an silhouette and an associated account in a database.
 *
 * @param {mongoPrisma.SilhouetteCreateArgs} query - An object containing silhouette and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created silhouette.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcSilhouetteCreate(query: mongoPrisma.SilhouetteCreateArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcSilhouetteCreateType>;
/**
 * Creates an silhouette and an associated account in a database.
 *
 * @param {mongoPrisma.SilhouetteCreateManyArgs} query - An object containing silhouette and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created silhouette.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcSilhouetteCreateMany(query: mongoPrisma.SilhouetteCreateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcSilhouetteCreateManyType>;
/**
 * Deletes an silhouette, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.SilhouetteDeleteArgs} query - An object containing information related to the silhouette to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted silhouette if successful.
 * @throws {Error} - If the silhouette or associated entities are not found or the operation is not valid.
 */
export declare function srvcSilhouetteDelete(query: mongoPrisma.SilhouetteDeleteArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcSilhouetteDeleteType>;
/**
 * Deletes an silhouette, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.SilhouetteDeleteManyArgs} query - An object containing information related to the silhouette to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted silhouette if successful.
 * @throws {Error} - If the silhouette or associated entities are not found or the operation is not valid.
 */
export declare function srvcSilhouetteDeleteMany(query: mongoPrisma.SilhouetteDeleteManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcSilhouetteDeleteManyType>;
/**
 * Finds and retrieves an silhouette from a database based on specified criteria.
 *
 * @param {mongoPrisma.SilhouetteFindUniqueArgs} query - An object containing search criteria and options for silhouette retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of silhouettes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcSilhouetteRead(query: mongoPrisma.SilhouetteFindUniqueArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcSilhouetteReadType>;
/**
 * Finds and retrieves an silhouette from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for silhouette retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of silhouettes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcSilhouetteReadById(id: string, mongoTx?: MongoPrismaTransaction): Promise<srvcSilhouetteReadByIdType>;
/**
 * Finds and retrieves silhouettes from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for silhouette retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of silhouettes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcSilhouetteReadManyById(ids: string[], mongoTx?: MongoPrismaTransaction): Promise<srvcSilhouetteReadManyByIdType>;
/**
 * Finds and retrieves first silhouette from a database based on specified criteria.
 *
 * @param {mongoPrisma.SilhouetteFindFirstArgs} query - An object containing search criteria and options for silhouette retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of silhouettes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcSilhouetteReadFirst(query: mongoPrisma.SilhouetteFindFirstArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcSilhouetteReadFirstType>;
/**
 * Finds and retrieves first silhouette from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {mongoPrisma.SilhouetteFindFirstOrThrowArgs} query - An object containing search criteria and options for silhouette retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of silhouettes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcSilhouetteReadFirstorThrow(query: mongoPrisma.SilhouetteFindFirstOrThrowArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcSilhouetteReadFirstorThrowType>;
/**
 * Finds and retrieves silhouettes from a database based on specified criteria.
 *
 * @param {mongoPrisma.SilhouetteFindManyArgs} query - An object containing search criteria and options for silhouette retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of silhouettes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcSilhouetteReadMany(query: mongoPrisma.SilhouetteFindManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcSilhouetteReadManyType>;
/**
 * Updates a silhouette in a database based on the provided data.
 *
 * @param {mongoPrisma.SilhouetteUpdateArgs} query - An object containing information for updating the silhouette.
 * @returns {Promise<Object>} - A Promise that resolves to the updated silhouette if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcSilhouetteUpdate(query: mongoPrisma.SilhouetteUpdateArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcSilhouetteUpdateType>;
/**
 * Updates silhouettes in a database based on the provided data.
 *
 * @param {mongoPrisma.SilhouetteUpdateManyArgs} query - An object containing information for updating the silhouette.
 * @returns {Promise<Object>} - A Promise that resolves to the updated silhouette if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcSilhouetteUpdateMany(query: mongoPrisma.SilhouetteUpdateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcSilhouetteUpdateManyType>;
