
Object.defineProperty(exports, "__esModule", { value: true });

const {
  Decimal,
  objectEnumValues,
  makeStrictEnum,
  Public,
  detectRuntime,
} = require('./runtime/index-browser')


const Prisma = {}

exports.Prisma = Prisma
exports.$Enums = {}

/**
 * Prisma Client JS version: 5.6.0
 * Query Engine version: aebc046ce8b88ebbcb45efe31cbe7d06fd6abc0a
 */
Prisma.prismaVersion = {
  client: "5.6.0",
  engine: "aebc046ce8b88ebbcb45efe31cbe7d06fd6abc0a"
}

Prisma.PrismaClientKnownRequestError = () => {
  throw new Error(`PrismaClientKnownRequestError is unable to be run ${runtimeDescription}.
In case this error is unexpected for you, please report it in https://github.com/prisma/prisma/issues`,
)};
Prisma.PrismaClientUnknownRequestError = () => {
  throw new Error(`PrismaClientUnknownRequestError is unable to be run ${runtimeDescription}.
In case this error is unexpected for you, please report it in https://github.com/prisma/prisma/issues`,
)}
Prisma.PrismaClientRustPanicError = () => {
  throw new Error(`PrismaClientRustPanicError is unable to be run ${runtimeDescription}.
In case this error is unexpected for you, please report it in https://github.com/prisma/prisma/issues`,
)}
Prisma.PrismaClientInitializationError = () => {
  throw new Error(`PrismaClientInitializationError is unable to be run ${runtimeDescription}.
In case this error is unexpected for you, please report it in https://github.com/prisma/prisma/issues`,
)}
Prisma.PrismaClientValidationError = () => {
  throw new Error(`PrismaClientValidationError is unable to be run ${runtimeDescription}.
In case this error is unexpected for you, please report it in https://github.com/prisma/prisma/issues`,
)}
Prisma.NotFoundError = () => {
  throw new Error(`NotFoundError is unable to be run ${runtimeDescription}.
In case this error is unexpected for you, please report it in https://github.com/prisma/prisma/issues`,
)}
Prisma.Decimal = Decimal

/**
 * Re-export of sql-template-tag
 */
Prisma.sql = () => {
  throw new Error(`sqltag is unable to be run ${runtimeDescription}.
In case this error is unexpected for you, please report it in https://github.com/prisma/prisma/issues`,
)}
Prisma.empty = () => {
  throw new Error(`empty is unable to be run ${runtimeDescription}.
In case this error is unexpected for you, please report it in https://github.com/prisma/prisma/issues`,
)}
Prisma.join = () => {
  throw new Error(`join is unable to be run ${runtimeDescription}.
In case this error is unexpected for you, please report it in https://github.com/prisma/prisma/issues`,
)}
Prisma.raw = () => {
  throw new Error(`raw is unable to be run ${runtimeDescription}.
In case this error is unexpected for you, please report it in https://github.com/prisma/prisma/issues`,
)}
Prisma.validator = Public.validator

/**
* Extensions
*/
Prisma.getExtensionContext = () => {
  throw new Error(`Extensions.getExtensionContext is unable to be run ${runtimeDescription}.
In case this error is unexpected for you, please report it in https://github.com/prisma/prisma/issues`,
)}
Prisma.defineExtension = () => {
  throw new Error(`Extensions.defineExtension is unable to be run ${runtimeDescription}.
In case this error is unexpected for you, please report it in https://github.com/prisma/prisma/issues`,
)}

/**
 * Shorthand utilities for JSON filtering
 */
Prisma.DbNull = objectEnumValues.instances.DbNull
Prisma.JsonNull = objectEnumValues.instances.JsonNull
Prisma.AnyNull = objectEnumValues.instances.AnyNull

Prisma.NullTypes = {
  DbNull: objectEnumValues.classes.DbNull,
  JsonNull: objectEnumValues.classes.JsonNull,
  AnyNull: objectEnumValues.classes.AnyNull
}

/**
 * Enums
 */

exports.Prisma.TransactionIsolationLevel = makeStrictEnum({
  ReadUncommitted: 'ReadUncommitted',
  ReadCommitted: 'ReadCommitted',
  RepeatableRead: 'RepeatableRead',
  Serializable: 'Serializable'
});

