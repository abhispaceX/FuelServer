"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TimestampVerifier = exports.SkillRequestSignatureVerifier = exports.REQUIRED_NODE_VERSION = void 0;
const client = __importStar(require("https"));
const crypto = __importStar(require("crypto"));
const url = __importStar(require("url"));
const ask_sdk_core_1 = require("ask-sdk-core");
const helper_1 = require("./helper");
const semver_1 = require("semver");
const node_forge_1 = require("node-forge");
const serverLogger_1 = require("../../../../../middleware/logger/serverLogger");
/**
 * Provide constant value
 * For more info, check `link <https://developer.amazon.com/docs/custom-skills/host-a-custom-skill-as-a-web-service.html#checking-the-signature-of-the-request>
 */
exports.REQUIRED_NODE_VERSION = "12.3.0";
const VALID_SIGNING_CERT_CHAIN_PROTOCOL = "https:";
const VALID_SIGNING_CERT_CHAIN_URL_HOST_NAME = "s3.amazonaws.com";
const VALID_SIGNING_CERT_CHAIN_URL_PATH_PREFIX = "/echo.api/";
const SIGNATURE_CERT_CHAIN_URL_HEADER = "SignatureCertChainUrl";
const SIGNATURE_HEADER = "Signature-256";
const SIGNATURE_FORMAT = "base64";
const CERT_CHAIN_URL_PORT = 443;
const CERT_CHAIN_DOMAIN = "echo-api.amazon.com";
const CHARACTER_ENCODING = "utf8";
const MAXIMUM_NORMAL_REQUEST_TOLERANCE_IN_MILLIS = 150000;
const MAXIMUM_SKILL_EVENT_TOLERANCE_IN_MILLIS = 3600000;
const ALEXA_SKILL_EVENT_LIST = new Set([
    "AlexaSkillEvent.SkillEnabled",
    "AlexaSkillEvent.SkillDisabled",
    "AlexaSkillEvent.SkillPermissionChanged",
    "AlexaSkillEvent.SkillPermissionAccepted",
    "AlexaSkillEvent.SkillAccountLinked",
]);
/**
 * Implementation of Verifier which provides a utility method to verify the signature of a skill request.
 */
