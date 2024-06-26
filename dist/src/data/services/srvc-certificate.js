"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcCertificateUpdateMany = exports.srvcCertificateUpdate = exports.srvcCertificateReadMany = exports.srvcCertificateReadFirstorThrow = exports.srvcCertificateReadFirst = exports.srvcCertificateReadManyById = exports.srvcCertificateReadById = exports.srvcCertificateRead = exports.srvcCertificateDeleteMany = exports.srvcCertificateDelete = exports.srvcCertificateCreateMany = exports.srvcCertificateCreate = exports.srvcCertificateCacheByObject = exports.certificateInclude = void 0;
const index_1 = require("./index");
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
exports.certificateInclude = {
    select: {
        id: true,
        connectionPolicyId: true,
    },
};
let include = {
    ConnectionPolicy: index_1.connectionPolicyInlucde,
};
function srvcCertificateCacheByObject(certificates) {
    if (certificates) {
        certificates.map((e) => {
            if (e?.id) {
                prisma_1.mongo.certificate
                    .findUnique({
                    where: {
                        id: e.id,
                    },
                    include: include,
                })
                    .then((certificate) => {
                    if (certificate)
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "certificate_" + e.id, data: certificate }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "certificate_" + e.id }]);
                });
            }
        });
    }
}
exports.srvcCertificateCacheByObject = srvcCertificateCacheByObject;
/**
 * Creates an certificate and an associated account in a database.
 *
 * @param {mongoPrisma.CertificateCreateArgs} query - An object containing certificate and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created certificate.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcCertificateCreate(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let certificate = await client.certificate.create({
        data: query.data,
        include: include,
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: "certificate_" + certificate.id, data: certificate }]);
    return certificate;
}
exports.srvcCertificateCreate = srvcCertificateCreate;
/**
 * Creates an certificate and an associated account in a database.
 *
 * @param {mongoPrisma.CertificateCreateManyArgs} query - An object containing certificate and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created certificate.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcCertificateCreateMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    await client.certificate.createMany(query);
    let where = query.data;
    let certificates = await client.certificate.findMany({
        where: where,
        include: include,
    });
    for (let certificate of certificates) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "certificate_" + certificate.id, data: certificate }]);
    }
    return certificates;
}
exports.srvcCertificateCreateMany = srvcCertificateCreateMany;
/**
 * Deletes an certificate, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.CertificateDeleteArgs} query - An object containing information related to the certificate to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted certificate if successful.
 * @throws {Error} - If the certificate or associated entities are not found or the operation is not valid.
 */
async function srvcCertificateDelete(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let certificate = await client.certificate.delete({
        where: query.where,
        include: include,
    });
    (0, mw_cache_1.handleCacheData)("Delete", [{ key: "certificate_" + certificate.id }]);
    return certificate;
}
exports.srvcCertificateDelete = srvcCertificateDelete;
/**
 * Deletes an certificate, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.CertificateDeleteManyArgs} query - An object containing information related to the certificate to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted certificate if successful.
 * @throws {Error} - If the certificate or associated entities are not found or the operation is not valid.
 */