exports.Prisma.OrganizationScalarFieldEnum = {
  id: 'id',
  name: 'name',
  industry: 'industry',
  DeviceIds: 'DeviceIds',
  ItemIds: 'ItemIds',
  ItemTypeIds: 'ItemTypeIds',
  CommunicationPolicyIds: 'CommunicationPolicyIds',
  ParameterIds: 'ParameterIds',
  isDeleted: 'isDeleted',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.VendorAuthTokenScalarFieldEnum = {
  id: 'id',
  authType: 'authType',
  apiToken: 'apiToken',
  clientId: 'clientId',
  clientSecret: 'clientSecret',
  authorizationUrl: 'authorizationUrl',
  tokenUrl: 'tokenUrl',
  redirectUri: 'redirectUri',
  accessToken: 'accessToken',
  requestAccessBodyFormat: 'requestAccessBodyFormat',
  tokenType: 'tokenType',
  expiresOn: 'expiresOn',
  refreshToken: 'refreshToken',
  certificate: 'certificate',
  privateKey: 'privateKey',
  publicKey: 'publicKey',
  macKey: 'macKey',
  macAlgorithm: 'macAlgorithm',
  vendorId: 'vendorId'
};

exports.Prisma.VendorScalarFieldEnum = {
  id: 'id',
  organizationId: 'organizationId',
  name: 'name',
  ItemIds: 'ItemIds',
  ItemTypeIds: 'ItemTypeIds',
  CommunicationPolicyIds: 'CommunicationPolicyIds',
  ParameterIds: 'ParameterIds',
  industry: 'industry',
  isPrimary: 'isPrimary',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.AccountScalarFieldEnum = {
  id: 'id',
  organizationId: 'organizationId',
  email: 'email',
  passwordHash: 'passwordHash',
  salt: 'salt',
  phoneNumber: 'phoneNumber',
  userId: 'userId',
  accessContextId: 'accessContextId',
  roleId: 'roleId',
  isDeleted: 'isDeleted',
  provider: 'provider',
  providerAccountId: 'providerAccountId',
  refresh_token: 'refresh_token',
  access_token: 'access_token',
  expires_at: 'expires_at',
  token_type: 'token_type',
  scope: 'scope',
  id_token: 'id_token',
  session_state: 'session_state',
  isOnline: 'isOnline',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.SessionScalarFieldEnum = {
  id: 'id',
  sessionToken: 'sessionToken',
  userId: 'userId',
  expires: 'expires',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.VerificationTokenScalarFieldEnum = {
  identifier: 'identifier',
  token: 'token',
  expires: 'expires',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.UserScalarFieldEnum = {
  id: 'id',
  SilhouetteId: 'SilhouetteId',
  firstName: 'firstName',
  lastName: 'lastName',
  dob: 'dob',
  occupation: 'occupation',
  profileStatus: 'profileStatus',
  addressId: 'addressId',
  isDeleted: 'isDeleted',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.ApplicationRoleContextScalarFieldEnum = {
  id: 'id',
  psmRoleContextId: 'psmRoleContextId',
  lhtRoleContextId: 'lhtRoleContextId',
  hloRoleContextId: 'hloRoleContextId',
  fusRoleContextId: 'fusRoleContextId',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.ApplicationAccessContextScalarFieldEnum = {
  id: 'id',
  accessToken: 'accessToken',
  psmAccessContextId: 'psmAccessContextId',
  lhtAccessContextId: 'lhtAccessContextId',
  hloAccessContextId: 'hloAccessContextId',
  fusAccessContextId: 'fusAccessContextId',
  isApiAccessEnabled: 'isApiAccessEnabled',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.AccessContextScalarFieldEnum = {
  id: 'id',
  routes: 'routes',
  methods: 'methods',
  actions: 'actions',
  params: 'params',
  query: 'query',
  expirationDate: 'expirationDate',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.RoleScalarFieldEnum = {
  id: 'id',
  name: 'name',
  accessContextId: 'accessContextId',
  organizationId: 'organizationId',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.DocumentScalarFieldEnum = {
  id: 'id',
  name: 'name',
  type: 'type',
  url: 'url',
  projectId: 'projectId',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.ProjectTypeScalarFieldEnum = {
  id: 'id',
  name: 'name',
  organizationId: 'organizationId',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.ProjectScalarFieldEnum = {
  id: 'id',
  name: 'name',
  description: 'description',
  status: 'status',
  projectTypeId: 'projectTypeId',
  pricingPolicyId: 'pricingPolicyId',
  DeviceIds: 'DeviceIds',
  accessCategory: 'accessCategory',
  installationDate: 'installationDate',
  serviceReport: 'serviceReport',
  isLocked: 'isLocked',
  isDeleted: 'isDeleted',
  organizationId: 'organizationId',
  addressId: 'addressId',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.OperatingUnitTypeScalarFieldEnum = {
  id: 'id',
  name: 'name',
  projectId: 'projectId',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.OperatingUnitScalarFieldEnum = {
  id: 'id',
  projectId: 'projectId',
  name: 'name',
  operatingUnitTypeId: 'operatingUnitTypeId',
  DeviceIds: 'DeviceIds',
  addressId: 'addressId',
  isDeleted: 'isDeleted',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.SegmentTypeScalarFieldEnum = {
  id: 'id',
  name: 'name',
  operatingUnitId: 'operatingUnitId',
  projectId: 'projectId',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.SegmentScalarFieldEnum = {
  id: 'id',
  operatingUnitId: 'operatingUnitId',
  projectId: 'projectId',
  name: 'name',
  segmentTypeId: 'segmentTypeId',
  DeviceIds: 'DeviceIds',
  isDeleted: 'isDeleted',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.SceneScalarFieldEnum = {
  id: 'id',
  projectId: 'projectId',
  segmentId: 'segmentId',
  operatingUnitId: 'operatingUnitId',
  name: 'name',
  status: 'status',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.RoutineScalarFieldEnum = {
  id: 'id',
  name: 'name',
  sceneId: 'sceneId',
  scheduleId: 'scheduleId',
  projectId: 'projectId',
  operatingUnitId: 'operatingUnitId',
  segmentId: 'segmentId',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.TriggerScalarFieldEnum = {
  id: 'id',
  name: 'name',
  eventId: 'eventId',
  projectId: 'projectId',
  operatingUnitId: 'operatingUnitId',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.AutomationLogScalarFieldEnum = {
  id: 'id',
  fromDate: 'fromDate',
  toDate: 'toDate',
  sceneId: 'sceneId',
  routineId: 'routineId',
  triggerId: 'triggerId',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.CycleScalarFieldEnum = {
  id: 'id',
  Occurance: 'Occurance',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.ScheduleScalarFieldEnum = {
  id: 'id',
  cycleId: 'cycleId',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.EventTypeScalarFieldEnum = {
  id: 'id',
  name: 'name',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.EventScalarFieldEnum = {
  id: 'id',
  DeviceId: 'DeviceId',
  conditionId: 'conditionId',
  actionSequenceId: 'actionSequenceId',
  eventTypeId: 'eventTypeId',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.ActionSequenceScalarFieldEnum = {
  id: 'id',
  ActionId: 'ActionId',
  time: 'time',
  order: 'order',
  sceneId: 'sceneId',
  triggerId: 'triggerId',
  automationLogId: 'automationLogId',
  scheduleId: 'scheduleId',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.ConditionScalarFieldEnum = {
  id: 'id',
  ParameterId: 'ParameterId',
  rangeMin: 'rangeMin',
  rangeMax: 'rangeMax',
  isMet: 'isMet',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.AddressScalarFieldEnum = {
  id: 'id',
  house: 'house',
  block: 'block',
  street: 'street',
  city: 'city',
  state: 'state',
  country: 'country',
  zip: 'zip',
  isDeleted: 'isDeleted',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.LocationScalarFieldEnum = {
  id: 'id',
  addressId: 'addressId',
  lat: 'lat',
  lon: 'lon',
  isDeleted: 'isDeleted',
  LocationType: 'LocationType',
  hierarcy: 'hierarcy',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.ServiceReportScalarFieldEnum = {
  id: 'id',
  projectId: 'projectId',
  maintenanceUser: 'maintenanceUser',
  warrantyDocument: 'warrantyDocument',
  ticketId: 'ticketId',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.TicketScalarFieldEnum = {
  id: 'id',
  userId: 'userId',
  issueType: 'issueType',
  issueRaised: 'issueRaised',
  ticketDescription: 'ticketDescription',
  DeviceId: 'DeviceId',
  projectId: 'projectId',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.ServiceLogScalarFieldEnum = {
  id: 'id',
  DeviceLogIds: 'DeviceLogIds',
  issueType: 'issueType',
  issueRaised: 'issueRaised',
  serviceDate: 'serviceDate',
  serviceStaff: 'serviceStaff',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.MaintenanceReportScalarFieldEnum = {
  id: 'id',
  documentId: 'documentId',
  serviceLogId: 'serviceLogId',
  serviceReportId: 'serviceReportId',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.PricingPolicyScalarFieldEnum = {
  id: 'id',
  amount: 'amount',
  currency: 'currency',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.SortOrder = {
  asc: 'asc',
  desc: 'desc'
};

exports.Prisma.NullableJsonNullValueInput = {
  DbNull: Prisma.DbNull,
  JsonNull: Prisma.JsonNull
};

exports.Prisma.QueryMode = {
  default: 'default',
  insensitive: 'insensitive'
};

exports.Prisma.JsonNullValueFilter = {
  DbNull: Prisma.DbNull,
  JsonNull: Prisma.JsonNull,
  AnyNull: Prisma.AnyNull
};

exports.Prisma.NullsOrder = {
  first: 'first',
  last: 'last'
};
exports.Industry = exports.$Enums.Industry = {
  AGRICULTURE: 'AGRICULTURE',
  AUTOMOTIVE: 'AUTOMOTIVE',
  BANKING_FINANCE: 'BANKING_FINANCE',
  CONSTRUCTION: 'CONSTRUCTION',
  EDUCATION: 'EDUCATION',
  ENERGY: 'ENERGY',
  HEALTHCARE: 'HEALTHCARE',
  HOSPITALITY: 'HOSPITALITY',
  INFORMATION_TECHNOLOGY: 'INFORMATION_TECHNOLOGY',
  MANUFACTURING: 'MANUFACTURING',
  MEDIA_ENTERTAINMENT: 'MEDIA_ENTERTAINMENT',
  REAL_ESTATE: 'REAL_ESTATE',
  RETAIL: 'RETAIL',
  TELECOMMUNICATIONS: 'TELECOMMUNICATIONS',
  TRANSPORTATION: 'TRANSPORTATION',
  IOT: 'IOT',
  MARKETING: 'MARKETING',
  CONSULTING: 'CONSULTING',
  LOGISTICS: 'LOGISTICS',
  OTHER: 'OTHER'
};

exports.AuthType = exports.$Enums.AuthType = {
  OAUTH2: 'OAUTH2',
  Credentials: 'Credentials',
  JWT: 'JWT',
  Certificate: 'Certificate'
};

exports.TokenType = exports.$Enums.TokenType = {
  Bearer: 'Bearer',
  MAC: 'MAC'
};

exports.Occupation = exports.$Enums.Occupation = {
  EMPLOYEE: 'EMPLOYEE',
  MANAGER: 'MANAGER',
  CEO: 'CEO',
  CFO: 'CFO',
  CTO: 'CTO',
  CIO: 'CIO',
  HR_MANAGER: 'HR_MANAGER',
  MARKETING_MANAGER: 'MARKETING_MANAGER',
  SALES_MANAGER: 'SALES_MANAGER',
  PROJECT_MANAGER: 'PROJECT_MANAGER',
  SOFTWARE_ENGINEER: 'SOFTWARE_ENGINEER',
  HARDWARE_ENGINEER: 'HARDWARE_ENGINEER',
  DATA_ANALYST: 'DATA_ANALYST',
  BUSINESS_ANALYST: 'BUSINESS_ANALYST',
  DESIGNER: 'DESIGNER',
  CUSTOMER_SUPPORT: 'CUSTOMER_SUPPORT',
  ADMINISTRATIVE_STAFF: 'ADMINISTRATIVE_STAFF',
  INTERN: 'INTERN',
  OTHER: 'OTHER'
};

exports.CycleOccurance = exports.$Enums.CycleOccurance = {
  HOURLY: 'HOURLY',
  DAILY: 'DAILY',
  MONTHLY: 'MONTHLY',
  YEARLY: 'YEARLY'
};

exports.LocationType = exports.$Enums.LocationType = {
  CITY: 'CITY',
  SUBURB: 'SUBURB',
  TOWN: 'TOWN',
  VILLAGE: 'VILLAGE',
  RURAL_AREA: 'RURAL_AREA',
  COUNTRY: 'COUNTRY',
  CONTINENT: 'CONTINENT',
  OFFICE_BUILDING: 'OFFICE_BUILDING',
  FACTORY: 'FACTORY',
  WAREHOUSE: 'WAREHOUSE',
  RETAIL_STORE: 'RETAIL_STORE',
  RESTAURANT: 'RESTAURANT',
  HOTEL: 'HOTEL',
  HOSPITAL: 'HOSPITAL',
  SCHOOL: 'SCHOOL',
  UNIVERSITY: 'UNIVERSITY',
  AIRPORT: 'AIRPORT',
  PORT: 'PORT',
  TRAIN_STATION: 'TRAIN_STATION',
  BUS_STATION: 'BUS_STATION',
  PARK: 'PARK',
  BEACH: 'BEACH',
  MOUNTAIN: 'MOUNTAIN',
  FOREST: 'FOREST',
  DESERT: 'DESERT',
  ISLAND: 'ISLAND',
  RESIDENTIAL: 'RESIDENTIAL',
  INDUSTRIAL: 'INDUSTRIAL',
  MUNICIPAL: 'MUNICIPAL',
  OTHER: 'OTHER'
};

exports.IssueType = exports.$Enums.IssueType = {
  HARDWARE: 'HARDWARE',
  SOFTWARE: 'SOFTWARE',
  NETWORK: 'NETWORK',
  ACCOUNT_ACCESS: 'ACCOUNT_ACCESS',
  PAYMENT: 'PAYMENT',
  BILLING: 'BILLING',
  PRODUCT_RETURN: 'PRODUCT_RETURN',
  SHIPPING: 'SHIPPING',
  CUSTOMER_SERVICE: 'CUSTOMER_SERVICE',
  TECHNICAL_SUPPORT: 'TECHNICAL_SUPPORT',
  WARRANTY: 'WARRANTY',
  REPAIR: 'REPAIR',
  INSTALLATION: 'INSTALLATION',
  UPGRADE: 'UPGRADE',
  MAINTENANCE: 'MAINTENANCE',
  REFUND: 'REFUND',
  COMPLAINT: 'COMPLAINT',
  SUGGESTION: 'SUGGESTION',
  OTHER: 'OTHER'
};

exports.CurrencyType = exports.$Enums.CurrencyType = {
  USD: 'USD',
  EUR: 'EUR',
  GBP: 'GBP',
  JPY: 'JPY',
  AUD: 'AUD',
  CAD: 'CAD',
  CNY: 'CNY',
  INR: 'INR',
  BRL: 'BRL',
  MXN: 'MXN'
};

exports.Prisma.ModelName = {
  Organization: 'Organization',
  VendorAuthToken: 'VendorAuthToken',
  Vendor: 'Vendor',
  Account: 'Account',
  Session: 'Session',
  VerificationToken: 'VerificationToken',
  User: 'User',
  ApplicationRoleContext: 'ApplicationRoleContext',
  ApplicationAccessContext: 'ApplicationAccessContext',
  AccessContext: 'AccessContext',
  Role: 'Role',
  Document: 'Document',
  ProjectType: 'ProjectType',
  Project: 'Project',
  OperatingUnitType: 'OperatingUnitType',
  OperatingUnit: 'OperatingUnit',
  SegmentType: 'SegmentType',
  Segment: 'Segment',
  Scene: 'Scene',
  Routine: 'Routine',
  Trigger: 'Trigger',
  AutomationLog: 'AutomationLog',
  Cycle: 'Cycle',
  Schedule: 'Schedule',
  EventType: 'EventType',
  Event: 'Event',
  ActionSequence: 'ActionSequence',
  Condition: 'Condition',
  Address: 'Address',
  Location: 'Location',
  ServiceReport: 'ServiceReport',
  Ticket: 'Ticket',
  ServiceLog: 'ServiceLog',
  MaintenanceReport: 'MaintenanceReport',
  PricingPolicy: 'PricingPolicy'
};

/**
 * This is a stub Prisma Client that will error at runtime if called.
 */
class PrismaClient {
  constructor() {
    return new Proxy(this, {
      get(target, prop) {
        const runtime = detectRuntime()
        const edgeRuntimeName = {
          'workerd': 'Cloudflare Workers',
          'deno': 'Deno and Deno Deploy',
          'netlify': 'Netlify Edge Functions',
          'edge-light': 'Vercel Edge Functions',
        }[runtime]

        let message = 'PrismaClient is unable to run in '
        if (edgeRuntimeName !== undefined) {
          message += edgeRuntimeName + '. As an alternative, try Accelerate: https://pris.ly/d/accelerate.'
        } else {
          message += 'this browser environment, or has been bundled for the browser (running in `' + runtime + '`).'
        }
        
        message += `
If this is unexpected, please open an issue: https://github.com/prisma/prisma/issues`

        throw new Error(message)
      }
    })
  }
}

exports.PrismaClient = PrismaClient

Object.assign(exports, Prisma)
