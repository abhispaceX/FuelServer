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
const errorHandler_1 = require("../../../../../middleware/errors/errorHandler");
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
            serverLogger_1.serverLogger.error("Missing Certificate for the skill request");
            throw (0, ask_sdk_core_1.createAskSdkError)(this.constructor.name, "Missing Certificate for the skill request");
        }
        if (!signature) {
            serverLogger_1.serverLogger.error("Missing Signature for the skill request");
            throw (0, ask_sdk_core_1.createAskSdkError)(this.constructor.name, "Missing Signature for the skill request");
        }
        try {
            // retrieve validated certification chain in pem format, then check if signature and request body are matched
            const pemCert = await this._validateUrlAndRetrieveCertChain(signatureCertChainUrl);
            if (pemCert)
                this._validateRequestBody(pemCert, signature, requestEnvelope);
            else {
                serverLogger_1.serverLogger.error("Invalid Request Body, no Private Key Certificate Available.");
                throw new errorHandler_1.ServerError("Invalid Request Body, no Private Key Certificate Available.");
            }
        }
        catch (err) {
            serverLogger_1.serverLogger.error(err.message);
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
            serverLogger_1.serverLogger.error(`SignatureCertChainUrl contains an unsupported protocol ${protocol}.` + ` Expecting ${VALID_SIGNING_CERT_CHAIN_PROTOCOL}`);
            throw (0, ask_sdk_core_1.createAskSdkError)(this.constructor.name, `SignatureCertChainUrl contains an unsupported protocol ${protocol}.` + ` Expecting ${VALID_SIGNING_CERT_CHAIN_PROTOCOL}`);
        }
        // Validate the hostname
        const hostname = urlObj.hostname;
        if (hostname !== VALID_SIGNING_CERT_CHAIN_URL_HOST_NAME) {
            serverLogger_1.serverLogger.error(`SignatureCertChainUrl has invalid host name: ${hostname}.` + ` Expecting ${VALID_SIGNING_CERT_CHAIN_URL_HOST_NAME}`);
            throw (0, ask_sdk_core_1.createAskSdkError)(this.constructor.name, `SignatureCertChainUrl has invalid host name: ${hostname}.` + ` Expecting ${VALID_SIGNING_CERT_CHAIN_URL_HOST_NAME}`);
        }
        // Validate the path prefix
        const path = urlObj.pathname;
        if (path && !path.startsWith(VALID_SIGNING_CERT_CHAIN_URL_PATH_PREFIX)) {
            serverLogger_1.serverLogger.error(`SignatureCertChainUrl has invalid path: ${path}.` + ` Expecting the path to start with ${VALID_SIGNING_CERT_CHAIN_URL_PATH_PREFIX}`);
            throw (0, ask_sdk_core_1.createAskSdkError)(this.constructor.name, `SignatureCertChainUrl has invalid path: ${path}.` + ` Expecting the path to start with ${VALID_SIGNING_CERT_CHAIN_URL_PATH_PREFIX}`);
        }
        // Validate the port uses the default of 443 for HTTPS if explicitly defined in the URL
        const port = Number(urlObj.port);
        if (port && port !== CERT_CHAIN_URL_PORT) {
            serverLogger_1.serverLogger.error(`SignatureCertChainUrl has invalid port: ${port}.` + ` Expecting ${CERT_CHAIN_URL_PORT}`);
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
                    reject(new errorHandler_1.ServerError(`Unable to load x509 certificate from URL: ${signatureCertChainUrl}. Response status code: ${statusCode}`));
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
                reject(new errorHandler_1.ServerError(err.message));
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
            serverLogger_1.serverLogger.error("Signing Certificate expired or not started");
            throw (0, ask_sdk_core_1.createAskSdkError)(this.constructor.name, "Signing Certificate expired or not started");
        }
        // verify Echo API's hostname is specified as one of subject alternative names on the signing certificate
        const subjectAltNameExtension = cert.getExtension("subjectAltName");
        const keyName = "altNames";
        const domainExist = (domain) => domain.value === CERT_CHAIN_DOMAIN;
        if (subjectAltNameExtension && !subjectAltNameExtension[keyName].some(domainExist)) {
            serverLogger_1.serverLogger.error(`${CERT_CHAIN_DOMAIN} domain missing in Signature Certificate Chain.`);
            throw (0, ask_sdk_core_1.createAskSdkError)(this.constructor.name, `${CERT_CHAIN_DOMAIN} domain missing in Signature Certificate Chain.`);
        }
        // check whether the node version is greater or equal to 12.3.0
        if (!(0, semver_1.gte)(process.version, exports.REQUIRED_NODE_VERSION)) {
            serverLogger_1.serverLogger.error(`ask-sdk-express-adapter package require node version ${exports.REQUIRED_NODE_VERSION} or later, your current node version is ${process.version}. Please update your node version.`);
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
            serverLogger_1.serverLogger.error(err.message);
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
            throw new errorHandler_1.ServerError("request body and signature does not match");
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
            serverLogger_1.serverLogger.error(`Negative tolerance values not supported`);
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
            serverLogger_1.serverLogger.error("Timestamp is not present in request");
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
            serverLogger_1.serverLogger.error("Timestamp verification failed");
            throw (0, ask_sdk_core_1.createAskSdkError)(this.constructor.name, "Timestamp verification failed");
        }
    }
}
exports.TimestampVerifier = TimestampVerifier;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiaW5kZXguanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi8uLi8uLi8uLi9zcmMvY29udHJvbGxlcnMvd2ViaG9vay9za2lsbHMvYWxleGEtYWRhcHRlci92ZXJpZmllci9pbmRleC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBLDhDQUFnQztBQUNoQywrQ0FBaUM7QUFDakMseUNBQTJCO0FBRTNCLCtDQUFpRTtBQUNqRSxxQ0FBc0U7QUFJdEUsbUNBQTZCO0FBQzdCLDJDQUFpQztBQUNqQyxnRkFBNkU7QUFDN0UsZ0ZBQTRFO0FBRTVFOzs7R0FHRztBQUVVLFFBQUEscUJBQXFCLEdBQUcsUUFBUSxDQUFDO0FBQzlDLE1BQU0saUNBQWlDLEdBQVcsUUFBUSxDQUFDO0FBQzNELE1BQU0sc0NBQXNDLEdBQVcsa0JBQWtCLENBQUM7QUFDMUUsTUFBTSx3Q0FBd0MsR0FBVyxZQUFZLENBQUM7QUFDdEUsTUFBTSwrQkFBK0IsR0FBVyx1QkFBdUIsQ0FBQztBQUN4RSxNQUFNLGdCQUFnQixHQUFXLGVBQWUsQ0FBQztBQUNqRCxNQUFNLGdCQUFnQixHQUFnQyxRQUFRLENBQUM7QUFDL0QsTUFBTSxtQkFBbUIsR0FBVyxHQUFHLENBQUM7QUFDeEMsTUFBTSxpQkFBaUIsR0FBRyxxQkFBcUIsQ0FBQztBQUNoRCxNQUFNLGtCQUFrQixHQUFHLE1BQU0sQ0FBQztBQUNsQyxNQUFNLDBDQUEwQyxHQUFXLE1BQU0sQ0FBQztBQUNsRSxNQUFNLHVDQUF1QyxHQUFXLE9BQU8sQ0FBQztBQUNoRSxNQUFNLHNCQUFzQixHQUFHLElBQUksR0FBRyxDQUFDO0lBQ3RDLDhCQUE4QjtJQUM5QiwrQkFBK0I7SUFDL0Isd0NBQXdDO0lBQ3hDLHlDQUF5QztJQUN6QyxvQ0FBb0M7Q0FDcEMsQ0FBQyxDQUFDO0FBZ0JIOztHQUVHO0FBQ0gsTUFBYSw2QkFBNkI7SUFDL0IsU0FBUyxDQUFzQjtJQUN6QztRQUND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