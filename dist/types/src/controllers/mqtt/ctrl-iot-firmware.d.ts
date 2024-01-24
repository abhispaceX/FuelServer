type handleGenerateArduinoFirmware = {
    wifiPassword?: string;
    ssid?: string;
};
type handleCompiledTemplate = {
    privateKey: string;
    certification: string;
    caCertificate: string;
    awsEndPoint: string;
    wifiPassword: string;
    ssid: string;
    thingGroupName: string;
    thingTypeName: string;
    thingId: string;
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
export declare const generateArduinoFirmware: (data: handleGenerateArduinoFirmware | handleCompiledTemplate, deviceId?: string) => Promise<void>;
export declare const downloadRecentFirmware: (deviceId: string, res: any) => Promise<void>;
export declare function uploadFirmwareToS3(firmwares: {
    fileName: string;
    code: any;
}[], deviceId: string): Promise<any>;
export declare function uploadBinFirmwareToS3(fileName: string, deviceId: string): Promise<any>;
export {};
