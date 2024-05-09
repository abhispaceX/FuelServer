"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.asyncVerifyRequestAndDispatch = void 0;
const ask_sdk_core_1 = require("ask-sdk-core");
const serverLogger_1 = require("../../../../../middleware/logger/serverLogger");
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiaW5kZXguanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi8uLi8uLi8uLi9zcmMvY29udHJvbGxlcnMvd2ViaG9vay9za2lsbHMvYWxleGEtYWRhcHRlci91dGlsL2luZGV4LnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUNBLCtDQUF3RDtBQUl4RCxnRkFBNkU7QUFFN0U7Ozs7Ozs7OztHQVNHO0FBQ0ksS0FBSyxVQUFVLDZCQUE2QixDQUFDLGlCQUFzQyxFQUFFLGVBQWdDLEVBQUUsS0FBWSxFQUFFLFNBQXFCO0lBQzdKLElBQUksQ0FBQztRQUNELE1BQU0sT0FBTyxDQUFDLEdBQUcsQ0FBQyxTQUFTLENBQUMsR0FBRyxDQUFDLEtBQUssRUFBRSxRQUFRLEVBQUUsRUFBRTtZQUMvQyxNQUFNLFFBQVEsQ0FBQyxNQUFNLENBQUMsSUFBSSxDQUFDLFNBQVMsQ0FBQyxlQUFlLENBQUMsRUFBRSxpQkFBaUIsQ0FBQyxDQUFDO1FBQzlFLENBQUMsQ0FBQyxDQUFDLENBQUM7SUFDUixDQUFDO0lBQUMsT0FBTyxHQUFRLEVBQUUsQ0FBQztRQUNoQiwyQkFBWSxDQUFDLEtBQUssQ0FBQyw2QkFBNkIsRUFBRSxHQUFHLENBQUMsT0FBTyxDQUFDLENBQUM7UUFDL0QsTUFBTSxJQUFBLGdDQUFpQixFQUFDLDZCQUE2QixFQUFFLEdBQUcsQ0FBQyxPQUFPLENBQUMsQ0FBQztJQUN4RSxDQUFDO0lBRUQsSUFBSSxnQkFBZ0IsQ0FBQztJQUNyQixJQUFJLENBQUM7UUFDRCxnQkFBZ0IsR0FBRyxNQUFNLEtBQUssQ0FBQyxNQUFNLENBQUMsZUFBZSxDQUFDLENBQUM7SUFDM0QsQ0FBQztJQUFDLE9BQU8sR0FBUSxFQUFFLENBQUM7UUFDaEIsMkJBQVksQ0FBQyxLQUFLLENBQUMsdUJBQXVCLEVBQUUsR0FBRyxDQUFDLE9BQU8sQ0FBQyxDQUFDO1FBQ3pELE1BQU0sSUFBQSxnQ0FBaUIsRUFBQyx1QkFBdUIsRUFBRSxHQUFHLENBQUMsT0FBTyxDQUFDLENBQUM7SUFDbEUsQ0FBQztJQUVELE9BQU8sZ0JBQWdCLENBQUM7QUFDNUIsQ0FBQztBQW5CRCxzRUFtQkMifQ==