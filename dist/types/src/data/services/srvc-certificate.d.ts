import { PrismaClient as mongoClient, Prisma as mongoPrisma } from "../prisma/generated/mongoClient";
import { PrismaClient as postgresClient } from "../prisma/generated/postgresClient";
export interface CreateCertificate {
    certificate: mongoPrisma.XOR<mongoPrisma.CertificateCreateInput, mongoPrisma.CertificateUncheckedCreateInput>;
    [key: string]: any;
}
export interface DeleteCertificate {
    certificate: mongoPrisma.CertificateDeleteArgs;
    [key: string]: any;
}
export interface UpdateCertificate {
    certificate: mongoPrisma.CertificateUpdateArgs;
    [key: string]: any;
}
export interface ReadCertificate {
    certificate: mongoPrisma.CertificateFindManyArgs;
    [key: string]: any;
}
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateCertificate} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function createCertificate(data: CreateCertificate, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    certificateId: string | null;
    certificateARN: string | null;
    certificatePEM: string | null;
    privateKey: string | null;
    publicKey: string | null;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteCertificate} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
export declare function deleteCertificate(data: DeleteCertificate, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    certificateId: string | null;
    certificateARN: string | null;
    certificatePEM: string | null;
    privateKey: string | null;
    publicKey: string | null;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Finds and retrieves organizations from a database based on specified criteria.
 *
 * @param {ReadCertificate} data - An object containing search criteria and options for organization retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of organizations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function readCertificate(data: ReadCertificate, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    certificateId: string | null;
    certificateARN: string | null;
    certificatePEM: string | null;
    privateKey: string | null;
    publicKey: string | null;
    createdAt: Date;
    updatedAt: Date;
}[]>;
/**
 * Updates an organization in a database based on the provided data.
 *
 * @param {UpdateCertificate} data - An object containing information for updating the organization.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated organization if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function updateCertificate(data: UpdateCertificate, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    certificateId: string | null;
    certificateARN: string | null;
    certificatePEM: string | null;
    privateKey: string | null;
    publicKey: string | null;
    createdAt: Date;
    updatedAt: Date;
}>;
