"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcCertificateUpdateMany = exports.srvcCertificateUpdate = exports.srvcCertificateReadMany = exports.srvcCertificateReadFirstorThrow = exports.srvcCertificateReadFirst = exports.srvcCertificateReadManyById = exports.srvcCertificateReadById = exports.srvcCertificateRead = exports.srvcCertificateDeleteMany = exports.srvcCertificateDelete = exports.srvcCertificateCreateMany = exports.srvcCertificateCreate = exports.srvcCertificateCacheByObject = void 0;
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
let include = {
    ConnectionPolicy: true,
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
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: e.id, data: certificate }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: e.id }]);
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
    (0, mw_cache_1.handleCacheData)("Write", [{ key: certificate.id, data: certificate }]);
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
        (0, mw_cache_1.handleCacheData)("Write", [{ key: certificate.id, data: certificate }]);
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
    (0, mw_cache_1.handleCacheData)("Delete", [{ key: certificate.id }]);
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
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: certificate.id }]);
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
        let certificate = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
        if (!certificate[0]) {
            certificate = await client.certificate.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (certificate) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: certificate }]);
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
                let certificate = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
                if (!certificate[0]) {
                    certificate = await client.certificate.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (certificate) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: certificate }]);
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
    (0, mw_cache_1.handleCacheData)("Write", [{ key: certificate.id, data: certificate }]);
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
        (0, mw_cache_1.handleCacheData)("Write", [{ key: certificate.id, data: certificate }]);
    }
    return certificates;
}
exports.srvcCertificateUpdateMany = srvcCertificateUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1jZXJ0aWZpY2F0ZS5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9kYXRhL3NlcnZpY2VzL3NydmMtY2VydGlmaWNhdGUudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQ0Esa0RBQXNEO0FBQ3RELHNDQUFrQztBQUdsQyxJQUFJLE9BQU8sR0FBRztJQUNiLGdCQUFnQixFQUFFLElBQUk7Q0FDdEIsQ0FBQztBQUVGLFNBQWdCLDRCQUE0QixDQUFDLFlBQWlCO0lBQzdELElBQUksWUFBWSxFQUFFLENBQUM7UUFDbEIsWUFBWSxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQU0sRUFBRSxFQUFFO1lBQzNCLElBQUksQ0FBQyxFQUFFLEVBQUUsRUFBRSxDQUFDO2dCQUNYLGNBQUssQ0FBQyxXQUFXO3FCQUNmLFVBQVUsQ0FBQztvQkFDWCxLQUFLLEVBQUU7d0JBQ04sRUFBRSxFQUFFLENBQUMsQ0FBQyxFQUFFO3FCQUNSO29CQUNELE9BQU8sRUFBRSxPQUFPO2lCQUNoQixDQUFDO3FCQUNELElBQUksQ0FBQyxDQUFDLFdBQVcsRUFBRSxFQUFFO29CQUNyQixJQUFJLFdBQVc7d0JBQUUsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLENBQUMsQ0FBQyxFQUFFLEVBQUUsSUFBSSxFQUFFLFdBQVcsRUFBRSxDQUFDLENBQUMsQ0FBQzs7d0JBQ3pFLElBQUEsMEJBQWUsRUFBQyxRQUFRLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxDQUFDLENBQUMsRUFBRSxFQUFFLENBQUMsQ0FBQyxDQUFDO2dCQUNqRCxDQUFDLENBQUMsQ0FBQztZQUNMLENBQUM7UUFDRixDQUFDLENBQUMsQ0FBQztJQUNKLENBQUM7QUFDRixDQUFDO0FBbEJELG9FQWtCQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSxxQkFBcUIsQ0FBQyxLQUF3QyxFQUFFLE9BQWdDO0lBQ3JILElBQUksTUFBTSxHQUFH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