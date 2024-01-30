import { AuthType, VendorAuthToken } from "../../data/prisma/generated/postgresClient";
import QueryString, { ParsedQs } from "qs";
import { srvcVendorReadByIdType } from "../../data/services";
export declare function handleVendorOAuth(vendor: srvcVendorReadByIdType, type: AuthType, authCode?: string | ParsedQs | string[] | QueryString.ParsedQs[] | undefined): Promise<import("../../data/services/srvc-vendorAuthToken").srvcVendorAuthTokenUpdateType | null>;
export declare function handleOauth2(vendorAuthToken: VendorAuthToken, authorizationCode?: ParsedQs[string] | QueryString.ParsedQs | string[] | QueryString.ParsedQs[] | undefined): Promise<import("../../data/services/srvc-vendorAuthToken").srvcVendorAuthTokenUpdateType>;
