"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcCertificateUpdateMany = exports.srvcCertificateUpdate = exports.srvcCertificateReadMany = exports.srvcCertificateReadFirstorThrow = exports.srvcCertificateReadFirst = exports.srvcCertificateReadManyById = exports.srvcCertificateReadById = exports.srvcCertificateRead = exports.srvcCertificateDeleteMany = exports.srvcCertificateDelete = exports.srvcCertificateCreateMany = exports.srvcCertificateCreate = exports.srvcCertificateCacheByObject = void 0;
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
let include = {
    ConnectionPolicy: {
        select: {
            id: true,
            connectionString: true,
            connectionType: true,
            communicationType: true,
            deviceId: true,
        },
    },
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1jZXJ0aWZpY2F0ZS5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9kYXRhL3NlcnZpY2VzL3NydmMtY2VydGlmaWNhdGUudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQ0Esa0RBQXNEO0FBQ3RELHNDQUFrQztBQTZCbEMsSUFBSSxPQUFPLEdBQUc7SUFDYixnQkFBZ0IsRUFBRTtRQUNqQixNQUFNLEVBQUU7WUFDUCxFQUFFLEVBQUUsSUFBSTtZQUNSLGdCQUFnQixFQUFFLElBQUk7WUFDdEIsY0FBYyxFQUFFLElBQUk7WUFDcEIsaUJBQWlCLEVBQUUsSUFBSTtZQUN2QixRQUFRLEVBQUUsSUFBSTtTQUNkO0tBQ0Q7Q0FDRCxDQUFDO0FBRUYsU0FBZ0IsNEJBQTRCLENBQUMsWUFBaUI7SUFDN0QsSUFBSSxZQUFZLEVBQUUsQ0FBQztRQUNsQixZQUFZLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBTSxFQUFFLEVBQUU7WUFDM0IsSUFBSSxDQUFDLEVBQUUsRUFBRSxFQUFFLENBQUM7Z0JBQ1gsY0FBSyxDQUFDLFdBQVc7cUJBQ2YsVUFBVSxDQUFDO29CQUNYLEtBQUssRUFBRTt3QkFDTixFQUFFLEVBQUUsQ0FBQyxDQUFDLEVBQUU7cUJBQ1I7b0JBQ0QsT0FBTyxFQUFFLE9BQU87aUJBQ2hCLENBQUM7cUJBQ0QsSUFBSSxDQUFDLENBQUMsV0FBVyxFQUFFLEVBQUU7b0JBQ3JCLElBQUksV0FBVzt3QkFBRSxJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsY0FBYyxHQUFHLENBQUMsQ0FBQyxFQUFFLEVBQUUsSUFBSSxFQUFFLFdBQVcsRUFBRSxDQUFDLENBQUMsQ0FBQzs7d0JBQzFGLElBQUEsMEJBQWUsRUFBQyxRQUFRLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxjQUFjLEdBQUcsQ0FBQyxDQUFDLEVBQUUsRUFBRSxDQUFDLENBQUMsQ0FBQztnQkFDbEUsQ0FBQyxDQUFDLENBQUM7WUFDTCxDQUFDO1FBQ0YsQ0FBQyxDQUFDLENBQUM7SUFDSixDQUFDO0FBQ0YsQ0FBQztBQWxCRCxvRUFrQkM7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUscUJBQXFCLENBQzFDLEtBQXdDLEVBQ3hDLE9BQWdDO0lBRWhDLElBQUksTUFBTSxHQUFHLE9BQU8sQ0FBQyxDQUFDLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxjQUFLLENBQUM7SUFDdkMsSUFBSSxXQUFXLEdBQUcsTUFBTSxNQUFNLENBQUMsV0FBVyxDQUFDLE1BQU0sQ0FBQztRQUNqRCxJQUFJLEVBQUUsS0FBSyxDQUFDLElBQUk7UUFDaEIsT0FBTyxFQUFFLE9BQU87S0FDaEIsQ0FBQyxDQUFDO0lBQ0gsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLGNBQWMsR0FBRyxXQUFXLENBQUMsRUFBRSxFQUFFLElBQUksRUFBRSxXQUFXLEVBQUUsQ0FBQyxDQUFDLENBQUM7SUFDeEYsT0FBTyxXQUFXLENBQUM7QUFDcEIsQ0FBQztBQVhELHNEQVdDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLHlCQUF5QixDQUM5QyxLQUE0QyxFQUM1QyxPQUFnQztJQUVoQyxJQUFJLE1BQU0sR0FBRyxPQUFPLENBQUMsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsY0FBSyxDQUFDO0lBQ3ZDLE1BQU0sTUFBTSxDQUFDLFdBQVcsQ0FBQyxVQUFVLENBQUMsS0FBSyxDQUFDLENBQUM7SUFDM0MsSUFBSSxLQUFLLEdBQVEsS0FBSyxDQUFDLElBQUksQ0FBQztJQUM1QixJQUFJLFlBQVksR0FBRyxNQUFNLE1BQU0sQ0FBQyxXQUFXLENBQUMsUUFBUSxDQUFDO1FBQ3BELEtBQUssRUFBRSxLQUFLO1FBQ1osT0FBTyxFQUFFLE9BQU87S0FDaEIsQ0FBQyxDQUFDO0lBQ0gsS0FBSyxJQUFJLFdBQVcsSUFBSSxZQUFZLEVBQUUsQ0FBQztRQUN0QyxJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsY0FBYyxHQUFHLFdBQVcsQ0FBQyxFQUFFLEVBQUUsSUFBSSxFQUFFLFdBQVcsRUFBRSxDQUFDLENBQUMsQ0FBQztJQUN6RixDQUFDO0lBQ0QsT0FBTyxZQUFZLENBQUM7QUFDckIsQ0FBQztBQWZELDhEQWVDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLHFCQUFxQixDQUMxQyxLQUF3QyxFQUN4QyxPQUFnQztJQUVoQyxJQUFJLE1BQU0sR0FBRyxPQUFPLENBQUMsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsY0FBSyxDQUFDO0lBQ3ZDLElBQUksV0FBVyxHQUFHLE1BQU0sTUFBTSxDQUFDLFdBQVcsQ0FBQyxNQUFNLENBQUM7UUFDakQsS0FBSyxFQUFFLEtBQUssQ0FBQyxLQUFLO1FBQ2xCLE9BQU8sRUFBRSxPQUFPO0tBQ2hCLENBQUMsQ0FBQztJQUNILElBQUEsMEJBQWUsRUFBQyxRQUFRLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxjQUFjLEdBQUcsV0FBVyxDQUFDLEVBQUUsRUFBRSxDQUFDLENBQUMsQ0FBQztJQUN0RSxPQUFPLFdBQVcsQ0FBQztBQUNwQixDQUFDO0FBWEQsc0RBV0M7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUseUJBQXlCLENBQzlDLEtBQTRDLEVBQzVDLE9BQWdDO0lBRWhDLElBQUksTUFBTSxHQUFHLE9BQU8sQ0FBQyxDQUFDLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxjQUFLLENBQUM7SUFDdkMsSUFBSSxZQUFZLEdBQUcsTUFBTSxNQUFNLENBQUMsV0FBVyxDQUFDLFFBQVEsQ0FBQztRQUNwRCxLQUFLLEVBQUUsS0FBSyxDQUFDLEtBQUs7UUFDbEIsT0FBTyxFQUFFLE9BQU87S0FDaEIsQ0FBQyxDQUFDO0lBQ0gsTUFBTSxNQUFNLENBQUMsV0FBVyxDQUFDLFVBQVUsQ0FBQyxLQUFLLENBQUMsQ0FBQztJQUMzQyxLQUFLLElBQUksV0FBVyxJQUFJLFlBQVksRUFBRSxDQUFDO1FBQ3RDLElBQUEsMEJBQWUsRUFBQyxRQUFRLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxjQUFjLEdBQUcsV0FBVyxDQUFDLEVBQUUsRUFBRSxDQUFDLENBQUMsQ0FBQztJQUN2RSxDQUFDO0lBQ0QsT0FBTyxZQUFZLENBQUM7QUFDckIsQ0FBQztBQWRELDhEQWNDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLG1CQUFtQixDQUN4QyxLQUE0QyxFQUM1QyxPQUFnQztJQUVoQyxJQUFJLE1BQU0sR0FBRyxPQUFPLENBQUMsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsY0FBSyxDQUFDO0lBQ3ZDLE9BQU8sTUFBTSxNQUFNLENBQUMsV0FBVyxDQUFDLFVBQVUsQ0FBQyxLQUFLLENBQUMsQ0FBQztBQUNuRCxDQUFDO0FBTkQsa0RBTUM7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUsdUJBQXVCLENBQUMsRUFBVSxFQUFFLE9BQWdDO0lBQ3pGLElBQUksRUFBRSxFQUFFLENBQUM7UUFDUixJQUFJLE1BQU0sR0FBRyxPQUFPLENBQUMsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsY0FBSyxDQUFDO1FBQ3ZDLElBQUksV0FBVyxHQUFRLE1BQU0sSUFBQSwwQkFBZSxFQUFDLE1BQU0sRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLGNBQWMsR0FBRyxFQUFFLEVBQUUsQ0FBQyxDQUFDLENBQUM7UUFDckYsSUFBSSxDQUFDLFdBQVcsQ0FBQyxDQUFDLENBQUMsRUFBRSxDQUFDO1lBQ3JCLFdBQVcsR0FBRyxNQUFNLE1BQU0sQ0FBQyxXQUFXLENBQUMsVUFBVSxDQUFDO2dCQUNqRCxLQUFLLEVBQUU7b0JBQ04sRUFBRSxFQUFFLEVBQUU7aUJBQ047Z0JBQ0QsT0FBTyxFQUFFLE9BQU87YUFDaEIsQ0FBQyxDQUFDO1lBQ0gsSUFBSSxXQUFXLEVBQUUsQ0FBQztnQkFDakIsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLGNBQWMsR0FBRyxFQUFFLEVBQUUsSUFBSSxFQUFFLFdBQVcsRUFBRSxDQUFDLENBQUMsQ0FBQztZQUM3RSxDQUFDO1lBQ0QsT0FBTyxXQUFXLENBQUM7UUFDcEIsQ0FBQzthQUFNLENBQUM7WUFDUCxPQUFPLFdBQVcsQ0FBQyxDQUFDLENBQUMsQ0FBQztRQUN2QixDQUFDO0lBQ0YsQ0FBQztTQUFNLENBQUM7UUFDUCxPQUFPLElBQUksQ0FBQztJQUNiLENBQUM7QUFDRixDQUFDO0FBckJELDBEQXFCQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSwyQkFBMkIsQ0FBQyxHQUFhLEVBQUUsT0FBZ0M7SUFDaEcsSUFBSSxHQUFHLElBQUksR0FBRyxDQUFDLE1BQU0sR0FBRyxDQUFDLEVBQUUsQ0FBQztRQUMzQixJQUFJLE1BQU0sR0FBRyxPQUFPLENBQUMsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsY0FBSyxDQUFDO1FBQ3ZDLElBQUksWUFBWSxHQUFRLEVBQUUsQ0FBQztRQUMzQixNQUFNLE9BQU8sQ0FBQyxHQUFHLENBQ2hCLEdBQUcsQ0FBQyxHQUFHLENBQUMsS0FBSyxFQUFFLEVBQUUsRUFBRSxFQUFFO1lBQ3BCLElBQUksRUFBRSxFQUFFLENBQUM7Z0JBQ1IsSUFBSSxXQUFXLEdBQVEsTUFBTSxJQUFBLDBCQUFlLEVBQUMsTUFBTSxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsY0FBYyxHQUFHLEVBQUUsRUFBRSxDQUFDLENBQUMsQ0FBQztnQkFDckYsSUFBSSxDQUFDLFdBQVcsQ0FBQyxDQUFDLENBQUMsRUFBRSxDQUFDO29CQUNyQixXQUFXLEdBQUcsTUFBTSxNQUFNLENBQUMsV0FBVyxDQUFDLFVBQVUsQ0FBQzt3QkFDakQsS0FBSyxFQUFFOzRCQUNOLEVBQUUsRUFBRSxFQUFFO3lCQUNOO3dCQUNELE9BQU8sRUFBRSxPQUFPO3FCQUNoQixDQUFDLENBQUM7b0JBQ0gsSUFBSSxXQUFXLEVBQUUsQ0FBQzt3QkFDakIsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLGNBQWMsR0FBRyxFQUFFLEVBQUUsSUFBSSxFQUFFLFdBQVcsRUFBRSxDQUFDLENBQUMsQ0FBQztvQkFDN0UsQ0FBQztvQkFDRCxZQUFZLENBQUMsSUFBSSxDQUFDLFdBQVcsQ0FBQyxDQUFDO2dCQUNoQyxDQUFDO3FCQUFNLENBQUM7b0JBQ1AsWUFBWSxDQUFDLElBQUksQ0FBQyxXQUFXLENBQUMsQ0FBQyxDQUFDLENBQUMsQ0FBQztnQkFDbkMsQ0FBQztZQUNGLENBQUM7aUJBQU0sQ0FBQztnQkFDUCxZQUFZLENBQUMsSUFBSSxDQUFDLElBQUksQ0FBQyxDQUFDO1lBQ3pCLENBQUM7UUFDRixDQUFDLENBQUMsQ0FDRixDQUFDO1FBQ0YsT0FBTyxZQUFZLENBQUM7SUFDckIsQ0FBQztTQUFNLENBQUM7UUFDUCxPQUFPLENBQUMsSUFBSSxDQUFDLENBQUM7SUFDZixDQUFDO0FBQ0YsQ0FBQztBQS9CRCxrRUErQkM7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUsd0JBQXdCLENBQzdDLEtBQTJDLEVBQzNDLE9BQWdDO0lBRWhDLElBQUksTUFBTSxHQUFHLE9BQU8sQ0FBQyxDQUFDLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxjQUFLLENBQUM7SUFDdkMsT0FBTyxNQUFNLE1BQU0sQ0FBQyxXQUFXLENBQUMsU0FBUyxDQUFDLEtBQUssQ0FBQyxDQUFDO0FBQ2xELENBQUM7QUFORCw0REFNQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSwrQkFBK0IsQ0FDcEQsS0FBa0QsRUFDbEQsT0FBZ0M7SUFFaEMsSUFBSSxNQUFNLEdBQUcsT0FBTyxDQUFDLENBQUMsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLGNBQUssQ0FBQztJQUN2QyxPQUFPLE1BQU0sTUFBTSxDQUFDLFdBQVcsQ0FBQyxnQkFBZ0IsQ0FBQyxLQUFLLENBQUMsQ0FBQztBQUN6RCxDQUFDO0FBTkQsMEVBTUM7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUsdUJBQXVCLENBQzVDLEtBQTBDLEVBQzFDLE9BQWdDO0lBRWhDLElBQUksTUFBTSxHQUFHLE9BQU8sQ0FBQyxDQUFDLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxjQUFLLENBQUM7SUFDdkMsT0FBTyxNQUFNLE1BQU0sQ0FBQyxXQUFXLENBQUMsUUFBUSxDQUFDLEtBQUssQ0FBQyxDQUFDO0FBQ2pELENBQUM7QUFORCwwREFNQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSxxQkFBcUIsQ0FDMUMsS0FBd0MsRUFDeEMsT0FBZ0M7SUFFaEMsSUFBSSxNQUFNLEdBQUcsT0FBTyxDQUFDLENBQUMsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLGNBQUssQ0FBQztJQUN2QyxJQUFJLFdBQVcsR0FBRyxNQUFNLE1BQU0sQ0FBQyxXQUFXLENBQUMsTUFBTSxDQUFDO1FBQ2pELEtBQUssRUFBRSxLQUFLLENBQUMsS0FBSztRQUNsQixJQUFJLEVBQUUsS0FBSyxDQUFDLElBQUk7UUFDaEIsT0FBTyxFQUFFLE9BQU87S0FDaEIsQ0FBQyxDQUFDO0lBQ0gsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLGNBQWMsR0FBRyxXQUFXLENBQUMsRUFBRSxFQUFFLElBQUksRUFBRSxXQUFXLEVBQUUsQ0FBQyxDQUFDLENBQUM7SUFDeEYsT0FBTyxXQUFXLENBQUM7QUFDcEIsQ0FBQztBQVpELHNEQVlDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLHlCQUF5QixDQUM5QyxLQUE0QyxFQUM1QyxPQUFnQztJQUVoQyxJQUFJLE1BQU0sR0FBRyxPQUFPLENBQUMsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsY0FBSyxDQUFDO0lBQ3ZDLE1BQU0sTUFBTSxDQUFDLFdBQVcsQ0FBQyxVQUFVLENBQUMsS0FBSyxDQUFDLENBQUM7SUFDM0MsSUFBSSxZQUFZLEdBQUcsTUFBTSxNQUFNLENBQUMsV0FBVyxDQUFDLFFBQVEsQ0FBQztRQUNwRCxLQUFLLEVBQUUsS0FBSyxDQUFDLEtBQUs7UUFDbEIsT0FBTyxFQUFFLE9BQU87S0FDaEIsQ0FBQyxDQUFDO0lBQ0gsS0FBSyxJQUFJLFdBQVcsSUFBSSxZQUFZLEVBQUUsQ0FBQztRQUN0QyxJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsY0FBYyxHQUFHLFdBQVcsQ0FBQyxFQUFFLEVBQUUsSUFBSSxFQUFFLFdBQVcsRUFBRSxDQUFDLENBQUMsQ0FBQztJQUN6RixDQUFDO0lBQ0QsT0FBTyxZQUFZLENBQUM7QUFDckIsQ0FBQztBQWRELDhEQWNDIn0=