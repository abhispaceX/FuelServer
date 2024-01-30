import { $Enums, Parameter } from "../../data/prisma/generated/mongoClient";
type handleParameterData = {
    name: string;
    type: $Enums.VariableType;
    vendorId: string;
    value?: any;
    pinCount?: number;
    pinType?: $Enums.PinType;
};
/**
 * Function to handle the creation of a parameter based on the provided data.
 *
 * @async
 * @function
 * @name handleParameterCreate
 * @param {handleParameterData} data - Data containing information for parameter creation.
 * @returns {Promise<Object>} - A promise that resolves to an object containing the created parameter and its associated vendor.
 *
 * @throws {Error} If an error occurs during the parameter creation process.
 *
 */
export declare function handleParameterCreate(data: handleParameterData, organizationId: string): Promise<{
    parameter: {
        id: string;
        name: string;
        value: import("../../data/prisma/generated/mongoClient").Prisma.JsonValue;
        type: $Enums.VariableType;
        pinCount: number | null;
        pinType: $Enums.PinType | null;
        vendorId: string;
        organizationId: string;
        itemTypeIds: string[];
        messagingPolicyIds: string[];
        createdAt: Date;
        updatedAt: Date;
    };
    vendor: {
        id: string;
        organizationId: string;
        name: string;
        ItemIds: string[];
        ItemTypeIds: string[];
        CommunicationPolicyIds: string[];
        ParameterIds: string[];
        industry: import("../../data/prisma/generated/postgresClient").$Enums.Industry;
        isPrimary: boolean;
        createdAt: Date;
        updatedAt: Date;
    } & {
        Organization: {
            id: string;
            name: string;
            industry: import("../../data/prisma/generated/postgresClient").$Enums.Industry;
            DeviceIds: string[];
            ItemIds: string[];
            ItemTypeIds: string[];
            CommunicationPolicyIds: string[];
            ParameterIds: string[];
            isDeleted: boolean;
            createdAt: Date;
            updatedAt: Date;
        };
    } & {
        VendorAuthToken: {
            id: string;
            authType: import("../../data/prisma/generated/postgresClient").$Enums.AuthType;
            apiToken: string | null;
            clientId: string | null;
            clientSecret: string | null;
            authorizationUrl: string | null;
            tokenUrl: string | null;
            redirectUri: string | null;
            accessToken: string | null;
            requestAccessBodyFormat: import("../../data/prisma/generated/postgresClient").Prisma.JsonValue;
            tokenType: import("../../data/prisma/generated/postgresClient").$Enums.TokenType;
            expiresOn: Date | null;
            refreshToken: string | null;
            certificate: string | null;
            privateKey: string | null;
            publicKey: string | null;
            macKey: string | null;
            macAlgorithm: string | null;
            vendorId: string;
        } | null;
    };
}>;
/**
 * Function to handle the update of a parameter based on the provided data.
 *
 * @async
 * @function
 * @name handleParameterUpdate
 * @param {Parameter} parameter - The parameter to be updated.
 * @param {handleParameterData} data - Data containing information for parameter update.
 * @returns {Promise<Parameter>} - A promise that resolves to the updated parameter.
 *
 * @throws {Error} If an error occurs during the parameter update process.
 *
 */
export declare function handleParameterUpdate(params: {
    parameter: Parameter;
    data: handleParameterData;
}, organizationId: string): Promise<{
    id: string;
    name: string;
    value: import("../../data/prisma/generated/mongoClient").Prisma.JsonValue;
    type: $Enums.VariableType;
    pinCount: number | null;
    pinType: $Enums.PinType | null;
    vendorId: string;
    organizationId: string;
    itemTypeIds: string[];
    messagingPolicyIds: string[];
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Validates and modifies the provided data for parameter types.
 *
 * @function
 * @name validateParameterTypes
 * @param {handleParameterData} data - The data to be validated and modified.
 * @returns {Record<string, any>} - The modified data with validated parameter types.
 *
 * @throws {Error} If an error occurs during the validation process.
 *
 */
export declare function validateParameterTypes(data: handleParameterData): handleParameterData;
export {};
