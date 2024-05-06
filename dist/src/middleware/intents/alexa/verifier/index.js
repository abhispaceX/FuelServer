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
            throw (0, ask_sdk_core_1.createAskSdkError)(this.constructor.name, "Missing Certificate for the skill request");
        }
        if (!signature) {
            throw (0, ask_sdk_core_1.createAskSdkError)(this.constructor.name, "Missing Signature for the skill request");
        }
        try {
            // retrieve validated certification chain in pem format, then check if signature and request body are matched
            const pemCert = await this._validateUrlAndRetrieveCertChain(signatureCertChainUrl);
            if (pemCert)
                this._validateRequestBody(pemCert, signature, requestEnvelope);
            else
                throw new Error("Invalid Request Body, no Private Key Certificate Available.");
        }
        catch (err) {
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
            throw (0, ask_sdk_core_1.createAskSdkError)(this.constructor.name, `SignatureCertChainUrl contains an unsupported protocol ${protocol}.` + ` Expecting ${VALID_SIGNING_CERT_CHAIN_PROTOCOL}`);
        }
        // Validate the hostname
        const hostname = urlObj.hostname;
        if (hostname !== VALID_SIGNING_CERT_CHAIN_URL_HOST_NAME) {
            throw (0, ask_sdk_core_1.createAskSdkError)(this.constructor.name, `SignatureCertChainUrl has invalid host name: ${hostname}.` + ` Expecting ${VALID_SIGNING_CERT_CHAIN_URL_HOST_NAME}`);
        }
        // Validate the path prefix
        const path = urlObj.pathname;
        if (path && !path.startsWith(VALID_SIGNING_CERT_CHAIN_URL_PATH_PREFIX)) {
            throw (0, ask_sdk_core_1.createAskSdkError)(this.constructor.name, `SignatureCertChainUrl has invalid path: ${path}.` + ` Expecting the path to start with ${VALID_SIGNING_CERT_CHAIN_URL_PATH_PREFIX}`);
        }
        // Validate the port uses the default of 443 for HTTPS if explicitly defined in the URL
        const port = Number(urlObj.port);
        if (port && port !== CERT_CHAIN_URL_PORT) {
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
            throw (0, ask_sdk_core_1.createAskSdkError)(this.constructor.name, "Signing Certificate expired or not started");
        }
        // verify Echo API's hostname is specified as one of subject alternative names on the signing certificate
        const subjectAltNameExtension = cert.getExtension("subjectAltName");
        const keyName = "altNames";
        const domainExist = (domain) => domain.value === CERT_CHAIN_DOMAIN;
        if (subjectAltNameExtension && !subjectAltNameExtension[keyName].some(domainExist)) {
            throw (0, ask_sdk_core_1.createAskSdkError)(this.constructor.name, `${CERT_CHAIN_DOMAIN} domain missing in Signature Certificate Chain.`);
        }
        // check whether the node version is greater or equal to 12.3.0
        if (!(0, semver_1.gte)(process.version, exports.REQUIRED_NODE_VERSION)) {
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
            throw (0, ask_sdk_core_1.createAskSdkError)(this.constructor.name, "Timestamp verification failed");
        }
    }
}
exports.TimestampVerifier = TimestampVerifier;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiaW5kZXguanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi8uLi8uLi9zcmMvbWlkZGxld2FyZS9pbnRlbnRzL2FsZXhhL3ZlcmlmaWVyL2luZGV4LnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUEsOENBQWdDO0FBQ2hDLCtDQUFpQztBQUNqQyx5Q0FBMkI7QUFFM0IsK0NBQWlFO0FBQ2pFLHFDQUFzRTtBQUl0RSxtQ0FBNkI7QUFDN0IsMkNBQWlDO0FBRWpDOzs7R0FHRztBQUVVLFFBQUEscUJBQXFCLEdBQUcsUUFBUSxDQUFDO0FBQzlDLE1BQU0saUNBQWlDLEdBQVcsUUFBUSxDQUFDO0FBQzNELE1BQU0sc0NBQXNDLEdBQVcsa0JBQWtCLENBQUM7QUFDMUUsTUFBTSx3Q0FBd0MsR0FBVyxZQUFZLENBQUM7QUFDdEUsTUFBTSwrQkFBK0IsR0FBVyx1QkFBdUIsQ0FBQztBQUN4RSxNQUFNLGdCQUFnQixHQUFXLGVBQWUsQ0FBQztBQUNqRCxNQUFNLGdCQUFnQixHQUFnQyxRQUFRLENBQUM7QUFDL0QsTUFBTSxtQkFBbUIsR0FBVyxHQUFHLENBQUM7QUFDeEMsTUFBTSxpQkFBaUIsR0FBRyxxQkFBcUIsQ0FBQztBQUNoRCxNQUFNLGtCQUFrQixHQUFHLE1BQU0sQ0FBQztBQUNsQyxNQUFNLDBDQUEwQyxHQUFXLE1BQU0sQ0FBQztBQUNsRSxNQUFNLHVDQUF1QyxHQUFXLE9BQU8sQ0FBQztBQUNoRSxNQUFNLHNCQUFzQixHQUFHLElBQUksR0FBRyxDQUFDO0lBQ3RDLDhCQUE4QjtJQUM5QiwrQkFBK0I7SUFDL0Isd0NBQXdDO0lBQ3hDLHlDQUF5QztJQUN6QyxvQ0FBb0M7Q0FDcEMsQ0FBQyxDQUFDO0FBZ0JIOztHQUVHO0FBQ0gsTUFBYSw2QkFBNkI7SUFDL0IsU0FBUyxDQUFzQjtJQUN6QztRQUNDLElBQUksQ0FBQyxTQUFTLEdBQUcsSUFBSSxHQUFHLEVBQWtCLENBQUM7SUFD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