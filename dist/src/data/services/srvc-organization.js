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
    Accounts: true,
    Projects: true,
    ProjectTypes: true,
    Roles: true,
    Vendors: true, //none
};
function srvcOrganizationCacheByObject(organizations) {
    if (organizations) {
        organizations.map((e) => {
            if (e?.id) {
                prisma_1.postgres.organization.findUnique({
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
    return organization[0];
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
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let organizations = [];
    await Promise.all(ids.map(async (id) => {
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
    }));
    return organizations;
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
    if (postgresTx) {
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1vcmdhbml6YXRpb24uanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvZGF0YS9zZXJ2aWNlcy9zcnZjLW9yZ2FuaXphdGlvbi50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFHQSxrREFBc0Q7QUFDdEQsc0NBQXFDO0FBK0JyQyx5Q0FBeUM7QUFDekMsZ0JBQWdCO0FBQ2hCLGdCQUFnQjtBQUNoQix1QkFBdUI7QUFDdkIsYUFBYTtBQUNiLGNBQWM7QUFFZCxJQUFJLE9BQU8sR0FBRztJQUNiLFFBQVEsRUFBRSxJQUFJO0lBQ2QsUUFBUSxFQUFFLElBQUk7SUFDZCxZQUFZLEVBQUUsSUFBSTtJQUNsQixLQUFLLEVBQUUsSUFBSTtJQUNYLE9BQU8sRUFBRSxJQUFJLEVBQUUsTUFBTTtDQUNyQixDQUFDO0FBRUYsU0FBZ0IsNkJBQTZCLENBQUMsYUFBeUM7SUFDdEYsSUFBRyxhQUFhLEVBQUU7UUFDakIsYUFBYSxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQTJCLEVBQUUsRUFBRTtZQUNqRCxJQUFHLENBQUMsRUFBRSxFQUFFLEVBQUU7Z0JBQ1QsaUJBQVEsQ0FBQyxZQUFZLENBQUMsVUFBVSxDQUFDO29CQUNoQyxLQUFLLEVBQUU7d0JBQ04sRUFBRSxFQUFFLENBQUMsQ0FBQyxFQUFFO3FCQUNSO29CQUNELE9BQU8sRUFBRSxPQUFPO2lCQUNoQixDQUFDO3FCQUNELElBQUksQ0FBQyxDQUFDLFlBQVksRUFBRSxFQUFFO29CQUN0QixJQUFJLFlBQVk7d0JBQUUsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLFlBQVksQ0FBQyxFQUFFLEVBQUUsSUFBSSxFQUFFLFlBQVksRUFBRSxDQUFDLENBQUMsQ0FBQzs7d0JBQ3RGLElBQUEsMEJBQWUsRUFBQyxRQUFRLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxDQUFDLENBQUMsRUFBRSxFQUFFLENBQUMsQ0FBQyxDQUFDO2dCQUNqRCxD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