class SkillRequestSignatureVerifier {
    certCache;
    constructor() {
        this.certCache = new Map();
    }
    /**
     * Verifies the certificate authenticity.
     *
     * This verifier uses the crypto module pki functions to validate the signature chain in the input request.
     * The verification follows the mechanism explained here :
     * https://developer.amazon.com/docs/custom-skills/host-a-custom-skill-as-a-web-service.html#checking-the-signature-of-the-request
     * @param {string} requestEnvelope Request body of the input POST request in string format
     * @param {IncomingHttpHeaders} headers Headers of the input POST request
     */
    async verify(requestEnvelope, headers) {
        // throw error if signature or signatureCertChainUrl are not present
        let signatureCertChainUrl = null;
        let signature = null;
        for (const key of Object.keys(headers)) {
            const keyInLowerCase = key.toLocaleLowerCase();
            if (keyInLowerCase === SIGNATURE_CERT_CHAIN_URL_HEADER.toLowerCase()) {
                signatureCertChainUrl = headers[key];
            }
            else if (keyInLowerCase === SIGNATURE_HEADER.toLowerCase()) {
                signature = headers[key];
            }
        }
        if (!signatureCertChainUrl) {
            serverLogger_1.serverLogger.error(this.constructor.name, "Missing Certificate for the skill request");
            throw (0, ask_sdk_core_1.createAskSdkError)(this.constructor.name, "Missing Certificate for the skill request");
        }
        if (!signature) {
            serverLogger_1.serverLogger.error(this.constructor.name, "Missing Signature for the skill request");
            throw (0, ask_sdk_core_1.createAskSdkError)(this.constructor.name, "Missing Signature for the skill request");
        }
        try {
            // retrieve validated certification chain in pem format, then check if signature and request body are matched
            const pemCert = await this._validateUrlAndRetrieveCertChain(signatureCertChainUrl);
            if (pemCert)
                this._validateRequestBody(pemCert, signature, requestEnvelope);
            else {
                serverLogger_1.serverLogger.error("Invalid Request Body, no Private Key Certificate Available.");
                throw new Error("Invalid Request Body, no Private Key Certificate Available.");
            }
        }
        catch (err) {
            serverLogger_1.serverLogger.error(this.constructor.name, err.message);
            throw (0, ask_sdk_core_1.createAskSdkError)(this.constructor.name, err.message);
        }
    }
    /**
     *  Validate Url and retrieve certificate chain
     *
     *  This method validates if the URL is valid and loads
     *  the certificate chain, before returning it.
     * @private
     * @param {string} signatureCertChainUrl URL for retrieving certificate chain
     * @return {Promise<string>}
     */
    async _validateUrlAndRetrieveCertChain(signatureCertChainUrl) {
        this._validateCertificateUrl(signatureCertChainUrl);
        const pemCert = await this._loadCertChain(signatureCertChainUrl);
        return pemCert;
    }
    /**
     * Validate the URL containing the certificate chain
     *
     * This method validates if the URL provided adheres to the format mentioned here :
     * https://developer.amazon.com/docs/custom-skills/host-a-custom-skill-as-a-web-service.html#cert-verify-signature-certificate-url
     * @private
     * @param {string} signatureCertChainUrl URL for retrieving certificate chain
     */
    _validateCertificateUrl(signatureCertChainUrl) {
        const urlObj = url.parse(signatureCertChainUrl);
        // Validate the protocol
        const protocol = urlObj.protocol;
        if (protocol && protocol.toLowerCase() !== VALID_SIGNING_CERT_CHAIN_PROTOCOL) {
            serverLogger_1.serverLogger.error(this.constructor.name, `SignatureCertChainUrl contains an unsupported protocol ${protocol}.` + ` Expecting ${VALID_SIGNING_CERT_CHAIN_PROTOCOL}`);
            throw (0, ask_sdk_core_1.createAskSdkError)(this.constructor.name, `SignatureCertChainUrl contains an unsupported protocol ${protocol}.` + ` Expecting ${VALID_SIGNING_CERT_CHAIN_PROTOCOL}`);
        }
        // Validate the hostname
        const hostname = urlObj.hostname;
        if (hostname !== VALID_SIGNING_CERT_CHAIN_URL_HOST_NAME) {
            serverLogger_1.serverLogger.error(this.constructor.name, `SignatureCertChainUrl has invalid host name: ${hostname}.` + ` Expecting ${VALID_SIGNING_CERT_CHAIN_URL_HOST_NAME}`);
            throw (0, ask_sdk_core_1.createAskSdkError)(this.constructor.name, `SignatureCertChainUrl has invalid host name: ${hostname}.` + ` Expecting ${VALID_SIGNING_CERT_CHAIN_URL_HOST_NAME}`);
        }
        // Validate the path prefix
        const path = urlObj.pathname;
        if (path && !path.startsWith(VALID_SIGNING_CERT_CHAIN_URL_PATH_PREFIX)) {
            serverLogger_1.serverLogger.error(this.constructor.name, `SignatureCertChainUrl has invalid path: ${path}.` + ` Expecting the path to start with ${VALID_SIGNING_CERT_CHAIN_URL_PATH_PREFIX}`);
            throw (0, ask_sdk_core_1.createAskSdkError)(this.constructor.name, `SignatureCertChainUrl has invalid path: ${path}.` + ` Expecting the path to start with ${VALID_SIGNING_CERT_CHAIN_URL_PATH_PREFIX}`);
        }
        // Validate the port uses the default of 443 for HTTPS if explicitly defined in the URL
        const port = Number(urlObj.port);
        if (port && port !== CERT_CHAIN_URL_PORT) {
            serverLogger_1.serverLogger.error(this.constructor.name, `SignatureCertChainUrl has invalid port: ${port}.` + ` Expecting ${CERT_CHAIN_URL_PORT}`);
            throw (0, ask_sdk_core_1.createAskSdkError)(this.constructor.name, `SignatureCertChainUrl has invalid port: ${port}.` + ` Expecting ${CERT_CHAIN_URL_PORT}`);
        }
    }
    /**
     * Load certificate chain
     *
     * This method loads the certificate chain from the certificate
     * cache. If there is a cache miss, the certificate chain is
     * loaded from the certificate URL. If certificate chain is
     * loaded from URL, validate it before return.
     * @private
     * @param {string} signatureCertChainUrl URL for retrieving certificate chain
     * @return {Promise<string>}
     */
    async _loadCertChain(signatureCertChainUrl) {
        // try to get cert chain in cache
        if (this.certCache.has(signatureCertChainUrl)) {
            return this.certCache.get(signatureCertChainUrl);
        }
        // if there is a cache miss, load cert chain from certificate Url
        const pemCert = await this._getCertChainByUrl(signatureCertChainUrl);
        // validate the cert chain loaded from url, if it is valid, update cache
        this._validateCertChain(pemCert);
        this.certCache.set(signatureCertChainUrl, pemCert);
        return pemCert;
    }
    /**
     * Loads the certificate chain from the URL.
     *
     * This method use the validated certificate url to retrieve certificate chain
     * @private
     * @param {string} signatureCertChainUrl URL for retrieving certificate chain
     * @return {Promise<string>}
     */
    _getCertChainByUrl(signatureCertChainUrl) {
        return new Promise((resolve, reject) => {
            const clientRequest = client.get(signatureCertChainUrl, (resp) => {
                let data = "";
                let statusCode;
                if (!resp || resp.statusCode !== 200) {
                    statusCode = resp ? resp.statusCode : 0;
                    reject(new Error(`Unable to load x509 certificate from URL: ${signatureCertChainUrl}. Response status code: ${statusCode}`));
                }
                // A chunk of data has been received.
                resp.setEncoding(CHARACTER_ENCODING);
                resp.on("data", (chunk) => {
                    data += chunk;
                });
                // The whole response has been received.
                resp.on("end", () => {
                    resolve(data);
                });
            });
            clientRequest.on("error", (err) => {
                reject(new Error(err.message));
            });
            clientRequest.end();
        });
    }
    /**
     * Validate certificate chain
     *
     * This method uses the crypto module pki functions to validate the signature chain
     * It checks if the passed in certificate chain is valid,
     * i.e it is not expired and the Alexa domain is present in the
     * SAN extensions of the certificate chain.
     * @private
     * @param {string} pemCert Certificate chain in pem format
     */
    _validateCertChain(pemCert) {
        const cert = node_forge_1.pki.certificateFromPem(pemCert);
        // check the before/after dates on the certificate are still valid for the present time
        const now = new Date().getTime();
        const notAfter = new Date(cert.validity.notAfter).getTime();
        const notBefore = new Date(cert.validity.notBefore).getTime();
        if (!(now <= notAfter && now >= notBefore)) {
            serverLogger_1.serverLogger.error(this.constructor.name, "Signing Certificate expired or not started");
            throw (0, ask_sdk_core_1.createAskSdkError)(this.constructor.name, "Signing Certificate expired or not started");
        }
        // verify Echo API's hostname is specified as one of subject alternative names on the signing certificate
        const subjectAltNameExtension = cert.getExtension("subjectAltName");
        const keyName = "altNames";
        const domainExist = (domain) => domain.value === CERT_CHAIN_DOMAIN;
        if (subjectAltNameExtension && !subjectAltNameExtension[keyName].some(domainExist)) {
            serverLogger_1.serverLogger.error(this.constructor.name, `${CERT_CHAIN_DOMAIN} domain missing in Signature Certificate Chain.`);
            throw (0, ask_sdk_core_1.createAskSdkError)(this.constructor.name, `${CERT_CHAIN_DOMAIN} domain missing in Signature Certificate Chain.`);
        }
        // check whether the node version is greater or equal to 12.3.0
        if (!(0, semver_1.gte)(process.version, exports.REQUIRED_NODE_VERSION)) {
            serverLogger_1.serverLogger.error(this.constructor.name, `ask-sdk-express-adapter package require node version ${exports.REQUIRED_NODE_VERSION} or later, your current node version is ${process.version}. Please update your node version.`);
            throw (0, ask_sdk_core_1.createAskSdkError)(this.constructor.name, `ask-sdk-express-adapter package require node version ${exports.REQUIRED_NODE_VERSION} or later, your current node version is ${process.version}. Please update your node version.`);
        }
        const caStore = (0, helper_1.generateCAStore)(require("tls").rootCertificates);
        const certChain = (0, helper_1.generateCertificatesArray)(pemCert);
        // Use the pki.verifyCertificateChain function from Node-forge to
        // validate that all certificates in the chain combine to create a chain of trust to a trusted root CA certificate
        // TODO: Implement certificate revocation check which is missed in pki.verifyCertificateChain function
        try {
            node_forge_1.pki.verifyCertificateChain(caStore, certChain);
        }
        catch (err) {
            serverLogger_1.serverLogger.error(this.constructor.name, err.message);
            throw (0, ask_sdk_core_1.createAskSdkError)(this.constructor.name, err.message);
        }
    }
    /**
     * Validate the request body hash with signature
     *
     * This method checks if the hash value of the request body
     * matches with the hash value of the signature
     * @param pemCert Certificate chain in pem format
     * @param signature Encrypted signature of the request
     * @param requestEnvelope Request body of the input POST request in string format
     */
    _validateRequestBody(pemCert, signature, requestEnvelope) {
        const verifier = crypto.createVerify("RSA-SHA256");
        verifier.update(requestEnvelope, CHARACTER_ENCODING);
        if (!verifier.verify(pemCert, signature, SIGNATURE_FORMAT)) {
            throw new Error("request body and signature does not match");
        }
    }
}
exports.SkillRequestSignatureVerifier = SkillRequestSignatureVerifier;
/**
 * Implementation of Verifier which provides a utility method to handle
 * the request timestamp verification of the input request.
 */
