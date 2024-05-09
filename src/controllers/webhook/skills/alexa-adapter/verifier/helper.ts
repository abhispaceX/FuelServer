import { pki } from 'node-forge';

/**
 * Function used to convert certificate chain string into Certificate Object Array
 * @param {string} certChain certificate chain in pem format
 * @return {pki.Certificate[]}
 */

const CERT_START_KEY = '-----BEGIN CERTIFICATE-----';
const CERT_END_KEY = '-----END CERTIFICATE-----';
export function generateCertificatesArray(certChain: string): pki.Certificate[] {
    const certs: any = [];
    while (certChain.length > 0) {
        const start = certChain.indexOf(CERT_START_KEY);
        const end = certChain.indexOf(CERT_END_KEY) + CERT_END_KEY.length;
        const certString = certChain.slice(start, end);
        certs.push(pki.certificateFromPem(certString));
        certChain = certChain.slice(end).trim();
    }

    return certs;
}

/**
 * Function used to generate ca store based on input root CAs list
 * @param {string[]} certs root CAs in pem format
 */
export function generateCAStore(certs: string[]): pki.CAStore {
    const caStore = pki.createCaStore([]);

    for (const cert of certs) {
        try {
            caStore.addCertificate(cert);
        } catch (e) {
            // do nothing
            // node-forge doesn't support ECDSA encrypted pem
        }

    }

    return caStore;
}
