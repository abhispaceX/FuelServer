/**
 * Module dependencies.
 */
import { AccessContext, Account, ApplicationAccessContext, Organization, Project, Role } from "./data/prisma/generated/postgresClient";
import { Application } from "express";
import { srvcAccountReadByIdType, srvcActionReadByIdType, srvcCommunicationPolicyReadByIdType, srvcDeviceReadByIdType, srvcItemReadByIdType, srvcItemTypeReadByIdType, srvcMessagingPolicyReadByIdType, srvcOrganizationReadByIdType, srvcParameterReadByIdType, srvcProjectReadByIdType, srvcVendorReadByIdType } from "./data/services";
import { srvcGatewayReadByIdType } from "./data/services/srvc-gateway";
import { srvcActionTemplateReadByIdType } from "./data/services/srvc-actionTemplate";
import { srvcActionTemplateParameterReadByIdType } from "./data/services/srvc-actionTemplateParameter";
declare global {
    var wssDict: Record<string, any>;
    var webSocketClients: any[];
    var server: any;
    namespace Express {
        interface Request {
            isCached?: Boolean;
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
                    Organization: Organization;
                    Role: Role;
                    Projects: Project[];
                };
            };
            action?: srvcActionReadByIdType;
            communicationPolicy?: srvcCommunicationPolicyReadByIdType;
            messagingPolicy?: srvcMessagingPolicyReadByIdType;
            sessionConfig?: any;
        }
    }
}
export declare function generateMessageId(workerId: any): string;
export declare function sendAndAwaitForResponseFromAllProcesses(message: any): Promise<unknown>;
export declare function sendAndAwaitForResponseFromSingleProcess(message: any, receiverPID: any): Promise<unknown>;
/**
 * Start the server
 * @return {Application} Express application instance
 */
export declare function startServer(): Application;