class TimestampVerifier {
    toleranceInMillis;
    constructor(tolerance = MAXIMUM_NORMAL_REQUEST_TOLERANCE_IN_MILLIS) {
        if (tolerance > MAXIMUM_NORMAL_REQUEST_TOLERANCE_IN_MILLIS) {
            console.warn(`ask-sdk-express-adapter TimestampVerifier: Provided tolerance value ${tolerance} exceeds the maximum allowed value ${MAXIMUM_NORMAL_REQUEST_TOLERANCE_IN_MILLIS}, Maximum value will be used instead.`);
            tolerance = MAXIMUM_NORMAL_REQUEST_TOLERANCE_IN_MILLIS;
        }
        if (tolerance < 0) {
            serverLogger_1.serverLogger.error(this.constructor.name, `Negative tolerance values not supported`);
            throw (0, ask_sdk_core_1.createAskSdkError)(this.constructor.name, `Negative tolerance values not supported`);
        }
        this.toleranceInMillis = tolerance;
    }
    /**
     * Verifies the certificate authenticity.
     *
     * The verify method retrieves the request timestamp and check if
     * it falls in the limit set by the tolerance, by checking with
     * the current timestamp. The verification follows the mechanism explained here :
     * https://developer.amazon.com/docs/custom-skills/host-a-custom-skill-as-a-web-service.html#checking-the-signature-of-the-request
     * @param {string} requestEnvelope Request envelope of the input POST request in string format
     * @return {Promise<void>}
     */
    async verify(requestEnvelope) {
        const requestEnvelopeJson = JSON.parse(requestEnvelope);
        if (!(requestEnvelopeJson.request && requestEnvelopeJson.request.timestamp)) {
            serverLogger_1.serverLogger.error(this.constructor.name, "Timestamp is not present in request");
            throw (0, ask_sdk_core_1.createAskSdkError)(this.constructor.name, "Timestamp is not present in request");
        }
        const requestTimeStamp = new Date(requestEnvelopeJson.request.timestamp);
        const localNow = new Date();
        if (requestTimeStamp.getTime() + this.toleranceInMillis < localNow.getTime()) {
            // If the request is a skill event, check whether the time delta exceed the maximum tolerance for skill event
            if (ALEXA_SKILL_EVENT_LIST.has((0, ask_sdk_core_1.getRequestType)(requestEnvelopeJson)) &&
                requestTimeStamp.getTime() + MAXIMUM_SKILL_EVENT_TOLERANCE_IN_MILLIS >= localNow.getTime()) {
                return;
            }
            serverLogger_1.serverLogger.error(this.constructor.name, "Timestamp verification failed");
            throw (0, ask_sdk_core_1.createAskSdkError)(this.constructor.name, "Timestamp verification failed");
        }
    }
}
exports.TimestampVerifier = TimestampVerifier;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiaW5kZXguanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi8uLi8uLi8uLi9zcmMvY29udHJvbGxlcnMvd2ViaG9vay9za2lsbHMvYWxleGEtYWRhcHRlci92ZXJpZmllci9pbmRleC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBLDhDQUFnQztBQUNoQywrQ0FBaUM7QUFDakMseUNBQTJCO0FBRTNCLCtDQUFpRTtBQUNqRSxxQ0FBc0U7QUFJdEUsbUNBQTZCO0FBQzdCLDJDQUFpQztBQUNqQyxnRkFBNkU7QUFFN0U7OztHQUdHO0FBRVUsUUFBQSxxQkFBcUIsR0FBRyxRQUFRLENBQUM7QUFDOUMsTUFBTSxpQ0FBaUMsR0FBVyxRQUFRLENBQUM7QUFDM0QsTUFBTSxzQ0FBc0MsR0FBVyxrQkFBa0IsQ0FBQztBQUMxRSxNQUFNLHdDQUF3QyxHQUFXLFlBQVksQ0FBQztBQUN0RSxNQUFNLCtCQUErQixHQUFXLHVCQUF1QixDQUFDO0FBQ3hFLE1BQU0sZ0JBQWdCLEdBQVcsZUFBZSxDQUFDO0FBQ2pELE1BQU0sZ0JBQWdCLEdBQWdDLFFBQVEsQ0FBQztBQUMvRCxNQUFNLG1CQUFtQixHQUFXLEdBQUcsQ0FBQztBQUN4QyxNQUFNLGlCQUFpQixHQUFHLHFCQUFxQixDQUFDO0FBQ2hELE1BQU0sa0JBQWtCLEdBQUcsTUFBTSxDQUFDO0FBQ2xDLE1BQU0sMENBQTBDLEdBQVcsTUFBTSxDQUFDO0FBQ2xFLE1BQU0sdUNBQXVDLEdBQVcsT0FBTyxDQUFDO0FBQ2hFLE1BQU0sc0JBQXNCLEdBQUcsSUFBSSxHQUFHLENBQUM7SUFDdEMsOEJBQThCO0lBQzlCLCtCQUErQjtJQUMvQix3Q0FBd0M7SUFDeEMseUNBQXlDO0lBQ3pDLG9DQUFvQztDQUNwQyxDQUFDLENBQUM7QUFnQkg7O0dBRUc7QUFDSCxNQUFhLDZCQUE2QjtJQUMvQixTQUFTLENBQXNCO0lBQ3pDO1FBQ0MsSUFBSSxDQUFDLFNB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