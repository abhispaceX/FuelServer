import { AccessContext, Account, ApplicationAccessContext, Organization, Project, Role } from "../src/data/prisma/generated/postgresClient";
import { srvcAccountReadByIdType, srvcActionReadByIdType, srvcActionTemplateParameterReadByIdType, srvcActionTemplateReadByIdType, srvcCommunicationPolicyReadByIdType, srvcComponentReadByIdType, srvcDeviceReadByIdType, srvcGatewayReadByIdType, srvcItemReadByIdType, srvcItemTypeReadByIdType, srvcMessagingPolicyReadByIdType, srvcOrganizationReadByIdType, srvcParameterReadByIdType, srvcProjectReadByIdType, srvcVendorReadByIdType } from "../src/data/services";
declare global {
    var wssDict: Record<string, any>;
    var webSocketClients: any[];
    var server: any;
    namespace Express {
        interface Request {
            isCached?: boolean;
            account?: srvcAccountReadByIdType;
            vendor?: srvcVendorReadByIdType;
            organization?: srvcOrganizationReadByIdType & {
                VendorIds: string[];
                AccountIds: string[];
                ProjectIds: string[];
            };
            device?: srvcDeviceReadByIdType;
            item?: srvcItemReadByIdType;
            actionTemplate?: srvcActionTemplateReadByIdType;
            actionTemplateParameter?: srvcActionTemplateParameterReadByIdType;
            itemType?: srvcItemTypeReadByIdType;
            gateway?: srvcGatewayReadByIdType;
            parameter?: srvcParameterReadByIdType;
            project?: srvcProjectReadByIdType;
            auth?: ApplicationAccessContext & {
                FUS: AccessContext;
                Account: Account & {
                    Organizations: Organization[];
                    Role: Role;
                    Projects: Project[];
                };
            };
            action?: srvcActionReadByIdType;
            communicationPolicy?: srvcCommunicationPolicyReadByIdType;
            messagingPolicy?: srvcMessagingPolicyReadByIdType;
            sessionConfig?: any;
            component?: srvcComponentReadByIdType;
        }
    }
}
export {};
