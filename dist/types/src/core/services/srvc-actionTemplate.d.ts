import { ActionTemplate, ActionTemplateParameter, Prisma as mongoPrisma } from "../prisma/generated/mongoClient";
import { ItemRelation, MessagingPolicyRelation, MongoPrismaTransaction, operationType } from "./index";
export type ActionTemplateRelation = {
    id: string;
    name: string;
    messagingPolicyId: string;
    itemId: string;
};
export declare const actionTemplateInclude: {
    select: {
        id: boolean;
        name: boolean;
        messagingPolicyId: boolean;
        itemId: boolean;
    };
};
export type srvcActionTemplateCreateType = ActionTemplate & {
    ActionTemplateParameters: ActionTemplateParameter[];
} & {
    MessagingPolicy: MessagingPolicyRelation;
} & {
    Item: ItemRelation;
};
export type srvcActionTemplateCreateManyType = srvcActionTemplateCreateType[];
export type srvcActionTemplateUpdateType = ActionTemplate & {
    ActionTemplateParameters: ActionTemplateParameter[];
} & {
    MessagingPolicy: MessagingPolicyRelation;
} & {
    Item: ItemRelation;
};
export type srvcActionTemplateUpdateManyType = srvcActionTemplateUpdateType[];
export type srvcActionTemplateDeleteType = ActionTemplate & {
    ActionTemplateParameters: ActionTemplateParameter[];
} & {
    MessagingPolicy: MessagingPolicyRelation;
} & {
    Item: ItemRelation;
};
export type srvcActionTemplateDeleteManyType = srvcActionTemplateDeleteType[];
export type srvcActionTemplateReadByIdType = (ActionTemplate & {
    ActionTemplateParameters: ActionTemplateParameter[];
} & {
    MessagingPolicy: MessagingPolicyRelation;
} & {
    Item: ItemRelation;
}) | null;
export type srvcActionTemplateReadManyByIdType = srvcActionTemplateReadByIdType[];
export type srvcActionTemplateReadType = (ActionTemplate & {
    ActionTemplateParameters?: ActionTemplateParameter[];
} & {
    MessagingPolicy?: MessagingPolicyRelation;
} & {
    Item?: ItemRelation;
}) | null;
export type srvcActionTemplateReadManyType = (ActionTemplate & {
    ActionTemplateParameters?: ActionTemplateParameter[];
} & {
    MessagingPolicy?: MessagingPolicyRelation;
} & {
    Item?: ItemRelation;
})[];
export type srvcActionTemplateReadFirstorThrowType = ActionTemplate & {
    ActionTemplateParameters?: ActionTemplateParameter[];
} & {
    MessagingPolicy?: MessagingPolicyRelation;
} & {
    Item?: ItemRelation;
};
export type srvcActionTemplateReadFirstType = srvcActionTemplateReadFirstorThrowType | null;
export declare function srvcActionTemplateCache(data: any, operation: operationType): void;
export declare function srvcActionTemplateCacheByObject(actionTemplates: any[]): void;
/**
 * Creates an actionTemplate and an associated account in a database.
 *
 * @param {mongoPrisma.ActionTemplateCreateArgs} query - An object containing actionTemplate and account data.
 * @returns {Promise<srvcActionTemplateCreateType>} - A Promise that resolves to the created actionTemplate.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcActionTemplateCreate(query: mongoPrisma.ActionTemplateCreateArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcActionTemplateCreateType>;
/**
 * Creates an actionTemplate and an associated account in a database.
 *
 * @param {mongoPrisma.ActionTemplateCreateManyArgs} query - An object containing actionTemplate and account data.
 * @returns {Promise<srvcActionTemplateCreateManyType>} - A Promise that resolves to the created actionTemplate.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcActionTemplateCreateMany(query: mongoPrisma.ActionTemplateCreateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcActionTemplateCreateManyType>;
/**
 * Deletes an actionTemplate, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.ActionTemplateDeleteArgs} query - An object containing information related to the actionTemplate to be deleted.
 * @returns {Promise<srvcActionTemplateDeleteType>} - A Promise that resolves to the deleted actionTemplate if successful.
 * @throws {Error} - If the actionTemplate or associated entities are not found or the operation is not valid.
 */
