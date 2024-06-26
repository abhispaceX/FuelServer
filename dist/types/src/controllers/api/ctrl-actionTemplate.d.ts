import { $Enums, ActionTemplate, ActionTemplateParameter } from "../../data/prisma/generated/mongoClient";
import { srvcDeviceReadByIdType, srvcParameterReadByIdType } from "../../data/services";
import { srvcActionTemplateReadByIdType, srvcActionTemplateReadFirstType } from "../../data/services/srvc-actionTemplate";
import { AccessContext, Account, ApplicationAccessContext, Organization, Project, Role } from "../../data/prisma/generated/postgresClient";
export declare function isParameterTypeCheck(parameter: srvcParameterReadByIdType, value: any): boolean;
export declare function handleActionTemplateCreate(data: {
    name: string;
    utterences: string[];
    messagingPolicyId: string;
    itemId: string;
    actionTemplateParameters?: {
        parameterId: string;
        name?: string;
        value?: any;
        isParamsPredefined: boolean;
    }[];
    actionTemplateType?: $Enums.ActionTemplateType;
    type?: $Enums.ParameterType;
    componentNumbers?: number[];
}): Promise<{
    actionTemplate: import("../../data/services").srvcActionTemplateCreateType;
}>;
export declare function handleActionTemplateCreateMany(data: {
    name: string;
    utterences: string[];
    messagingPolicyId: string;
    itemId: string;
    actionTemplateParameters?: {
        parameterId: string;
        name?: string;
        value?: any;
        isParamsPredefined: boolean;
    }[];
    actionTemplateType?: $Enums.ActionTemplateType;
    type?: $Enums.ParameterType;
    componentNumbers?: number[];
}[]): Promise<PromiseSettledResult<{
    actionTemplate: import("../../data/services").srvcActionTemplateCreateType;
}>[]>;
export declare function handleActionTemplateUpdate(params: {
    actionTemplate: srvcActionTemplateReadByIdType;
    data: {
        name?: string;
        utterences?: string[];
        messagingPolicyId?: string;
        itemId?: string;
        actionTemplateType?: $Enums.ActionTemplateType;
        type?: $Enums.ParameterType;
        componentNumbers?: number[];
    };
}): Promise<{
    updatedActionTemplate: import("../../data/services").srvcActionTemplateUpdateType;
}>;
export declare function handleActionTemplateUpdateMany(params: {
    data: {
        id: string;
        name?: string;
        utterences?: string[];
        messagingPolicyId?: string;
        itemId?: string;
        actionTemplateType?: $Enums.ActionTemplateType;
        type?: $Enums.ParameterType;
        componentNumbers?: number[];
    }[];
}): Promise<{
    actionTemplates: PromiseSettledResult<{
        updatedActionTemplate: import("../../data/services").srvcActionTemplateUpdateType;
    }>[];
    documentStore: any[];
}>;
export declare function handleActionTemplateDelete(actionTemplate: srvcActionTemplateReadByIdType): Promise<import("../../data/services").srvcActionTemplateDeleteType>;
export declare function handleActionTemplateTrigger(data: Record<string, any>, actionTemplate: srvcActionTemplateReadFirstType, device: srvcDeviceReadByIdType, auth?: ApplicationAccessContext & {
    FUS: AccessContext;
    Account: Account & {
        Organizations: Organization[];
        Role: Role;
        Projects: Project[];
    };
}): Promise<PromiseSettledResult<PromiseSettledResult<any>[] | undefined>[] | undefined>;
export declare function handleActionTemplateParameterCreate(actionTemplate: ActionTemplate & {
    ActionTemplateParameter?: ActionTemplateParameter[];
}, data: {
    parameterId: string;
    name?: string;
    value?: any;
    isParamsPredefined: boolean;
}): Promise<{
    actionTemplateParameter: import("../../data/services").srvcActionTemplateParameterCreateType;
}>;
export declare function handleActionTemplateParameterCreateMany(actionTemplate: ActionTemplate & {
    ActionTemplateParameter?: ActionTemplateParameter[];
}, data: {
    parameterId: string;
    name?: string;
    value?: any;
    isParamsPredefined: boolean;
}[]): Promise<PromiseSettledResult<{
    actionTemplateParameter: import("../../data/services").srvcActionTemplateParameterCreateType;
}>[]>;
export declare function handleActionTemplateParameterUpdate(actionTemplateParameter: ActionTemplateParameter, data: {
    parameterId?: string;
    name?: string;
    value?: any;
    isParamsPredefined?: boolean;
}): Promise<import("../../data/services").srvcActionTemplateParameterUpdateType>;
