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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiaGVscGVyLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vLi4vLi4vLi4vc3JjL2NvbnRyb2xsZXJzL3dlYmhvb2svc2tpbGxzL2FsZXhhLWFkYXB0ZXIvdmVyaWZpZXIvaGVscGVyLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUFBLDJDQUFpQztBQUVqQzs7OztHQUlHO0FBRUgsTUFBTSxjQUFjLEdBQUcsNkJBQTZCLENBQUM7QUFDckQsTUFBTSxZQUFZLEdBQUcsMkJBQTJCLENBQUM7QUFDakQsU0FBZ0IseUJBQXlCLENBQUMsU0FBaUI7SUFDdkQsTUFBTSxLQUFLLEdBQVEsRUFBRSxDQUFDO0lBQ3RCLE9BQU8sU0FBUyxDQUFDLE1BQU0sR0FBRyxDQUFDLEVBQUUsQ0FBQztRQUMxQixNQUFNLEtBQUssR0FBRyxTQUFTLENBQUMsT0FBTyxDQUFDLGNBQWMsQ0FBQyxDQUFDO1FBQ2hELE1BQU0sR0FBRyxHQUFHLFNBQVMsQ0FBQyxPQUFPLENBQUMsWUFBWSxDQUFDLEdBQUcsWUFBWSxDQUFDLE1BQU0sQ0FBQztRQUNsRSxNQUFNLFVBQVUsR0FBRyxTQUFTLENBQUMsS0FBSyxDQUFDLEtBQUssRUFBRSxHQUFHLENBQUMsQ0FBQztRQUMvQyxLQUFLLENBQUMsSUFBSSxDQUFDLGdCQUFHLENBQUMsa0JBQWtCLENBQUMsVUFBVSxDQUFDLENBQUMsQ0FBQztRQUMvQyxTQUFTLEdBQUcsU0FBUyxDQUFDLEtBQUssQ0FBQyxHQUFHLENBQUMsQ0FBQyxJQUFJLEVBQUUsQ0FBQztJQUM1QyxDQUFDO0lBRUQsT0FBTyxLQUFLLENBQUM7QUFDakIsQ0FBQztBQVhELDhEQVdDO0FBRUQ7OztHQUdHO0FBQ0gsU0FBZ0IsZUFBZSxDQUFDLEtBQWU7SUFDM0MsTUFBTSxPQUFPLEdBQUcsZ0JBQUcsQ0FBQyxhQUFhLENBQUMsRUFBRSxDQUFDLENBQUM7SUFFdEMsS0FBSyxNQUFNLElBQUksSUFBSSxLQUFLLEVBQUUsQ0FBQztRQUN2QixJQUFJLENBQUM7WUFDRCxPQUFPLENBQUMsY0FBYyxDQUFDLElBQUksQ0FBQyxDQUFDO1FBQ2pDLENBQUM7UUFBQyxPQUFPLENBQUMsRUFBRSxDQUFDO1lBQ1QsYUFBYTtZQUNiLGlEQUFpRDtRQUNyRCxDQUFDO0lBRUwsQ0FBQztJQUVELE9BQU8sT0FBTyxDQUFDO0FBQ25CLENBQUM7QUFkRCwwQ0FjQyJ9