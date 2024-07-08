import type { Prisma, Organization, CoreApplication, Node, Cluster, Application, VendorAuthToken, Vendor, Account, PaymentTransaction, UserSession, VerificationToken, User, ApplicationAccessContext, AccessContext, Role, Document, ProjectType, Project, SpaceType, Space, SegmentType, Segment, Scene, Routine, Trigger, AutomationLog, Cycle, Schedule, EventType, Event, ActionSequence, Condition, Address, Location, ServiceReport, Ticket, ServiceLog, MaintenanceReport, PricingPolicy } from "../generated/postgresClient";
export default interface PrismaTypes {
    Organization: {
        Name: "Organization";
        Shape: Organization;
        Include: Prisma.OrganizationInclude;
        Select: Prisma.OrganizationSelect;
        OrderBy: Prisma.OrganizationOrderByWithRelationInput;
        WhereUnique: Prisma.OrganizationWhereUniqueInput;
        Where: Prisma.OrganizationWhereInput;
        Create: {};
        Update: {};
        RelationName: "CoreApplications";
        ListRelations: "CoreApplications";
        Relations: {
            CoreApplications: {
                Shape: CoreApplication[];
                Name: "CoreApplication";
                Nullable: false;
            };
        };
    };
    CoreApplication: {
        Name: "CoreApplication";
        Shape: CoreApplication;
        Include: Prisma.CoreApplicationInclude;
        Select: Prisma.CoreApplicationSelect;
        OrderBy: Prisma.CoreApplicationOrderByWithRelationInput;
        WhereUnique: Prisma.CoreApplicationWhereUniqueInput;
        Where: Prisma.CoreApplicationWhereInput;
        Create: {};
        Update: {};
        RelationName: "Nodes" | "Organization";
        ListRelations: "Nodes";
        Relations: {
            Nodes: {
                Shape: Node[];
                Name: "Node";
                Nullable: false;
            };
            Organization: {
                Shape: Organization;
                Name: "Organization";
                Nullable: false;
            };
        };
    };
    Node: {
        Name: "Node";
        Shape: Node;
        Include: Prisma.NodeInclude;
        Select: Prisma.NodeSelect;
        OrderBy: Prisma.NodeOrderByWithRelationInput;
        WhereUnique: Prisma.NodeWhereUniqueInput;
        Where: Prisma.NodeWhereInput;
        Create: {};
        Update: {};
        RelationName: "CoreApplication";
        ListRelations: never;
        Relations: {
            CoreApplication: {
                Shape: CoreApplication;
                Name: "CoreApplication";
                Nullable: false;
            };
        };
    };
    Cluster: {
        Name: "Cluster";
        Shape: Cluster;
        Include: Prisma.ClusterInclude;
        Select: Prisma.ClusterSelect;
        OrderBy: Prisma.ClusterOrderByWithRelationInput;
        WhereUnique: Prisma.ClusterWhereUniqueInput;
        Where: Prisma.ClusterWhereInput;
        Create: {};
        Update: {};
        RelationName: "Accounts" | "Projects" | "Vendors" | "AccessContext" | "Roles" | "ProjectTypes" | "Applications";
        ListRelations: "Accounts" | "Projects" | "Vendors" | "AccessContext" | "Roles" | "ProjectTypes" | "Applications";
        Relations: {
            Accounts: {
                Shape: Account[];
                Name: "Account";
                Nullable: false;
            };
            Projects: {
                Shape: Project[];
                Name: "Project";
                Nullable: false;
            };
            Vendors: {
                Shape: Vendor[];
                Name: "Vendor";
                Nullable: false;
            };
            AccessContext: {
                Shape: AccessContext[];
                Name: "AccessContext";
                Nullable: false;
            };
            Roles: {
                Shape: Role[];
                Name: "Role";
                Nullable: false;
            };
            ProjectTypes: {
                Shape: ProjectType[];
                Name: "ProjectType";
                Nullable: false;
            };
            Applications: {
                Shape: Application[];
                Name: "Application";
                Nullable: false;
            };
        };
    };
    Application: {
        Name: "Application";
        Shape: Application;
        Include: Prisma.ApplicationInclude;
        Select: Prisma.ApplicationSelect;
        OrderBy: Prisma.ApplicationOrderByWithRelationInput;
        WhereUnique: Prisma.ApplicationWhereUniqueInput;
        Where: Prisma.ApplicationWhereInput;
        Create: {};
        Update: {};
        RelationName: "AccessContext" | "Cluster";
        ListRelations: never;
        Relations: {
            AccessContext: {
                Shape: AccessContext;
                Name: "AccessContext";
                Nullable: false;
            };
            Cluster: {
                Shape: Cluster;
                Name: "Cluster";
                Nullable: false;
            };
        };
    };
    VendorAuthToken: {
        Name: "VendorAuthToken";
        Shape: VendorAuthToken;
        Include: Prisma.VendorAuthTokenInclude;
        Select: Prisma.VendorAuthTokenSelect;
        OrderBy: Prisma.VendorAuthTokenOrderByWithRelationInput;
        WhereUnique: Prisma.VendorAuthTokenWhereUniqueInput;
        Where: Prisma.VendorAuthTokenWhereInput;
        Create: {};
        Update: {};
        RelationName: "Vendor";
        ListRelations: never;
        Relations: {
            Vendor: {
                Shape: Vendor;
                Name: "Vendor";
                Nullable: false;
            };
        };
    };
    Vendor: {
        Name: "Vendor";
        Shape: Vendor;
        Include: Prisma.VendorInclude;
        Select: Prisma.VendorSelect;
        OrderBy: Prisma.VendorOrderByWithRelationInput;
        WhereUnique: Prisma.VendorWhereUniqueInput;
        Where: Prisma.VendorWhereInput;
        Create: {};
        Update: {};
        RelationName: "Cluster" | "VendorAuthToken";
        ListRelations: never;
        Relations: {
            Cluster: {
                Shape: Cluster;
                Name: "Cluster";
                Nullable: false;
            };
            VendorAuthToken: {
                Shape: VendorAuthToken | null;
                Name: "VendorAuthToken";
                Nullable: true;
            };
        };
    };
    Account: {
        Name: "Account";
        Shape: Account;
        Include: Prisma.AccountInclude;
        Select: Prisma.AccountSelect;
        OrderBy: Prisma.AccountOrderByWithRelationInput;
        WhereUnique: Prisma.AccountWhereUniqueInput;
        Where: Prisma.AccountWhereInput;
        Create: {};
        Update: {};
        RelationName: "Clusters" | "User" | "ApplicationAccessContext" | "Projects" | "transactionHistory";
        ListRelations: "Clusters" | "Projects" | "transactionHistory";
        Relations: {
            Clusters: {
                Shape: Cluster[];
                Name: "Cluster";
                Nullable: false;
            };
            User: {
                Shape: User;
                Name: "User";
                Nullable: false;
            };
            ApplicationAccessContext: {
                Shape: ApplicationAccessContext;
                Name: "ApplicationAccessContext";
                Nullable: false;
            };
            Projects: {
                Shape: Project[];
                Name: "Project";
                Nullable: false;
            };
            transactionHistory: {
                Shape: PaymentTransaction[];
                Name: "PaymentTransaction";
                Nullable: false;
            };
        };
    };
    PaymentTransaction: {
        Name: "PaymentTransaction";
        Shape: PaymentTransaction;
        Include: Prisma.PaymentTransactionInclude;
        Select: Prisma.PaymentTransactionSelect;
        OrderBy: Prisma.PaymentTransactionOrderByWithRelationInput;
        WhereUnique: Prisma.PaymentTransactionWhereUniqueInput;
        Where: Prisma.PaymentTransactionWhereInput;
        Create: {};
        Update: {};
        RelationName: "Account";
        ListRelations: never;
        Relations: {
            Account: {
                Shape: Account;
                Name: "Account";
                Nullable: false;
            };
        };
    };
    UserSession: {
        Name: "UserSession";
        Shape: UserSession;
        Include: Prisma.UserSessionInclude;
        Select: Prisma.UserSessionSelect;
        OrderBy: Prisma.UserSessionOrderByWithRelationInput;
        WhereUnique: Prisma.UserSessionWhereUniqueInput;
        Where: Prisma.UserSessionWhereInput;
        Create: {};
        Update: {};
        RelationName: "User";
        ListRelations: never;
        Relations: {
            User: {
                Shape: User;
                Name: "User";
                Nullable: false;
            };
        };
    };
    VerificationToken: {
        Name: "VerificationToken";
        Shape: VerificationToken;
        Include: never;
        Select: Prisma.VerificationTokenSelect;
        OrderBy: Prisma.VerificationTokenOrderByWithRelationInput;
        WhereUnique: Prisma.VerificationTokenWhereUniqueInput;
        Where: Prisma.VerificationTokenWhereInput;
        Create: {};
        Update: {};
        RelationName: never;
        ListRelations: never;
        Relations: {};
    };
    User: {
        Name: "User";
        Shape: User;
        Include: Prisma.UserInclude;
        Select: Prisma.UserSelect;
        OrderBy: Prisma.UserOrderByWithRelationInput;
        WhereUnique: Prisma.UserWhereUniqueInput;
        Where: Prisma.UserWhereInput;
        Create: {};
        Update: {};
        RelationName: "Address" | "Account" | "UserSessions" | "Tickets" | "ServiceReports" | "ServiceLogs";
        ListRelations: "UserSessions" | "Tickets" | "ServiceReports" | "ServiceLogs";
        Relations: {
            Address: {
                Shape: Address | null;
                Name: "Address";
                Nullable: true;
            };
            Account: {
                Shape: Account | null;
                Name: "Account";
                Nullable: true;
            };
            UserSessions: {
                Shape: UserSession[];
                Name: "UserSession";
                Nullable: false;
            };
            Tickets: {
                Shape: Ticket[];
                Name: "Ticket";
                Nullable: false;
            };
            ServiceReports: {
                Shape: ServiceReport[];
                Name: "ServiceReport";
                Nullable: false;
            };
            ServiceLogs: {
                Shape: ServiceLog[];
                Name: "ServiceLog";
                Nullable: false;
            };
        };
    };
    ApplicationAccessContext: {
        Name: "ApplicationAccessContext";
        Shape: ApplicationAccessContext;
        Include: Prisma.ApplicationAccessContextInclude;
        Select: Prisma.ApplicationAccessContextSelect;
        OrderBy: Prisma.ApplicationAccessContextOrderByWithRelationInput;
        WhereUnique: Prisma.ApplicationAccessContextWhereUniqueInput;
        Where: Prisma.ApplicationAccessContextWhereInput;
        Create: {};
        Update: {};
        RelationName: "AccessContexts" | "Account";
        ListRelations: "AccessContexts";
        Relations: {
            AccessContexts: {
                Shape: AccessContext[];
                Name: "AccessContext";
                Nullable: false;
            };
            Account: {
                Shape: Account | null;
                Name: "Account";
                Nullable: true;
            };
        };
    };
    AccessContext: {
        Name: "AccessContext";
        Shape: AccessContext;
        Include: Prisma.AccessContextInclude;
        Select: Prisma.AccessContextSelect;
        OrderBy: Prisma.AccessContextOrderByWithRelationInput;
        WhereUnique: Prisma.AccessContextWhereUniqueInput;
        Where: Prisma.AccessContextWhereInput;
        Create: {};
        Update: {};
        RelationName: "Cluster" | "Roles" | "ApplicationAccessContext" | "Application";
        ListRelations: "Roles";
        Relations: {
            Cluster: {
                Shape: Cluster;
                Name: "Cluster";
                Nullable: false;
            };
            Roles: {
                Shape: Role[];
                Name: "Role";
                Nullable: false;
            };
            ApplicationAccessContext: {
                Shape: ApplicationAccessContext;
                Name: "ApplicationAccessContext";
                Nullable: false;
            };
            Application: {
                Shape: Application | null;
                Name: "Application";
                Nullable: true;
            };
        };
    };
    Role: {
        Name: "Role";
        Shape: Role;
        Include: Prisma.RoleInclude;
        Select: Prisma.RoleSelect;
        OrderBy: Prisma.RoleOrderByWithRelationInput;
        WhereUnique: Prisma.RoleWhereUniqueInput;
        Where: Prisma.RoleWhereInput;
        Create: {};
        Update: {};
        RelationName: "AccessContext" | "Cluster";
        ListRelations: never;
        Relations: {
            AccessContext: {
                Shape: AccessContext;
                Name: "AccessContext";
                Nullable: false;
            };
            Cluster: {
                Shape: Cluster;
                Name: "Cluster";
                Nullable: false;
            };
        };
    };
    Document: {
        Name: "Document";
        Shape: Document;
        Include: Prisma.DocumentInclude;
        Select: Prisma.DocumentSelect;
        OrderBy: Prisma.DocumentOrderByWithRelationInput;
        WhereUnique: Prisma.DocumentWhereUniqueInput;
        Where: Prisma.DocumentWhereInput;
        Create: {};
        Update: {};
        RelationName: "Project" | "ServiceReports" | "MaintenanceReports";
        ListRelations: "ServiceReports" | "MaintenanceReports";
        Relations: {
            Project: {
                Shape: Project | null;
                Name: "Project";
                Nullable: true;
            };
            ServiceReports: {
                Shape: ServiceReport[];
                Name: "ServiceReport";
                Nullable: false;
            };
            MaintenanceReports: {
                Shape: MaintenanceReport[];
                Name: "MaintenanceReport";
                Nullable: false;
            };
        };
    };
    ProjectType: {
        Name: "ProjectType";
        Shape: ProjectType;
        Include: Prisma.ProjectTypeInclude;
        Select: Prisma.ProjectTypeSelect;
        OrderBy: Prisma.ProjectTypeOrderByWithRelationInput;
        WhereUnique: Prisma.ProjectTypeWhereUniqueInput;
        Where: Prisma.ProjectTypeWhereInput;
        Create: {};
        Update: {};
        RelationName: "Projects" | "Cluster";
        ListRelations: "Projects";
        Relations: {
            Projects: {
                Shape: Project[];
                Name: "Project";
                Nullable: false;
            };
            Cluster: {
                Shape: Cluster;
                Name: "Cluster";
                Nullable: false;
            };
        };
    };
    Project: {
        Name: "Project";
        Shape: Project;
        Include: Prisma.ProjectInclude;
        Select: Prisma.ProjectSelect;
        OrderBy: Prisma.ProjectOrderByWithRelationInput;
        WhereUnique: Prisma.ProjectWhereUniqueInput;
        Where: Prisma.ProjectWhereInput;
        Create: {};
        Update: {};
        RelationName: "ProjectType" | "PricingPolicy" | "Spaces" | "Accounts" | "Address" | "Documents" | "Cluster" | "ServiceReports" | "Tickets" | "SpaceTypes";
        ListRelations: "Spaces" | "Accounts" | "Documents" | "ServiceReports" | "Tickets" | "SpaceTypes";
        Relations: {
            ProjectType: {
                Shape: ProjectType | null;
                Name: "ProjectType";
                Nullable: true;
            };
            PricingPolicy: {
                Shape: PricingPolicy;
                Name: "PricingPolicy";
                Nullable: false;
            };
            Spaces: {
                Shape: Space[];
                Name: "Space";
                Nullable: false;
            };
            Accounts: {
                Shape: Account[];
                Name: "Account";
                Nullable: false;
            };
            Address: {
                Shape: Address | null;
                Name: "Address";
                Nullable: true;
            };
            Documents: {
                Shape: Document[];
                Name: "Document";
                Nullable: false;
            };
            Cluster: {
                Shape: Cluster;
                Name: "Cluster";
                Nullable: false;
            };
            ServiceReports: {
                Shape: ServiceReport[];
                Name: "ServiceReport";
                Nullable: false;
            };
            Tickets: {
                Shape: Ticket[];
                Name: "Ticket";
                Nullable: false;
            };
            SpaceTypes: {
                Shape: SpaceType[];
                Name: "SpaceType";
                Nullable: false;
            };
        };
    };
    SpaceType: {
        Name: "SpaceType";
        Shape: SpaceType;
        Include: Prisma.SpaceTypeInclude;
        Select: Prisma.SpaceTypeSelect;
        OrderBy: Prisma.SpaceTypeOrderByWithRelationInput;
        WhereUnique: Prisma.SpaceTypeWhereUniqueInput;
        Where: Prisma.SpaceTypeWhereInput;
        Create: {};
        Update: {};
        RelationName: "Spaces" | "Project";
        ListRelations: "Spaces";
        Relations: {
            Spaces: {
                Shape: Space[];
                Name: "Space";
                Nullable: false;
            };
            Project: {
                Shape: Project;
                Name: "Project";
                Nullable: false;
            };
        };
    };
    Space: {
        Name: "Space";
        Shape: Space;
        Include: Prisma.SpaceInclude;
        Select: Prisma.SpaceSelect;
        OrderBy: Prisma.SpaceOrderByWithRelationInput;
        WhereUnique: Prisma.SpaceWhereUniqueInput;
        Where: Prisma.SpaceWhereInput;
        Create: {};
        Update: {};
        RelationName: "Project" | "Address" | "SpaceType" | "Segments" | "Triggers" | "SegmentTypes";
        ListRelations: "Segments" | "Triggers" | "SegmentTypes";
        Relations: {
            Project: {
                Shape: Project;
                Name: "Project";
                Nullable: false;
            };
            Address: {
                Shape: Address | null;
                Name: "Address";
                Nullable: true;
            };
            SpaceType: {
                Shape: SpaceType | null;
                Name: "SpaceType";
                Nullable: true;
            };
            Segments: {
                Shape: Segment[];
                Name: "Segment";
                Nullable: false;
            };
            Triggers: {
                Shape: Trigger[];
                Name: "Trigger";
                Nullable: false;
            };
            SegmentTypes: {
                Shape: SegmentType[];
                Name: "SegmentType";
                Nullable: false;
            };
        };
    };
    SegmentType: {
        Name: "SegmentType";
        Shape: SegmentType;
        Include: Prisma.SegmentTypeInclude;
        Select: Prisma.SegmentTypeSelect;
        OrderBy: Prisma.SegmentTypeOrderByWithRelationInput;
        WhereUnique: Prisma.SegmentTypeWhereUniqueInput;
        Where: Prisma.SegmentTypeWhereInput;
        Create: {};
        Update: {};
        RelationName: "Segments" | "Space";
        ListRelations: "Segments";
        Relations: {
            Segments: {
                Shape: Segment[];
                Name: "Segment";
                Nullable: false;
            };
            Space: {
                Shape: Space;
                Name: "Space";
                Nullable: false;
            };
        };
    };
    Segment: {
        Name: "Segment";
        Shape: Segment;
        Include: Prisma.SegmentInclude;
        Select: Prisma.SegmentSelect;
        OrderBy: Prisma.SegmentOrderByWithRelationInput;
        WhereUnique: Prisma.SegmentWhereUniqueInput;
        Where: Prisma.SegmentWhereInput;
        Create: {};
        Update: {};
        RelationName: "Space" | "SegmentType" | "Routines" | "Scenes";
        ListRelations: "Routines" | "Scenes";
        Relations: {
            Space: {
                Shape: Space;
                Name: "Space";
                Nullable: false;
            };
            SegmentType: {
                Shape: SegmentType | null;
                Name: "SegmentType";
                Nullable: true;
            };
            Routines: {
                Shape: Routine[];
                Name: "Routine";
                Nullable: false;
            };
            Scenes: {
                Shape: Scene[];
                Name: "Scene";
                Nullable: false;
            };
        };
    };
    Scene: {
        Name: "Scene";
        Shape: Scene;
        Include: Prisma.SceneInclude;
        Select: Prisma.SceneSelect;
        OrderBy: Prisma.SceneOrderByWithRelationInput;
        WhereUnique: Prisma.SceneWhereUniqueInput;
        Where: Prisma.SceneWhereInput;
        Create: {};
        Update: {};
        RelationName: "Segment" | "ActionSequences" | "AutomationLogs" | "Routines";
        ListRelations: "ActionSequences" | "AutomationLogs" | "Routines";
        Relations: {
            Segment: {
                Shape: Segment;
                Name: "Segment";
                Nullable: false;
            };
            ActionSequences: {
                Shape: ActionSequence[];
                Name: "ActionSequence";
                Nullable: false;
            };
            AutomationLogs: {
                Shape: AutomationLog[];
                Name: "AutomationLog";
                Nullable: false;
            };
            Routines: {
                Shape: Routine[];
                Name: "Routine";
                Nullable: false;
            };
        };
    };
    Routine: {
        Name: "Routine";
        Shape: Routine;
        Include: Prisma.RoutineInclude;
        Select: Prisma.RoutineSelect;
        OrderBy: Prisma.RoutineOrderByWithRelationInput;
        WhereUnique: Prisma.RoutineWhereUniqueInput;
        Where: Prisma.RoutineWhereInput;
        Create: {};
        Update: {};
        RelationName: "Scene" | "Schedule" | "AutomationLogs" | "Segment";
        ListRelations: "AutomationLogs";
        Relations: {
            Scene: {
                Shape: Scene;
                Name: "Scene";
                Nullable: false;
            };
            Schedule: {
                Shape: Schedule;
                Name: "Schedule";
                Nullable: false;
            };
            AutomationLogs: {
                Shape: AutomationLog[];
                Name: "AutomationLog";
                Nullable: false;
            };
            Segment: {
                Shape: Segment | null;
                Name: "Segment";
                Nullable: true;
            };
        };
    };
    Trigger: {
        Name: "Trigger";
        Shape: Trigger;
        Include: Prisma.TriggerInclude;
        Select: Prisma.TriggerSelect;
        OrderBy: Prisma.TriggerOrderByWithRelationInput;
        WhereUnique: Prisma.TriggerWhereUniqueInput;
        Where: Prisma.TriggerWhereInput;
        Create: {};
        Update: {};
        RelationName: "ActionSequences" | "Event" | "AutomationLogs" | "Space";
        ListRelations: "ActionSequences" | "AutomationLogs";
        Relations: {
            ActionSequences: {
                Shape: ActionSequence[];
                Name: "ActionSequence";
                Nullable: false;
            };
            Event: {
                Shape: Event;
                Name: "Event";
                Nullable: false;
            };
            AutomationLogs: {
                Shape: AutomationLog[];
                Name: "AutomationLog";
                Nullable: false;
            };
            Space: {
                Shape: Space | null;
                Name: "Space";
                Nullable: true;
            };
        };
    };
    AutomationLog: {
        Name: "AutomationLog";
        Shape: AutomationLog;
        Include: Prisma.AutomationLogInclude;
        Select: Prisma.AutomationLogSelect;
        OrderBy: Prisma.AutomationLogOrderByWithRelationInput;
        WhereUnique: Prisma.AutomationLogWhereUniqueInput;
        Where: Prisma.AutomationLogWhereInput;
        Create: {};
        Update: {};
        RelationName: "ActionSequences" | "Scene" | "Routine" | "Trigger";
        ListRelations: "ActionSequences";
        Relations: {
            ActionSequences: {
                Shape: ActionSequence[];
                Name: "ActionSequence";
                Nullable: false;
            };
            Scene: {
                Shape: Scene | null;
                Name: "Scene";
                Nullable: true;
            };
            Routine: {
                Shape: Routine | null;
                Name: "Routine";
                Nullable: true;
            };
            Trigger: {
                Shape: Trigger | null;
                Name: "Trigger";
                Nullable: true;
            };
        };
    };
    Cycle: {
        Name: "Cycle";
        Shape: Cycle;
        Include: Prisma.CycleInclude;
        Select: Prisma.CycleSelect;
        OrderBy: Prisma.CycleOrderByWithRelationInput;
        WhereUnique: Prisma.CycleWhereUniqueInput;
        Where: Prisma.CycleWhereInput;
        Create: {};
        Update: {};
        RelationName: "Schedules";
        ListRelations: "Schedules";
        Relations: {
            Schedules: {
                Shape: Schedule[];
                Name: "Schedule";
                Nullable: false;
            };
        };
    };
    Schedule: {
        Name: "Schedule";
        Shape: Schedule;
        Include: Prisma.ScheduleInclude;
        Select: Prisma.ScheduleSelect;
        OrderBy: Prisma.ScheduleOrderByWithRelationInput;
        WhereUnique: Prisma.ScheduleWhereUniqueInput;
        Where: Prisma.ScheduleWhereInput;
        Create: {};
        Update: {};
        RelationName: "ActionSequences" | "Cycle" | "Routines";
        ListRelations: "ActionSequences" | "Routines";
        Relations: {
            ActionSequences: {
                Shape: ActionSequence[];
                Name: "ActionSequence";
                Nullable: false;
            };
            Cycle: {
                Shape: Cycle;
                Name: "Cycle";
                Nullable: false;
            };
            Routines: {
                Shape: Routine[];
                Name: "Routine";
                Nullable: false;
            };
        };
    };
    EventType: {
        Name: "EventType";
        Shape: EventType;
        Include: Prisma.EventTypeInclude;
        Select: Prisma.EventTypeSelect;
        OrderBy: Prisma.EventTypeOrderByWithRelationInput;
        WhereUnique: Prisma.EventTypeWhereUniqueInput;
        Where: Prisma.EventTypeWhereInput;
        Create: {};
        Update: {};
        RelationName: "Events";
        ListRelations: "Events";
        Relations: {
            Events: {
                Shape: Event[];
                Name: "Event";
                Nullable: false;
            };
        };
    };
    Event: {
        Name: "Event";
        Shape: Event;
        Include: Prisma.EventInclude;
        Select: Prisma.EventSelect;
        OrderBy: Prisma.EventOrderByWithRelationInput;
        WhereUnique: Prisma.EventWhereUniqueInput;
        Where: Prisma.EventWhereInput;
        Create: {};
        Update: {};
        RelationName: "EventType" | "Condition" | "ActionSequence" | "Triggers";
        ListRelations: "Triggers";
        Relations: {
            EventType: {
                Shape: EventType;
                Name: "EventType";
                Nullable: false;
            };
            Condition: {
                Shape: Condition | null;
                Name: "Condition";
                Nullable: true;
            };
            ActionSequence: {
                Shape: ActionSequence;
                Name: "ActionSequence";
                Nullable: false;
            };
            Triggers: {
                Shape: Trigger[];
                Name: "Trigger";
                Nullable: false;
            };
        };
    };
    ActionSequence: {
        Name: "ActionSequence";
        Shape: ActionSequence;
        Include: Prisma.ActionSequenceInclude;
        Select: Prisma.ActionSequenceSelect;
        OrderBy: Prisma.ActionSequenceOrderByWithRelationInput;
        WhereUnique: Prisma.ActionSequenceWhereUniqueInput;
        Where: Prisma.ActionSequenceWhereInput;
        Create: {};
        Update: {};
        RelationName: "Scene" | "Trigger" | "AutomationLog" | "Schedule" | "Events";
        ListRelations: "Events";
        Relations: {
            Scene: {
                Shape: Scene | null;
                Name: "Scene";
                Nullable: true;
            };
            Trigger: {
                Shape: Trigger | null;
                Name: "Trigger";
                Nullable: true;
            };
            AutomationLog: {
                Shape: AutomationLog | null;
                Name: "AutomationLog";
                Nullable: true;
            };
            Schedule: {
                Shape: Schedule | null;
                Name: "Schedule";
                Nullable: true;
            };
            Events: {
                Shape: Event[];
                Name: "Event";
                Nullable: false;
            };
        };
    };
    Condition: {
        Name: "Condition";
        Shape: Condition;
        Include: Prisma.ConditionInclude;
        Select: Prisma.ConditionSelect;
        OrderBy: Prisma.ConditionOrderByWithRelationInput;
        WhereUnique: Prisma.ConditionWhereUniqueInput;
        Where: Prisma.ConditionWhereInput;
        Create: {};
        Update: {};
        RelationName: "Events";
        ListRelations: "Events";
        Relations: {
            Events: {
                Shape: Event[];
                Name: "Event";
                Nullable: false;
            };
        };
    };
    Address: {
        Name: "Address";
        Shape: Address;
        Include: Prisma.AddressInclude;
        Select: Prisma.AddressSelect;
        OrderBy: Prisma.AddressOrderByWithRelationInput;
        WhereUnique: Prisma.AddressWhereUniqueInput;
        Where: Prisma.AddressWhereInput;
        Create: {};
        Update: {};
        RelationName: "Users" | "Projects" | "Spaces" | "Locations";
        ListRelations: "Users" | "Projects" | "Spaces" | "Locations";
        Relations: {
            Users: {
                Shape: User[];
                Name: "User";
                Nullable: false;
            };
            Projects: {
                Shape: Project[];
                Name: "Project";
                Nullable: false;
            };
            Spaces: {
                Shape: Space[];
                Name: "Space";
                Nullable: false;
            };
            Locations: {
                Shape: Location[];
                Name: "Location";
                Nullable: false;
            };
        };
    };
    Location: {
        Name: "Location";
        Shape: Location;
        Include: Prisma.LocationInclude;
        Select: Prisma.LocationSelect;
        OrderBy: Prisma.LocationOrderByWithRelationInput;
        WhereUnique: Prisma.LocationWhereUniqueInput;
        Where: Prisma.LocationWhereInput;
        Create: {};
        Update: {};
        RelationName: "Address";
        ListRelations: never;
        Relations: {
            Address: {
                Shape: Address | null;
                Name: "Address";
                Nullable: true;
            };
        };
    };
    ServiceReport: {
        Name: "ServiceReport";
        Shape: ServiceReport;
        Include: Prisma.ServiceReportInclude;
        Select: Prisma.ServiceReportSelect;
        OrderBy: Prisma.ServiceReportOrderByWithRelationInput;
        WhereUnique: Prisma.ServiceReportWhereUniqueInput;
        Where: Prisma.ServiceReportWhereInput;
        Create: {};
        Update: {};
        RelationName: "MaintenanceReports" | "Ticket" | "Project" | "Document" | "User";
        ListRelations: "MaintenanceReports";
        Relations: {
            MaintenanceReports: {
                Shape: MaintenanceReport[];
                Name: "MaintenanceReport";
                Nullable: false;
            };
            Ticket: {
                Shape: Ticket | null;
                Name: "Ticket";
                Nullable: true;
            };
            Project: {
                Shape: Project;
                Name: "Project";
                Nullable: false;
            };
            Document: {
                Shape: Document | null;
                Name: "Document";
                Nullable: true;
            };
            User: {
                Shape: User;
                Name: "User";
                Nullable: false;
            };
        };
    };
    Ticket: {
        Name: "Ticket";
        Shape: Ticket;
        Include: Prisma.TicketInclude;
        Select: Prisma.TicketSelect;
        OrderBy: Prisma.TicketOrderByWithRelationInput;
        WhereUnique: Prisma.TicketWhereUniqueInput;
        Where: Prisma.TicketWhereInput;
        Create: {};
        Update: {};
        RelationName: "ServiceReports" | "Project" | "User";
        ListRelations: "ServiceReports";
        Relations: {
            ServiceReports: {
                Shape: ServiceReport[];
                Name: "ServiceReport";
                Nullable: false;
            };
            Project: {
                Shape: Project | null;
                Name: "Project";
                Nullable: true;
            };
            User: {
                Shape: User;
                Name: "User";
                Nullable: false;
            };
        };
    };
    ServiceLog: {
        Name: "ServiceLog";
        Shape: ServiceLog;
        Include: Prisma.ServiceLogInclude;
        Select: Prisma.ServiceLogSelect;
        OrderBy: Prisma.ServiceLogOrderByWithRelationInput;
        WhereUnique: Prisma.ServiceLogWhereUniqueInput;
        Where: Prisma.ServiceLogWhereInput;
        Create: {};
        Update: {};
        RelationName: "ServiceStaff" | "MaintenanceReports";
        ListRelations: "MaintenanceReports";
        Relations: {
            ServiceStaff: {
                Shape: User | null;
                Name: "User";
                Nullable: true;
            };
            MaintenanceReports: {
                Shape: MaintenanceReport[];
                Name: "MaintenanceReport";
                Nullable: false;
            };
        };
    };
    MaintenanceReport: {
        Name: "MaintenanceReport";
        Shape: MaintenanceReport;
        Include: Prisma.MaintenanceReportInclude;
        Select: Prisma.MaintenanceReportSelect;
        OrderBy: Prisma.MaintenanceReportOrderByWithRelationInput;
        WhereUnique: Prisma.MaintenanceReportWhereUniqueInput;
        Where: Prisma.MaintenanceReportWhereInput;
        Create: {};
        Update: {};
        RelationName: "Document" | "ServiceLog" | "ServiceReport";
        ListRelations: never;
        Relations: {
            Document: {
                Shape: Document;
                Name: "Document";
                Nullable: false;
            };
            ServiceLog: {
                Shape: ServiceLog | null;
                Name: "ServiceLog";
                Nullable: true;
            };
            ServiceReport: {
                Shape: ServiceReport | null;
                Name: "ServiceReport";
                Nullable: true;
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
        RelationName: "Projects";
        ListRelations: "Projects";
        Relations: {
            Projects: {
                Shape: Project[];
                Name: "Project";
                Nullable: false;
            };
        };
    };
}
