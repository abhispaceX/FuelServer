"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.asyncVerifyRequestAndDispatch = void 0;
const ask_sdk_core_1 = require("ask-sdk-core");
const serverLogger_1 = require("../../../logger/serverLogger");
/**
 * Verify request and dispatch
 *
 * This method first validate request with all provided verifiers
 * Then, invoke the skill to handle request envelope to get response
 * @param {IncomingHttpHeaders} httpRequestHeader Http request header
 * @param {string} httpRequestBody Http request body in string format
 * @param {Skill} skill ask-sdk-core custom skill instance
 * @param {Verifier[]} verifiers Array of user customized Verifier instances
 */
async function asyncVerifyRequestAndDispatch(httpRequestHeader, httpRequestBody, skill, verifiers) {
    try {
        await Promise.all(verifiers.map(async (verifier) => {
            await verifier.verify(JSON.stringify(httpRequestBody), httpRequestHeader);
        }));
    }
    catch (err) {
        serverLogger_1.serverLogger.error('Request verification failed', err.message);
        throw (0, ask_sdk_core_1.createAskSdkError)('Request verification failed', err.message);
    }
    let responseEnvelope;
    try {
        responseEnvelope = await skill.invoke(httpRequestBody);
    }
    catch (err) {
        serverLogger_1.serverLogger.error('Skill dispatch failed', err.message);
        throw (0, ask_sdk_core_1.createAskSdkError)('Skill dispatch failed', err.message);
    }
    return responseEnvelope;
}
exports.asyncVerifyRequestAndDispatch = asyncVerifyRequestAndDispatch;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiaW5kZXguanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi8uLi8uLi9zcmMvbWlkZGxld2FyZS9pbnRlbnRzL2FsZXhhL3V0aWwvaW5kZXgudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQ0EsK0NBQXdEO0FBSXhELCtEQUE0RDtBQUU1RDs7Ozs7Ozs7O0dBU0c7QUFDSSxLQUFLLFVBQVUsNkJBQTZCLENBQUMsaUJBQXNDLEVBQUUsZUFBZ0MsRUFBRSxLQUFZLEVBQUUsU0FBcUI7SUFDN0osSUFBSSxDQUFDO1FBQ0QsTUFBTSxPQUFPLENBQUMsR0FBRyxDQUFDLFNBQVMsQ0FBQyxHQUFHLENBQUMsS0FBSyxFQUFFLFFBQVEsRUFBRSxFQUFFO1lBQy9DLE1BQU0sUUFBUSxDQUFDLE1BQU0sQ0FBQyxJQUFJLENBQUMsU0FBUyxDQUFDLGVBQWUsQ0FBQyxFQUFFLGlCQUFpQixDQUFDLENBQUM7UUFDOUUsQ0FBQyxDQUFDLENBQUMsQ0FBQztJQUNSLENBQUM7SUFBQyxPQUFPLEdBQVEsRUFBRSxDQUFDO1FBQ2hCLDJCQUFZLENBQUMsS0FBSyxDQUFDLDZCQUE2QixFQUFFLEdBQUcsQ0FBQyxPQUFPLENBQUMsQ0FBQztRQUMvRCxNQUFNLElBQUEsZ0NBQWlCLEVBQUMsNkJBQTZCLEVBQUUsR0FBRyxDQUFDLE9BQU8sQ0FBQyxDQUFDO0lBQ3hFLENBQUM7SUFFRCxJQUFJLGdCQUFnQixDQUFDO0lBQ3JCLElBQUksQ0FBQztRQUNELGdCQUFnQixHQUFHLE1BQU0sS0FBSyxDQUFDLE1BQU0sQ0FBQyxlQUFlLENBQUMsQ0FBQztJQUMzRCxDQUFDO0lBQUMsT0FBTyxHQUFRLEVBQUUsQ0FBQztRQUNoQiwyQkFBWSxDQUFDLEtBQUssQ0FBQyx1QkFBdUIsRUFBRSxHQUFHLENBQUMsT0FBTyxDQUFDLENBQUM7UUFDekQsTUFBTSxJQUFBLGdDQUFpQixFQUFDLHVCQUF1QixFQUFFLEdBQUcsQ0FBQyxPQUFPLENBQUMsQ0FBQztJQUNsRSxDQUFDO0lBRUQsT0FBTyxnQkFBZ0IsQ0FBQztBQUM1QixDQUFDO0FBbkJELHNFQW1CQyJ9