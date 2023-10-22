import type { Prisma, Item, ItemType, ItemMetadata, ItemConfiguration, Device, Asset, ConnectionPolicy, AccessPolicy, Parameter, Transaction, Action, Certificate, Connection, CommunicationPolicy, MessagingPolicy, Notification, Reciept, Silhouette, ActivityLog, ViewLog, InteractionLog, PricingPolicy } from "../generated/mongoClient";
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
        RelationName: "Asset" | "Device" | "ItemType" | "ItemConfiguration" | "ItemMetadata" | "CommunicationPolicy";
        ListRelations: "Asset" | "Device";
        Relations: {
            Asset: {
                Shape: Asset[];
                Name: "Asset";
            };
            Device: {
                Shape: Device[];
                Name: "Device";
            };
            ItemType: {
                Shape: ItemType;
                Name: "ItemType";
            };
            ItemConfiguration: {
                Shape: ItemConfiguration | null;
                Name: "ItemConfiguration";
            };
            ItemMetadata: {
                Shape: ItemMetadata | null;
                Name: "ItemMetadata";
            };
            CommunicationPolicy: {
                Shape: CommunicationPolicy | null;
                Name: "CommunicationPolicy";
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
        RelationName: "Item";
        ListRelations: "Item";
        Relations: {
            Item: {
                Shape: Item[];
                Name: "Item";
            };
        };
    };
    ItemMetadata: {
        Name: "ItemMetadata";
        Shape: ItemMetadata;
        Include: Prisma.ItemMetadataInclude;
        Select: Prisma.ItemMetadataSelect;
        OrderBy: Prisma.ItemMetadataOrderByWithRelationInput;
        WhereUnique: Prisma.ItemMetadataWhereUniqueInput;
        Where: Prisma.ItemMetadataWhereInput;
        Create: {};
        Update: {};
        RelationName: "Item";
        ListRelations: never;
        Relations: {
            Item: {
                Shape: Item | null;
                Name: "Item";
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
        RelationName: "Item" | "Parameter";
        ListRelations: never;
        Relations: {
            Item: {
                Shape: Item | null;
                Name: "Item";
            };
            Parameter: {
                Shape: Parameter | null;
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
        RelationName: "Item" | "Asset" | "ConnectionPolicy" | "ConnectionHistory" | "AccessPolicy" | "PricingPolicy" | "InteractionLog";
        ListRelations: "ConnectionHistory" | "AccessPolicy" | "InteractionLog";
        Relations: {
            Item: {
                Shape: Item;
                Name: "Item";
            };
            Asset: {
                Shape: Asset;
                Name: "Asset";
            };
            ConnectionPolicy: {
                Shape: ConnectionPolicy | null;
                Name: "ConnectionPolicy";
            };
            ConnectionHistory: {
                Shape: Connection[];
                Name: "Connection";
            };
            AccessPolicy: {
                Shape: AccessPolicy[];
                Name: "AccessPolicy";
            };
            PricingPolicy: {
                Shape: PricingPolicy | null;
                Name: "PricingPolicy";
            };
            InteractionLog: {
                Shape: InteractionLog[];
                Name: "InteractionLog";
            };
        };
    };
    Asset: {
        Name: "Asset";
        Shape: Asset;
        Include: Prisma.AssetInclude;
        Select: Prisma.AssetSelect;
        OrderBy: Prisma.AssetOrderByWithRelationInput;
        WhereUnique: Prisma.AssetWhereUniqueInput;
        Where: Prisma.AssetWhereInput;
        Create: {};
        Update: {};
        RelationName: "Item" | "Device";
        ListRelations: never;
        Relations: {
            Item: {
                Shape: Item | null;
                Name: "Item";
            };
            Device: {
                Shape: Device | null;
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
                Shape: Device | null;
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
        RelationName: "ItemConfiguration" | "MessagingPolicy";
        ListRelations: "ItemConfiguration" | "MessagingPolicy";
        Relations: {
            ItemConfiguration: {
                Shape: ItemConfiguration[];
                Name: "ItemConfiguration";
            };
            MessagingPolicy: {
                Shape: MessagingPolicy[];
                Name: "MessagingPolicy";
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
        RelationName: "MessagingPolicy";
        ListRelations: never;
        Relations: {
            MessagingPolicy: {
                Shape: MessagingPolicy;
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
        RelationName: "Connection" | "Notification";
        ListRelations: "Connection" | "Notification";
        Relations: {
            Connection: {
                Shape: Connection[];
                Name: "Connection";
            };
            Notification: {
                Shape: Notification[];
                Name: "Notification";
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
        RelationName: "Connectionpolicy";
        ListRelations: "Connectionpolicy";
        Relations: {
            Connectionpolicy: {
                Shape: ConnectionPolicy[];
                Name: "ConnectionPolicy";
            };
        };
    };
    Connection: {
        Name: "Connection";
        Shape: Connection;
        Include: Prisma.ConnectionInclude;
        Select: Prisma.ConnectionSelect;
        OrderBy: Prisma.ConnectionOrderByWithRelationInput;
        WhereUnique: Prisma.ConnectionWhereUniqueInput;
        Where: Prisma.ConnectionWhereInput;
        Create: {};
        Update: {};
        RelationName: "Device" | "Action";
        ListRelations: never;
        Relations: {
            Device: {
                Shape: Device;
                Name: "Device";
            };
            Action: {
                Shape: Action | null;
                Name: "Action";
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
        RelationName: "BootMessage" | "StatusValidateMessage" | "TerminateMessage" | "ConnectionPolicy" | "Item";
        ListRelations: "ConnectionPolicy" | "Item";
        Relations: {
            BootMessage: {
                Shape: MessagingPolicy | null;
                Name: "MessagingPolicy";
            };
            StatusValidateMessage: {
                Shape: MessagingPolicy | null;
                Name: "MessagingPolicy";
            };
            TerminateMessage: {
                Shape: MessagingPolicy | null;
                Name: "MessagingPolicy";
            };
            ConnectionPolicy: {
                Shape: ConnectionPolicy[];
                Name: "ConnectionPolicy";
            };
            Item: {
                Shape: Item[];
                Name: "Item";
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
        RelationName: "Parameter" | "BootMessage" | "StatusValidateMessage" | "TerminateMessage" | "Transaction";
        ListRelations: "BootMessage" | "StatusValidateMessage" | "TerminateMessage" | "Transaction";
        Relations: {
            Parameter: {
                Shape: Parameter | null;
                Name: "Parameter";
            };
            BootMessage: {
                Shape: CommunicationPolicy[];
                Name: "CommunicationPolicy";
            };
            StatusValidateMessage: {
                Shape: CommunicationPolicy[];
                Name: "CommunicationPolicy";
            };
            TerminateMessage: {
                Shape: CommunicationPolicy[];
                Name: "CommunicationPolicy";
            };
            Transaction: {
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
        RelationName: "Action" | "Reciept";
        ListRelations: "Reciept";
        Relations: {
            Action: {
                Shape: Action | null;
                Name: "Action";
            };
            Reciept: {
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
        RelationName: "HistoricActivityLog" | "SessionActivityLog" | "HighlightedActivity";
        ListRelations: "HistoricActivityLog" | "SessionActivityLog" | "HighlightedActivity";
        Relations: {
            HistoricActivityLog: {
                Shape: InteractionLog[];
                Name: "InteractionLog";
            };
            SessionActivityLog: {
                Shape: InteractionLog[];
                Name: "InteractionLog";
            };
            HighlightedActivity: {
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
        RelationName: "HistoricViewLog" | "SessionViewLog" | "HighlightedView";
        ListRelations: "HistoricViewLog" | "SessionViewLog" | "HighlightedView";
        Relations: {
            HistoricViewLog: {
                Shape: InteractionLog[];
                Name: "InteractionLog";
            };
            SessionViewLog: {
                Shape: InteractionLog[];
                Name: "InteractionLog";
            };
            HighlightedView: {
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
    PricingPolicy: {
        Name: "PricingPolicy";
        Shape: PricingPolicy;
        Include: Prisma.PricingPolicyInclude;
        Select: Prisma.PricingPolicySelect;
        OrderBy: Prisma.PricingPolicyOrderByWithRelationInput;
        WhereUnique: Prisma.PricingPolicyWhereUniqueInput;
        Where: Prisma.PricingPolicyWhereInput;
        Create: {};
        Update: {};
        RelationName: "Device";
        ListRelations: "Device";
        Relations: {
            Device: {
                Shape: Device[];
                Name: "Device";
            };
        };
    };
}
