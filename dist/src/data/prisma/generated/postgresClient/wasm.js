
Object.defineProperty(exports, "__esModule", { value: true });

const {
  Decimal,
  objectEnumValues,
  makeStrictEnum,
  Public,
  getRuntime,
} = require('./runtime/index-browser.js')


const Prisma = {}

exports.Prisma = Prisma
exports.$Enums = {}

/**
 * Prisma Client JS version: 5.15.0
 * Query Engine version: 12e25d8d06f6ea5a0252864dd9a03b1bb51f3022
 */
Prisma.prismaVersion = {
  client: "5.15.0",
  engine: "12e25d8d06f6ea5a0252864dd9a03b1bb51f3022"
}

Prisma.PrismaClientKnownRequestError = () => {
  const runtimeName = getRuntime().prettyName;
  throw new Error(`PrismaClientKnownRequestError is unable to run in this browser environment, or has been bundled for the browser (running in ${runtimeName}).
In case this error is unexpected for you, please report it in https://pris.ly/prisma-prisma-bug-report`,
)};
Prisma.PrismaClientUnknownRequestError = () => {
  const runtimeName = getRuntime().prettyName;
  throw new Error(`PrismaClientUnknownRequestError is unable to run in this browser environment, or has been bundled for the browser (running in ${runtimeName}).
In case this error is unexpected for you, please report it in https://pris.ly/prisma-prisma-bug-report`,
)}
Prisma.PrismaClientRustPanicError = () => {
  const runtimeName = getRuntime().prettyName;
  throw new Error(`PrismaClientRustPanicError is unable to run in this browser environment, or has been bundled for the browser (running in ${runtimeName}).
In case this error is unexpected for you, please report it in https://pris.ly/prisma-prisma-bug-report`,
)}
Prisma.PrismaClientInitializationError = () => {
  const runtimeName = getRuntime().prettyName;
  throw new Error(`PrismaClientInitializationError is unable to run in this browser environment, or has been bundled for the browser (running in ${runtimeName}).
In case this error is unexpected for you, please report it in https://pris.ly/prisma-prisma-bug-report`,
)}
Prisma.PrismaClientValidationError = () => {
  const runtimeName = getRuntime().prettyName;
  throw new Error(`PrismaClientValidationError is unable to run in this browser environment, or has been bundled for the browser (running in ${runtimeName}).
In case this error is unexpected for you, please report it in https://pris.ly/prisma-prisma-bug-report`,
)}
Prisma.NotFoundError = () => {
  const runtimeName = getRuntime().prettyName;
  throw new Error(`NotFoundError is unable to run in this browser environment, or has been bundled for the browser (running in ${runtimeName}).
In case this error is unexpected for you, please report it in https://pris.ly/prisma-prisma-bug-report`,
)}
Prisma.Decimal = Decimal

/**
 * Re-export of sql-template-tag
 */
Prisma.sql = () => {
  const runtimeName = getRuntime().prettyName;
  throw new Error(`sqltag is unable to run in this browser environment, or has been bundled for the browser (running in ${runtimeName}).
In case this error is unexpected for you, please report it in https://pris.ly/prisma-prisma-bug-report`,
)}
Prisma.empty = () => {
  const runtimeName = getRuntime().prettyName;
  throw new Error(`empty is unable to run in this browser environment, or has been bundled for the browser (running in ${runtimeName}).
In case this error is unexpected for you, please report it in https://pris.ly/prisma-prisma-bug-report`,
)}
Prisma.join = () => {
  const runtimeName = getRuntime().prettyName;
  throw new Error(`join is unable to run in this browser environment, or has been bundled for the browser (running in ${runtimeName}).
In case this error is unexpected for you, please report it in https://pris.ly/prisma-prisma-bug-report`,
)}
Prisma.raw = () => {
  const runtimeName = getRuntime().prettyName;
  throw new Error(`raw is unable to run in this browser environment, or has been bundled for the browser (running in ${runtimeName}).
In case this error is unexpected for you, please report it in https://pris.ly/prisma-prisma-bug-report`,
)}
Prisma.validator = Public.validator

