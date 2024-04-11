import type { Prisma, Item, ItemType, ItemConfiguration, ItemConfigParameter, Device, Component, ConnectionPolicy, AccessPolicy, Parameter, Transaction, Action, Certificate, CommunicationPolicy, MessagingPolicy, Notification, Reciept, Silhouette, ActivityLog, ViewLog, InteractionLog, Dashboard, Analytic, Queries, Revision, Session, SessionConfig, Gateway } from "../generated/mongoClient";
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
        RelationName: "Devices" | "Dashboards" | "ItemConfiguration" | "ItemType" | "CommunicationPolicy" | "Gateway";
        ListRelations: "Devices" | "Dashboards";
        Relations: {
            Devices: {
                Shape: Device[];
                Name: "Device";
            };
            Dashboards: {
                Shape: Dashboard[];
                Name: "Dashboard";
            };
            ItemConfiguration: {
                Shape: ItemConfiguration | null;
                Name: "ItemConfiguration";
            };
            ItemType: {
                Shape: ItemType;
                Name: "ItemType";
            };
            CommunicationPolicy: {
                Shape: CommunicationPolicy;
                Name: "CommunicationPolicy";
            };
            Gateway: {
                Shape: Gateway | null;
                Name: "Gateway";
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
            };
            Items: {
                Shape: Item[];
                Name: "Item";
            };
            CommunicationPolicies: {
                Shape: CommunicationPolicy[];
                Name: "CommunicationPolicy";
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
            };
            Item: {
                Shape: Item;
                Name: "Item";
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
            };
            Parameter: {
                Shape: Parameter;
                Name: "Parameter";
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
        RelationName: "Item" | "Components" | "ConnectionPolicy" | "AccessPolicy" | "InteractionLogs" | "Dashboards" | "Sessions" | "Transactions" | "Actions";
        ListRelations: "Components" | "InteractionLogs" | "Dashboards" | "Sessions" | "Transactions" | "Actions";
        Relations: {
            Item: {
                Shape: Item;
                Name: "Item";
            };
            Components: {
                Shape: Component[];
                Name: "Component";
            };
            ConnectionPolicy: {
                Shape: ConnectionPolicy | null;
                Name: "ConnectionPolicy";
            };
            AccessPolicy: {
                Shape: AccessPolicy | null;
                Name: "AccessPolicy";
            };
            InteractionLogs: {
                Shape: InteractionLog[];
                Name: "InteractionLog";
            };
            Dashboards: {
                Shape: Dashboard[];
                Name: "Dashboard";
            };
            Sessions: {
                Shape: Session[];
                Name: "Session";
            };
            Transactions: {
                Shape: Transaction[];
                Name: "Transaction";
            };
            Actions: {
                Shape: Action[];
                Name: "Action";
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
            };
            Device: {
                Shape: Device;
                Name: "Device";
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
            };
            Certificate: {
                Shape: Certificate | null;
                Name: "Certificate";
            };
            CommunicationPolicy: {
                Shape: CommunicationPolicy;
                Name: "CommunicationPolicy";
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
        RelationName: "MessagingPolicies" | "ItemTypes" | "ItemConfigParameters";
        ListRelations: "MessagingPolicies" | "ItemTypes" | "ItemConfigParameters";
        Relations: {
            MessagingPolicies: {
                Shape: MessagingPolicy[];
                Name: "MessagingPolicy";
            };
            ItemTypes: {
                Shape: ItemType[];
                Name: "ItemType";
            };
            ItemConfigParameters: {
                Shape: ItemConfigParameter[];
                Name: "ItemConfigParameter";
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
        RelationName: "Sessions" | "Action" | "Components" | "Device" | "MessagingPolicy";
        ListRelations: "Sessions" | "Components";
        Relations: {
            Sessions: {
                Shape: Session[];
                Name: "Session";
            };
            Action: {
                Shape: Action | null;
                Name: "Action";
            };
            Components: {
                Shape: Component[];
                Name: "Component";
            };
            Device: {
                Shape: Device;
                Name: "Device";
            };
            MessagingPolicy: {
                Shape: MessagingPolicy | null;
                Name: "MessagingPolicy";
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
        RelationName: "Devices" | "Transactions" | "Notifications" | "Sessions";
        ListRelations: "Devices" | "Transactions" | "Notifications" | "Sessions";
        Relations: {
            Devices: {
                Shape: Device[];
                Name: "Device";
            };
            Transactions: {
                Shape: Transaction[];
                Name: "Transaction";
            };
            Notifications: {
                Shape: Notification[];
                Name: "Notification";
            };
            Sessions: {
                Shape: Session[];
                Name: "Session";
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
            };
            Messages: {
                Shape: MessagingPolicy[];
                Name: "MessagingPolicy";
            };
            ConnectionPolicies: {
                Shape: ConnectionPolicy[];
                Name: "ConnectionPolicy";
            };
            Items: {
                Shape: Item[];
                Name: "Item";
            };
            ItemType: {
                Shape: ItemType;
                Name: "ItemType";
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
        RelationName: "CommunicationPolicy" | "Parameters" | "Transactions";
        ListRelations: "Parameters" | "Transactions";
        Relations: {
            CommunicationPolicy: {
                Shape: CommunicationPolicy;
                Name: "CommunicationPolicy";
            };
            Parameters: {
                Shape: Parameter[];
                Name: "Parameter";
            };
            Transactions: {
                Shape: Transaction[];
                Name: "Transaction";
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
            };
            Reciepts: {
                Shape: Reciept[];
                Name: "Reciept";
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
            };
            SessionActivityLogs: {
                Shape: InteractionLog[];
                Name: "InteractionLog";
            };
            HighlightedActivities: {
                Shape: InteractionLog[];
                Name: "InteractionLog";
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
            };
            SessionViewLogs: {
                Shape: InteractionLog[];
                Name: "InteractionLog";
            };
            HighlightedViews: {
                Shape: InteractionLog[];
                Name: "InteractionLog";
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
            };
            SessionViewLog: {
                Shape: ViewLog | null;
                Name: "ViewLog";
            };
            HighlightedViewLog: {
                Shape: ViewLog | null;
                Name: "ViewLog";
            };
            HistoricActivityLog: {
                Shape: ActivityLog | null;
                Name: "ActivityLog";
            };
            SessionActivityLog: {
                Shape: ActivityLog | null;
                Name: "ActivityLog";
            };
            HighlightedActivityLog: {
                Shape: ActivityLog | null;
                Name: "ActivityLog";
            };
            Device: {
                Shape: Device;
                Name: "Device";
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
            };
            Item: {
                Shape: Item;
                Name: "Item";
            };
            Device: {
                Shape: Device;
                Name: "Device";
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
            };
            Queries: {
                Shape: Queries[];
                Name: "Queries";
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
    Session: {
        Name: "Session";
        Shape: Session;
        Include: Prisma.SessionInclude;
        Select: Prisma.SessionSelect;
        OrderBy: Prisma.SessionOrderByWithRelationInput;
        WhereUnique: Prisma.SessionWhereUniqueInput;
        Where: Prisma.SessionWhereInput;
        Create: {};
        Update: {};
        RelationName: "SessionConfig" | "Device" | "ActiveAction" | "Transactions";
        ListRelations: "Transactions";
        Relations: {
            SessionConfig: {
                Shape: SessionConfig;
                Name: "SessionConfig";
            };
            Device: {
                Shape: Device;
                Name: "Device";
            };
            ActiveAction: {
                Shape: Action;
                Name: "Action";
            };
            Transactions: {
                Shape: Transaction[];
                Name: "Transaction";
            };
        };
    };
    SessionConfig: {
        Name: "SessionConfig";
        Shape: SessionConfig;
        Include: Prisma.SessionConfigInclude;
        Select: Prisma.SessionConfigSelect;
        OrderBy: Prisma.SessionConfigOrderByWithRelationInput;
        WhereUnique: Prisma.SessionConfigWhereUniqueInput;
        Where: Prisma.SessionConfigWhereInput;
        Create: {};
        Update: {};
        RelationName: "Sessions";
        ListRelations: "Sessions";
        Relations: {
            Sessions: {
                Shape: Session[];
                Name: "Session";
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
            };
            CommunicationPolicy: {
                Shape: CommunicationPolicy;
                Name: "CommunicationPolicy";
            };
        };
    };
}
