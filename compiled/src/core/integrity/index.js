"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateIntegrity = exports.generateIntegrityKey = exports.validateLicense = exports.decrypt = exports.encrypt = void 0;
const crypto_1 = __importDefault(require("crypto"));
const fs_1 = __importDefault(require("fs"));
const instance_1 = __importDefault(require("./instance"));
const serverLogger_1 = require("../utils/logger/serverLogger");
const encrypt = (text, key) => {
    const iv = crypto_1.default.randomBytes(16);
    const cipher = crypto_1.default.createCipheriv('aes-256-cbc', Buffer.from(key, 'base64'), iv);
    let encrypted = cipher.update(text, 'utf8', 'base64');
    encrypted += cipher.final('base64');
    return `${iv.toString('base64')}:${encrypted}`;
};
exports.encrypt = encrypt;
const decrypt = (encrypted, key) => {
    const [iv, content] = encrypted.split(':');
    const decipher = crypto_1.default.createDecipheriv('aes-256-cbc', Buffer.from(key, 'base64'), Buffer.from(iv, 'base64'));
    let decrypted = decipher.update(content, 'base64', 'utf8');
    decrypted += decipher.final('utf8');
    return decrypted;
};
exports.decrypt = decrypt;
const validateLicense = async (isInitalization = false) => {
    try {
        const authKey = process.env.AUTH_KEY;
        const integrityKey = process.env.INTEGRITY_KEY;
        const applicationId = process.env.APPLICATION_ID;
        const response = await instance_1.default.post(`/${applicationId}`, { authKey, integrityKey, isInitalization: isInitalization });
        if (response.status === 200 && response.data.valid && process.env.APPLICATION_SIGNATURE) {
            process.env.ORGANIZATION = (0, exports.decrypt)(response.data.signature, process.env.APPLICATION_SIGNATURE);
        }
        else {
            serverLogger_1.serverLogger.fatal(`The keeper of the Lighthouse murmurs: "Tampered keys are but shadows; the true path remains obscured." -- (License Violation Reported)`);
            process.exit(1);
        }
    }
    catch (error) {
        serverLogger_1.serverLogger.fatal(`The keeper of the Lighthouse murmurs: "Tampered keys are but shadows; the true path remains obscured." -- (License Violation Reported)`);
        process.exit(1);
    }
};
exports.validateLicense = validateLicense;
const generateIntegrityKey = () => {
    const filePath = __filename; // Path to the current file being executed
    const fileBuffer = fs_1.default.readFileSync(filePath);
    const hashSum = crypto_1.default.createHash('sha256');
    hashSum.update(fileBuffer);
    const integrityKey = hashSum.digest('hex');
    // Set the integrity key as an environment variable
    process.env.INTEGRITY_KEY = integrityKey;
    return integrityKey;
};
exports.generateIntegrityKey = generateIntegrityKey;
if (!process.env.AUTH_KEY || !process.env.APPLICATION_ID) {
    serverLogger_1.serverLogger.fatal(`The keeper of the Lighthouse murmurs: "Tampered keys are but shadows; the true path remains obscured." -- (License Violation Reported)`);
    process.exit(1);
}
const validateIntegrity = async () => {
    if (process.env.NODE_ENV === 'production') {
        const integrityKey = (0, exports.generateIntegrityKey)();
        serverLogger_1.serverLogger.trace(`Integrity Key: ${integrityKey}`);
        await (0, exports.validateLicense)(true);
    }
    else {
        const integrityKey = (0, exports.generateIntegrityKey)();
        serverLogger_1.serverLogger.trace(`Integrity Key: ${integrityKey}`);
    }
};
exports.validateIntegrity = validateIntegrity;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiaW5kZXguanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvY29yZS9pbnRlZ3JpdHkvaW5kZXgudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7Ozs7O0FBQ0Esb0RBQTRCO0FBQzVCLDRDQUFvQjtBQUNwQiwwREFBdUM7QUFDdkMsK0RBQTREO0FBR3JELE1BQU0sT0FBTyxHQUFHLENBQUMsSUFBWSxFQUFFLEdBQVcsRUFBRSxFQUFFO0lBQ2pELE1BQU0sRUFBRSxHQUFHLGdCQUFNLENBQUMsV0FBVyxDQUFDLEVBQUUsQ0FBQyxDQUFDO0lBQ2xDLE1BQU0sTUFBTSxHQUFHLGdCQUFNLENBQUMsY0FBYyxDQUFDLGFBQWEsRUFBRSxNQUFNLENBQUMsSUFBSSxDQUFDLEdBQUcsRUFBRSxRQUFRLENBQUMsRUFBRSxFQUFFLENBQUMsQ0FBQztJQUNwRixJQUFJLFNBQVMsR0FBRyxNQUFNLENBQUMsTUFBTSxDQUFDLElBQUksRUFBRSxNQUFNLEVBQUUsUUFBUSxDQUFDLENBQUM7SUFDdEQsU0FBUyxJQUFJLE1BQU0sQ0FBQyxLQUFLLENBQUMsUUFBUSxDQUFDLENBQUM7SUFDcEMsT0FBTyxHQUFHLEVBQUUsQ0FBQyxRQUFRLENBQUMsUUFBUSxDQUFDLElBQUksU0FBUyxFQUFFLENBQUM7QUFDbkQsQ0FBQyxDQUFDO0FBTlcsUUFBQSxPQUFPLFdBTWxCO0FBRUssTUFBTSxPQUFPLEdBQUcsQ0FBQyxTQUFpQixFQUFFLEdBQVcsRUFBRSxFQUFFO0lBQ3RELE1BQU0sQ0FBQyxFQUFFLEVBQUUsT0FBTyxDQUFDLEdBQUcsU0FBUyxDQUFDLEtBQUssQ0FBQyxHQUFHLENBQUMsQ0FBQztJQUMzQyxNQUFNLFFBQVEsR0FBRyxnQkFBTSxDQUFDLGdCQUFnQixDQUFDLGFBQWEsRUFBRSxNQUFNLENBQUMsSUFBSSxDQUFDLEdBQUcsRUFBRSxRQUFRLENBQUMsRUFBRSxNQUFNLENBQUMsSUFBSSxDQUFDLEVBQUUsRUFBRSxRQUFRLENBQUMsQ0FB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