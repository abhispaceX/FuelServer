import { RequestContext } from "@mastra/core/di";
import { AccessContextModel as AccessContext, OauthClientModel as OauthClient, OrganizationModel as Organization } from "../src/core/prisma/generated/models";
import {
	srvcAccountAccessContextReadByIdType,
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
import { Mastra } from "@mastra/core";

declare global {
	var wssDict: Record<string, any>;
	var webSocketClients: any[];
	var server: any;
	namespace NodeJS {
		interface Global {
			totalWorkers?: number;
			clusterStats?: {
				totalWorkers: number;
				workerInfo?: Array<{
					id: number;
					pid: number;
					state: string;
					isDead: boolean;
					isConnected: boolean;
				}>;
				primaryPid?: number;
				uptime?: number;
				memoryUsage?: any;
				cpuUsage?: any;
			};
		}
	}
	namespace Express {
		interface Request {
			isCached?: boolean;
			organization?: Organization;
			oauthClient?: OauthClient;
			account?: srvcAccountReadFirstType; // Changed from srvcAccountReadByIdType
			vendor?: srvcVendorReadByIdType;
			cluster?: srvcClusterReadByIdType;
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
			accountAccessContext?: srvcAccountAccessContextReadByIdType;
			markdown?: srvcMarkdownReadByIdType;
			workspace?: srvcWorkspaceReadByIdType;
			folder?: srvcFolderReadByIdType;
			file?: srvcFileReadByIdType;
			useragent?: any;
			echo?: Mastra;
			echoRequestContext?: RequestContext<{ accountId: string; clusterId: string; clusterName: string }>;
			echoResourceId?: string;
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
