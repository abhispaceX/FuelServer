import { AccessContext, Account, AccountAccessContext, Cluster, OauthClient, Organization, Project, Role } from "../src/core/prisma/generated/postgresClient";
import {
	srvcAccessContextReadByIdType,
	srvcAccountAccessContextReadByIdType,
	srvcAccountReadByIdType,
	srvcAccountReadFirstType,
	srvcActionReadByIdType,
	srvcActionSequenceReadByIdType,
	srvcActionTemplateParameterReadByIdType,
	srvcActionTemplateReadByIdType,
	srvcAddressReadByIdType,
	srvcApplicationReadByIdType,
	srvcApplicationUserReadByIdType,
	srvcClusterReadByIdType,
	srvcCommunicationPolicyReadByIdType,
	srvcComponentReadByIdType,
	srvcDeviceReadByIdType,
	srvcFileReadByIdType,
	srvcFolderReadByIdType,
	srvcGatewayReadByIdType,
	srvcGoogleConfigReadByIdType,
	srvcItemReadByIdType,
	srvcItemTypeReadByIdType,
	srvcMarkdownReadByIdType,
	srvcMessagingPolicyReadByIdType,
	srvcParameterReadByIdType,
	srvcProjectReadByIdType,
	srvcProjectTypeReadByIdType,
	srvcSceneReadByIdType,
	srvcSegmentReadByIdType,
	srvcSpaceReadByIdType,
	srvcSpaceTypeReadByIdType,
	srvcTriggerReadByIdType,
	srvcVendorReadByIdType,
	srvcWorkspaceReadByIdType,
} from "../src/core/services";

declare global {
	var wssDict: Record<string, any>;
	var webSocketClients: any[];
	var server: any;

	namespace Express {
		interface Request {
			isCached?: boolean;
			organization?: Organization;
			oauthClient?: OauthClient;
			account?: srvcAccountReadFirstType; // Changed from srvcAccountReadByIdType
			vendor?: srvcVendorReadByIdType;
			cluster?: srvcClusterReadByIdType & { VendorIds: string[]; AccountIds: string[]; ProjectIds: string[]; ApplicationIds: string[] };
			application?: srvcApplicationReadByIdType | Partial<srvcApplicationReadByIdType>;
			applicationUser?: srvcApplicationUserReadByIdType | Partial<srvcApplicationUserReadByIdType>;
			device?: srvcDeviceReadByIdType;
			item?: srvcItemReadByIdType;
			actionTemplate?: srvcActionTemplateReadByIdType;
			actionTemplateParameter?: srvcActionTemplateParameterReadByIdType;
			itemType?: srvcItemTypeReadByIdType;
			gateway?: srvcGatewayReadByIdType;
			parameter?: srvcParameterReadByIdType;
			project?: srvcProjectReadByIdType;
			projectType?: srvcProjectTypeReadByIdType;
			action?: srvcActionReadByIdType;
			communicationPolicy?: srvcCommunicationPolicyReadByIdType;
			messagingPolicy?: srvcMessagingPolicyReadByIdType;
			sessionConfig?: any;
			component?: srvcComponentReadByIdType;
			trigger?: srvcTriggerReadByIdType;
			actionSequence?: srvcActionSequenceReadByIdType;
			scene?: srvcSceneReadByIdType;
			space?: srvcSpaceReadByIdType;
			spaceType?: srvcSpaceTypeReadByIdType;
			segment?: srvcSegmentReadByIdType;
			accessContext?: AccessContext;
			markdown?: srvcMarkdownReadByIdType;
			workspace?: srvcWorkspaceReadByIdType;
			folder?: srvcFolderReadByIdType;
			file?: srvcFileReadByIdType;
			clientInfo?: {
				browser: string;
				version: string;
				os: string;
				platform: string;
				isMobile: boolean;
				ipAddress: string;
				language?: string;
				timezone?: string;
				referrer?: string;
				doNotTrack: boolean;
			};
			googleConfig?: srvcGoogleConfigReadByIdType;
			auth?: AccessContext;
			address?: srvcAddressReadByIdType;
		}
	}
}

export { };
