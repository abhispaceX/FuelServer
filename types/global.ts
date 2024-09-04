import { AccessContext, Account, ApplicationAccessContext, Cluster, Project, Role } from "../src/core/prisma/generated/postgresClient";
import {
	srvcAccountReadByIdType,
	srvcActionReadByIdType,
	srvcActionSequenceReadByIdType,
	srvcActionTemplateParameterReadByIdType,
	srvcActionTemplateReadByIdType,
	srvcClusterReadByIdType,
	srvcCommunicationPolicyReadByIdType,
	srvcComponentReadByIdType,
	srvcDeviceReadByIdType,
	srvcGatewayReadByIdType,
	srvcGoogleConfigReadByIdType,
	srvcItemReadByIdType,
	srvcItemTypeReadByIdType,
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
} from "../src/core/services";

declare global {
	var wssDict: Record<string, any>;
	var webSocketClients: any[];
	var server: any;

	namespace Express {
		interface Request {
			isCached?: boolean;
			account?: srvcAccountReadByIdType;
			vendor?: srvcVendorReadByIdType;
			cluster?: srvcClusterReadByIdType & { VendorIds: string[]; AccountIds: string[]; ProjectIds: string[] };
			device?: srvcDeviceReadByIdType;
			item?: srvcItemReadByIdType;
			actionTemplate?: srvcActionTemplateReadByIdType;
			actionTemplateParameter?: srvcActionTemplateParameterReadByIdType;
			itemType?: srvcItemTypeReadByIdType;
			gateway?: srvcGatewayReadByIdType;
			parameter?: srvcParameterReadByIdType;
			project?: srvcProjectReadByIdType;
			projectType?: srvcProjectTypeReadByIdType;
			auth?: ApplicationAccessContext & {
				FUS: AccessContext;
				Account: Account & { Clusters: Cluster[]; Role: Role; Projects: Project[] };
			};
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
			googleConfig?: srvcGoogleConfigReadByIdType;
		}
	}
}

export {};
