import { MongoPrismaTransaction } from "./index";
import { Prisma as mongoPrisma } from "../prisma/generated/mongoClient";
export declare function srvcCertificateCacheByObject(certificates: any): void;
/**
 * Creates an certificate and an associated account in a database.
 *
 * @param {mongoPrisma.CertificateCreateArgs} query - An object containing certificate and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created certificate.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcCertificateCreate(query: mongoPrisma.CertificateCreateArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    ConnectionPolicy: {
        id: string;
        authorizerUrl: string | null;
        authorizerUsername: string | null;
        authorizerPassword: string | null;
        authorizerClientId: string | null;
        connectionString: string;
        communicationType: import("../prisma/generated/mongoClient").$Enums.ProtocolType;
        connectionType: import("../prisma/generated/mongoClient").$Enums.ConnectionType;
        shadowName: string | null;
        communicationPolicyId: string;
        apiKey: string | null;
        deviceId: string;
        createdAt: Date;
        updatedAt: Date;
    };
} & {
    id: string;
    certificateId: string | null;
    certificateARN: string | null;
    certificatePEM: string | null;
    privateKey: string | null;
    publicKey: string | null;
    connectionPolicyId: string;
    accessToken: string | null;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Creates an certificate and an associated account in a database.
 *
 * @param {mongoPrisma.CertificateCreateManyArgs} query - An object containing certificate and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created certificate.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcCertificateCreateMany(query: mongoPrisma.CertificateCreateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<({
    ConnectionPolicy: {
        id: string;
        authorizerUrl: string | null;
        authorizerUsername: string | null;
        authorizerPassword: string | null;
        authorizerClientId: string | null;
        connectionString: string;
        communicationType: import("../prisma/generated/mongoClient").$Enums.ProtocolType;
        connectionType: import("../prisma/generated/mongoClient").$Enums.ConnectionType;
        shadowName: string | null;
        communicationPolicyId: string;
        apiKey: string | null;
        deviceId: string;
        createdAt: Date;
        updatedAt: Date;
    };
} & {
    id: string;
    certificateId: string | null;
    certificateARN: string | null;
    certificatePEM: string | null;
    privateKey: string | null;
    publicKey: string | null;
    connectionPolicyId: string;
    accessToken: string | null;
    createdAt: Date;
    updatedAt: Date;
})[]>;
/**
 * Deletes an certificate, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.CertificateDeleteArgs} query - An object containing information related to the certificate to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted certificate if successful.
 * @throws {Error} - If the certificate or associated entities are not found or the operation is not valid.
 */
export declare function srvcCertificateDelete(query: mongoPrisma.CertificateDeleteArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    ConnectionPolicy: {
        id: string;
        authorizerUrl: string | null;
        authorizerUsername: string | null;
        authorizerPassword: string | null;
        authorizerClientId: string | null;
        connectionString: string;
        communicationType: import("../prisma/generated/mongoClient").$Enums.ProtocolType;
        connectionType: import("../prisma/generated/mongoClient").$Enums.ConnectionType;
        shadowName: string | null;
        communicationPolicyId: string;
        apiKey: string | null;
        deviceId: string;
        createdAt: Date;
        updatedAt: Date;
    };
} & {
    id: string;
    certificateId: string | null;
    certificateARN: string | null;
    certificatePEM: string | null;
    privateKey: string | null;
    publicKey: string | null;
    connectionPolicyId: string;
    accessToken: string | null;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Deletes an certificate, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.CertificateDeleteManyArgs} query - An object containing information related to the certificate to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted certificate if successful.
 * @throws {Error} - If the certificate or associated entities are not found or the operation is not valid.
 */
