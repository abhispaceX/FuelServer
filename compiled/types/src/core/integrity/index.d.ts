export declare const encrypt: (text: string, key: string) => string;
export declare const decrypt: (encrypted: string, key: string) => string;
export declare const validateLicense: (isInitalization?: Boolean) => Promise<void>;
export declare const generateIntegrityKey: () => string;
export declare const validateIntegrity: () => Promise<void>;
