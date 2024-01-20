import QueryString, { ParsedQs } from "qs";
import { VendorAuthToken } from "../../data/prisma/generated/postgresClient";
import { srvcVendorReadByIdType } from "../../data/services";
export declare function handleVendorOAuth(vendor: srvcVendorReadByIdType, type: "OAUTH2" | "CREDENTIALS", authCode?: string | ParsedQs | string[] | QueryString.ParsedQs[] | undefined): Promise<import("../../data/services/srvc-vendorAuthToken").srvcVendorAuthTokenUpdateType | null>;
export declare function handleOauth2(vendorAuthToken: VendorAuthToken, authorizationCode?: ParsedQs[string] | QueryString.ParsedQs | string[] | QueryString.ParsedQs[] | undefined): Promise<import("../../data/services/srvc-vendorAuthToken").srvcVendorAuthTokenUpdateType>;
