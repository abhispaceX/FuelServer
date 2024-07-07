import { ActionTemplateParameter, Prisma as mongoPrisma } from "../prisma/generated/mongoClient";
import { ActionTemplateRelation, MongoPrismaTransaction, ParameterRelation } from "./index";
export type srvcActionTemplateParameterCreateType = ActionTemplateParameter & {
    ActionTemplate: ActionTemplateRelation;
} & {
    Parameter: ParameterRelation;
};
export type srvcActionTemplateParameterCreateManyType = srvcActionTemplateParameterCreateType[];
export type srvcActionTemplateParameterUpdateType = ActionTemplateParameter & {
    ActionTemplate: ActionTemplateRelation;
} & {
    Parameter: ParameterRelation;
};
export type srvcActionTemplateParameterUpdateManyType = srvcActionTemplateParameterUpdateType[];
export type srvcActionTemplateParameterDeleteType = ActionTemplateParameter & {
    ActionTemplate: ActionTemplateRelation;
} & {
    Parameter: ParameterRelation;
};
export type srvcActionTemplateParameterDeleteManyType = srvcActionTemplateParameterDeleteType[];
export type srvcActionTemplateParameterReadByIdType = (ActionTemplateParameter & {
    ActionTemplate: ActionTemplateRelation;
} & {
    Parameter: ParameterRelation;
}) | null;
export type srvcActionTemplateParameterReadManyByIdType = srvcActionTemplateParameterReadByIdType[];
export type srvcActionTemplateParameterReadType = (ActionTemplateParameter & {
    ActionTemplate?: ActionTemplateRelation;
} & {
    Parameter?: ParameterRelation;
}) | null;
export type srvcActionTemplateParameterReadManyType = (ActionTemplateParameter & {
    ActionTemplate?: ActionTemplateRelation;
} & {
    Parameter?: ParameterRelation;
})[];
export type srvcActionTemplateParameterReadFirstorThrowType = ActionTemplateParameter & {
    ActionTemplate?: ActionTemplateRelation;
} & {
    Parameter?: ParameterRelation;
};
export type srvcActionTemplateParameterReadFirstType = srvcActionTemplateParameterReadFirstorThrowType | null;
export declare function srvcActionTemplateParameterCacheByObject(actionTemplateParameters: any[]): void;
/**
 * Creates an actionTemplateParameter and an associated account in a database.
 *
 * @param {mongoPrisma.ActionTemplateParameterCreateArgs} query - An object containing actionTemplateParameter and account data.
 * @returns {Promise<srvcActionTemplateParameterCreateType>} - A Promise that resolves to the created actionTemplateParameter.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcActionTemplateParameterCreate(query: mongoPrisma.ActionTemplateParameterCreateArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcActionTemplateParameterCreateType>;
/**
 * Creates an actionTemplateParameter and an associated account in a database.
 *
 * @param {mongoPrisma.ActionTemplateParameterCreateManyArgs} query - An object containing actionTemplateParameter and account data.
 * @returns {Promise<srvcActionTemplateParameterCreateManyType>} - A Promise that resolves to the created actionTemplateParameter.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcActionTemplateParameterCreateMany(query: mongoPrisma.ActionTemplateParameterCreateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcActionTemplateParameterCreateManyType>;
/**
 * Deletes an actionTemplateParameter, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.ActionTemplateParameterDeleteArgs} query - An object containing information related to the actionTemplateParameter to be deleted.
 * @returns {Promise<srvcActionTemplateParameterDeleteType>} - A Promise that resolves to the deleted actionTemplateParameter if successful.
 * @throws {Error} - If the actionTemplateParameter or associated entities are not found or the operation is not valid.
 */
