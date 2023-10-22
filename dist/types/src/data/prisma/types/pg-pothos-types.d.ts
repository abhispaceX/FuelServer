import type { Prisma, Organization, VendorType, Vendor, Account, User, ApplicationRoleContext, ApplicationAccessContext, AccessContext, Role, Document, ProjectType, Project, OperatingUnitType, OperatingUnit, SegmentType, Segment, Scene, Routine, Trigger, AutomationLog, Cycle, Schedule, EventType, Event, ActionSequence, Condition, Address, Location, ServiceReport, Ticket, ServiceLog, MaintenanceReport } from "../generated/postgresClient";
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
        RelationName: "Account" | "Project" | "Vendor" | "VendorType" | "Role" | "ProjectType";
        ListRelations: "Account" | "Project" | "Vendor" | "VendorType" | "Role" | "ProjectType";
        Relations: {
            Account: {
                Shape: Account[];
                Name: "Account";
            };
            Project: {
                Shape: Project[];
                Name: "Project";
            };
            Vendor: {
                Shape: Vendor[];
                Name: "Vendor";
            };
            VendorType: {
                Shape: VendorType[];
                Name: "VendorType";
            };
            Role: {
                Shape: Role[];
                Name: "Role";
            };
            ProjectType: {
                Shape: ProjectType[];
                Name: "ProjectType";
            };
        };
    };
    VendorType: {
        Name: "VendorType";
        Shape: VendorType;
        Include: Prisma.VendorTypeInclude;
        Select: Prisma.VendorTypeSelect;
        OrderBy: Prisma.VendorTypeOrderByWithRelationInput;
        WhereUnique: Prisma.VendorTypeWhereUniqueInput;
        Where: Prisma.VendorTypeWhereInput;
        Create: {};
        Update: {};
        RelationName: "Organization" | "Vendor";
        ListRelations: "Vendor";
        Relations: {
            Organization: {
                Shape: Organization;
                Name: "Organization";
            };
            Vendor: {
                Shape: Vendor[];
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
        RelationName: "Organization" | "VendorType";
        ListRelations: never;
        Relations: {
            Organization: {
                Shape: Organization;
                Name: "Organization";
            };
            VendorType: {
                Shape: VendorType | null;
                Name: "VendorType";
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
        RelationName: "Organization" | "User" | "AccessContext" | "Role" | "Project";
        ListRelations: "Project";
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
            Project: {
                Shape: Project[];
                Name: "Project";
            };
        };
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
        RelationName: "Address" | "Account" | "Ticket" | "ServiceReport" | "ServiceLog";
        ListRelations: "Ticket" | "ServiceReport" | "ServiceLog";
        Relations: {
            Address: {
                Shape: Address | null;
                Name: "Address";
            };
            Account: {
                Shape: Account | null;
                Name: "Account";
            };
            Ticket: {
                Shape: Ticket[];
                Name: "Ticket";
            };
            ServiceReport: {
                Shape: ServiceReport[];
                Name: "ServiceReport";
            };
            ServiceLog: {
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
        RelationName: "PSM" | "LHT" | "HLO" | "FUS" | "Account";
        ListRelations: "Account";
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
            Account: {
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
        RelationName: "Role" | "PSMApplicationAccessContext" | "LHTApplicationAccessContext" | "HLOApplicationAccessContext" | "FUSApplicationAccessContext";
        ListRelations: "Role" | "PSMApplicationAccessContext" | "LHTApplicationAccessContext" | "HLOApplicationAccessContext" | "FUSApplicationAccessContext";
        Relations: {
            Role: {
                Shape: Role[];
                Name: "Role";
            };
            PSMApplicationAccessContext: {
                Shape: ApplicationAccessContext[];
                Name: "ApplicationAccessContext";
            };
            LHTApplicationAccessContext: {
                Shape: ApplicationAccessContext[];
                Name: "ApplicationAccessContext";
            };
            HLOApplicationAccessContext: {
                Shape: ApplicationAccessContext[];
                Name: "ApplicationAccessContext";
            };
            FUSApplicationAccessContext: {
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
        RelationName: "AccessContext" | "PSMApplicationRoleContext" | "LHTApplicationRoleContext" | "HLOApplicationRoleContext" | "FUSApplicationRoleContext" | "Organization";
        ListRelations: "PSMApplicationRoleContext" | "LHTApplicationRoleContext" | "HLOApplicationRoleContext" | "FUSApplicationRoleContext";
        Relations: {
            AccessContext: {
                Shape: AccessContext;
                Name: "AccessContext";
            };
            PSMApplicationRoleContext: {
                Shape: ApplicationRoleContext[];
                Name: "ApplicationRoleContext";
            };
            LHTApplicationRoleContext: {
                Shape: ApplicationRoleContext[];
                Name: "ApplicationRoleContext";
            };
            HLOApplicationRoleContext: {
                Shape: ApplicationRoleContext[];
                Name: "ApplicationRoleContext";
            };
            FUSApplicationRoleContext: {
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
        RelationName: "Project" | "ServiceReport" | "MaintenanceReport";
        ListRelations: "ServiceReport" | "MaintenanceReport";
        Relations: {
            Project: {
                Shape: Project | null;
                Name: "Project";
            };
            ServiceReport: {
                Shape: ServiceReport[];
                Name: "ServiceReport";
            };
            MaintenanceReport: {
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
        RelationName: "Project" | "Organization";
        ListRelations: "Project";
        Relations: {
            Project: {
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
        RelationName: "ProjectType" | "OperatingUnit" | "Account" | "Address" | "Document" | "Organization" | "ServiceReport" | "Ticket" | "OperatingUnitType";
        ListRelations: "OperatingUnit" | "Account" | "Document" | "ServiceReport" | "Ticket" | "OperatingUnitType";
        Relations: {
            ProjectType: {
                Shape: ProjectType | null;
                Name: "ProjectType";
            };
            OperatingUnit: {
                Shape: OperatingUnit[];
                Name: "OperatingUnit";
            };
            Account: {
                Shape: Account[];
                Name: "Account";
            };
            Address: {
                Shape: Address | null;
                Name: "Address";
            };
            Document: {
                Shape: Document[];
                Name: "Document";
            };
            Organization: {
                Shape: Organization;
                Name: "Organization";
            };
            ServiceReport: {
                Shape: ServiceReport[];
                Name: "ServiceReport";
            };
            Ticket: {
                Shape: Ticket[];
                Name: "Ticket";
            };
            OperatingUnitType: {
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
        RelationName: "OperatingUnit" | "Project";
        ListRelations: "OperatingUnit";
        Relations: {
            OperatingUnit: {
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
        RelationName: "Project" | "Address" | "OperatingUnitType" | "Segment" | "Trigger" | "SegmentType";
        ListRelations: "Segment" | "Trigger" | "SegmentType";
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
            Segment: {
                Shape: Segment[];
                Name: "Segment";
            };
            Trigger: {
                Shape: Trigger[];
                Name: "Trigger";
            };
            SegmentType: {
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
        RelationName: "Segment" | "OperatingUnit";
        ListRelations: "Segment";
        Relations: {
            Segment: {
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
        RelationName: "OperatingUnit" | "SegmentType" | "Routine" | "Scene";
        ListRelations: "Routine" | "Scene";
        Relations: {
            OperatingUnit: {
                Shape: OperatingUnit;
                Name: "OperatingUnit";
            };
            SegmentType: {
                Shape: SegmentType | null;
                Name: "SegmentType";
            };
            Routine: {
                Shape: Routine[];
                Name: "Routine";
            };
            Scene: {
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
        RelationName: "Segment" | "ActionSequence" | "AutomationLog" | "Routine";
        ListRelations: "ActionSequence" | "AutomationLog" | "Routine";
        Relations: {
            Segment: {
                Shape: Segment;
                Name: "Segment";
            };
            ActionSequence: {
                Shape: ActionSequence[];
                Name: "ActionSequence";
            };
            AutomationLog: {
                Shape: AutomationLog[];
                Name: "AutomationLog";
            };
            Routine: {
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
        RelationName: "Scene" | "Schedule" | "AutomationLog" | "Segment";
        ListRelations: "AutomationLog";
        Relations: {
            Scene: {
                Shape: Scene;
                Name: "Scene";
            };
            Schedule: {
                Shape: Schedule;
                Name: "Schedule";
            };
            AutomationLog: {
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
        RelationName: "ActionSequence" | "event" | "AutomationLog" | "OperatingUnit";
        ListRelations: "ActionSequence" | "AutomationLog";
        Relations: {
            ActionSequence: {
                Shape: ActionSequence[];
                Name: "ActionSequence";
            };
            event: {
                Shape: Event;
                Name: "Event";
            };
            AutomationLog: {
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
        RelationName: "ActionSequence" | "Scene" | "Routine" | "Trigger";
        ListRelations: "ActionSequence";
        Relations: {
            ActionSequence: {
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
        RelationName: "Schedule";
        ListRelations: "Schedule";
        Relations: {
            Schedule: {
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
        RelationName: "ActionSequence" | "cycle" | "Routine";
        ListRelations: "ActionSequence" | "Routine";
        Relations: {
            ActionSequence: {
                Shape: ActionSequence[];
                Name: "ActionSequence";
            };
            cycle: {
                Shape: Cycle;
                Name: "Cycle";
            };
            Routine: {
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
        RelationName: "Event";
        ListRelations: "Event";
        Relations: {
            Event: {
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
        RelationName: "EventType" | "Condition" | "ActionSequence" | "Trigger";
        ListRelations: "Trigger";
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
            Trigger: {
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
        RelationName: "Scene" | "Trigger" | "AutomationLog" | "Schedule" | "Event";
        ListRelations: "Event";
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
            Event: {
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
        RelationName: "Event";
        ListRelations: "Event";
        Relations: {
            Event: {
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
        RelationName: "User" | "Project" | "OperatingUnit" | "Location";
        ListRelations: "User" | "Project" | "OperatingUnit" | "Location";
        Relations: {
            User: {
                Shape: User[];
                Name: "User";
            };
            Project: {
                Shape: Project[];
                Name: "Project";
            };
            OperatingUnit: {
                Shape: OperatingUnit[];
                Name: "OperatingUnit";
            };
            Location: {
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
        RelationName: "MaintenanceReport" | "Ticket" | "Project" | "Document" | "User";
        ListRelations: "MaintenanceReport";
        Relations: {
            MaintenanceReport: {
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
        RelationName: "ServiceReport" | "Project" | "User";
        ListRelations: "ServiceReport";
        Relations: {
            ServiceReport: {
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
        RelationName: "ServiceStaff" | "MaintenanceReport";
        ListRelations: "MaintenanceReport";
        Relations: {
            ServiceStaff: {
                Shape: User | null;
                Name: "User";
            };
            MaintenanceReport: {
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
}
