import { AccessContext, Account, ApplicationAccessContext, Cluster, Project, Role } from "../src/core/prisma/generated/postgresClient";
import { srvcAccountReadByIdType, srvcActionReadByIdType, srvcActionTemplateParameterReadByIdType, srvcActionTemplateReadByIdType, srvcClusterReadByIdType, srvcCommunicationPolicyReadByIdType, srvcComponentReadByIdType, srvcDeviceReadByIdType, srvcGatewayReadByIdType, srvcItemReadByIdType, srvcItemTypeReadByIdType, srvcMessagingPolicyReadByIdType, srvcParameterReadByIdType, srvcProjectReadByIdType, srvcVendorReadByIdType } from "../src/core/services";
declare global {
    var wssDict: Record<string, any>;
    var webSocketClients: any[];
    var server: any;
    namespace Express {
        interface Request {
            isCached?: boolean;
            account?: srvcAccountReadByIdType;
            vendor?: srvcVendorReadByIdType;
            cluster?: srvcClusterReadByIdType & {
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
                    Clusters: Cluster[];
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
