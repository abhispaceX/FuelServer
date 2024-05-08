"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ExpressAdapter = void 0;
const ask_sdk_core_1 = require("ask-sdk-core");
const verifier_1 = require("../verifier");
const util_1 = require("../util");
const serverLogger_1 = require("../../../logger/serverLogger");
class ExpressAdapter {
    skill;
    verifiers;
    constructor(skill, verifySignature = true, verifyTimeStamp = true, verifiers = []) {
        this.skill = skill;
        this.verifiers = verifiers;
        if (!this.skill) {
            serverLogger_1.serverLogger.error(this.constructor.name, "The input skill cannot be empty");
            throw (0, ask_sdk_core_1.createAskSdkError)(this.constructor.name, "The input skill cannot be empty");
        }
        skill.appendAdditionalUserAgent("ask-express-adapter");
        if (verifySignature) {
            verifiers.push(new verifier_1.SkillRequestSignatureVerifier());
        }
        if (verifyTimeStamp) {
            verifiers.push(new verifier_1.TimestampVerifier());
        }
    }
    getRequestHandlers() {
        const requestHandlers = [];
        requestHandlers.push(async (req, res, next) => {
            try {
                const responseEnvelope = await (0, util_1.asyncVerifyRequestAndDispatch)(req.headers, req.body, this.skill, this.verifiers);
                res.json(responseEnvelope);
            }
            catch (err) {
                res.statusCode = err.name === "AskSdk.Request verification failed Error" ? 400 : 500;
                res.json({ error: err, message: err.message });
            }
        });
        return requestHandlers;
    }
}
exports.ExpressAdapter = ExpressAdapter;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiaW5kZXguanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi8uLi8uLi9zcmMvbWlkZGxld2FyZS9pbnRlbnRzL2FsZXhhL2FkYXB0ZXIvaW5kZXgudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQ0EsK0NBQXdEO0FBQ3hELDBDQUF5RjtBQUd6RixrQ0FBd0Q7QUFDeEQsK0RBQTREO0FBRTVELE1BQWEsY0FBYztJQUNoQixLQUFLLENBQVE7SUFDYixTQUFTLENBQWE7SUFDaEMsWUFBWSxLQUFZLEVBQUUsa0JBQTJCLElBQUksRUFBRSxrQkFBMkIsSUFBSSxFQUFFLFlBQXdCLEVBQUU7UUFDckgsSUFBSSxDQUFDLEtBQUssR0FBRyxLQUFLLENBQUM7UUFDbkIsSUFBSSxDQUFDLFNBQVMsR0FBRyxTQUFTLENBQUM7UUFDM0IsSUFBSSxDQUFDLElBQUksQ0FBQyxLQUFLLEVBQUUsQ0FBQztZQUNqQiwyQkFBWSxDQUFDLEtBQUssQ0FBQyxJQUFJLENBQUMsV0FBVyxDQUFDLElBQUksRUFBRSxpQ0FBaUMsQ0FBQyxDQUFDO1lBQzdFLE1BQU0sSUFBQSxnQ0FBaUIsRUFBQyxJQUFJLENBQUMsV0FBVyxDQUFDLElBQUksRUFBRSxpQ0FBaUMsQ0FBQyxDQUFDO1FBQ25GLENBQUM7UUFDRCxLQUFLLENBQUMseUJBQXlCLENBQUMscUJBQXFCLENBQUMsQ0FBQztRQUN2RCxJQUFJLGVBQWUsRUFBRSxDQUFDO1lBQ3JCLFNBQVMsQ0FBQyxJQUFJLENBQUMsSUFBSSx3Q0FBNkIsRUFBRSxDQUFDLENBQUM7UUFDckQsQ0FBQztRQUNELElBQUksZUFBZSxFQUFFLENBQUM7WUFDckIsU0FBUyxDQUFDLElBQUksQ0FBQyxJQUFJLDRCQUFpQixFQUFFLENBQUMsQ0FBQztRQUN6QyxDQUFDO0lBQ0YsQ0FBQztJQUVNLGtCQUFrQjtRQUN4QixNQUFNLGVBQWUsR0FBcUIsRUFBRSxDQUFDO1FBQzdDLGVBQWUsQ0FBQyxJQUFJLENBQUMsS0FBSyxFQUFFLEdBQVksRUFBRSxHQUFhLEVBQUUsSUFBa0IsRUFBRSxFQUFFO1lBQzlFLElBQUksQ0FBQztnQkFDSixNQUFNLGdCQUFnQixHQUFxQixNQUFNLElBQUEsb0NBQTZCLEVBQUMsR0FBRyxDQUFDLE9BQU8sRUFBRSxHQUFHLENBQUMsSUFBSSxFQUFFLElBQUksQ0FBQyxLQUFLLEVBQUUsSUFBSSxDQUFDLFNBQVMsQ0FBQyxDQUFDO2dCQUNsSSxHQUFHLENBQUMsSUFBSSxDQUFDLGdCQUFnQixDQUFDLENBQUM7WUFDNUIsQ0FBQztZQUFDLE9BQU8sR0FBUSxFQUFFLENBQUM7Z0JBQ25CLEdBQUcsQ0FBQyxVQUFVLEdBQUcsR0FBRyxDQUFDLElBQUksS0FBSywwQ0FBMEMsQ0FBQyxDQUFDLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBQyxHQUFHLENBQUM7Z0JBQ3JGLEdBQUcsQ0FBQyxJQUFJLENBQUMsRUFBRSxLQUFLLEVBQUUsR0FBRyxFQUFFLE9BQU8sRUFBRSxHQUFHLENBQUMsT0FBTyxFQUFFLENBQUMsQ0FBQztZQUNoRCxDQUFDO1FBQ0YsQ0FBQyxDQUFDLENBQUM7UUFFSCxPQUFPLGVBQWUsQ0FBQztJQUN4QixDQUFDO0NBQ0Q7QUFqQ0Qsd0NBaUNDIn0=