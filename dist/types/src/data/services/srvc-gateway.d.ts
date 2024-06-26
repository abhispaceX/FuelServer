import { Gateway, Prisma as mongoPrisma } from "../prisma/generated/mongoClient";
import { CommunicationPolicyRelation, ItemRelation, MongoPrismaTransaction, operationType } from "./index";
export type GatewayRelation = {
    id: string;
    name: string;
    communicationPolicyId: string;
    primaryItemId: string | null;
};
export declare const gatewayInclude: {
    select: {
        id: boolean;
        name: boolean;
        communicationPolicyId: boolean;
        primaryItemId: boolean;
    };
};
export type srvcGatewayCreateType = Gateway & {
    CommunicationPolicy: CommunicationPolicyRelation;
} & {
    Items: ItemRelation[];
};
export type srvcGatewayCreateManyType = srvcGatewayCreateType[];
export type srvcGatewayUpdateType = Gateway & {
    CommunicationPolicy: CommunicationPolicyRelation;
} & {
    Items: ItemRelation[];
};
export type srvcGatewayUpdateManyType = srvcGatewayUpdateType[];
export type srvcGatewayDeleteType = Gateway & {
    CommunicationPolicy: CommunicationPolicyRelation;
} & {
    Items: ItemRelation[];
};
export type srvcGatewayDeleteManyType = srvcGatewayDeleteType[];
export type srvcGatewayReadByIdType = (Gateway & {
    CommunicationPolicy: CommunicationPolicyRelation;
} & {
    Items: ItemRelation[];
}) | null;
export type srvcGatewayReadManyByIdType = srvcGatewayReadByIdType[];
export type srvcGatewayReadType = (Gateway & {
    CommunicationPolicy?: CommunicationPolicyRelation;
} & {
    Items?: ItemRelation[];
}) | null;
export type srvcGatewayReadManyType = (Gateway & {
    CommunicationPolicy?: CommunicationPolicyRelation;
} & {
    Items?: ItemRelation[];
})[];
export type srvcGatewayReadFirstorThrowType = Gateway & {
    CommunicationPolicy?: CommunicationPolicyRelation;
} & {
    Items?: ItemRelation[];
};
export type srvcGatewayReadFirstType = srvcGatewayReadFirstorThrowType | null;
export declare function srvcGatewayCache(data: any, operation: operationType): void;
export declare function srvcGatewayCacheByObject(gateways: any[]): void;
/**
 * Creates an gateway and an associated account in a database.
 *
 * @param {mongoPrisma.GatewayCreateArgs} query - An object containing gateway and account data.
 * @returns {Promise<srvcGatewayCreateType>} - A Promise that resolves to the created gateway.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcGatewayCreate(query: mongoPrisma.GatewayCreateArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcGatewayCreateType>;
/**
 * Creates an gateway and an associated account in a database.
 *
 * @param {mongoPrisma.GatewayCreateManyArgs} query - An object containing gateway and account data.
 * @returns {Promise<srvcGatewayCreateManyType>} - A Promise that resolves to the created gateway.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcGatewayCreateMany(query: mongoPrisma.GatewayCreateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcGatewayCreateManyType>;
/**
 * Deletes an gateway, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.GatewayDeleteArgs} query - An object containing information related to the gateway to be deleted.
 * @returns {Promise<srvcGatewayDeleteType>} - A Promise that resolves to the deleted gateway if successful.
 * @throws {Error} - If the gateway or associated entities are not found or the operation is not valid.
 */
export declare function srvcGatewayDelete(query: mongoPrisma.GatewayDeleteArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcGatewayDeleteType>;
/**
 * Deletes an gateway, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.GatewayDeleteManyArgs} query - An object containing information related to the gateway to be deleted.
 * @returns {Promise<srvcGatewayDeleteManyType>} - A Promise that resolves to the deleted gateway if successful.
 * @throws {Error} - If the gateway or associated entities are not found or the operation is not valid.
 */
export declare function srvcGatewayDeleteMany(query: mongoPrisma.GatewayDeleteManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcGatewayDeleteManyType>;
/**
 * Finds and retrieves an gateway from a database based on specified criteria.
 *
 * @param {mongoPrisma.GatewayFindUniqueArgs} query - An object containing search criteria and options for gateway retrieval.
 * @returns {Promise<srvcGatewayReadType>} - A Promise that resolves to an array of gateways that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcGatewayRead(query: mongoPrisma.GatewayFindUniqueArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcGatewayReadType>;
/**
 * Finds and retrieves an gateway from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for gateway retrieval.
 * @returns {Promise<srvcGatewayReadByIdType>} - A Promise that resolves to an array of gateways that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcGatewayReadById(id: string, mongoTx?: MongoPrismaTransaction): Promise<srvcGatewayReadByIdType>;
/**
 * Finds and retrieves gateways from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for gateway retrieval.
 * @returns {Promise<srvcGatewayReadManyByIdType>} - A Promise that resolves to an array of gateways that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcGatewayReadManyById(ids: string[], mongoTx?: MongoPrismaTransaction): Promise<srvcGatewayReadManyByIdType>;
/**
 * Finds and retrieves first gateway from a database based on specified criteria.
 *
 * @param {mongoPrisma.GatewayFindFirstArgs} query - An object containing search criteria and options for gateway retrieval.
 * @returns {Promise<srvcGatewayReadFirstType>} - A Promise that resolves to an array of gateways that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcGatewayReadFirst(query: mongoPrisma.GatewayFindFirstArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcGatewayReadFirstType>;
/**
 * Finds and retrieves first gateway from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {mongoPrisma.GatewayFindFirstOrThrowArgs} query - An object containing search criteria and options for gateway retrieval.
 * @returns {Promise<srvcGatewayReadFirstorThrowType>} - A Promise that resolves to an array of gateways that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcGatewayReadFirstorThrow(query: mongoPrisma.GatewayFindFirstOrThrowArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcGatewayReadFirstorThrowType>;
/**
 * Finds and retrieves gateways from a database based on specified criteria.
 *
 * @param {mongoPrisma.GatewayFindManyArgs} query - An object containing search criteria and options for gateway retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of gateways that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcGatewayReadMany(query: mongoPrisma.GatewayFindManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcGatewayReadManyType>;
/**
 * Updates a gateway in a database based on the provided data.
 *
 * @param {mongoPrisma.GatewayUpdateArgs} query - An object containing information for updating the gateway.
 * @returns {Promise<srvcGatewayUpdateType>} - A Promise that resolves to the updated gateway if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcGatewayUpdate(query: mongoPrisma.GatewayUpdateArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcGatewayUpdateType>;
/**
 * Updates gateways in a database based on the provided data.
 *
 * @param {mongoPrisma.GatewayUpdateManyArgs} query - An object containing information for updating the gateway.
 * @returns {Promise<srvcGatewayUpdateManyType>} - A Promise that resolves to the updated gateway if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcGatewayUpdateMany(query: mongoPrisma.GatewayUpdateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcGatewayUpdateManyType>;
