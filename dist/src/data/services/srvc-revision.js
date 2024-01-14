"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcRevisionUpdateMany = exports.srvcRevisionUpdate = exports.srvcRevisionReadMany = exports.srvcRevisionReadFirstorThrow = exports.srvcRevisionReadFirst = exports.srvcRevisionRead = exports.srvcRevisionDeleteMany = exports.srvcRevisionDelete = exports.srvcRevisionCreateMany = exports.srvcRevisionCreate = void 0;
const prisma_1 = require("../prisma");
/**
 * Creates an revision in a database.
 *
 * @param {mongoPrisma.RevisionCreateArgs} query - An object containing revision data.
 * @returns {Promise<Object>} - A Promise that resolves to the created revision.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcRevisionCreate(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let revision = await client.revision.create({
        data: query.data,
    });
    return revision;
}
exports.srvcRevisionCreate = srvcRevisionCreate;
/**
 * Creates an revision in a database.
 *
 * @param {mongoPrisma.RevisionCreateManyArgs} query - An object containing revision data.
 * @returns {Promise<Object>} - A Promise that resolves to the created revision.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcRevisionCreateMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let revisions = await client.revision.createMany(query);
    return revisions;
}
exports.srvcRevisionCreateMany = srvcRevisionCreateMany;
/**
 * Deletes an revision from the database.
 *
 * @param {mongoPrisma.RevisionDeleteArgs} query - An object containing information related to the revision to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted revision if successful.
 * @throws {Error} - If the revision or associated entities are not found or the operation is not valid.
 */
async function srvcRevisionDelete(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let revision = await client.revision.delete({
        where: query.where,
    });
    return revision;
}
exports.srvcRevisionDelete = srvcRevisionDelete;
/**
 * Deletes an revision from the database.
 *
 * @param {mongoPrisma.RevisionDeleteManyArgs} query - An object containing information related to the revision to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted revision if successful.
 * @throws {Error} - If the revision or associated entities are not found or the operation is not valid.
 */
async function srvcRevisionDeleteMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let revisions = await client.revision.findMany({
        where: query.where,
    });
    await client.revision.deleteMany(query);
    return revisions;
}
exports.srvcRevisionDeleteMany = srvcRevisionDeleteMany;
/**
 * Finds and retrieves an revision from a database based on specified criteria.
 *
 * @param {mongoPrisma.RevisionFindUniqueArgs} query - An object containing search criteria and options for revision retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of revisions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcRevisionRead(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.revision.findUnique(query);
}
exports.srvcRevisionRead = srvcRevisionRead;
/**
 * Finds and retrieves first revision from a database based on specified criteria.
 *
 * @param {mongoPrisma.RevisionFindFirstArgs} query - An object containing search criteria and options for revision retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of revisions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcRevisionReadFirst(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.revision.findFirst(query);
}
exports.srvcRevisionReadFirst = srvcRevisionReadFirst;
/**
 * Finds and retrieves first revision from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {mongoPrisma.RevisionFindFirstOrThrowArgs} query - An object containing search criteria and options for revision retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of revisions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcRevisionReadFirstorThrow(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.revision.findFirstOrThrow(query);
}
exports.srvcRevisionReadFirstorThrow = srvcRevisionReadFirstorThrow;
/**
 * Finds and retrieves revisions from a database based on specified criteria.
 *
 * @param {mongoPrisma.RevisionFindManyArgs} query - An object containing search criteria and options for revision retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of revisions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcRevisionReadMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.revision.findMany(query);
}
exports.srvcRevisionReadMany = srvcRevisionReadMany;
/**
 * Updates a revision in a database based on the provided data.
 *
 * @param {mongoPrisma.RevisionUpdateArgs} query - An object containing information for updating the revision.
 * @returns {Promise<Object>} - A Promise that resolves to the updated revision if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcRevisionUpdate(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let revision = await client.revision.update({
        where: query.where,
        data: query.data,
    });
    return revision;
}
exports.srvcRevisionUpdate = srvcRevisionUpdate;
/**
 * Updates revisions in a database based on the provided data.
 *
 * @param {mongoPrisma.RevisionUpdateManyArgs} query - An object containing information for updating the revision.
 * @returns {Promise<Object>} - A Promise that resolves to the updated revision if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcRevisionUpdateMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    await client.revision.updateMany(query);
    let revisions = await client.revision.findMany({
        where: query.where,
    });
    return revisions;
}
exports.srvcRevisionUpdateMany = srvcRevisionUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1yZXZpc2lvbi5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9kYXRhL3NlcnZpY2VzL3NydmMtcmV2aXNpb24udHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQUEsc0NBQWtDO0FBZWxDOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSxrQkFBa0IsQ0FBQyxLQUFxQyxFQUFFLE9BQWdDO0lBQy9HLElBQUksTUFBTSxHQUFHLE9BQU8sQ0FBQyxDQUFDLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxjQUFLLENBQUM7SUFDdkMsSUFBSSxRQUFRLEdBQUcsTUFBTSxNQUFNLENBQUMsUUFBUSxDQUFDLE1BQU0sQ0FBQztRQUMzQyxJQUFJLEVBQUUsS0FBSyxDQUFDLElBQUk7S0FDaEIsQ0FBQyxDQUFDO0lBQ0gsT0FBTyxRQUFRLENBQUM7QUFDakIsQ0FBQztBQU5ELGdEQU1DO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLHNCQUFzQixDQUFDLEtBQXlDLEVBQUUsT0FBZ0M7SUFDdkgsSUFBSSxNQUFNLEdBQUcsT0FBTyxDQUFDLENBQUMsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLGNBQUssQ0FBQztJQUN2QyxJQUFJLFNBQVMsR0FBRyxNQUFNLE1BQU0sQ0FBQyxRQUFRLENBQUMsVUFBVSxDQUFDLEtBQUssQ0FBQyxDQUFDO0lBQ3hELE9BQU8sU0FBUyxDQUFDO0FBQ2xCLENBQUM7QUFKRCx3REFJQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSxrQkFBa0IsQ0FBQyxLQUFxQyxFQUFFLE9BQWdDO0lBQy9HLElBQUksTUFBTSxHQUFHLE9BQU8sQ0FBQyxDQUFDLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxjQUFLLENBQUM7SUFDdkMsSUFBSSxRQUFRLEdBQUcsTUFBTSxNQUFNLENBQUMsUUFBUSxDQUFDLE1BQU0sQ0FBQztRQUMzQyxLQUFLLEVBQUUsS0FBSyxDQUFDLEtBQUs7S0FDbEIsQ0FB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