import { MongoPrismaTransaction } from "./index";
import { Prisma as mongoPrisma } from "../prisma/generated/mongoClient";
/**
 * Creates an silhouette and an associated account in a database.
 *
 * @param {mongoPrisma.SilhouetteCreateArgs} query - An object containing silhouette and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created silhouette.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcSilhouetteCreate(query: mongoPrisma.SilhouetteCreateArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    id: string;
    outline: number | null;
    shadow: mongoPrisma.JsonValue;
    viewLogId: string;
    activityLogId: string;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Creates an silhouette and an associated account in a database.
 *
 * @param {mongoPrisma.SilhouetteCreateManyArgs} query - An object containing silhouette and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created silhouette.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcSilhouetteCreateMany(query: mongoPrisma.SilhouetteCreateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    id: string;
    outline: number | null;
    shadow: mongoPrisma.JsonValue;
    viewLogId: string;
    activityLogId: string;
    createdAt: Date;
    updatedAt: Date;
}[]>;
/**
 * Deletes an silhouette, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.SilhouetteDeleteArgs} query - An object containing information related to the silhouette to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted silhouette if successful.
 * @throws {Error} - If the silhouette or associated entities are not found or the operation is not valid.
 */
export declare function srvcSilhouetteDelete(query: mongoPrisma.SilhouetteDeleteArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    id: string;
    outline: number | null;
    shadow: mongoPrisma.JsonValue;
    viewLogId: string;
    activityLogId: string;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Deletes an silhouette, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.SilhouetteDeleteManyArgs} query - An object containing information related to the silhouette to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted silhouette if successful.
 * @throws {Error} - If the silhouette or associated entities are not found or the operation is not valid.
 */
export declare function srvcSilhouetteDeleteMany(query: mongoPrisma.SilhouetteDeleteManyArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    id: string;
    outline: number | null;
    shadow: mongoPrisma.JsonValue;
    viewLogId: string;
    activityLogId: string;
    createdAt: Date;
    updatedAt: Date;
}[]>;
/**
 * Finds and retrieves an silhouette from a database based on specified criteria.
 *
 * @param {mongoPrisma.SilhouetteFindUniqueArgs} query - An object containing search criteria and options for silhouette retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of silhouettes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcSilhouetteRead(query: mongoPrisma.SilhouetteFindUniqueArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    id: string;
    outline: number | null;
    shadow: mongoPrisma.JsonValue;
    viewLogId: string;
    activityLogId: string;
    createdAt: Date;
    updatedAt: Date;
} | null>;
/**
 * Finds and retrieves an silhouette from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for silhouette retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of silhouettes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcSilhouetteReadById(id: string, mongoTx?: MongoPrismaTransaction): Promise<any>;
/**
 * Finds and retrieves silhouettes from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for silhouette retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of silhouettes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcSilhouetteReadManyById(ids: string[], mongoTx?: MongoPrismaTransaction): Promise<any>;
/**
 * Finds and retrieves first silhouette from a database based on specified criteria.
 *
 * @param {mongoPrisma.SilhouetteFindFirstArgs} query - An object containing search criteria and options for silhouette retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of silhouettes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcSilhouetteReadFirst(query: mongoPrisma.SilhouetteFindFirstArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    id: string;
    outline: number | null;
    shadow: mongoPrisma.JsonValue;
    viewLogId: string;
    activityLogId: string;
    createdAt: Date;
    updatedAt: Date;
} | null>;
/**
 * Finds and retrieves first silhouette from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {mongoPrisma.SilhouetteFindFirstOrThrowArgs} query - An object containing search criteria and options for silhouette retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of silhouettes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcSilhouetteReadFirstorThrow(query: mongoPrisma.SilhouetteFindFirstOrThrowArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    id: string;
    outline: number | null;
    shadow: mongoPrisma.JsonValue;
    viewLogId: string;
    activityLogId: string;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Finds and retrieves silhouettes from a database based on specified criteria.
 *
 * @param {mongoPrisma.SilhouetteFindManyArgs} query - An object containing search criteria and options for silhouette retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of silhouettes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcSilhouetteReadMany(query: mongoPrisma.SilhouetteFindManyArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    id: string;
    outline: number | null;
    shadow: mongoPrisma.JsonValue;
    viewLogId: string;
    activityLogId: string;
    createdAt: Date;
    updatedAt: Date;
}[]>;
/**
 * Updates a silhouette in a database based on the provided data.
 *
 * @param {mongoPrisma.SilhouetteUpdateArgs} query - An object containing information for updating the silhouette.
 * @returns {Promise<Object>} - A Promise that resolves to the updated silhouette if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcSilhouetteUpdate(query: mongoPrisma.SilhouetteUpdateArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    id: string;
    outline: number | null;
    shadow: mongoPrisma.JsonValue;
    viewLogId: string;
    activityLogId: string;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Updates silhouettes in a database based on the provided data.
 *
 * @param {mongoPrisma.SilhouetteUpdateManyArgs} query - An object containing information for updating the silhouette.
 * @returns {Promise<Object>} - A Promise that resolves to the updated silhouette if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcSilhouetteUpdateMany(query: mongoPrisma.SilhouetteUpdateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    id: string;
    outline: number | null;
    shadow: mongoPrisma.JsonValue;
    viewLogId: string;
    activityLogId: string;
    createdAt: Date;
    updatedAt: Date;
}[]>;