export declare function srvcActionTemplateParameterDelete(query: mongoPrisma.ActionTemplateParameterDeleteArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcActionTemplateParameterDeleteType>;
/**
 * Deletes an actionTemplateParameter, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.ActionTemplateParameterDeleteManyArgs} query - An object containing information related to the actionTemplateParameter to be deleted.
 * @returns {Promise<srvcActionTemplateParameterDeleteManyType>} - A Promise that resolves to the deleted actionTemplateParameter if successful.
 * @throws {Error} - If the actionTemplateParameter or associated entities are not found or the operation is not valid.
 */
export declare function srvcActionTemplateParameterDeleteMany(query: mongoPrisma.ActionTemplateParameterDeleteManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcActionTemplateParameterDeleteManyType>;
/**
 * Finds and retrieves an actionTemplateParameter from a database based on specified criteria.
 *
 * @param {mongoPrisma.ActionTemplateParameterFindUniqueArgs} query - An object containing search criteria and options for actionTemplateParameter retrieval.
 * @returns {Promise<srvcActionTemplateParameterReadType>} - A Promise that resolves to an array of actionTemplateParameters that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcActionTemplateParameterRead(query: mongoPrisma.ActionTemplateParameterFindUniqueArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcActionTemplateParameterReadType>;
/**
 * Finds and retrieves an actionTemplateParameter from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for actionTemplateParameter retrieval.
 * @returns {Promise<srvcActionTemplateParameterReadByIdType>} - A Promise that resolves to an array of actionTemplateParameters that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcActionTemplateParameterReadById(id: string, mongoTx?: MongoPrismaTransaction): Promise<srvcActionTemplateParameterReadByIdType>;
/**
 * Finds and retrieves actionTemplateParameters from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for actionTemplateParameter retrieval.
 * @returns {Promise<srvcActionTemplateParameterReadManyByIdType>} - A Promise that resolves to an array of actionTemplateParameters that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcActionTemplateParameterReadManyById(ids: string[], mongoTx?: MongoPrismaTransaction): Promise<srvcActionTemplateParameterReadManyByIdType>;
/**
 * Finds and retrieves first actionTemplateParameter from a database based on specified criteria.
 *
 * @param {mongoPrisma.ActionTemplateParameterFindFirstArgs} query - An object containing search criteria and options for actionTemplateParameter retrieval.
 * @returns {Promise<srvcActionTemplateParameterReadFirstType>} - A Promise that resolves to an array of actionTemplateParameters that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcActionTemplateParameterReadFirst(query: mongoPrisma.ActionTemplateParameterFindFirstArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcActionTemplateParameterReadFirstType>;
/**
 * Finds and retrieves first actionTemplateParameter from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {mongoPrisma.ActionTemplateParameterFindFirstOrThrowArgs} query - An object containing search criteria and options for actionTemplateParameter retrieval.
 * @returns {Promise<srvcActionTemplateParameterReadFirstorThrowType>} - A Promise that resolves to an array of actionTemplateParameters that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcActionTemplateParameterReadFirstorThrow(query: mongoPrisma.ActionTemplateParameterFindFirstOrThrowArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcActionTemplateParameterReadFirstorThrowType>;
/**
 * Finds and retrieves actionTemplateParameters from a database based on specified criteria.
 *
 * @param {mongoPrisma.ActionTemplateParameterFindManyArgs} query - An object containing search criteria and options for actionTemplateParameter retrieval.
 * @returns {Promise<srvcActionTemplateParameterReadManyType>} - A Promise that resolves to an array of actionTemplateParameters that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcActionTemplateParameterReadMany(query: mongoPrisma.ActionTemplateParameterFindManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcActionTemplateParameterReadManyType>;
/**
 * Updates a actionTemplateParameter in a database based on the provided data.
 *
 * @param {mongoPrisma.ActionTemplateParameterUpdateArgs} query - An object containing information for updating the actionTemplateParameter.
 * @returns {Promise<srvcActionTemplateParameterUpdateType>} - A Promise that resolves to the updated actionTemplateParameter if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcActionTemplateParameterUpdate(query: mongoPrisma.ActionTemplateParameterUpdateArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcActionTemplateParameterUpdateType>;
/**
 * Updates actionTemplateParameters in a database based on the provided data.
 *
 * @param {mongoPrisma.ActionTemplateParameterUpdateManyArgs} query - An object containing information for updating the actionTemplateParameter.
 * @returns {Promise<srvcActionTemplateParameterUpdateManyType>} - A Promise that resolves to the updated actionTemplateParameter if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcActionTemplateParameterUpdateMany(query: mongoPrisma.ActionTemplateParameterUpdateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcActionTemplateParameterUpdateManyType>;
