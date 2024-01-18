import type { Prisma, Organization, VendorAuthToken, Vendor, Account, Session, VerificationToken, User, ApplicationRoleContext, ApplicationAccessContext, AccessContext, Role, Document, ProjectType, Project, OperatingUnitType, OperatingUnit, SegmentType, Segment, Scene, Routine, Trigger, AutomationLog, Cycle, Schedule, EventType, Event, ActionSequence, Condition, Address, Location, ServiceReport, Ticket, ServiceLog, MaintenanceReport, PricingPolicy } from "../generated/postgresClient";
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
        RelationName: "Accounts" | "Projects" | "Vendors" | "Roles" | "ProjectTypes";
        ListRelations: "Accounts" | "Projects" | "Vendors" | "Roles" | "ProjectTypes";
        Relations: {
            Accounts: {
                Shape: Account[];
                Name: "Account";
            };
            Projects: {
                Shape: Project[];
                Name: "Project";
            };
            Vendors: {
                Shape: Vendor[];
                Name: "Vendor";
            };
            Roles: {
                Shape: Role[];
                Name: "Role";
            };
            ProjectTypes: {
                Shape: ProjectType[];
                Name: "ProjectType";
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
        RelationName: "Organization" | "VendorAuthToken";
        ListRelations: never;
        Relations: {
            Organization: {
                Shape: Organization;
                Name: "Organization";
            };
            VendorAuthToken: {
                Shape: VendorAuthToken | null;
                Name: "VendorAuthToken";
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
        RelationName: "Organization" | "User" | "AccessContext" | "Role" | "Projects";
        ListRelations: "Projects";
        Relations: {
            Organization: {
                Shape: Organization;
                Name: "Organization";
            };
            User: {
                Shape: User;
                Name: "User";
            };
            AccessContext: {
                Shape: ApplicationAccessContext;
                Name: "ApplicationAccessContext";
            };
            Role: {
                Shape: ApplicationRoleContext;
                Name: "ApplicationRoleContext";
            };
            Projects: {
                Shape: Project[];
                Name: "Project";
            };
        };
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
        RelationName: "User";
        ListRelations: never;
        Relations: {
            User: {
                Shape: User;
                Name: "User";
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
        RelationName: "Address" | "Account" | "Sessions" | "Tickets" | "ServiceReports" | "ServiceLogs";
        ListRelations: "Sessions" | "Tickets" | "ServiceReports" | "ServiceLogs";
        Relations: {
            Address: {
                Shape: Address | null;
                Name: "Address";
            };
            Account: {
                Shape: Account | null;
                Name: "Account";
            };
            Sessions: {
                Shape: Session[];
                Name: "Session";
            };
            Tickets: {
                Shape: Ticket[];
                Name: "Ticket";
            };
            ServiceReports: {
                Shape: ServiceReport[];
                Name: "ServiceReport";
            };
            ServiceLogs: {
                Shape: ServiceLog[];
                Name: "ServiceLog";
            };
        };
    };
    ApplicationRoleContext: {
        Name: "ApplicationRoleContext";
        Shape: ApplicationRoleContext;
        Include: Prisma.ApplicationRoleContextInclude;
        Select: Prisma.ApplicationRoleContextSelect;
        OrderBy: Prisma.ApplicationRoleContextOrderByWithRelationInput;
        WhereUnique: Prisma.ApplicationRoleContextWhereUniqueInput;
        Where: Prisma.ApplicationRoleContextWhereInput;
        Create: {};
        Update: {};
        RelationName: "PSM" | "LHT" | "HLO" | "FUS" | "Accounts";
        ListRelations: "Accounts";
        Relations: {
            PSM: {
                Shape: Role | null;
                Name: "Role";
            };
            LHT: {
                Shape: Role | null;
                Name: "Role";
            };
            HLO: {
                Shape: Role | null;
                Name: "Role";
            };
            FUS: {
                Shape: Role | null;
                Name: "Role";
            };
            Accounts: {
                Shape: Account[];
                Name: "Account";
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
        RelationName: "PSM" | "LHT" | "HLO" | "FUS" | "Account";
        ListRelations: never;
        Relations: {
            PSM: {
                Shape: AccessContext | null;
                Name: "AccessContext";
            };
            LHT: {
                Shape: AccessContext | null;
                Name: "AccessContext";
            };
            HLO: {
                Shape: AccessContext | null;
                Name: "AccessContext";
            };
            FUS: {
                Shape: AccessContext | null;
                Name: "AccessContext";
            };
            Account: {
                Shape: Account | null;
                Name: "Account";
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
        RelationName: "Roles" | "PSMApplicationAccessContexts" | "LHTApplicationAccessContexts" | "HLOApplicationAccessContexts" | "FUSApplicationAccessContexts";
        ListRelations: "Roles" | "PSMApplicationAccessContexts" | "LHTApplicationAccessContexts" | "HLOApplicationAccessContexts" | "FUSApplicationAccessContexts";
        Relations: {
            Roles: {
                Shape: Role[];
                Name: "Role";
            };
            PSMApplicationAccessContexts: {
                Shape: ApplicationAccessContext[];
                Name: "ApplicationAccessContext";
            };
            LHTApplicationAccessContexts: {
                Shape: ApplicationAccessContext[];
                Name: "ApplicationAccessContext";
            };
            HLOApplicationAccessContexts: {
                Shape: ApplicationAccessContext[];
                Name: "ApplicationAccessContext";
            };
            FUSApplicationAccessContexts: {
                Shape: ApplicationAccessContext[];
                Name: "ApplicationAccessContext";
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
        RelationName: "AccessContext" | "PSMApplicationRoleContexts" | "LHTApplicationRoleContexts" | "HLOApplicationRoleContexts" | "FUSApplicationRoleContexts" | "Organization";
        ListRelations: "PSMApplicationRoleContexts" | "LHTApplicationRoleContexts" | "HLOApplicationRoleContexts" | "FUSApplicationRoleContexts";
        Relations: {
            AccessContext: {
                Shape: AccessContext;
                Name: "AccessContext";
            };
            PSMApplicationRoleContexts: {
                Shape: ApplicationRoleContext[];
                Name: "ApplicationRoleContext";
            };
            LHTApplicationRoleContexts: {
                Shape: ApplicationRoleContext[];
                Name: "ApplicationRoleContext";
            };
            HLOApplicationRoleContexts: {
                Shape: ApplicationRoleContext[];
                Name: "ApplicationRoleContext";
            };
            FUSApplicationRoleContexts: {
                Shape: ApplicationRoleContext[];
                Name: "ApplicationRoleContext";
            };
            Organization: {
                Shape: Organization;
                Name: "Organization";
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
            };
            ServiceReports: {
                Shape: ServiceReport[];
                Name: "ServiceReport";
            };
            MaintenanceReports: {
                Shape: MaintenanceReport[];
                Name: "MaintenanceReport";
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
        RelationName: "Projects" | "Organization";
        ListRelations: "Projects";
        Relations: {
            Projects: {
                Shape: Project[];
                Name: "Project";
            };
            Organization: {
                Shape: Organization;
                Name: "Organization";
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
        RelationName: "ProjectType" | "PricingPolicy" | "OperatingUnits" | "Accounts" | "Address" | "Documents" | "Organization" | "ServiceReports" | "Tickets" | "OperatingUnitTypes";
        ListRelations: "OperatingUnits" | "Accounts" | "Documents" | "ServiceReports" | "Tickets" | "OperatingUnitTypes";
        Relations: {
            ProjectType: {
                Shape: ProjectType | null;
                Name: "ProjectType";
            };
            PricingPolicy: {
                Shape: PricingPolicy;
                Name: "PricingPolicy";
            };
            OperatingUnits: {
                Shape: OperatingUnit[];
                Name: "OperatingUnit";
            };
            Accounts: {
                Shape: Account[];
                Name: "Account";
            };
            Address: {
                Shape: Address | null;
                Name: "Address";
            };
            Documents: {
                Shape: Document[];
                Name: "Document";
            };
            Organization: {
                Shape: Organization;
                Name: "Organization";
            };
            ServiceReports: {
                Shape: ServiceReport[];
                Name: "ServiceReport";
            };
            Tickets: {
                Shape: Ticket[];
                Name: "Ticket";
            };
            OperatingUnitTypes: {
                Shape: OperatingUnitType[];
                Name: "OperatingUnitType";
            };
        };
    };
    OperatingUnitType: {
        Name: "OperatingUnitType";
        Shape: OperatingUnitType;
        Include: Prisma.OperatingUnitTypeInclude;
        Select: Prisma.OperatingUnitTypeSelect;
        OrderBy: Prisma.OperatingUnitTypeOrderByWithRelationInput;
        WhereUnique: Prisma.OperatingUnitTypeWhereUniqueInput;
        Where: Prisma.OperatingUnitTypeWhereInput;
        Create: {};
        Update: {};
        RelationName: "OperatingUnits" | "Project";
        ListRelations: "OperatingUnits";
        Relations: {
            OperatingUnits: {
                Shape: OperatingUnit[];
                Name: "OperatingUnit";
            };
            Project: {
                Shape: Project;
                Name: "Project";
            };
        };
    };
    OperatingUnit: {
        Name: "OperatingUnit";
        Shape: OperatingUnit;
        Include: Prisma.OperatingUnitInclude;
        Select: Prisma.OperatingUnitSelect;
        OrderBy: Prisma.OperatingUnitOrderByWithRelationInput;
        WhereUnique: Prisma.OperatingUnitWhereUniqueInput;
        Where: Prisma.OperatingUnitWhereInput;
        Create: {};
        Update: {};
        RelationName: "Project" | "Address" | "OperatingUnitType" | "Segments" | "Triggers" | "SegmentTypes";
        ListRelations: "Segments" | "Triggers" | "SegmentTypes";
        Relations: {
            Project: {
                Shape: Project;
                Name: "Project";
            };
            Address: {
                Shape: Address | null;
                Name: "Address";
            };
            OperatingUnitType: {
                Shape: OperatingUnitType | null;
                Name: "OperatingUnitType";
            };
            Segments: {
                Shape: Segment[];
                Name: "Segment";
            };
            Triggers: {
                Shape: Trigger[];
                Name: "Trigger";
            };
            SegmentTypes: {
                Shape: SegmentType[];
                Name: "SegmentType";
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
        RelationName: "Segments" | "OperatingUnit";
        ListRelations: "Segments";
        Relations: {
            Segments: {
                Shape: Segment[];
                Name: "Segment";
            };
            OperatingUnit: {
                Shape: OperatingUnit;
                Name: "OperatingUnit";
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
        RelationName: "OperatingUnit" | "SegmentType" | "Routines" | "Scenes";
        ListRelations: "Routines" | "Scenes";
        Relations: {
            OperatingUnit: {
                Shape: OperatingUnit;
                Name: "OperatingUnit";
            };
            SegmentType: {
                Shape: SegmentType | null;
                Name: "SegmentType";
            };
            Routines: {
                Shape: Routine[];
                Name: "Routine";
            };
            Scenes: {
                Shape: Scene[];
                Name: "Scene";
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
            };
            ActionSequences: {
                Shape: ActionSequence[];
                Name: "ActionSequence";
            };
            AutomationLogs: {
                Shape: AutomationLog[];
                Name: "AutomationLog";
            };
            Routines: {
                Shape: Routine[];
                Name: "Routine";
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
            };
            Schedule: {
                Shape: Schedule;
                Name: "Schedule";
            };
            AutomationLogs: {
                Shape: AutomationLog[];
                Name: "AutomationLog";
            };
            Segment: {
                Shape: Segment | null;
                Name: "Segment";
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
        RelationName: "ActionSequences" | "Event" | "AutomationLogs" | "OperatingUnit";
        ListRelations: "ActionSequences" | "AutomationLogs";
        Relations: {
            ActionSequences: {
                Shape: ActionSequence[];
                Name: "ActionSequence";
            };
            Event: {
                Shape: Event;
                Name: "Event";
            };
            AutomationLogs: {
                Shape: AutomationLog[];
                Name: "AutomationLog";
            };
            OperatingUnit: {
                Shape: OperatingUnit | null;
                Name: "OperatingUnit";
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
            };
            Scene: {
                Shape: Scene | null;
                Name: "Scene";
            };
            Routine: {
                Shape: Routine | null;
                Name: "Routine";
            };
            Trigger: {
                Shape: Trigger | null;
                Name: "Trigger";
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
            };
            Cycle: {
                Shape: Cycle;
                Name: "Cycle";
            };
            Routines: {
                Shape: Routine[];
                Name: "Routine";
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
            };
            Condition: {
                Shape: Condition | null;
                Name: "Condition";
            };
            ActionSequence: {
                Shape: ActionSequence;
                Name: "ActionSequence";
            };
            Triggers: {
                Shape: Trigger[];
                Name: "Trigger";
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
            };
            Trigger: {
                Shape: Trigger | null;
                Name: "Trigger";
            };
            AutomationLog: {
                Shape: AutomationLog | null;
                Name: "AutomationLog";
            };
            Schedule: {
                Shape: Schedule | null;
                Name: "Schedule";
            };
            Events: {
                Shape: Event[];
                Name: "Event";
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
        RelationName: "Users" | "Projects" | "OperatingUnits" | "Locations";
        ListRelations: "Users" | "Projects" | "OperatingUnits" | "Locations";
        Relations: {
            Users: {
                Shape: User[];
                Name: "User";
            };
            Projects: {
                Shape: Project[];
                Name: "Project";
            };
            OperatingUnits: {
                Shape: OperatingUnit[];
                Name: "OperatingUnit";
            };
            Locations: {
                Shape: Location[];
                Name: "Location";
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
            };
            Ticket: {
                Shape: Ticket | null;
                Name: "Ticket";
            };
            Project: {
                Shape: Project;
                Name: "Project";
            };
            Document: {
                Shape: Document | null;
                Name: "Document";
            };
            User: {
                Shape: User;
                Name: "User";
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
            };
            Project: {
                Shape: Project | null;
                Name: "Project";
            };
            User: {
                Shape: User;
                Name: "User";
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
            };
            MaintenanceReports: {
                Shape: MaintenanceReport[];
                Name: "MaintenanceReport";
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
            };
            ServiceLog: {
                Shape: ServiceLog | null;
                Name: "ServiceLog";
            };
            ServiceReport: {
                Shape: ServiceReport | null;
                Name: "ServiceReport";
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
            };
        };
    };
}