async function srvcCertificateDeleteMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let certificates = await client.certificate.findMany({
        where: query.where,
        include: include,
    });
    await client.certificate.deleteMany(query);
    for (let certificate of certificates) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "certificate_" + certificate.id }]);
    }
    return certificates;
}
exports.srvcCertificateDeleteMany = srvcCertificateDeleteMany;
/**
 * Finds and retrieves an certificate from a database based on specified criteria.
 *
 * @param {mongoPrisma.CertificateFindUniqueArgs} query - An object containing search criteria and options for certificate retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of certificates that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcCertificateRead(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.certificate.findUnique(query);
}
exports.srvcCertificateRead = srvcCertificateRead;
/**
 * Finds and retrieves an certificate from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for certificate retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of certificates that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcCertificateReadById(id, mongoTx) {
    if (id) {
        let client = mongoTx ? mongoTx : prisma_1.mongo;
        let certificate = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "certificate_" + id }]);
        if (!certificate[0]) {
            certificate = await client.certificate.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (certificate) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: "certificate_" + id, data: certificate }]);
            }
            return certificate;
        }
        else {
            return certificate[0];
        }
    }
    else {
        return null;
    }
}
exports.srvcCertificateReadById = srvcCertificateReadById;
/**
 * Finds and retrieves certificates from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for certificate retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of certificates that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcCertificateReadManyById(ids, mongoTx) {
    if (ids && ids.length > 0) {
        let client = mongoTx ? mongoTx : prisma_1.mongo;
        let certificates = [];
        await Promise.all(ids.map(async (id) => {
            if (id) {
                let certificate = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "certificate_" + id }]);
                if (!certificate[0]) {
                    certificate = await client.certificate.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (certificate) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "certificate_" + id, data: certificate }]);
                    }
                    certificates.push(certificate);
                }
                else {
                    certificates.push(certificate[0]);
                }
            }
            else {
                certificates.push(null);
            }
        }));
        return certificates;
    }
    else {
        return [null];
    }
}
exports.srvcCertificateReadManyById = srvcCertificateReadManyById;
/**
 * Finds and retrieves first certificate from a database based on specified criteria.
 *
 * @param {mongoPrisma.CertificateFindFirstArgs} query - An object containing search criteria and options for certificate retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of certificates that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcCertificateReadFirst(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.certificate.findFirst(query);
}
exports.srvcCertificateReadFirst = srvcCertificateReadFirst;
/**
 * Finds and retrieves first certificate from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {mongoPrisma.CertificateFindFirstOrThrowArgs} query - An object containing search criteria and options for certificate retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of certificates that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcCertificateReadFirstorThrow(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.certificate.findFirstOrThrow(query);
}
exports.srvcCertificateReadFirstorThrow = srvcCertificateReadFirstorThrow;
/**
 * Finds and retrieves certificates from a database based on specified criteria.
 *
 * @param {mongoPrisma.CertificateFindManyArgs} query - An object containing search criteria and options for certificate retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of certificates that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcCertificateReadMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.certificate.findMany(query);
}
exports.srvcCertificateReadMany = srvcCertificateReadMany;
/**
 * Updates a certificate in a database based on the provided data.
 *
 * @param {mongoPrisma.CertificateUpdateArgs} query - An object containing information for updating the certificate.
 * @returns {Promise<Object>} - A Promise that resolves to the updated certificate if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcCertificateUpdate(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let certificate = await client.certificate.update({
        where: query.where,
        data: query.data,
        include: include,
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: "certificate_" + certificate.id, data: certificate }]);
    return certificate;
}
exports.srvcCertificateUpdate = srvcCertificateUpdate;
/**
 * Updates certificates in a database based on the provided data.
 *
 * @param {mongoPrisma.CertificateUpdateManyArgs} query - An object containing information for updating the certificate.
 * @returns {Promise<Object>} - A Promise that resolves to the updated certificate if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcCertificateUpdateMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    await client.certificate.updateMany(query);
    let certificates = await client.certificate.findMany({
        where: query.where,
        include: include,
    });
    for (let certificate of certificates) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "certificate_" + certificate.id, data: certificate }]);
    }
    return certificates;
}
exports.srvcCertificateUpdateMany = srvcCertificateUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1jZXJ0aWZpY2F0ZS5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9kYXRhL3NlcnZpY2VzL3NydmMtY2VydGlmaWNhdGUudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQUEsbUNBQW9HO0FBQ3BHLGtEQUFzRDtBQUN0RCxzQ0FBa0M7QUFRckIsUUFBQSxrQkFBa0IsR0FBRztJQUNqQyxNQUFNLEVBQUU7UUFDUCxFQUFFLEVBQUUsSUFBSTtRQUNSLGtCQUFrQixFQUFFLElBQUk7S0FDeEI7Q0FDRCxDQUFDO0FBdUJGLElBQUksT0FBTyxHQUFHO0lBQ2IsZ0JBQWdCLEVBQUUsK0JBQXVCO0NBQ3pDLENBQUM7QUFFRixTQUFnQiw0QkFBNEIsQ0FBQyxZQUFpQjtJQUM3RCxJQUFJLFlBQVksRUFBRSxDQUFDO1FBQ2xCLFlBQVksQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFNLEVBQUUsRUFBRTtZQUMzQixJQUFJLENBQUMsRUFBRSxFQUFFLEVBQUUsQ0FBQztnQkFDWCxjQUFLLENBQUMsV0FBVztxQkFDZixVQUFVLENBQUM7b0JBQ1gsS0FBSyxFQUFFO3dCQUNOLEVBQUUsRUFBRSxDQUFDLENBQUMsRUFBRTtxQkFDUjtvQkFDRCxPQUFPLEVBQUUsT0FBTztpQkFDaEIsQ0FBQztxQkFDRCxJQUFJLENBQUMsQ0FBQyxXQUFXLEVBQUUsRUFBRTtvQkFDckIsSUFBSSxXQUFXO3dCQUFFLElBQUEsMEJBQWUsRUFBQyxPQUFPLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxjQUFjLEdBQUcsQ0FBQyxDQUFDLEVBQUUsRUFBRSxJQUFJLEVBQUUsV0FBVyxFQUFFLENBQUMsQ0FBQyxDQUFDOzt3QkFDMUYsSUFBQSwwQkFBZSxFQUFDLFFBQVEsRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLGNBQWMsR0FBRyxDQUFDLENBQUMsRUFBRSxFQUFFLENBQUMsQ0FBQyxDQUFDO2dCQUNsRSxDQUFDLENBQUMsQ0FBQztZQUNMLENBQUM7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