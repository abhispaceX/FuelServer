"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ExpressAdapter = void 0;
const ask_sdk_core_1 = require("ask-sdk-core");
const verifier_1 = require("../verifier");
const util_1 = require("../util");
const serverLogger_1 = require("../../../../../middleware/logger/serverLogger");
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiaW5kZXguanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi8uLi8uLi8uLi9zcmMvY29udHJvbGxlcnMvd2ViaG9vay9za2lsbHMvYWxleGEtYWRhcHRlci9hZGFwdGVyL2luZGV4LnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUNBLCtDQUF3RDtBQUN4RCwwQ0FBeUY7QUFHekYsa0NBQXdEO0FBQ3hELGdGQUE2RTtBQUU3RSxNQUFhLGNBQWM7SUFDaEIsS0FBSyxDQUFRO0lBQ2IsU0FBUyxDQUFhO0lBQ2hDLFlBQVksS0FBWSxFQUFFLGtCQUEyQixJQUFJLEVBQUUsa0JBQTJCLElBQUksRUFBRSxZQUF3QixFQUFFO1FBQ3JILElBQUksQ0FBQyxLQUFLLEdBQUcsS0FBSyxDQUFDO1FBQ25CLElBQUksQ0FBQyxTQUFTLEdBQUcsU0FBUyxDQUFDO1FBQzNCLElBQUksQ0FBQyxJQUFJLENBQUMsS0FBSyxFQUFFLENBQUM7WUFDakIsMkJBQVksQ0FBQyxLQUFLLENBQUMsSUFBSSxDQUFDLFdBQVcsQ0FBQyxJQUFJLEVBQUUsaUNBQWlDLENBQUMsQ0FBQztZQUM3RSxNQUFNLElBQUEsZ0NBQWlCLEVBQUMsSUFBSSxDQUFDLFdBQVcsQ0FBQyxJQUFJLEVBQUUsaUNBQWlDLENBQUMsQ0FBQztRQUNuRixDQUFDO1FBQ0QsS0FBSyxDQUFDLHlCQUF5QixDQUFDLHFCQUFxQixDQUFDLENBQUM7UUFDdkQsSUFBSSxlQUFlLEVBQUUsQ0FBQztZQUNyQixTQUFTLENBQUMsSUFBSSxDQUFDLElBQUksd0NBQTZCLEVBQUUsQ0FBQyxDQUFDO1FBQ3JELENBQUM7UUFDRCxJQUFJLGVBQWUsRUFBRSxDQUFDO1lBQ3JCLFNBQVMsQ0FBQyxJQUFJLENBQUMsSUFBSSw0QkFBaUIsRUFBRSxDQUFDLENBQUM7UUFDekMsQ0FBQztJQUNGLENBQUM7SUFFTSxrQkFBa0I7UUFDeEIsTUFBTSxlQUFlLEdBQXFCLEVBQUUsQ0FBQztRQUM3QyxlQUFlLENBQUMsSUFBSSxDQUFDLEtBQUssRUFBRSxHQUFZLEVBQUUsR0FBYSxFQUFFLElBQWtCLEVBQUUsRUFBRTtZQUM5RSxJQUFJLENBQUM7Z0JBQ0osTUFBTSxnQkFBZ0IsR0FBcUIsTUFBTSxJQUFBLG9DQUE2QixFQUFDLEdBQUcsQ0FBQyxPQUFPLEVBQUUsR0FBRyxDQUFDLElBQUksRUFBRSxJQUFJLENBQUMsS0FBSyxFQUFFLElBQUksQ0FBQyxTQUFTLENBQUMsQ0FBQztnQkFDbEksR0FBRyxDQUFDLElBQUksQ0FBQyxnQkFBZ0IsQ0FBQyxDQUFDO1lBQzVCLENBQUM7WUFBQyxPQUFPLEdBQVEsRUFBRSxDQUFDO2dCQUNuQixHQUFHLENBQUMsVUFBVSxHQUFHLEdBQUcsQ0FBQyxJQUFJLEtBQUssMENBQTBDLENBQUMsQ0FBQyxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQUMsR0FBRyxDQUFDO2dCQUNyRixHQUFHLENBQUMsSUFBSSxDQUFDLEVBQUUsS0FBSyxFQUFFLEdBQUcsRUFBRSxPQUFPLEVBQUUsR0FBRyxDQUFDLE9BQU8sRUFBRSxDQUFDLENBQUM7WUFDaEQsQ0FBQztRQUNGLENBQUMsQ0FBQyxDQUFDO1FBRUgsT0FBTyxlQUFlLENBQUM7SUFDeEIsQ0FBQztDQUNEO0FBakNELHdDQWlDQyJ9