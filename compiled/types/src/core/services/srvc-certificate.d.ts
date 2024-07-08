import { ConnectionPolicyRelation, MongoPrismaTransaction } from "./index";
import { Certificate, Prisma as mongoPrisma } from "../prisma/generated/mongoClient";
export type CertificateRelation = {
    id: string;
    connectionPolicyId: string;
};
export declare const certificateInclude: {
    select: {
        id: boolean;
        connectionPolicyId: boolean;
    };
};
export type srvcCertificateCreateType = Certificate & {
    ConnectionPolicy: ConnectionPolicyRelation;
};
export type srvcCertificateCreateManyType = srvcCertificateCreateType[] | null;
export type srvcCertificateUpdateType = Certificate & {
    ConnectionPolicy: ConnectionPolicyRelation;
};
export type srvcCertificateUpdateManyType = srvcCertificateUpdateType[];
export type srvcCertificateDeleteType = Certificate & {
    ConnectionPolicy: ConnectionPolicyRelation;
};
export type srvcCertificateDeleteManyType = srvcCertificateDeleteType[];
export type srvcCertificateReadByIdType = (Certificate & {
    ConnectionPolicy: ConnectionPolicyRelation;
}) | null;
export type srvcCertificateReadManyByIdType = srvcCertificateReadByIdType[];
export type srvcCertificateReadType = (Certificate & {
    ConnectionPolicy?: ConnectionPolicyRelation;
}) | null;
export type srvcCertificateReadManyType = (Certificate & {
    ConnectionPolicy?: ConnectionPolicyRelation;
})[];
export type srvcCertificateReadFirstorThrowType = Certificate & {
    ConnectionPolicy?: ConnectionPolicyRelation;
};
export type srvcCertificateReadFirstType = srvcCertificateReadFirstorThrowType | null;
export declare function srvcCertificateCacheByObject(certificates: any): void;
/**
 * Creates an certificate and an associated account in a database.
 *
 * @param {mongoPrisma.CertificateCreateArgs} query - An object containing certificate and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created certificate.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcCertificateCreate(query: mongoPrisma.CertificateCreateArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcCertificateCreateType>;
/**
 * Creates an certificate and an associated account in a database.
 *
 * @param {mongoPrisma.CertificateCreateManyArgs} query - An object containing certificate and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created certificate.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcCertificateCreateMany(query: mongoPrisma.CertificateCreateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcCertificateCreateManyType>;
/**
 * Deletes an certificate, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.CertificateDeleteArgs} query - An object containing information related to the certificate to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted certificate if successful.
 * @throws {Error} - If the certificate or associated entities are not found or the operation is not valid.
 */
export declare function srvcCertificateDelete(query: mongoPrisma.CertificateDeleteArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcCertificateDeleteType>;
/**
 * Deletes an certificate, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.CertificateDeleteManyArgs} query - An object containing information related to the certificate to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted certificate if successful.
 * @throws {Error} - If the certificate or associated entities are not found or the operation is not valid.
 */
export declare function srvcCertificateDeleteMany(query: mongoPrisma.CertificateDeleteManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcCertificateDeleteManyType>;
/**
 * Finds and retrieves an certificate from a database based on specified criteria.
 *
 * @param {mongoPrisma.CertificateFindUniqueArgs} query - An object containing search criteria and options for certificate retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of certificates that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcCertificateRead(query: mongoPrisma.CertificateFindUniqueArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcCertificateReadType>;
/**
 * Finds and retrieves an certificate from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for certificate retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of certificates that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcCertificateReadById(id: string, mongoTx?: MongoPrismaTransaction): Promise<srvcCertificateReadByIdType>;
/**
 * Finds and retrieves certificates from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for certificate retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of certificates that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcCertificateReadManyById(ids: string[], mongoTx?: MongoPrismaTransaction): Promise<srvcCertificateReadManyByIdType>;
/**
 * Finds and retrieves first certificate from a database based on specified criteria.
 *
 * @param {mongoPrisma.CertificateFindFirstArgs} query - An object containing search criteria and options for certificate retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of certificates that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcCertificateReadFirst(query: mongoPrisma.CertificateFindFirstArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcCertificateReadFirstType>;
/**
 * Finds and retrieves first certificate from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {mongoPrisma.CertificateFindFirstOrThrowArgs} query - An object containing search criteria and options for certificate retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of certificates that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcCertificateReadFirstorThrow(query: mongoPrisma.CertificateFindFirstOrThrowArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcCertificateReadFirstorThrowType>;
/**
 * Finds and retrieves certificates from a database based on specified criteria.
 *
 * @param {mongoPrisma.CertificateFindManyArgs} query - An object containing search criteria and options for certificate retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of certificates that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcCertificateReadMany(query: mongoPrisma.CertificateFindManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcCertificateReadManyType>;
/**
 * Updates a certificate in a database based on the provided data.
 *
 * @param {mongoPrisma.CertificateUpdateArgs} query - An object containing information for updating the certificate.
 * @returns {Promise<Object>} - A Promise that resolves to the updated certificate if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcCertificateUpdate(query: mongoPrisma.CertificateUpdateArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcCertificateUpdateType>;
/**
 * Updates certificates in a database based on the provided data.
 *
 * @param {mongoPrisma.CertificateUpdateManyArgs} query - An object containing information for updating the certificate.
 * @returns {Promise<Object>} - A Promise that resolves to the updated certificate if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcCertificateUpdateMany(query: mongoPrisma.CertificateUpdateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcCertificateUpdateManyType>;
