import type { Prisma, Item, ItemType, ItemConfiguration, ItemConfigParameter, Device, UserDefinedDevice, Component, ConnectionPolicy, AccessPolicy, Parameter, Transaction, Action, ActionTemplate, ActionTemplateParameter, AlexaConfig, GoogleConfig, HomekitConfig, Certificate, CommunicationPolicy, MessagingPolicy, Notification, Reciept, Silhouette, ActivityLog, ViewLog, InteractionLog, Dashboard, Analytic, Queries, Revision, DeviceSession, DeviceSessionConfig, Gateway } from "../generated/mongoClient";
export default interface PrismaTypes {
    Item: {
        Name: "Item";
        Shape: Item;
        Include: Prisma.ItemInclude;
        Select: Prisma.ItemSelect;
        OrderBy: Prisma.ItemOrderByWithRelationInput;
        WhereUnique: Prisma.ItemWhereUniqueInput;
        Where: Prisma.ItemWhereInput;
        Create: {};
        Update: {};
        RelationName: "Devices" | "Dashboards" | "ActionTemplates" | "AlexaConfigs" | "GoogleConfigs" | "HomekitConfigs" | "ItemConfiguration" | "ItemType" | "CommunicationPolicy" | "Gateway";
        ListRelations: "Devices" | "Dashboards" | "ActionTemplates" | "AlexaConfigs" | "GoogleConfigs" | "HomekitConfigs";
        Relations: {
            Devices: {
                Shape: Device[];
                Name: "Device";
                Nullable: false;
            };
            Dashboards: {
                Shape: Dashboard[];
                Name: "Dashboard";
                Nullable: false;
            };
            ActionTemplates: {
                Shape: ActionTemplate[];
                Name: "ActionTemplate";
                Nullable: false;
            };
            AlexaConfigs: {
                Shape: AlexaConfig[];
                Name: "AlexaConfig";
                Nullable: false;
            };
            GoogleConfigs: {
                Shape: GoogleConfig[];
                Name: "GoogleConfig";
                Nullable: false;
            };
            HomekitConfigs: {
                Shape: HomekitConfig[];
                Name: "HomekitConfig";
                Nullable: false;
            };
            ItemConfiguration: {
                Shape: ItemConfiguration | null;
                Name: "ItemConfiguration";
                Nullable: true;
            };
            ItemType: {
                Shape: ItemType;
                Name: "ItemType";
                Nullable: false;
            };
            CommunicationPolicy: {
                Shape: CommunicationPolicy;
                Name: "CommunicationPolicy";
                Nullable: false;
            };
            Gateway: {
                Shape: Gateway | null;
                Name: "Gateway";
                Nullable: true;
            };
        };
    };
    ItemType: {
        Name: "ItemType";
        Shape: ItemType;
        Include: Prisma.ItemTypeInclude;
        Select: Prisma.ItemTypeSelect;
        OrderBy: Prisma.ItemTypeOrderByWithRelationInput;
        WhereUnique: Prisma.ItemTypeWhereUniqueInput;
        Where: Prisma.ItemTypeWhereInput;
        Create: {};
        Update: {};
        RelationName: "Parameters" | "Items" | "CommunicationPolicies";
        ListRelations: "Parameters" | "Items" | "CommunicationPolicies";
        Relations: {
            Parameters: {
                Shape: Parameter[];
                Name: "Parameter";
                Nullable: false;
            };
            Items: {
                Shape: Item[];
                Name: "Item";
                Nullable: false;
            };
            CommunicationPolicies: {
                Shape: CommunicationPolicy[];
                Name: "CommunicationPolicy";
                Nullable: false;
            };
        };
    };
    ItemConfiguration: {
        Name: "ItemConfiguration";
        Shape: ItemConfiguration;
        Include: Prisma.ItemConfigurationInclude;
        Select: Prisma.ItemConfigurationSelect;
        OrderBy: Prisma.ItemConfigurationOrderByWithRelationInput;
        WhereUnique: Prisma.ItemConfigurationWhereUniqueInput;
        Where: Prisma.ItemConfigurationWhereInput;
        Create: {};
        Update: {};
        RelationName: "ItemConfigParameters" | "Item";
        ListRelations: "ItemConfigParameters";
        Relations: {
            ItemConfigParameters: {
                Shape: ItemConfigParameter[];
                Name: "ItemConfigParameter";
                Nullable: false;
            };
            Item: {
                Shape: Item;
                Name: "Item";
                Nullable: false;
            };
        };
    };
    ItemConfigParameter: {
        Name: "ItemConfigParameter";
        Shape: ItemConfigParameter;
        Include: Prisma.ItemConfigParameterInclude;
        Select: Prisma.ItemConfigParameterSelect;
        OrderBy: Prisma.ItemConfigParameterOrderByWithRelationInput;
        WhereUnique: Prisma.ItemConfigParameterWhereUniqueInput;
        Where: Prisma.ItemConfigParameterWhereInput;
        Create: {};
        Update: {};
        RelationName: "ItemConfiguration" | "Parameter";
        ListRelations: never;
        Relations: {
            ItemConfiguration: {
                Shape: ItemConfiguration;
                Name: "ItemConfiguration";
                Nullable: false;
            };
            Parameter: {
                Shape: Parameter;
                Name: "Parameter";
                Nullable: false;
            };
        };
    };
    Device: {
        Name: "Device";
        Shape: Device;
        Include: Prisma.DeviceInclude;
        Select: Prisma.DeviceSelect;
        OrderBy: Prisma.DeviceOrderByWithRelationInput;
        WhereUnique: Prisma.DeviceWhereUniqueInput;
        Where: Prisma.DeviceWhereInput;
        Create: {};
        Update: {};
        RelationName: "Item" | "Components" | "UserDefinedDevice" | "ConnectionPolicy" | "AccessPolicy" | "InteractionLogs" | "Dashboards" | "DeviceSessions" | "Transactions" | "Actions";
        ListRelations: "Components" | "InteractionLogs" | "Dashboards" | "DeviceSessions" | "Transactions" | "Actions";
        Relations: {
            Item: {
                Shape: Item;
                Name: "Item";
                Nullable: false;
            };
            Components: {
                Shape: Component[];
                Name: "Component";
                Nullable: false;
            };
            UserDefinedDevice: {
                Shape: UserDefinedDevice | null;
                Name: "UserDefinedDevice";
                Nullable: true;
            };
            ConnectionPolicy: {
                Shape: ConnectionPolicy | null;
                Name: "ConnectionPolicy";
                Nullable: true;
            };
            AccessPolicy: {
                Shape: AccessPolicy | null;
                Name: "AccessPolicy";
                Nullable: true;
            };
            InteractionLogs: {
                Shape: InteractionLog[];
                Name: "InteractionLog";
                Nullable: false;
            };
            Dashboards: {
                Shape: Dashboard[];
                Name: "Dashboard";
                Nullable: false;
            };
            DeviceSessions: {
                Shape: DeviceSession[];
                Name: "DeviceSession";
                Nullable: false;
            };
            Transactions: {
                Shape: Transaction[];
                Name: "Transaction";
                Nullable: false;
            };
            Actions: {
                Shape: Action[];
                Name: "Action";
                Nullable: false;
            };
        };
    };
    UserDefinedDevice: {
        Name: "UserDefinedDevice";
        Shape: UserDefinedDevice;
        Include: Prisma.UserDefinedDeviceInclude;
        Select: Prisma.UserDefinedDeviceSelect;
        OrderBy: Prisma.UserDefinedDeviceOrderByWithRelationInput;
        WhereUnique: Prisma.UserDefinedDeviceWhereUniqueInput;
        Where: Prisma.UserDefinedDeviceWhereInput;
        Create: {};
        Update: {};
        RelationName: "Device";
        ListRelations: never;
        Relations: {
            Device: {
                Shape: Device;
                Name: "Device";
                Nullable: false;
            };
        };
    };
    Component: {
        Name: "Component";
        Shape: Component;
        Include: Prisma.ComponentInclude;
        Select: Prisma.ComponentSelect;
        OrderBy: Prisma.ComponentOrderByWithRelationInput;
        WhereUnique: Prisma.ComponentWhereUniqueInput;
        Where: Prisma.ComponentWhereInput;
        Create: {};
        Update: {};
        RelationName: "Transactions" | "Device";
        ListRelations: "Transactions";
        Relations: {
            Transactions: {
                Shape: Transaction[];
                Name: "Transaction";
                Nullable: false;
            };
            Device: {
                Shape: Device;
                Name: "Device";
                Nullable: false;
            };
        };
    };
    ConnectionPolicy: {
        Name: "ConnectionPolicy";
        Shape: ConnectionPolicy;
        Include: Prisma.ConnectionPolicyInclude;
        Select: Prisma.ConnectionPolicySelect;
        OrderBy: Prisma.ConnectionPolicyOrderByWithRelationInput;
        WhereUnique: Prisma.ConnectionPolicyWhereUniqueInput;
        Where: Prisma.ConnectionPolicyWhereInput;
        Create: {};
        Update: {};
        RelationName: "Device" | "Certificate" | "CommunicationPolicy";
        ListRelations: never;
        Relations: {
            Device: {
                Shape: Device;
                Name: "Device";
                Nullable: false;
            };
            Certificate: {
                Shape: Certificate | null;
                Name: "Certificate";
                Nullable: true;
            };
            CommunicationPolicy: {
                Shape: CommunicationPolicy;
                Name: "CommunicationPolicy";
                Nullable: false;
            };
        };
    };
    AccessPolicy: {
        Name: "AccessPolicy";
        Shape: AccessPolicy;
        Include: Prisma.AccessPolicyInclude;
        Select: Prisma.AccessPolicySelect;
        OrderBy: Prisma.AccessPolicyOrderByWithRelationInput;
        WhereUnique: Prisma.AccessPolicyWhereUniqueInput;
        Where: Prisma.AccessPolicyWhereInput;
        Create: {};
        Update: {};
        RelationName: "Device";
        ListRelations: never;
        Relations: {
            Device: {
                Shape: Device;
                Name: "Device";
                Nullable: false;
            };
        };
    };
    Parameter: {
        Name: "Parameter";
        Shape: Parameter;
        Include: Prisma.ParameterInclude;
        Select: Prisma.ParameterSelect;
        OrderBy: Prisma.ParameterOrderByWithRelationInput;
        WhereUnique: Prisma.ParameterWhereUniqueInput;
        Where: Prisma.ParameterWhereInput;
        Create: {};
        Update: {};
        RelationName: "MessagingPolicies" | "ItemTypes" | "ItemConfigParameters" | "ActionTemplateParameters";
        ListRelations: "MessagingPolicies" | "ItemTypes" | "ItemConfigParameters" | "ActionTemplateParameters";
        Relations: {
            MessagingPolicies: {
                Shape: MessagingPolicy[];
                Name: "MessagingPolicy";
                Nullable: false;
            };
            ItemTypes: {
                Shape: ItemType[];
                Name: "ItemType";
                Nullable: false;
            };
            ItemConfigParameters: {
                Shape: ItemConfigParameter[];
                Name: "ItemConfigParameter";
                Nullable: false;
            };
            ActionTemplateParameters: {
                Shape: ActionTemplateParameter[];
                Name: "ActionTemplateParameter";
                Nullable: false;
            };
        };
    };
    Transaction: {
        Name: "Transaction";
        Shape: Transaction;
        Include: Prisma.TransactionInclude;
        Select: Prisma.TransactionSelect;
        OrderBy: Prisma.TransactionOrderByWithRelationInput;
        WhereUnique: Prisma.TransactionWhereUniqueInput;
        Where: Prisma.TransactionWhereInput;
        Create: {};
        Update: {};
        RelationName: "DeviceSessions" | "Action" | "Components" | "Device" | "MessagingPolicy";
        ListRelations: "DeviceSessions" | "Components";
        Relations: {
            DeviceSessions: {
                Shape: DeviceSession[];
                Name: "DeviceSession";
                Nullable: false;
            };
            Action: {
                Shape: Action | null;
                Name: "Action";
                Nullable: true;
            };
            Components: {
                Shape: Component[];
                Name: "Component";
                Nullable: false;
            };
            Device: {
                Shape: Device;
                Name: "Device";
                Nullable: false;
            };
            MessagingPolicy: {
                Shape: MessagingPolicy | null;
                Name: "MessagingPolicy";
                Nullable: true;
            };
        };
    };
    Action: {
        Name: "Action";
        Shape: Action;
        Include: Prisma.ActionInclude;
        Select: Prisma.ActionSelect;
        OrderBy: Prisma.ActionOrderByWithRelationInput;
        WhereUnique: Prisma.ActionWhereUniqueInput;
        Where: Prisma.ActionWhereInput;
        Create: {};
        Update: {};
        RelationName: "Devices" | "Transactions" | "Notifications" | "DeviceSessions";
        ListRelations: "Devices" | "Transactions" | "Notifications" | "DeviceSessions";
        Relations: {
            Devices: {
                Shape: Device[];
                Name: "Device";
                Nullable: false;
            };
            Transactions: {
                Shape: Transaction[];
                Name: "Transaction";
                Nullable: false;
            };
            Notifications: {
                Shape: Notification[];
                Name: "Notification";
                Nullable: false;
            };
            DeviceSessions: {
                Shape: DeviceSession[];
                Name: "DeviceSession";
                Nullable: false;
            };
        };
    };
    ActionTemplate: {
        Name: "ActionTemplate";
        Shape: ActionTemplate;
        Include: Prisma.ActionTemplateInclude;
        Select: Prisma.ActionTemplateSelect;
        OrderBy: Prisma.ActionTemplateOrderByWithRelationInput;
        WhereUnique: Prisma.ActionTemplateWhereUniqueInput;
        Where: Prisma.ActionTemplateWhereInput;
        Create: {};
        Update: {};
        RelationName: "ActionTemplateParameters" | "Item" | "MessagingPolicy";
        ListRelations: "ActionTemplateParameters";
        Relations: {
            ActionTemplateParameters: {
                Shape: ActionTemplateParameter[];
                Name: "ActionTemplateParameter";
                Nullable: false;
            };
            Item: {
                Shape: Item;
                Name: "Item";
                Nullable: false;
            };
            MessagingPolicy: {
                Shape: MessagingPolicy;
                Name: "MessagingPolicy";
                Nullable: false;
            };
        };
    };
    ActionTemplateParameter: {
        Name: "ActionTemplateParameter";
        Shape: ActionTemplateParameter;
        Include: Prisma.ActionTemplateParameterInclude;
        Select: Prisma.ActionTemplateParameterSelect;
        OrderBy: Prisma.ActionTemplateParameterOrderByWithRelationInput;
        WhereUnique: Prisma.ActionTemplateParameterWhereUniqueInput;
        Where: Prisma.ActionTemplateParameterWhereInput;
        Create: {};
        Update: {};
        RelationName: "Parameter" | "ActionTemplate";
        ListRelations: never;
        Relations: {
            Parameter: {
                Shape: Parameter;
                Name: "Parameter";
                Nullable: false;
            };
            ActionTemplate: {
                Shape: ActionTemplate;
                Name: "ActionTemplate";
                Nullable: false;
            };
        };
    };
    AlexaConfig: {
        Name: "AlexaConfig";
        Shape: AlexaConfig;
        Include: Prisma.AlexaConfigInclude;
        Select: Prisma.AlexaConfigSelect;
        OrderBy: Prisma.AlexaConfigOrderByWithRelationInput;
        WhereUnique: Prisma.AlexaConfigWhereUniqueInput;
        Where: Prisma.AlexaConfigWhereInput;
        Create: {};
        Update: {};
        RelationName: "Item";
        ListRelations: never;
        Relations: {
            Item: {
                Shape: Item;
                Name: "Item";
                Nullable: false;
            };
        };
    };
    GoogleConfig: {
        Name: "GoogleConfig";
        Shape: GoogleConfig;
        Include: Prisma.GoogleConfigInclude;
        Select: Prisma.GoogleConfigSelect;
        OrderBy: Prisma.GoogleConfigOrderByWithRelationInput;
        WhereUnique: Prisma.GoogleConfigWhereUniqueInput;
        Where: Prisma.GoogleConfigWhereInput;
        Create: {};
        Update: {};
        RelationName: "Item";
        ListRelations: never;
        Relations: {
            Item: {
                Shape: Item;
                Name: "Item";
                Nullable: false;
            };
        };
    };
    HomekitConfig: {
        Name: "HomekitConfig";
        Shape: HomekitConfig;
        Include: Prisma.HomekitConfigInclude;
        Select: Prisma.HomekitConfigSelect;
        OrderBy: Prisma.HomekitConfigOrderByWithRelationInput;
        WhereUnique: Prisma.HomekitConfigWhereUniqueInput;
        Where: Prisma.HomekitConfigWhereInput;
        Create: {};
        Update: {};
        RelationName: "Item";
        ListRelations: never;
        Relations: {
            Item: {
                Shape: Item;
                Name: "Item";
                Nullable: false;
            };
        };
    };
    Certificate: {
        Name: "Certificate";
        Shape: Certificate;
        Include: Prisma.CertificateInclude;
        Select: Prisma.CertificateSelect;
        OrderBy: Prisma.CertificateOrderByWithRelationInput;
        WhereUnique: Prisma.CertificateWhereUniqueInput;
        Where: Prisma.CertificateWhereInput;
        Create: {};
        Update: {};
        RelationName: "ConnectionPolicy";
        ListRelations: never;
        Relations: {
            ConnectionPolicy: {
                Shape: ConnectionPolicy;
                Name: "ConnectionPolicy";
                Nullable: false;
            };
        };
    };
    CommunicationPolicy: {
        Name: "CommunicationPolicy";
        Shape: CommunicationPolicy;
        Include: Prisma.CommunicationPolicyInclude;
        Select: Prisma.CommunicationPolicySelect;
        OrderBy: Prisma.CommunicationPolicyOrderByWithRelationInput;
        WhereUnique: Prisma.CommunicationPolicyWhereUniqueInput;
        Where: Prisma.CommunicationPolicyWhereInput;
        Create: {};
        Update: {};
        RelationName: "Gateways" | "Messages" | "ConnectionPolicies" | "Items" | "ItemType";
        ListRelations: "Gateways" | "Messages" | "ConnectionPolicies" | "Items";
        Relations: {
            Gateways: {
                Shape: Gateway[];
                Name: "Gateway";
                Nullable: false;
            };
            Messages: {
                Shape: MessagingPolicy[];
                Name: "MessagingPolicy";
                Nullable: false;
            };
            ConnectionPolicies: {
                Shape: ConnectionPolicy[];
                Name: "ConnectionPolicy";
                Nullable: false;
            };
            Items: {
                Shape: Item[];
                Name: "Item";
                Nullable: false;
            };
            ItemType: {
                Shape: ItemType;
                Name: "ItemType";
                Nullable: false;
            };
        };
    };
    MessagingPolicy: {
        Name: "MessagingPolicy";
        Shape: MessagingPolicy;
        Include: Prisma.MessagingPolicyInclude;
        Select: Prisma.MessagingPolicySelect;
        OrderBy: Prisma.MessagingPolicyOrderByWithRelationInput;
        WhereUnique: Prisma.MessagingPolicyWhereUniqueInput;
        Where: Prisma.MessagingPolicyWhereInput;
        Create: {};
        Update: {};
        RelationName: "CommunicationPolicy" | "Parameters" | "Transactions" | "ActionTemplates";
        ListRelations: "Parameters" | "Transactions" | "ActionTemplates";
        Relations: {
            CommunicationPolicy: {
                Shape: CommunicationPolicy;
                Name: "CommunicationPolicy";
                Nullable: false;
            };
            Parameters: {
                Shape: Parameter[];
                Name: "Parameter";
                Nullable: false;
            };
            Transactions: {
                Shape: Transaction[];
                Name: "Transaction";
                Nullable: false;
            };
            ActionTemplates: {
                Shape: ActionTemplate[];
                Name: "ActionTemplate";
                Nullable: false;
            };
        };
    };
    Notification: {
        Name: "Notification";
        Shape: Notification;
        Include: Prisma.NotificationInclude;
        Select: Prisma.NotificationSelect;
        OrderBy: Prisma.NotificationOrderByWithRelationInput;
        WhereUnique: Prisma.NotificationWhereUniqueInput;
        Where: Prisma.NotificationWhereInput;
        Create: {};
        Update: {};
        RelationName: "Action" | "Reciepts";
        ListRelations: "Reciepts";
        Relations: {
            Action: {
                Shape: Action | null;
                Name: "Action";
                Nullable: true;
            };
            Reciepts: {
                Shape: Reciept[];
                Name: "Reciept";
                Nullable: false;
            };
        };
    };
    Reciept: {
        Name: "Reciept";
        Shape: Reciept;
        Include: Prisma.RecieptInclude;
        Select: Prisma.RecieptSelect;
        OrderBy: Prisma.RecieptOrderByWithRelationInput;
        WhereUnique: Prisma.RecieptWhereUniqueInput;
        Where: Prisma.RecieptWhereInput;
        Create: {};
        Update: {};
        RelationName: "Notification";
        ListRelations: never;
        Relations: {
            Notification: {
                Shape: Notification;
                Name: "Notification";
                Nullable: false;
            };
        };
    };
    Silhouette: {
        Name: "Silhouette";
        Shape: Silhouette;
        Include: never;
        Select: Prisma.SilhouetteSelect;
        OrderBy: Prisma.SilhouetteOrderByWithRelationInput;
        WhereUnique: Prisma.SilhouetteWhereUniqueInput;
        Where: Prisma.SilhouetteWhereInput;
        Create: {};
        Update: {};
        RelationName: never;
        ListRelations: never;
        Relations: {};
    };
    ActivityLog: {
        Name: "ActivityLog";
        Shape: ActivityLog;
        Include: Prisma.ActivityLogInclude;
        Select: Prisma.ActivityLogSelect;
        OrderBy: Prisma.ActivityLogOrderByWithRelationInput;
        WhereUnique: Prisma.ActivityLogWhereUniqueInput;
        Where: Prisma.ActivityLogWhereInput;
        Create: {};
        Update: {};
        RelationName: "HistoricActivityLogs" | "SessionActivityLogs" | "HighlightedActivities";
        ListRelations: "HistoricActivityLogs" | "SessionActivityLogs" | "HighlightedActivities";
        Relations: {
            HistoricActivityLogs: {
                Shape: InteractionLog[];
                Name: "InteractionLog";
                Nullable: false;
            };
            SessionActivityLogs: {
                Shape: InteractionLog[];
                Name: "InteractionLog";
                Nullable: false;
            };
            HighlightedActivities: {
                Shape: InteractionLog[];
                Name: "InteractionLog";
                Nullable: false;
            };
        };
    };
    ViewLog: {
        Name: "ViewLog";
        Shape: ViewLog;
        Include: Prisma.ViewLogInclude;
        Select: Prisma.ViewLogSelect;
        OrderBy: Prisma.ViewLogOrderByWithRelationInput;
        WhereUnique: Prisma.ViewLogWhereUniqueInput;
        Where: Prisma.ViewLogWhereInput;
        Create: {};
        Update: {};
        RelationName: "HistoricViewLogs" | "SessionViewLogs" | "HighlightedViews";
        ListRelations: "HistoricViewLogs" | "SessionViewLogs" | "HighlightedViews";
        Relations: {
            HistoricViewLogs: {
                Shape: InteractionLog[];
                Name: "InteractionLog";
                Nullable: false;
            };
            SessionViewLogs: {
                Shape: InteractionLog[];
                Name: "InteractionLog";
                Nullable: false;
            };
            HighlightedViews: {
                Shape: InteractionLog[];
                Name: "InteractionLog";
                Nullable: false;
            };
        };
    };
    InteractionLog: {
        Name: "InteractionLog";
        Shape: InteractionLog;
        Include: Prisma.InteractionLogInclude;
        Select: Prisma.InteractionLogSelect;
        OrderBy: Prisma.InteractionLogOrderByWithRelationInput;
        WhereUnique: Prisma.InteractionLogWhereUniqueInput;
        Where: Prisma.InteractionLogWhereInput;
        Create: {};
        Update: {};
        RelationName: "HistoricViewLog" | "SessionViewLog" | "HighlightedViewLog" | "HistoricActivityLog" | "SessionActivityLog" | "HighlightedActivityLog" | "Device";
        ListRelations: never;
        Relations: {
            HistoricViewLog: {
                Shape: ViewLog | null;
                Name: "ViewLog";
                Nullable: true;
            };
            SessionViewLog: {
                Shape: ViewLog | null;
                Name: "ViewLog";
                Nullable: true;
            };
            HighlightedViewLog: {
                Shape: ViewLog | null;
                Name: "ViewLog";
                Nullable: true;
            };
            HistoricActivityLog: {
                Shape: ActivityLog | null;
                Name: "ActivityLog";
                Nullable: true;
            };
            SessionActivityLog: {
                Shape: ActivityLog | null;
                Name: "ActivityLog";
                Nullable: true;
            };
            HighlightedActivityLog: {
                Shape: ActivityLog | null;
                Name: "ActivityLog";
                Nullable: true;
            };
            Device: {
                Shape: Device;
                Name: "Device";
                Nullable: false;
            };
        };
    };
    Dashboard: {
        Name: "Dashboard";
        Shape: Dashboard;
        Include: Prisma.DashboardInclude;
        Select: Prisma.DashboardSelect;
        OrderBy: Prisma.DashboardOrderByWithRelationInput;
        WhereUnique: Prisma.DashboardWhereUniqueInput;
        Where: Prisma.DashboardWhereInput;
        Create: {};
        Update: {};
        RelationName: "Analytics" | "Item" | "Device";
        ListRelations: "Analytics";
        Relations: {
            Analytics: {
                Shape: Analytic[];
                Name: "Analytic";
                Nullable: false;
            };
            Item: {
                Shape: Item;
                Name: "Item";
                Nullable: false;
            };
            Device: {
                Shape: Device;
                Name: "Device";
                Nullable: false;
            };
        };
    };
    Analytic: {
        Name: "Analytic";
        Shape: Analytic;
        Include: Prisma.AnalyticInclude;
        Select: Prisma.AnalyticSelect;
        OrderBy: Prisma.AnalyticOrderByWithRelationInput;
        WhereUnique: Prisma.AnalyticWhereUniqueInput;
        Where: Prisma.AnalyticWhereInput;
        Create: {};
        Update: {};
        RelationName: "Dashboard" | "Queries";
        ListRelations: "Queries";
        Relations: {
            Dashboard: {
                Shape: Dashboard | null;
                Name: "Dashboard";
                Nullable: true;
            };
            Queries: {
                Shape: Queries[];
                Name: "Queries";
                Nullable: false;
            };
        };
    };
    Queries: {
        Name: "Queries";
        Shape: Queries;
        Include: Prisma.QueriesInclude;
        Select: Prisma.QueriesSelect;
        OrderBy: Prisma.QueriesOrderByWithRelationInput;
        WhereUnique: Prisma.QueriesWhereUniqueInput;
        Where: Prisma.QueriesWhereInput;
        Create: {};
        Update: {};
        RelationName: "Analytic";
        ListRelations: never;
        Relations: {
            Analytic: {
                Shape: Analytic | null;
                Name: "Analytic";
                Nullable: true;
            };
        };
    };
    Revision: {
        Name: "Revision";
        Shape: Revision;
        Include: never;
        Select: Prisma.RevisionSelect;
        OrderBy: Prisma.RevisionOrderByWithRelationInput;
        WhereUnique: Prisma.RevisionWhereUniqueInput;
        Where: Prisma.RevisionWhereInput;
        Create: {};
        Update: {};
        RelationName: never;
        ListRelations: never;
        Relations: {};
    };
    DeviceSession: {
        Name: "DeviceSession";
        Shape: DeviceSession;
        Include: Prisma.DeviceSessionInclude;
        Select: Prisma.DeviceSessionSelect;
        OrderBy: Prisma.DeviceSessionOrderByWithRelationInput;
        WhereUnique: Prisma.DeviceSessionWhereUniqueInput;
        Where: Prisma.DeviceSessionWhereInput;
        Create: {};
        Update: {};
        RelationName: "DeviceSessionConfig" | "Device" | "ActiveAction" | "Transactions";
        ListRelations: "Transactions";
        Relations: {
            DeviceSessionConfig: {
                Shape: DeviceSessionConfig;
                Name: "DeviceSessionConfig";
                Nullable: false;
            };
            Device: {
                Shape: Device;
                Name: "Device";
                Nullable: false;
            };
            ActiveAction: {
                Shape: Action;
                Name: "Action";
                Nullable: false;
            };
            Transactions: {
                Shape: Transaction[];
                Name: "Transaction";
                Nullable: false;
            };
        };
    };
    DeviceSessionConfig: {
        Name: "DeviceSessionConfig";
        Shape: DeviceSessionConfig;
        Include: Prisma.DeviceSessionConfigInclude;
        Select: Prisma.DeviceSessionConfigSelect;
        OrderBy: Prisma.DeviceSessionConfigOrderByWithRelationInput;
        WhereUnique: Prisma.DeviceSessionConfigWhereUniqueInput;
        Where: Prisma.DeviceSessionConfigWhereInput;
        Create: {};
        Update: {};
        RelationName: "DeviceSessions";
        ListRelations: "DeviceSessions";
        Relations: {
            DeviceSessions: {
                Shape: DeviceSession[];
                Name: "DeviceSession";
                Nullable: false;
            };
        };
    };
    Gateway: {
        Name: "Gateway";
        Shape: Gateway;
        Include: Prisma.GatewayInclude;
        Select: Prisma.GatewaySelect;
        OrderBy: Prisma.GatewayOrderByWithRelationInput;
        WhereUnique: Prisma.GatewayWhereUniqueInput;
        Where: Prisma.GatewayWhereInput;
        Create: {};
        Update: {};
        RelationName: "Items" | "CommunicationPolicy";
        ListRelations: "Items";
        Relations: {
            Items: {
                Shape: Item[];
                Name: "Item";
                Nullable: false;
            };
            CommunicationPolicy: {
                Shape: CommunicationPolicy;
                Name: "CommunicationPolicy";
                Nullable: false;
            };
        };
    };
}