export declare function srvcActionTemplateDelete(query: mongoPrisma.ActionTemplateDeleteArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcActionTemplateDeleteType>;
/**
 * Deletes an actionTemplate, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.ActionTemplateDeleteManyArgs} query - An object containing information related to the actionTemplate to be deleted.
 * @returns {Promise<srvcActionTemplateDeleteManyType>} - A Promise that resolves to the deleted actionTemplate if successful.
 * @throws {Error} - If the actionTemplate or associated entities are not found or the operation is not valid.
 */
export declare function srvcActionTemplateDeleteMany(query: mongoPrisma.ActionTemplateDeleteManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcActionTemplateDeleteManyType>;
/**
 * Finds and retrieves an actionTemplate from a database based on specified criteria.
 *
 * @param {mongoPrisma.ActionTemplateFindUniqueArgs} query - An object containing search criteria and options for actionTemplate retrieval.
 * @returns {Promise<srvcActionTemplateReadType>} - A Promise that resolves to an array of actionTemplates that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcActionTemplateRead(query: mongoPrisma.ActionTemplateFindUniqueArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcActionTemplateReadType>;
/**
 * Finds and retrieves an actionTemplate from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for actionTemplate retrieval.
 * @returns {Promise<srvcActionTemplateReadByIdType>} - A Promise that resolves to an array of actionTemplates that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcActionTemplateReadById(id: string, mongoTx?: MongoPrismaTransaction): Promise<srvcActionTemplateReadByIdType>;
/**
 * Finds and retrieves actionTemplates from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for actionTemplate retrieval.
 * @returns {Promise<srvcActionTemplateReadManyByIdType>} - A Promise that resolves to an array of actionTemplates that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcActionTemplateReadManyById(ids: string[], mongoTx?: MongoPrismaTransaction): Promise<srvcActionTemplateReadManyByIdType>;
/**
 * Finds and retrieves first actionTemplate from a database based on specified criteria.
 *
 * @param {mongoPrisma.ActionTemplateFindFirstArgs} query - An object containing search criteria and options for actionTemplate retrieval.
 * @returns {Promise<srvcActionTemplateReadFirstType>} - A Promise that resolves to an array of actionTemplates that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcActionTemplateReadFirst(query: mongoPrisma.ActionTemplateFindFirstArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcActionTemplateReadFirstType>;
/**
 * Finds and retrieves first actionTemplate from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {mongoPrisma.ActionTemplateFindFirstOrThrowArgs} query - An object containing search criteria and options for actionTemplate retrieval.
 * @returns {Promise<srvcActionTemplateReadFirstorThrowType>} - A Promise that resolves to an array of actionTemplates that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcActionTemplateReadFirstorThrow(query: mongoPrisma.ActionTemplateFindFirstOrThrowArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcActionTemplateReadFirstorThrowType>;
/**
 * Finds and retrieves actionTemplates from a database based on specified criteria.
 *
 * @param {mongoPrisma.ActionTemplateFindManyArgs} query - An object containing search criteria and options for actionTemplate retrieval.
 * @returns {Promise<srvcActionTemplateReadManyType>} - A Promise that resolves to an array of actionTemplates that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcActionTemplateReadMany(query: mongoPrisma.ActionTemplateFindManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcActionTemplateReadManyType>;
/**
 * Updates a actionTemplate in a database based on the provided data.
 *
 * @param {mongoPrisma.ActionTemplateUpdateArgs} query - An object containing information for updating the actionTemplate.
 * @returns {Promise<srvcActionTemplateUpdateType>} - A Promise that resolves to the updated actionTemplate if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcActionTemplateUpdate(query: mongoPrisma.ActionTemplateUpdateArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcActionTemplateUpdateType>;
/**
 * Updates actionTemplates in a database based on the provided data.
 *
 * @param {mongoPrisma.ActionTemplateUpdateManyArgs} query - An object containing information for updating the actionTemplate.
 * @returns {Promise<srvcActionTemplateUpdateManyType>} - A Promise that resolves to the updated actionTemplate if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcActionTemplateUpdateMany(query: mongoPrisma.ActionTemplateUpdateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcActionTemplateUpdateManyType>;
