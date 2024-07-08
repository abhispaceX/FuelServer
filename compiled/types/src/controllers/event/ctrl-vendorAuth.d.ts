import { AuthType, VendorAuthToken } from "../../core/prisma/generated/postgresClient";
import QueryString, { ParsedQs } from "qs";
import { srvcVendorReadByIdType } from "../../core/services";
export declare function handleVendorOAuth(vendor: srvcVendorReadByIdType, type: AuthType, authCode?: string | ParsedQs | string[] | QueryString.ParsedQs[] | undefined): Promise<import("../../core/services").srvcVendorAuthTokenUpdateType | null>;
export declare function handleOauth2(vendorAuthToken: VendorAuthToken, authorizationCode?: ParsedQs[string] | QueryString.ParsedQs | string[] | QueryString.ParsedQs[] | undefined): Promise<import("../../core/services").srvcVendorAuthTokenUpdateType | null>;
