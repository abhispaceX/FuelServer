type handleGenerateArduinoFirmware = {
    wifiPassword?: string;
    ssid?: string;
    serverIp?: string;
    serverPort?: string;
    serverUrl?: string;
};
/**
 * Generates an Arduino IoT sketch code based on the provided request data.
 *
 * @async
 * @function
 * @name generateInoFile
 * @param {Request} req - The Express request object containing information to generate the Arduino code.
 * @returns {Promise<string>} - Creates a file with Arduino IoT sketch code saves it and returns the file name.
 * @throws {Error} Throws an error if there's an issue generating the code.
 *   Example: `Error: Unable to generate Arduino code.`
 */
export declare const generateArduinoFirmware: (data: handleGenerateArduinoFirmware, deviceId: string) => Promise<void>;
export declare const downloadRecentFirmwareCode: (deviceId: string, res: any) => Promise<void>;
export declare const downloadRecentBinFirmware: (deviceId: string, res: any) => Promise<void>;
export declare function uploadFirmwareToS3(firmwares: {
    fileName: string;
    code: any;
}[], deviceId: string): Promise<any>;
export declare function uploadBinFirmwareToS3(filePath: string, deviceId: string): Promise<any>;
export declare function uploadCertificatesToS3(firmwares: {
    fileName: string;
    code: any;
}[], deviceId: string, type: string): Promise<any>;
export declare const getFirmwareAuthToken: (deviceId: string) => Promise<any>;
export {};