/**
* Extensions
*/
Prisma.getExtensionContext = () => {
  const runtimeName = getRuntime().prettyName;
  throw new Error(`Extensions.getExtensionContext is unable to run in this browser environment, or has been bundled for the browser (running in ${runtimeName}).
In case this error is unexpected for you, please report it in https://pris.ly/prisma-prisma-bug-report`,
)}
Prisma.defineExtension = () => {
  const runtimeName = getRuntime().prettyName;
  throw new Error(`Extensions.defineExtension is unable to run in this browser environment, or has been bundled for the browser (running in ${runtimeName}).
In case this error is unexpected for you, please report it in https://pris.ly/prisma-prisma-bug-report`,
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

exports.Prisma.ClusterScalarFieldEnum = {
  id: 'id',
  name: 'name',
  domain: 'domain',
  icon: 'icon',
  industry: 'industry',
  DeviceIds: 'DeviceIds',
  ItemIds: 'ItemIds',
  ItemTypeIds: 'ItemTypeIds',
  CommunicationPolicyIds: 'CommunicationPolicyIds',
  ParameterIds: 'ParameterIds',
  isClusterSetup: 'isClusterSetup',
  setupState: 'setupState',
  paymentPlan: 'paymentPlan',
  clusterType: 'clusterType',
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
  headers: 'headers',
  requestAccessBodyFormat: 'requestAccessBodyFormat',
  tokenType: 'tokenType',
  expiresOn: 'expiresOn',
  refreshToken: 'refreshToken',
  certificate: 'certificate',
  privateKey: 'privateKey',
  publicKey: 'publicKey',
  macKey: 'macKey',
  macAlgorithm: 'macAlgorithm',
  vendorId: 'vendorId',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.VendorScalarFieldEnum = {
  id: 'id',
  clusterId: 'clusterId',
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
  email: 'email',
  passwordHash: 'passwordHash',
  salt: 'salt',
  phoneNumber: 'phoneNumber',
  userId: 'userId',
  alexaUserId: 'alexaUserId',
  applicationAccessContextId: 'applicationAccessContextId',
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
  updatedAt: 'updatedAt',
  paymentPlan: 'paymentPlan'
};

exports.Prisma.PaymentTransactionScalarFieldEnum = {
  id: 'id',
  accountId: 'accountId',
  orderId: 'orderId',
  paymentId: 'paymentId',
  paymentMethod: 'paymentMethod',
  amount: 'amount',
  paymentPlan: 'paymentPlan'
};

exports.Prisma.UserSessionScalarFieldEnum = {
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
  language: 'language',
  timezone: 'timezone',
  desktopPushNotification: 'desktopPushNotification',
  mobilePushNotification: 'mobilePushNotification',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.ApplicationAccessContextScalarFieldEnum = {
  id: 'id',
  accessToken: 'accessToken',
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
  applicationType: 'applicationType',
  clusterId: 'clusterId',
  expirationDate: 'expirationDate',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.RoleScalarFieldEnum = {
  id: 'id',
  name: 'name',
  accessContextId: 'accessContextId',
  clusterId: 'clusterId',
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
  clusterId: 'clusterId',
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
  clusterId: 'clusterId',
  addressId: 'addressId',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.SpaceTypeScalarFieldEnum = {
  id: 'id',
  name: 'name',
  projectId: 'projectId',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.SpaceScalarFieldEnum = {
  id: 'id',
  projectId: 'projectId',
  name: 'name',
  alexaDeviceId: 'alexaDeviceId',
  spaceTypeId: 'spaceTypeId',
  DeviceIds: 'DeviceIds',
  numberOfFloors: 'numberOfFloors',
  addressId: 'addressId',
  isDeleted: 'isDeleted',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.SegmentTypeScalarFieldEnum = {
  id: 'id',
  name: 'name',
  spaceId: 'spaceId',
  projectId: 'projectId',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.SegmentScalarFieldEnum = {
  id: 'id',
  spaceId: 'spaceId',
  projectId: 'projectId',
  name: 'name',
  segmentTypeId: 'segmentTypeId',
  floorNumber: 'floorNumber',
  DeviceIds: 'DeviceIds',
  isDeleted: 'isDeleted',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.SceneScalarFieldEnum = {
  id: 'id',
  projectId: 'projectId',
  segmentId: 'segmentId',
  spaceId: 'spaceId',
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
  spaceId: 'spaceId',
  segmentId: 'segmentId',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.TriggerScalarFieldEnum = {
  id: 'id',
  name: 'name',
  eventId: 'eventId',
  projectId: 'projectId',
  spaceId: 'spaceId',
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

exports.SetupState = exports.$Enums.SetupState = {
  START: 'START',
  ORGANIZATION: 'ORGANIZATION',
  PROJECT: 'PROJECT',
  DEVICE: 'DEVICE',
  ANALYTICS: 'ANALYTICS',
  APPLICATION: 'APPLICATION',
  DONE: 'DONE'
};

exports.SubscriptionPlan = exports.$Enums.SubscriptionPlan = {
  FREE: 'FREE',
  PREMIUM: 'PREMIUM',
  ENTERPRISE: 'ENTERPRISE'
};

exports.ClusterType = exports.$Enums.ClusterType = {
  FREE: 'FREE',
  DEVELOPMENT: 'DEVELOPMENT',
  STAGE: 'STAGE',
  PRODUCTION: 'PRODUCTION'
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

exports.ApplicationType = exports.$Enums.ApplicationType = {
  HALO: 'HALO',
  PRISM: 'PRISM',
  SPOTLIGHT: 'SPOTLIGHT',
  LIGHTHOUSE: 'LIGHTHOUSE',
  FUELSERVER: 'FUELSERVER'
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
  Cluster: 'Cluster',
  VendorAuthToken: 'VendorAuthToken',
  Vendor: 'Vendor',
  Account: 'Account',
  PaymentTransaction: 'PaymentTransaction',
  UserSession: 'UserSession',
  VerificationToken: 'VerificationToken',
  User: 'User',
  ApplicationAccessContext: 'ApplicationAccessContext',
  AccessContext: 'AccessContext',
  Role: 'Role',
  Document: 'Document',
  ProjectType: 'ProjectType',
  Project: 'Project',
  SpaceType: 'SpaceType',
  Space: 'Space',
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
        let message
        const runtime = getRuntime()
        if (runtime.isEdge) {
          message = `PrismaClient is not configured to run in ${runtime.prettyName}. In order to run Prisma Client on edge runtime, either:
- Use Prisma Accelerate: https://pris.ly/d/accelerate
- Use Driver Adapters: https://pris.ly/d/driver-adapters
`;
        } else {
          message = 'PrismaClient is unable to run in this browser environment, or has been bundled for the browser (running in `' + runtime.prettyName + '`).'
        }
        
        message += `
If this is unexpected, please open an issue: https://pris.ly/prisma-prisma-bug-report`

        throw new Error(message)
      }
    })
  }
}

exports.PrismaClient = PrismaClient

Object.assign(exports, Prisma)
