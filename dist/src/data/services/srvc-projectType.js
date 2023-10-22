"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateProjectType = exports.readProjectType = exports.deleteProjectType = exports.createProjectType = void 0;
const postgresClient_1 = require("../prisma/generated/postgresClient");
const _postgresClient = new postgresClient_1.PrismaClient();
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateProjectType} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function createProjectType(data, postgresTx, mongoTx) {
    let client = postgresTx ? postgresTx : _postgresClient;
    let projectType = await client["projectType"].create({
        data: data.projectType,
    });
    return projectType;
}
exports.createProjectType = createProjectType;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteProjectType} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
async function deleteProjectType(data, postgresTx, mongoTx) {
    let client = postgresTx ? postgresTx : _postgresClient;
    data.projectType.select = data.projectType.select || {
        id: true,
        name: true,
        Project: true,
        _count: true,
    };
    let projectType = await client["projectType"].delete(data.projectType);
    return projectType;
}
exports.deleteProjectType = deleteProjectType;
/**
 * Finds and retrieves organizations from a database based on specified criteria.
 *
 * @param {ReadProjectType} data - An object containing search criteria and options for organization retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of organizations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function readProjectType(data, postgresTx, mongoTx) {
    let client = postgresTx ? postgresTx : _postgresClient;
    if (!data.projectType) {
        throw new Error("projectType is mandatory and must be provided.");
    }
    else {
        data.projectType.select = data.projectType.select || {
            id: true,
            name: true,
            Project: true,
            _count: true,
        };
        let projectType = await client["projectType"].findMany(data.projectType);
        return projectType;
    }
}
exports.readProjectType = readProjectType;
/**
 * Updates an organization in a database based on the provided data.
 *
 * @param {UpdateProjectType} data - An object containing information for updating the organization.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated organization if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function updateProjectType(data, postgresTx, mongoTx) {
    let client = postgresTx ? postgresTx : _postgresClient;
    let projectType = await client["projectType"].update(data.projectType);
    return projectType;
}
exports.updateProjectType = updateProjectType;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1wcm9qZWN0VHlwZS5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9kYXRhL3NlcnZpY2VzL3NydmMtcHJvamVjdFR5cGUudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQUEsdUVBSTRDO0FBSTVDLE1BQU0sZUFBZSxHQUFHLElBQUksNkJBQWMsRUFBRSxDQUFDO0FBeUI3Qzs7Ozs7Ozs7R0FRRztBQUNJLEtBQUssVUFBVSxpQkFBaUIsQ0FDdEMsSUFBdUIsRUFDdkIsVUFBMkIsRUFDM0IsT0FBcUI7SUFFckIsSUFBSSxNQUFNLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLGVBQWUsQ0FBQztJQUV2RCxJQUFJLFdBQVcsR0FBRyxNQUFNLE1BQU0sQ0FBQyxhQUFhLENBQUMsQ0FBQyxNQUFNLENBQUM7UUFDcEQsSUFBSSxFQUFFLElBQUksQ0FBQyxXQUFXO0tBQ3RCLENBQUMsQ0FBQztJQUNILE9BQU8sV0FBVyxDQUFDO0FBQ3BCLENBQUM7QUFYRCw4Q0FXQztBQUVEOzs7Ozs7OztHQVFHO0FBQ0ksS0FBSyxVQUFVLGlCQUFpQixDQUN0QyxJQUF1QixFQUN2QixVQUEyQixFQUMzQixPQUFxQjtJQUVyQixJQUFJLE1BQU0sR0FBRyxVQUFVLENBQUMsQ0FBQyxDQUFDLFVBQVUsQ0FBQyxDQUFDLENBQUMsZUFBZSxDQUFDO0lBRXZELElBQUksQ0FBQyxXQUFXLENBQUMsTUFBTSxHQUFHLElBQUksQ0FBQyxXQUFXLENBQUMsTUFBTSxJQUFJO1FBQ3BELEVBQUUsRUFBRSxJQUFJO1FBQ1IsSUFBSSxFQUFFLElBQUk7UUFDVixPQUFPLEVBQUUsSUFBSTtRQUNiLE1BQU0sRUFBRSxJQUFJO0tBQ1osQ0FBQztJQUVGLElBQUksV0FBVyxHQUFHLE1BQU0sTUFBTSxDQUFDLGFBQWEsQ0FBQyxDQUFDLE1BQU0sQ0FBQyxJQUFJLENBQUMsV0FBVyxDQUFDLENBQUM7SUFDdkUsT0FBTyxXQUFXLENBQUM7QUFDcEIsQ0FBQztBQWhCRCw4Q0FnQkM7QUFFRDs7Ozs7Ozs7R0FRRztBQUNJLEtBQUssVUFBVSxlQUFlLENBQ3BDLElBQXFCLEVBQ3JCLFVBQTJCLEVBQzNCLE9BQXFCO0lBRXJCLElBQUksTUFBTSxHQUFHLFVBQVUsQ0FBQyxDQUFDLENBQUMsVUFBVSxDQUFDLENBQUMsQ0FBQyxlQUFlLENBQUM7SUFFdkQsSUFBSSxDQUFDLElBQUksQ0FBQyxXQUFXLEVBQUU7UUFDdEIsTUFBTSxJQUFJLEtBQUssQ0FBQyxnREFBZ0QsQ0FBQyxDQUFDO0tBQ2xFO1NBQU07UUFDTixJQUFJLENBQUMsV0FBVyxDQUFDLE1BQU0sR0FBRyxJQUFJLENBQUMsV0FBVyxDQUFDLE1BQU0sSUFBSTtZQUNwRCxFQUFFLEVBQUUsSUFBSTtZQUNSLElBQUksRUFBRSxJQUFJO1lBQ1YsT0FBTyxFQUFFLElBQUk7WUFDYixNQUFNLEVBQUUsSUFBSTtTQUNaLENBQUM7UUFFRixJQUFJLFdBQVcsR0FBRyxNQUFNLE1BQU0sQ0FBQyxhQUFhLENBQUMsQ0FBQyxRQUFRLENBQUMsSUFBSSxDQUFDLFdBQVcsQ0FBQyxDQUFDO1FBQ3pFLE9BQU8sV0FBVyxDQUFDO0tBQ25CO0FBQ0YsQ0FBQztBQXBCRCwwQ0FvQkM7QUFFRDs7Ozs7Ozs7R0FRRztBQUNJLEtBQUssVUFBVSxpQkFBaUIsQ0FDdEMsSUFBdUIsRUFDdkIsVUFBMkIsRUFDM0IsT0FBcUI7SUFFckIsSUFBSSxNQUFNLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLGVBQWUsQ0FBQztJQUN2RCxJQUFJLFdBQVcsR0FBRyxNQUFNLE1BQU0sQ0FBQyxhQUFhLENBQUMsQ0FBQyxNQUFNLENBQUMsSUFBSSxDQUFDLFdBQVcsQ0FBQyxDQUFDO0lBRXZFLE9BQU8sV0FBVyxDQUFDO0FBQ3BCLENBQUM7QUFURCw4Q0FTQyJ9