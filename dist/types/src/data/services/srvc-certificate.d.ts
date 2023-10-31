import { PrismaClient as mongoClient, Prisma as mongoPrisma } from "../prisma/generated/mongoClient";
import { PrismaClient as postgresClient } from "../prisma/generated/postgresClient";
export interface CreateOneCertificate {
    certificate: mongoPrisma.CertificateCreateArgs;
    [key: string]: any;
}
export interface DeleteOneCertificate {
    certificate: mongoPrisma.CertificateDeleteArgs;
    [key: string]: any;
}
export interface UpdateOneCertificate {
    certificate: mongoPrisma.CertificateUpdateArgs;
    [key: string]: any;
}
export interface UpdateManyCertificate {
    certificate: mongoPrisma.CertificateUpdateManyArgs;
    [key: string]: any;
}
export interface ReadManyCertificate {
    certificate: mongoPrisma.CertificateFindManyArgs;
    [key: string]: any;
}
export interface ReadOneCertificate {
    certificate: mongoPrisma.CertificateFindUniqueArgs;
    [key: string]: any;
}
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateOneCertificate} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function createOneCertificate(data: CreateOneCertificate, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    certificateId: string | null;
    certificateARN: string | null;
    certificatePEM: string | null;
    privateKey: string | null;
    publicKey: string | null;
    connectionPolicyId: string;
    createdAt: Date;
    updatedAt: Date;
}>;
export declare function createManyCertificate(data: CreateOneCertificate[], postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<any[]>;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteOneCertificate} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
export declare function deleteOneCertificate(data: DeleteOneCertificate, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    certificateId: string | null;
    certificateARN: string | null;
    certificatePEM: string | null;
    privateKey: string | null;
    publicKey: string | null;
    connectionPolicyId: string;
    createdAt: Date;
    updatedAt: Date;
}>;
export declare function deleteManyCertificate(data: DeleteOneCertificate[], postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<any[]>;
/**
 * Finds and retrieves organizations from a database based on specified criteria.
 *
 * @param {ReadOneCertificate} data - An object containing search criteria and options for organization retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of organizations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function readOneCertificate(data: ReadOneCertificate, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    certificateId: string | null;
    certificateARN: string | null;
    certificatePEM: string | null;
    privateKey: string | null;
    publicKey: string | null;
    connectionPolicyId: string;
    createdAt: Date;
    updatedAt: Date;
} | null>;
/**
 * Finds and retrieves organizations from a database based on specified criteria.
 *
 * @param {ReadManyCertificate} data - An object containing search criteria and options for organization retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of organizations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function readManyCertificate(data: ReadManyCertificate, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    certificateId: string | null;
    certificateARN: string | null;
    certificatePEM: string | null;
    privateKey: string | null;
    publicKey: string | null;
    connectionPolicyId: string;
    createdAt: Date;
    updatedAt: Date;
}[]>;
/**
 * Updates an organization in a database based on the provided data.
 *
 * @param {UpdateOneCertificate} data - An object containing information for updating the organization.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated organization if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function updateOneCertificate(data: UpdateOneCertificate, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    certificateId: string | null;
    certificateARN: string | null;
    certificatePEM: string | null;
    privateKey: string | null;
    publicKey: string | null;
    connectionPolicyId: string;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Updates an organization in a database based on the provided data.
 *
 * @param {UpdateManyCertificate} data - An object containing information for updating the organization.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated organization if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function updateManyCertificate(data: UpdateManyCertificate, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<mongoPrisma.BatchPayload>;