export declare function srvcCertificateDeleteMany(query: mongoPrisma.CertificateDeleteManyArgs, mongoTx?: MongoPrismaTransaction): Promise<({
    ConnectionPolicy: {
        id: string;
        authorizerUrl: string | null;
        authorizerUsername: string | null;
        authorizerPassword: string | null;
        authorizerClientId: string | null;
        connectionString: string;
        communicationType: import("../prisma/generated/mongoClient").$Enums.ProtocolType;
        connectionType: import("../prisma/generated/mongoClient").$Enums.ConnectionType;
        shadowName: string | null;
        communicationPolicyId: string;
        apiKey: string | null;
        deviceId: string;
        createdAt: Date;
        updatedAt: Date;
    };
} & {
    id: string;
    certificateId: string | null;
    certificateARN: string | null;
    certificatePEM: string | null;
    privateKey: string | null;
    publicKey: string | null;
    connectionPolicyId: string;
    accessToken: string | null;
    createdAt: Date;
    updatedAt: Date;
})[]>;
/**
 * Finds and retrieves an certificate from a database based on specified criteria.
 *
 * @param {mongoPrisma.CertificateFindUniqueArgs} query - An object containing search criteria and options for certificate retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of certificates that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcCertificateRead(query: mongoPrisma.CertificateFindUniqueArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    id: string;
    certificateId: string | null;
    certificateARN: string | null;
    certificatePEM: string | null;
    privateKey: string | null;
    publicKey: string | null;
    connectionPolicyId: string;
    accessToken: string | null;
    createdAt: Date;
    updatedAt: Date;
} | null>;
/**
 * Finds and retrieves an certificate from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for certificate retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of certificates that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcCertificateReadById(id: string, mongoTx?: MongoPrismaTransaction): Promise<any>;
/**
 * Finds and retrieves certificates from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for certificate retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of certificates that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcCertificateReadManyById(ids: string[], mongoTx?: MongoPrismaTransaction): Promise<any>;
/**
 * Finds and retrieves first certificate from a database based on specified criteria.
 *
 * @param {mongoPrisma.CertificateFindFirstArgs} query - An object containing search criteria and options for certificate retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of certificates that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcCertificateReadFirst(query: mongoPrisma.CertificateFindFirstArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    id: string;
    certificateId: string | null;
    certificateARN: string | null;
    certificatePEM: string | null;
    privateKey: string | null;
    publicKey: string | null;
    connectionPolicyId: string;
    accessToken: string | null;
    createdAt: Date;
    updatedAt: Date;
} | null>;
/**
 * Finds and retrieves first certificate from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {mongoPrisma.CertificateFindFirstOrThrowArgs} query - An object containing search criteria and options for certificate retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of certificates that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcCertificateReadFirstorThrow(query: mongoPrisma.CertificateFindFirstOrThrowArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    id: string;
    certificateId: string | null;
    certificateARN: string | null;
    certificatePEM: string | null;
    privateKey: string | null;
    publicKey: string | null;
    connectionPolicyId: string;
    accessToken: string | null;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Finds and retrieves certificates from a database based on specified criteria.
 *
 * @param {mongoPrisma.CertificateFindManyArgs} query - An object containing search criteria and options for certificate retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of certificates that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcCertificateReadMany(query: mongoPrisma.CertificateFindManyArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    id: string;
    certificateId: string | null;
    certificateARN: string | null;
    certificatePEM: string | null;
    privateKey: string | null;
    publicKey: string | null;
    connectionPolicyId: string;
    accessToken: string | null;
    createdAt: Date;
    updatedAt: Date;
}[]>;
/**
 * Updates a certificate in a database based on the provided data.
 *
 * @param {mongoPrisma.CertificateUpdateArgs} query - An object containing information for updating the certificate.
 * @returns {Promise<Object>} - A Promise that resolves to the updated certificate if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcCertificateUpdate(query: mongoPrisma.CertificateUpdateArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    ConnectionPolicy: {
        id: string;
        authorizerUrl: string | null;
        authorizerUsername: string | null;
        authorizerPassword: string | null;
        authorizerClientId: string | null;
        connectionString: string;
        communicationType: import("../prisma/generated/mongoClient").$Enums.ProtocolType;
        connectionType: import("../prisma/generated/mongoClient").$Enums.ConnectionType;
        shadowName: string | null;
        communicationPolicyId: string;
        apiKey: string | null;
        deviceId: string;
        createdAt: Date;
        updatedAt: Date;
    };
} & {
    id: string;
    certificateId: string | null;
    certificateARN: string | null;
    certificatePEM: string | null;
    privateKey: string | null;
    publicKey: string | null;
    connectionPolicyId: string;
    accessToken: string | null;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Updates certificates in a database based on the provided data.
 *
 * @param {mongoPrisma.CertificateUpdateManyArgs} query - An object containing information for updating the certificate.
 * @returns {Promise<Object>} - A Promise that resolves to the updated certificate if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcCertificateUpdateMany(query: mongoPrisma.CertificateUpdateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<({
    ConnectionPolicy: {
        id: string;
        authorizerUrl: string | null;
        authorizerUsername: string | null;
        authorizerPassword: string | null;
        authorizerClientId: string | null;
        connectionString: string;
        communicationType: import("../prisma/generated/mongoClient").$Enums.ProtocolType;
        connectionType: import("../prisma/generated/mongoClient").$Enums.ConnectionType;
        shadowName: string | null;
        communicationPolicyId: string;
        apiKey: string | null;
        deviceId: string;
        createdAt: Date;
        updatedAt: Date;
    };
} & {
    id: string;
    certificateId: string | null;
    certificateARN: string | null;
    certificatePEM: string | null;
    privateKey: string | null;
    publicKey: string | null;
    connectionPolicyId: string;
    accessToken: string | null;
    createdAt: Date;
    updatedAt: Date;
})[]>;
