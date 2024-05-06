"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateCAStore = exports.generateCertificatesArray = void 0;
const node_forge_1 = require("node-forge");
/**
 * Function used to convert certificate chain string into Certificate Object Array
 * @param {string} certChain certificate chain in pem format
 * @return {pki.Certificate[]}
 */
const CERT_START_KEY = '-----BEGIN CERTIFICATE-----';
const CERT_END_KEY = '-----END CERTIFICATE-----';
function generateCertificatesArray(certChain) {
    const certs = [];
    while (certChain.length > 0) {
        const start = certChain.indexOf(CERT_START_KEY);
        const end = certChain.indexOf(CERT_END_KEY) + CERT_END_KEY.length;
        const certString = certChain.slice(start, end);
        certs.push(node_forge_1.pki.certificateFromPem(certString));
        certChain = certChain.slice(end).trim();
    }
    return certs;
}
exports.generateCertificatesArray = generateCertificatesArray;
/**
 * Function used to generate ca store based on input root CAs list
 * @param {string[]} certs root CAs in pem format
 */
function generateCAStore(certs) {
    const caStore = node_forge_1.pki.createCaStore([]);
    for (const cert of certs) {
        try {
            caStore.addCertificate(cert);
        }
        catch (e) {
            // do nothing
            // node-forge doesn't support ECDSA encrypted pem
        }
    }
    return caStore;
}
exports.generateCAStore = generateCAStore;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiaGVscGVyLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vLi4vLi4vc3JjL21pZGRsZXdhcmUvaW50ZW50cy9hbGV4YS92ZXJpZmllci9oZWxwZXIudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQUEsMkNBQWlDO0FBRWpDOzs7O0dBSUc7QUFFSCxNQUFNLGNBQWMsR0FBRyw2QkFBNkIsQ0FBQztBQUNyRCxNQUFNLFlBQVksR0FBRywyQkFBMkIsQ0FBQztBQUNqRCxTQUFnQix5QkFBeUIsQ0FBQyxTQUFpQjtJQUN2RCxNQUFNLEtBQUssR0FBUSxFQUFFLENBQUM7SUFDdEIsT0FBTyxTQUFTLENBQUMsTUFBTSxHQUFHLENBQUMsRUFBRSxDQUFDO1FBQzFCLE1BQU0sS0FBSyxHQUFHLFNBQVMsQ0FBQyxPQUFPLENBQUMsY0FBYyxDQUFDLENBQUM7UUFDaEQsTUFBTSxHQUFHLEdBQUcsU0FBUyxDQUFDLE9BQU8sQ0FBQyxZQUFZLENBQUMsR0FBRyxZQUFZLENBQUMsTUFBTSxDQUFDO1FBQ2xFLE1BQU0sVUFBVSxHQUFHLFNBQVMsQ0FBQyxLQUFLLENBQUMsS0FBSyxFQUFFLEdBQUcsQ0FBQyxDQUFDO1FBQy9DLEtBQUssQ0FBQyxJQUFJLENBQUMsZ0JBQUcsQ0FBQyxrQkFBa0IsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDO1FBQy9DLFNBQVMsR0FBRyxTQUFTLENBQUMsS0FBSyxDQUFDLEdBQUcsQ0FBQyxDQUFDLElBQUksRUFBRSxDQUFDO0lBQzVDLENBQUM7SUFFRCxPQUFPLEtBQUssQ0FBQztBQUNqQixDQUFDO0FBWEQsOERBV0M7QUFFRDs7O0dBR0c7QUFDSCxTQUFnQixlQUFlLENBQUMsS0FBZTtJQUMzQyxNQUFNLE9BQU8sR0FBRyxnQkFBRyxDQUFDLGFBQWEsQ0FBQyxFQUFFLENBQUMsQ0FBQztJQUV0QyxLQUFLLE1BQU0sSUFBSSxJQUFJLEtBQUssRUFBRSxDQUFDO1FBQ3ZCLElBQUksQ0FBQztZQUNELE9BQU8sQ0FBQyxjQUFjLENBQUMsSUFBSSxDQUFDLENBQUM7UUFDakMsQ0FBQztRQUFDLE9BQU8sQ0FBQyxFQUFFLENBQUM7WUFDVCxhQUFhO1lBQ2IsaURBQWlEO1FBQ3JELENBQUM7SUFFTCxDQUFDO0lBRUQsT0FBTyxPQUFPLENBQUM7QUFDbkIsQ0FBQztBQWRELDBDQWNDIn0=