"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcOrganizationUpdateMany = exports.srvcOrganizationUpdate = exports.srvcOrganizationReadMany = exports.srvcOrganizationReadFirstorThrow = exports.srvcOrganizationReadFirst = exports.srvcOrganizationReadManyById = exports.srvcOrganizationReadById = exports.srvcOrganizationRead = exports.srvcOrganizationDeleteMany = exports.srvcOrganizationDelete = exports.srvcOrganizationCreateMany = exports.srvcOrganizationCreate = exports.srvcOrganizationCacheByObject = void 0;
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
//organization will have accurate data of
//Accounts: true
//Projects: true
//MessagingPolicy: true
//Roles: true
//Vendor: true
let include = {
    Accounts: true, //none
    Projects: true, //none
    ProjectTypes: true, //none
    Roles: true, //none
    Vendors: true, //none
};
function srvcOrganizationCacheByObject(organizations) {
    if (organizations) {
        organizations.map((e) => {
            if (e?.id) {
                prisma_1.postgres.organization
                    .findUnique({
                    where: {
                        id: e.id,
                    },
                    include: include,
                })
                    .then((organization) => {
                    if (organization)
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: organization.id, data: organization }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: e.id }]);
                });
            }
        });
    }
}
exports.srvcOrganizationCacheByObject = srvcOrganizationCacheByObject;
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {postgresPrisma.OrganizationCreateArgs} query - An object containing organization and account data.
 * @returns {Promise<srvcOrganizationCreateType>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcOrganizationCreate(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let organization = await client.organization.create({
        data: query.data,
        include: include,
    });
    if (!postgresTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: organization.id, data: organization }]);
    }
    return organization;
}
exports.srvcOrganizationCreate = srvcOrganizationCreate;
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {postgresPrisma.OrganizationCreateManyArgs} query - An object containing organization and account data.
 * @returns {Promise<srvcOrganizationCreateManyType>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcOrganizationCreateMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    await client.organization.createMany(query);
    let where = query.data;
    let organizations = await client.organization.findMany({
        where: where,
        include: include,
    });
    if (!postgresTx) {
        organizations.map((organization) => {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: organization.id, data: organization }]);
        });
    }
    return organizations;
}
exports.srvcOrganizationCreateMany = srvcOrganizationCreateMany;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.OrganizationDeleteArgs} query - An object containing information related to the organization to be deleted.
 * @returns {Promise<srvcOrganizationDeleteType>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
async function srvcOrganizationDelete(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let organization = await client.organization.delete({
        where: query.where,
        include: include,
    });
    if (!postgresTx) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: organization.id }]);
    }
    return organization;
}
exports.srvcOrganizationDelete = srvcOrganizationDelete;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.OrganizationDeleteManyArgs} query - An object containing information related to the organization to be deleted.
 * @returns {Promise<srvcOrganizationDeleteManyType>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
async function srvcOrganizationDeleteMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let organizations = await client.organization.findMany({
        where: query.where,
        include: include,
    });
    await client.organization.deleteMany(query);
    if (!postgresTx) {
        organizations.map((organization) => {
            (0, mw_cache_1.handleCacheData)("Delete", [{ key: organization.id }]);
        });
    }
    return organizations;
}
exports.srvcOrganizationDeleteMany = srvcOrganizationDeleteMany;
/**
 * Finds and retrieves an organization from a database based on specified criteria.
 *
 * @param {postgresPrisma.OrganizationFindUniqueArgs} query - An object containing search criteria and options for organization retrieval.
 * @returns {Promise<srvcOrganizationReadType>} - A Promise that resolves to an array of organizations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcOrganizationRead(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.organization.findUnique(query);
}
exports.srvcOrganizationRead = srvcOrganizationRead;
/**
 * Finds and retrieves an organization from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for organization retrieval.
 * @returns {Promise<srvcOrganizationReadByIdType>} - A Promise that resolves to an array of organizations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcOrganizationReadById(id, postgresTx) {
    if (id) {
        let client = postgresTx ? postgresTx : prisma_1.postgres;
        let organization = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
        if (!organization[0]) {
            organization = await client.organization.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (organization) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: organization }]);
            }
            return organization;
        }
        else {
            return organization[0];
        }
    }
    else {
        return null;
    }
}
exports.srvcOrganizationReadById = srvcOrganizationReadById;
/**
 * Finds and retrieves organizations from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for organization retrieval.
 * @returns {Promise<srvcOrganizationReadManyByIdType>} - A Promise that resolves to an array of organizations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcOrganizationReadManyById(ids, postgresTx) {
    if (ids && ids.length > 0) {
        let client = postgresTx ? postgresTx : prisma_1.postgres;
        let organizations = [];
        await Promise.all(ids.map(async (id) => {
            if (id) {
                let organization = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
                if (!organization[0]) {
                    organization = await client.organization.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (organization) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: organization }]);
                    }
                    organizations.push(organization);
                }
                else {
                    organizations.push(organization[0]);
                }
            }
            else {
                organizations.push(null);
            }
        }));
        return organizations;
    }
    else {
        return [null];
    }
}
exports.srvcOrganizationReadManyById = srvcOrganizationReadManyById;
/**
 * Finds and retrieves first organization from a database based on specified criteria.
 *
 * @param {postgresPrisma.OrganizationFindFirstArgs} query - An object containing search criteria and options for organization retrieval.
 * @returns {Promise<srvcOrganizationReadFirstType>} - A Promise that resolves to an array of organizations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcOrganizationReadFirst(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.organization.findFirst(query);
}
exports.srvcOrganizationReadFirst = srvcOrganizationReadFirst;
/**
 * Finds and retrieves first organization from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.OrganizationFindFirstOrThrowArgs} query - An object containing search criteria and options for organization retrieval.
 * @returns {Promise<srvcOrganizationReadFirstorThrowType>} - A Promise that resolves to an array of organizations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcOrganizationReadFirstorThrow(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.organization.findFirstOrThrow(query);
}
exports.srvcOrganizationReadFirstorThrow = srvcOrganizationReadFirstorThrow;
/**
 * Finds and retrieves organizations from a database based on specified criteria.
 *
 * @param {postgresPrisma.OrganizationFindManyArgs} query - An object containing search criteria and options for organization retrieval.
 * @returns {Promise<srvcOrganizationReadManyType>} - A Promise that resolves to an array of organizations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcOrganizationReadMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.organization.findMany(query);
}
exports.srvcOrganizationReadMany = srvcOrganizationReadMany;
/**
 * Updates a organization in a database based on the provided data.
 *
 * @param {postgresPrisma.OrganizationUpdateArgs} query - An object containing information for updating the organization.
 * @returns {Promise<srvcOrganizationUpdateType>} - A Promise that resolves to the updated organization if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcOrganizationUpdate(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let organization = await client.organization.update({
        where: query.where,
        data: query.data,
        include: include,
    });
    if (!postgresTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: organization.id, data: organization }]);
    }
    return organization;
}
exports.srvcOrganizationUpdate = srvcOrganizationUpdate;
/**
 * Updates organizations in a database based on the provided data.
 *
 * @param {postgresPrisma.OrganizationUpdateManyArgs} query - An object containing information for updating the organization.
 * @returns {Promise<srvcOrganizationUpdateManyType>} - A Promise that resolves to the updated organization if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcOrganizationUpdateMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    await client.organization.updateMany(query);
    let organizations = await client.organization.findMany({
        where: query.where,
        include: include,
    });
    if (!postgresTx) {
        organizations.map((organization) => {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: organization.id, data: organization }]);
        });
    }
    return organizations;
}
exports.srvcOrganizationUpdateMany = srvcOrganizationUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1vcmdhbml6YXRpb24uanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvZGF0YS9zZXJ2aWNlcy9zcnZjLW9yZ2FuaXphdGlvbi50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFHQSxrREFBc0Q7QUFDdEQsc0NBQXFDO0FBK0JyQyx5Q0FBeUM7QUFDekMsZ0JBQWdCO0FBQ2hCLGdCQUFnQjtBQUNoQix1QkFBdUI7QUFDdkIsYUFBYTtBQUNiLGNBQWM7QUFFZCxJQUFJLE9BQU8sR0FBRztJQUNiLFFBQVEsRUFBRSxJQUFJLEVBQUUsTUFBTTtJQUN0QixRQUFRLEVBQUUsSUFBSSxFQUFFLE1BQU07SUFDdEIsWUFBWSxFQUFFLElBQUksRUFBRSxNQUFNO0lBQzFCLEtBQUssRUFBRSxJQUFJLEVBQUUsTUFBTTtJQUNuQixPQUFPLEVBQUUsSUFBSSxFQUFFLE1BQU07Q0FDckIsQ0FBQztBQUVGLFNBQWdCLDZCQUE2QixDQUFDLGFBQXlDO0lBQ3RGLElBQUksYUFBYSxFQUFFLENBQUM7UUFDbkIsYUFBYSxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQTJCLEVBQUUsRUFBRTtZQUNqRCxJQUFJLENBQUMsRUFBRSxFQUFFLEVBQUUsQ0FBQztnQkFDWCxpQkFBUSxDQUFDLFlBQVk7cUJBQ25CLFVBQVUsQ0FBQztvQkFDWCxLQUFLLEVBQUU7d0JBQ04sRUFBRSxFQUFFLENBQUMsQ0FBQyxFQUFFO3FCQUNSO29CQUNELE9BQU8sRUFBRSxPQUFPO2lCQUNoQixDQUFDO3FCQUNELElBQUksQ0FBQyxDQUFDLFlBQVksRUFBRSxFQUFFO29CQUN0QixJQUFJLFlBQVk7d0JBQUUsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLFlBQVksQ0FBQyxFQUFFLEVBQUUsSUFBSSxFQUFFLFlBQVksRUFBRSxDQUFDLENBQUMsQ0FBQzs7d0JBQ3RGLElBQUEsMEJBQWUsRUFBQyxRQUFRLEVBQUUsQ0FBQyxFQUFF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