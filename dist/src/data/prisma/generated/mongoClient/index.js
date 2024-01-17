
Object.defineProperty(exports, "__esModule", { value: true });

const {
  PrismaClientKnownRequestError,
  PrismaClientUnknownRequestError,
  PrismaClientRustPanicError,
  PrismaClientInitializationError,
  PrismaClientValidationError,
  NotFoundError,
  getPrismaClient,
  sqltag,
  empty,
  join,
  raw,
  Decimal,
  Debug,
  objectEnumValues,
  makeStrictEnum,
  Extensions,
  warnOnce,
  defineDmmfProperty,
  Public,
} = require('./runtime/library')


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

Prisma.PrismaClientKnownRequestError = PrismaClientKnownRequestError;
Prisma.PrismaClientUnknownRequestError = PrismaClientUnknownRequestError
Prisma.PrismaClientRustPanicError = PrismaClientRustPanicError
Prisma.PrismaClientInitializationError = PrismaClientInitializationError
Prisma.PrismaClientValidationError = PrismaClientValidationError
Prisma.NotFoundError = NotFoundError
Prisma.Decimal = Decimal

/**
 * Re-export of sql-template-tag
 */
Prisma.sql = sqltag
Prisma.empty = empty
Prisma.join = join
Prisma.raw = raw
Prisma.validator = Public.validator

/**
* Extensions
*/
Prisma.getExtensionContext = Extensions.getExtensionContext
Prisma.defineExtension = Extensions.defineExtension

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


  const path = require('path')

/**
 * Enums
 */
exports.Prisma.ItemScalarFieldEnum = {
  id: 'id',
  name: 'name',
  image: 'image',
  vendorId: 'vendorId',
  organizationId: 'organizationId',
  itemCode: 'itemCode',
  itemTypeId: 'itemTypeId',
  metadata: 'metadata',
  communicationPolicyId: 'communicationPolicyId',
  firmware: 'firmware',
  itemVersion: 'itemVersion',
  description: 'description',
  tags: 'tags',
  isSecure: 'isSecure',
  isDeleted: 'isDeleted',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.ItemTypeScalarFieldEnum = {
  id: 'id',
  name: 'name',
  vendorId: 'vendorId',
  organizationId: 'organizationId',
  description: 'description',
  parameterIds: 'parameterIds',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.ItemConfigurationScalarFieldEnum = {
  id: 'id',
  componentCount: 'componentCount',
  itemId: 'itemId',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.ItemConfigParameterScalarFieldEnum = {
  id: 'id',
  itemConfigurationId: 'itemConfigurationId',
  parameterId: 'parameterId',
  pins: 'pins',
  type: 'type',
  componentNumber: 'componentNumber',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.DeviceScalarFieldEnum = {
  id: 'id',
  deviceName: 'deviceName',
  itemId: 'itemId',
  organizationId: 'organizationId',
  projectId: 'projectId',
  deviceStatus: 'deviceStatus',
  metadata: 'metadata',
  deviceState: 'deviceState',
  serialNumber: 'serialNumber',
  locationId: 'locationId',
  provisionState: 'provisionState',
  isDeleted: 'isDeleted',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.ComponentScalarFieldEnum = {
  id: 'id',
  componentState: 'componentState',
  activeActionId: 'activeActionId',
  componentNumber: 'componentNumber',
  isDeleted: 'isDeleted',
  deviceId: 'deviceId',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.ConnectionPolicyScalarFieldEnum = {
  id: 'id',
  connectionString: 'connectionString',
  communicationType: 'communicationType',
  connectionType: 'connectionType',
  shadowName: 'shadowName',
  communicationPolicyId: 'communicationPolicyId',
  apiKey: 'apiKey',
  deviceId: 'deviceId',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.AccessPolicyScalarFieldEnum = {
  id: 'id',
  name: 'name',
  accountIds: 'accountIds',
  accessContextId: 'accessContextId',
  deviceId: 'deviceId',
  idTags: 'idTags',
  accessCategory: 'accessCategory',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.ParameterScalarFieldEnum = {
  id: 'id',
  name: 'name',
  value: 'value',
  type: 'type',
  pinCount: 'pinCount',
  pinType: 'pinType',
  vendorId: 'vendorId',
  organizationId: 'organizationId',
  itemTypeIds: 'itemTypeIds',
  messagingPolicyIds: 'messagingPolicyIds',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.TransactionScalarFieldEnum = {
  id: 'id',
  topic: 'topic',
  QOS: 'QOS',
  payload: 'payload',
  isConfirmation: 'isConfirmation',
  messagingPolicyId: 'messagingPolicyId',
  actionId: 'actionId',
  componentId: 'componentId',
  expiryDate: 'expiryDate',
  metadata: 'metadata',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt',
  sessionId: 'sessionId'
};

exports.Prisma.ActionScalarFieldEnum = {
  id: 'id',
  actionType: 'actionType',
  accountId: 'accountId',
  status: 'status',
  isUserGenerated: 'isUserGenerated',
  isAutomated: 'isAutomated',
  isValid: 'isValid',
  metadata: 'metadata',
  componentIds: 'componentIds',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.CertificateScalarFieldEnum = {
  id: 'id',
  certificateId: 'certificateId',
  certificateARN: 'certificateARN',
  certificatePEM: 'certificatePEM',
  privateKey: 'privateKey',
  publicKey: 'publicKey',
  connectionPolicyId: 'connectionPolicyId',
  accessToken: 'accessToken',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.CommunicationPolicyScalarFieldEnum = {
  id: 'id',
  name: 'name',
  itemTypeId: 'itemTypeId',
  organizationId: 'organizationId',
  vendorId: 'vendorId',
  version: 'version',
  messageFormat: 'messageFormat',
  messageStructure: 'messageStructure',
  confMessageStructure: 'confMessageStructure',
  defaultConfMessage: 'defaultConfMessage',
  protocol: 'protocol',
  isFirmwareControlled: 'isFirmwareControlled',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.MessagingPolicyScalarFieldEnum = {
  id: 'id',
  parameterIds: 'parameterIds',
  topic: 'topic',
  QOS: 'QOS',
  retain: 'retain',
  messageExpiry: 'messageExpiry',
  correlationData: 'correlationData',
  payloadFormat: 'payloadFormat',
  confPayloadFormat: 'confPayloadFormat',
  frequency: 'frequency',
  accessToken: 'accessToken',
  isLoggedMessage: 'isLoggedMessage',
  messageType: 'messageType',
  commandType: 'commandType',
  policyType: 'policyType',
  communicationPolicyId: 'communicationPolicyId',
  sessionConfigId: 'sessionConfigId',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.NotificationScalarFieldEnum = {
  id: 'id',
  message: 'message',
  receipientId: 'receipientId',
  notificationType: 'notificationType',
  applicationId: 'applicationId',
  contextActionId: 'contextActionId',
  queueWeight: 'queueWeight',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.RecieptScalarFieldEnum = {
  id: 'id',
  notificationId: 'notificationId',
  receipientId: 'receipientId',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.SilhouetteScalarFieldEnum = {
  id: 'id',
  outline: 'outline',
  shadow: 'shadow',
  viewLogId: 'viewLogId',
  activityLogId: 'activityLogId',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.ActivityLogScalarFieldEnum = {
  id: 'id',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.ViewLogScalarFieldEnum = {
  id: 'id',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.InteractionLogScalarFieldEnum = {
  id: 'id',
  log: 'log',
  ipAddress: 'ipAddress',
  deviceId: 'deviceId',
  os: 'os',
  metadata: 'metadata',
  fromDate: 'fromDate',
  toDate: 'toDate',
  historicViewLogId: 'historicViewLogId',
  sessionViewLogId: 'sessionViewLogId',
  highlightedViewLogId: 'highlightedViewLogId',
  historicActivityLogId: 'historicActivityLogId',
  sessionActivityLogId: 'sessionActivityLogId',
  highlightedActivityLogId: 'highlightedActivityLogId',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.DashboardScalarFieldEnum = {
  id: 'id',
  name: 'name',
  projectId: 'projectId',
  organizationId: 'organizationId',
  deviceId: 'deviceId',
  itemId: 'itemId',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.AnalyticScalarFieldEnum = {
  id: 'id',
  name: 'name',
  x: 'x',
  y: 'y',
  data: 'data',
  position: 'position',
  height: 'height',
  width: 'width',
  template: 'template',
  dashboardId: 'dashboardId',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.QueriesScalarFieldEnum = {
  id: 'id',
  service: 'service',
  analyticId: 'analyticId',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.RevisionScalarFieldEnum = {
  id: 'id',
  accountId: 'accountId',
  documentId: 'documentId',
  documentName: 'documentName',
  requestedUpdate: 'requestedUpdate',
  oldDocument: 'oldDocument',
  newDocument: 'newDocument',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.SessionScalarFieldEnum = {
  id: 'id',
  sessionConfigId: 'sessionConfigId',
  deviceId: 'deviceId',
  activeActionId: 'activeActionId',
  isActive: 'isActive',
  uniqueKey: 'uniqueKey',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.SessionConfigScalarFieldEnum = {
  id: 'id',
  update: 'update',
  start: 'start',
  stop: 'stop',
  timeout: 'timeout',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.SortOrder = {
  asc: 'asc',
  desc: 'desc'
};

exports.Prisma.QueryMode = {
  default: 'default',
  insensitive: 'insensitive'
};
exports.ParameterType = exports.$Enums.ParameterType = {
  DEVICE: 'DEVICE',
  COMPONENT: 'COMPONENT'
};

exports.DeviceState = exports.$Enums.DeviceState = {
  ACTIVE: 'ACTIVE',
  INACTIVE: 'INACTIVE',
  MAINTENANCE: 'MAINTENANCE',
  ERROR: 'ERROR',
  OFFLINE: 'OFFLINE',
  ONLINE: 'ONLINE',
  DISABLED: 'DISABLED',
  PENDING: 'PENDING',
  UNKNOWN: 'UNKNOWN',
  AVAILABLE: 'AVAILABLE',
  PREPARING: 'PREPARING',
  CHARGING: 'CHARGING',
  SUSPENDEDEVSE: 'SUSPENDEDEVSE',
  SUSPENDEDEV: 'SUSPENDEDEV',
  FINISHING: 'FINISHING',
  RESERVED: 'RESERVED',
  UNAVAILABLE: 'UNAVAILABLE',
  FAULTED: 'FAULTED'
};

exports.ProvisionState = exports.$Enums.ProvisionState = {
  PENDING: 'PENDING',
  IN_PROGRESS: 'IN_PROGRESS',
  COMPLETED: 'COMPLETED',
  FAILED: 'FAILED'
};

exports.ComponentState = exports.$Enums.ComponentState = {
  AVAILABLE: 'AVAILABLE',
  PREPARING: 'PREPARING',
  CHARGING: 'CHARGING',
  SUSPENDEDEVSE: 'SUSPENDEDEVSE',
  SUSPENDEDEV: 'SUSPENDEDEV',
  FINISHING: 'FINISHING',
  RESERVED: 'RESERVED',
  UNAVAILABLE: 'UNAVAILABLE',
  FAULTED: 'FAULTED'
};

exports.ProtocolType = exports.$Enums.ProtocolType = {
  WEBSOCKET: 'WEBSOCKET',
  MQTT: 'MQTT',
  HTTP: 'HTTP',
  ZIGBEE: 'ZIGBEE',
  BLEMESH: 'BLEMESH'
};

exports.ConnectionType = exports.$Enums.ConnectionType = {
  API: 'API',
  MQTT: 'MQTT',
  WEBSOCKET: 'WEBSOCKET',
  BLUETOOTH: 'BLUETOOTH'
};

exports.AccessCategory = exports.$Enums.AccessCategory = {
  PRIVATE: 'PRIVATE',
  PUBLIC: 'PUBLIC'
};

exports.VariableType = exports.$Enums.VariableType = {
  STRING: 'STRING',
  INTEGER: 'INTEGER',
  FLOAT: 'FLOAT',
  BOOLEAN: 'BOOLEAN',
  ARRAY: 'ARRAY',
  INTEGER_RANGE: 'INTEGER_RANGE',
  FLOAT_RANGE: 'FLOAT_RANGE',
  ENUM: 'ENUM',
  JSON: 'JSON'
};

exports.PinType = exports.$Enums.PinType = {
  DIGITAL: 'DIGITAL',
  ANALOG: 'ANALOG'
};

exports.MessageType = exports.$Enums.MessageType = {
  ON_OFF: 'ON_OFF',
  SET_ADJUST: 'SET_ADJUST',
  GETDATA: 'GETDATA',
  TOGGLE: 'TOGGLE',
  CONTROL: 'CONTROL',
  SENSING: 'SENSING',
  SECURITY: 'SECURITY',
  CONNECTION: 'CONNECTION',
  START_STOP: 'START_STOP',
  LOCK_UNLOCK: 'LOCK_UNLOCK',
  ARM_DISARM: 'ARM_DISARM',
  EMERGENCY: 'EMERGENCY',
  PLAYBACK: 'PLAYBACK',
  QUERY: 'QUERY',
  CALIBRATION: 'CALIBRATION',
  DIAGNOSTIC: 'DIAGNOSTIC',
  UPDATE: 'UPDATE',
  STATUS: 'STATUS',
  WRITE: 'WRITE',
  NOTIFICATION: 'NOTIFICATION',
  CONFIGURATION: 'CONFIGURATION',
  AUTHENTICATE: 'AUTHENTICATE',
  GROUPING: 'GROUPING',
  SCENE: 'SCENE',
  GEOFENCING: 'GEOFENCING',
  SESSION: 'SESSION',
  FIRMWARE: 'FIRMWARE'
};

exports.MessageFormat = exports.$Enums.MessageFormat = {
  JSON: 'JSON',
  ARRAY: 'ARRAY'
};

exports.CommandType = exports.$Enums.CommandType = {
  SUBSCRIBE: 'SUBSCRIBE',
  PUBLISH: 'PUBLISH',
  POST: 'POST',
  GET: 'GET'
};

exports.PolicyType = exports.$Enums.PolicyType = {
  BOOT: 'BOOT',
  SYNC: 'SYNC',
  QUERY: 'QUERY',
  EXECUTE: 'EXECUTE'
};

exports.NotificationType = exports.$Enums.NotificationType = {
  ALERT: 'ALERT',
  UPDATE: 'UPDATE',
  ERROR: 'ERROR',
  PUSH: 'PUSH',
  LOG: 'LOG'
};

exports.ApplicationId = exports.$Enums.ApplicationId = {
  LTH: 'LTH',
  FUS: 'FUS',
  SPT: 'SPT',
  PSM: 'PSM',
  HLO: 'HLO'
};

exports.ModelName = exports.$Enums.ModelName = {
  ITEM: 'ITEM',
  ITEMTYPE: 'ITEMTYPE',
  ITEMCONFIGURATION: 'ITEMCONFIGURATION',
  ITEMCONFIGPARAMETER: 'ITEMCONFIGPARAMETER',
  DEVICE: 'DEVICE',
  COMPONENT: 'COMPONENT',
  CONNECTIONPOLICY: 'CONNECTIONPOLICY',
  ACCESSPOLICY: 'ACCESSPOLICY',
  PARAMETER: 'PARAMETER',
  TRANSACTION: 'TRANSACTION',
  ACTION: 'ACTION',
  CERTIFICATE: 'CERTIFICATE',
  COMMUNICATIONPOLICY: 'COMMUNICATIONPOLICY',
  MESSAGINGPOLICY: 'MESSAGINGPOLICY',
  NOTIFICATION: 'NOTIFICATION',
  RECIEPT: 'RECIEPT',
  SILHOUETTE: 'SILHOUETTE',
  ACTIVITYLOG: 'ACTIVITYLOG',
  VIEWLOG: 'VIEWLOG',
  INTERACTIONLOG: 'INTERACTIONLOG',
  DASHBOARD: 'DASHBOARD',
  ANALYTIC: 'ANALYTIC',
  QUERIES: 'QUERIES'
};

exports.Prisma.ModelName = {
  Item: 'Item',
  ItemType: 'ItemType',
  ItemConfiguration: 'ItemConfiguration',
  ItemConfigParameter: 'ItemConfigParameter',
  Device: 'Device',
  Component: 'Component',
  ConnectionPolicy: 'ConnectionPolicy',
  AccessPolicy: 'AccessPolicy',
  Parameter: 'Parameter',
  Transaction: 'Transaction',
  Action: 'Action',
  Certificate: 'Certificate',
  CommunicationPolicy: 'CommunicationPolicy',
  MessagingPolicy: 'MessagingPolicy',
  Notification: 'Notification',
  Reciept: 'Reciept',
  Silhouette: 'Silhouette',
  ActivityLog: 'ActivityLog',
  ViewLog: 'ViewLog',
  InteractionLog: 'InteractionLog',
  Dashboard: 'Dashboard',
  Analytic: 'Analytic',
  Queries: 'Queries',
  Revision: 'Revision',
  Session: 'Session',
  SessionConfig: 'SessionConfig'
};
/**
 * Create the Client
 */
const config = {
  "generator": {
    "name": "client",
    "provider": {
      "fromEnvVar": null,
      "value": "prisma-client-js"
    },
    "output": {
      "value": "C:\\Users\\user\\Desktop\\Wavefuel\\Halo\\src\\data\\prisma\\generated\\mongoClient",
      "fromEnvVar": null
    },
    "config": {
      "engineType": "library"
    },
    "binaryTargets": [
      {
        "fromEnvVar": null,
        "value": "windows",
        "native": true
      },
      {
        "fromEnvVar": null,
        "value": "linux-arm64-openssl-3.0.x"
      },
      {
        "fromEnvVar": null,
        "value": "debian-openssl-3.0.x"
      }
    ],
    "previewFeatures": [],
    "isCustomOutput": true
  },
  "relativeEnvPaths": {
    "rootEnvPath": null,
    "schemaEnvPath": "../../.env"
  },
  "relativePath": "../..",
  "clientVersion": "5.6.0",
  "engineVersion": "aebc046ce8b88ebbcb45efe31cbe7d06fd6abc0a",
  "datasourceNames": [
    "db"
  ],
  "activeProvider": "mongodb",
  "inlineDatasources": {
    "db": {
      "url": {
        "fromEnvVar": "MONGO_DB_URI",
        "value": null
      }
    }
  },
  "inlineSchema": "Ly8gVGhpcyBpcyB5b3VyIFByaXNtYSBzY2hlbWEgZmlsZSwNCi8vIGxlYXJuIG1vcmUgYWJvdXQgaXQgaW4gdGhlIGRvY3M6IGh0dHBzOi8vcHJpcy5seS9kL3ByaXNtYS1zY2hlbWENCg0KZ2VuZXJhdG9yIGNsaWVudCB7DQogIHByb3ZpZGVyICAgICAgPSAicHJpc21hLWNsaWVudC1qcyINCiAgb3V0cHV0ICAgICAgICA9ICIuL2dlbmVyYXRlZC9tb25nb0NsaWVudCINCiAgYmluYXJ5VGFyZ2V0cyA9IFsibmF0aXZlIiwgImxpbnV4LWFybTY0LW9wZW5zc2wtMy4wLngiLCAiZGViaWFuLW9wZW5zc2wtMy4wLngiXQ0KfQ0KDQpnZW5lcmF0b3IgcG90aG9zIHsNCiAgcHJvdmlkZXIgICAgID0gInByaXNtYS1wb3Rob3MtdHlwZXMiDQogIGNsaWVudE91dHB1dCA9ICIuLi9nZW5lcmF0ZWQvbW9uZ29DbGllbnQiDQogIG91dHB1dCAgICAgICA9ICIuL3R5cGVzL21nLXBvdGhvcy10eXBlcy50cyINCn0NCg0KLy8gZ2VuZXJhdG9yIHBvdGhvc0NydWQgew0KLy8gICBwcm92aWRlciAgICAgICAgICAgID0gInByaXNtYS1nZW5lcmF0b3ItcG90aG9zLWNvZGVnZW4iDQovLyAgIGdlbmVyYXRvckNvbmZpZ1BhdGggPSAiLi9jb25maWcvbWdfcG90aG9zLmNvbmZpZy5qcyINCi8vICAgLy8gWW91IG1heSBhbHNvIHNldCB0aGUgYGdlbmVyYXRvckNvbmZpZ1BhdGhgIHZpYSB0aGUgYFBPVEhPU19DUlVEX0NPTkZJR19QQVRIYCBlbnZpcm9ubWVudCB2YXJpYWJsZS4NCi8vICAgLy8gVGhlIGVudmlyb25tZW50IHZhcmlhYmxlIHdpbGwgb3ZlcnJpZGUgdGhlIHBhdGggaGFyZGNvZGVkIGhlcmUuDQovLyB9DQoNCmdlbmVyYXRvciBlcmQgew0KICBwcm92aWRlciAgICAgICAgICAgICAgICAgID0gInByaXNtYS1lcmQtZ2VuZXJhdG9yIg0KICBvdXRwdXQgICAgICAgICAgICAgICAgICAgID0gIi4vZG9jcy9tb25nby9NR19FUkQuc3ZnIg0KICB0aGVtZSAgICAgICAgICAgICAgICAgICAgID0gImZvcmVzdCINCiAgbW1kY1BhdGggICAgICAgICAgICAgICAgICA9ICIuL25vZGVfbW9kdWxlcy8uYmluIg0KICBpbmNsdWRlUmVsYXRpb25Gcm9tRmllbGRzID0gdHJ1ZQ0KfQ0KDQpnZW5lcmF0b3IgZG9jcyB7DQogIHByb3ZpZGVyID0gIm5vZGUgLi9ub2RlX21vZHVsZXMvcHJpc21hLWRvY3MtZ2VuZXJhdG9yIg0KICBvdXRwdXQgICA9ICIuL2RvY3MvbW9uZ28vIg0KfQ0KDQpkYXRhc291cmNlIGRiIHsNCiAgcHJvdmlkZXIgPSAibW9uZ29kYiINCiAgdXJsICAgICAgPSBlbnYoIk1PTkdPX0RCX1VSSSIpDQp9DQoNCmVudW0gTm90aWZpY2F0aW9uVHlwZSB7DQogIEFMRVJUDQogIFVQREFURQ0KICBFUlJPUg0KICBQVVNIDQogIExPRw0KfQ0KDQplbnVtIEFwcGxpY2F0aW9uSWQgew0KICBMVEgNCiAgRlVTDQogIFNQVA0KICBQU00NCiAgSExPDQp9DQoNCmVudW0gTWVzc2FnZVR5cGUgew0KICBPTl9PRkYNCiAgU0VUX0FESlVTVA0KICBHRVREQVRBDQogIFRPR0dMRQ0KICBDT05UUk9MDQogIFNFTlNJTkcNCiAgU0VDVVJJVFkNCiAgQ09OTkVDVElPTg0KICBTVEFSVF9TVE9QDQogIExPQ0tfVU5MT0NLDQogIEFSTV9ESVNBUk0NCiAgRU1FUkdFTkNZDQogIFBMQVlCQUNLDQogIFFVRVJZDQogIENBTElCUkFUSU9ODQogIERJQUdOT1NUSUMNCiAgVVBEQVRFDQogIFNUQVRVUw0KICBXUklURQ0KICBOT1RJRklDQVRJT04NCiAgQ09ORklHVVJBVElPTg0KICBBVVRIRU5USUNBVEUNCiAgR1JPVVBJTkcNCiAgU0NFTkUNCiAgR0VPRkVOQ0lORw0KICBTRVNTSU9ODQogIEZJUk1XQVJFDQp9DQoNCmVudW0gRGV2aWNlU3RhdGUgew0KICBBQ1RJVkUNCiAgSU5BQ1RJVkUNCiAgTUFJTlRFTkFOQ0UNCiAgRVJST1INCiAgT0ZGTElORQ0KICBPTkxJTkUNCiAgRElTQUJMRUQNCiAgUEVORElORw0KICBVTktOT1dODQogIEFWQUlMQUJMRQ0KICBQUkVQQVJJTkcNCiAgQ0hBUkdJTkcNCiAgU1VTUEVOREVERVZTRQ0KICBTVVNQRU5ERURFVg0KICBGSU5JU0hJTkcNCiAgUkVTRVJWRUQNCiAgVU5BVkFJTEFCTEUNCiAgRkFVTFRFRA0KfQ0KDQplbnVtIENvbXBvbmVudFN0YXRlIHsNCiAgQVZBSUxBQkxFDQogIFBSRVBBUklORw0KICBDSEFSR0lORw0KICBTVVNQRU5ERURFVlNFDQogIFNVU1BFTkRFREVWDQogIEZJTklTSElORw0KICBSRVNFUlZFRA0KICBVTkFWQUlMQUJMRQ0KICBGQVVMVEVEDQp9DQoNCi8vSWYgeW91IGFyZSBjaGFuZ2luZyBlbnVtIHZhbHVlcyBvZiBDb25uZWN0aW9uVHlwZSB5b3UgbmVlZCB0byBjaGFuZ2UgaXQgaW4gY3RybENyZWF0ZURldmljZSBmdW5jdGlvbiBpbiBmdWVsc2VydmVyDQplbnVtIENvbm5lY3Rpb25UeXBlIHsNCiAgQVBJDQogIE1RVFQNCiAgV0VCU09DS0VUDQogIEJMVUVUT09USA0KfQ0KDQplbnVtIFVuaXRUeXBlIHsNCiAgTUlMTElNRVRFUg0KICBDRU5USU1FVEVSDQogIE1FVEVSDQogIEtJTE9NRVRFUg0KICBHUkFNDQogIEtJTE9HUkFNDQogIFRPTg0KICBMSVRFUg0KICBNSUxMSUxJVEVSDQogIENVQklDX01FVEVSDQogIFNRVUFSRV9NRVRFUg0KICBDVUJJQ19DRU5USU1FVEVSDQogIFNRVUFSRV9DRU5USU1FVEVSDQogIFNRVUFSRV9LSUxPTUVURVINCiAgUEVSQ0VOVA0KICBQSUVDRQ0KICBET1pFTg0KICBIT1VSDQogIE1JTlVURQ0KICBTRUNPTkQNCiAgQllURQ0KICBLSUxPQllURQ0KICBNRUdBQllURQ0KICBHSUdBQllURQ0KICBURVJBQllURQ0KICBCSVQNCiAgS0lMT0JJVA0KICBNRUdBQklUDQogIEdJR0FCSVQNCiAgVEVSQUJJVA0KICBBTVBFUkUNCiAgVk9MVA0KICBXQVRUDQogIEtJTE9XQVRUDQogIEhFUlRaDQogIE5FV1RPTg0KICBQQVNDQUwNCiAgSk9VTEUNCiAgQ0FMT1JJRQ0KICBERUNJQkVMDQogIExVTUVODQogIENBTkRFTEENCiAgS0VMVklODQogIEZBSFJFTkhFSVQNCiAgQ0VMU0lVUw0KICBSQURJQU4NCiAgREVHUkVFDQogIFJFVk9MVVRJT04NCiAgT1RIRVINCn0NCg0KZW51bSBWYXJpYWJsZVR5cGUgew0KICBTVFJJTkcNCiAgSU5URUdFUg0KICBGTE9BVA0KICBCT09MRUFODQogIEFSUkFZDQogIElOVEVHRVJfUkFOR0UNCiAgRkxPQVRfUkFOR0UNCiAgRU5VTQ0KICBKU09ODQp9DQoNCi8vSWYgeW91IGFyZSBjaGFuZ2luZyBlbnVtIHZhbHVlcyBvZiBQcm90b2NvbFR5cGUgeW91IG5lZWQgdG8gY2hhbmdlIGl0IGluIGN0cmxDcmVhdGVEZXZpY2UgZnVuY3Rpb24gaW4gZnVlbHNlcnZlcg0KZW51bSBQcm90b2NvbFR5cGUgew0KICBXRUJTT0NLRVQNCiAgTVFUVA0KICBIVFRQDQogIFpJR0JFRQ0KICBCTEVNRVNIDQp9DQoNCmVudW0gQ29tbWFuZFR5cGUgew0KICBTVUJTQ1JJQkUNCiAgUFVCTElTSA0KICBQT1NUDQogIEdFVA0KfQ0KDQplbnVtIFBvbGljeVR5cGUgew0KICBCT09UDQogIFNZTkMNCiAgUVVFUlkNCiAgRVhFQ1VURQ0KfQ0KDQplbnVtIEFjY2Vzc0NhdGVnb3J5IHsNCiAgUFJJVkFURQ0KICBQVUJMSUMNCn0NCg0KZW51bSBQaW5UeXBlIHsNCiAgRElHSVRBTA0KICBBTkFMT0cNCn0NCg0KZW51bSBQYXJhbWV0ZXJUeXBlIHsNCiAgREVWSUNFDQogIENPTVBPTkVOVA0KfQ0KDQplbnVtIFByb3Zpc2lvblN0YXRlIHsNCiAgUEVORElORw0KICBJTl9QUk9HUkVTUw0KICBDT01QTEVURUQNCiAgRkFJTEVEDQp9DQoNCmVudW0gTW9kZWxOYW1lIHsNCiAgSVRFTQ0KICBJVEVNVFlQRQ0KICBJVEVNQ09ORklHVVJBVElPTg0KICBJVEVNQ09ORklHUEFSQU1FVEVSDQogIERFVklDRQ0KICBDT01QT05FTlQNCiAgQ09OTkVDVElPTlBPTElDWQ0KICBBQ0NFU1NQT0xJQ1kNCiAgUEFSQU1FVEVSDQogIFRSQU5TQUNUSU9ODQogIEFDVElPTg0KICBDRVJUSUZJQ0FURQ0KICBDT01NVU5JQ0FUSU9OUE9MSUNZDQogIE1FU1NBR0lOR1BPTElDWQ0KICBOT1RJRklDQVRJT04NCiAgUkVDSUVQVA0KICBTSUxIT1VFVFRFDQogIEFDVElWSVRZTE9HDQogIFZJRVdMT0cNCiAgSU5URVJBQ1RJT05MT0cNCiAgREFTSEJPQVJEDQogIEFOQUxZVElDDQogIFFVRVJJRVMNCn0NCg0KZW51bSBNZXNzYWdlRm9ybWF0IHsNCiAgSlNPTg0KICBBUlJBWQ0KfQ0KDQptb2RlbCBJdGVtIHsNCiAgaWQgICAgICAgICAgICAgICAgICAgIFN0cmluZyAgICAgICAgICAgICAgQGlkIEBkZWZhdWx0KGF1dG8oKSkgQG1hcCgiX2lkIikgQGRiLk9iamVjdElkDQogIG5hbWUgICAgICAgICAgICAgICAgICBTdHJpbmcNCiAgaW1hZ2UgICAgICAgICAgICAgICAgIFN0cmluZz8gLy8hIFBvc3RncmVzIElEIC0gRG9jdW1lbnQgVGFibGUNCiAgdmVuZG9ySWQgICAgICAgICAgICAgIFN0cmluZyAvLyEgUG9zdGdyZXMgSUQgLSBWZW5kb3IgVGFibGUNCiAgb3JnYW5pemF0aW9uSWQgICAgICAgIFN0cmluZyAvLyEgUG9zdGdyZXMgSUQgLSBWZW5kb3IgVGFibGUNCiAgaXRlbUNvZGUgICAgICAgICAgICAgIFN0cmluZz8NCiAgaXRlbVR5cGVJZCAgICAgICAgICAgIFN0cmluZyAgICAgICAgICAgICAgQGRiLk9iamVjdElkDQogIG1ldGFkYXRhICAgICAgICAgICAgICBKc29uPw0KICBjb21tdW5pY2F0aW9uUG9saWN5SWQgU3RyaW5nICAgICAgICAgICAgICBAZGIuT2JqZWN0SWQNCiAgZmlybXdhcmUgICAgICAgICAgICAgIFN0cmluZz8NCiAgaXRlbVZlcnNpb24gICAgICAgICAgIEZsb2F0Pw0KICBkZXNjcmlwdGlvbiAgICAgICAgICAgU3RyaW5nPw0KICB0YWdzICAgICAgICAgICAgICAgICAgU3RyaW5nW10NCiAgaXNTZWN1cmUgICAgICAgICAgICAgIEJvb2xlYW4/ICAgICAgICAgICAgQGRlZmF1bHQodHJ1ZSkNCiAgaXNEZWxldGVkICAgICAgICAgICAgIEJvb2xlYW4gICAgICAgICAgICAgQGRlZmF1bHQoZmFsc2UpDQogIERldmljZXMgICAgICAgICAgICAgICBEZXZpY2VbXQ0KICBEYXNoYm9hcmRzICAgICAgICAgICAgRGFzaGJvYXJkW10NCiAgSXRlbUNvbmZpZ3VyYXRpb24gICAgIEl0ZW1Db25maWd1cmF0aW9uPw0KICBJdGVtVHlwZSAgICAgICAgICAgICAgSXRlbVR5cGUgICAgICAgICAgICBAcmVsYXRpb24oZmllbGRzOiBbaXRlbVR5cGVJZF0sIHJlZmVyZW5jZXM6IFtpZF0pDQogIENvbW11bmljYXRpb25Qb2xpY3kgICBDb21tdW5pY2F0aW9uUG9saWN5IEByZWxhdGlvbihmaWVsZHM6IFtjb21tdW5pY2F0aW9uUG9saWN5SWRdLCByZWZlcmVuY2VzOiBbaWRdKQ0KICBjcmVhdGVkQXQgICAgICAgICAgICAgRGF0ZVRpbWUgICAgICAgICAgICBAZGVmYXVsdChub3coKSkNCiAgdXBkYXRlZEF0ICAgICAgICAgICAgIERhdGVUaW1lICAgICAgICAgICAgQHVwZGF0ZWRBdA0KDQogIEBAdW5pcXVlKFtpZCwgY29tbXVuaWNhdGlvblBvbGljeUlkLCBpc1NlY3VyZV0pDQogIEBAdW5pcXVlKFtuYW1lLCB2ZW5kb3JJZF0pDQp9DQoNCm1vZGVsIEl0ZW1UeXBlIHsNCiAgaWQgICAgICAgICAgICAgICAgICAgIFN0cmluZyAgICAgICAgICAgICAgICBAaWQgQGRlZmF1bHQoYXV0bygpKSBAbWFwKCJfaWQiKSBAZGIuT2JqZWN0SWQNCiAgbmFtZSAgICAgICAgICAgICAgICAgIFN0cmluZw0KICB2ZW5kb3JJZCAgICAgICAgICAgICAgU3RyaW5nDQogIG9yZ2FuaXphdGlvbklkICAgICAgICBTdHJpbmcgLy8hIFBvc3RncmVzIElEIC0gVmVuZG9yIFRhYmxlDQogIGRlc2NyaXB0aW9uICAgICAgICAgICBTdHJpbmc/DQogIHBhcmFtZXRlcklkcyAgICAgICAgICBTdHJpbmdbXSAgICAgICAgICAgICAgQGRiLk9iamVjdElkDQogIFBhcmFtZXRlcnMgICAgICAgICAgICBQYXJhbWV0ZXJbXSAgICAgICAgICAgQHJlbGF0aW9uKGZpZWxkczogW3BhcmFtZXRlcklkc10sIHJlZmVyZW5jZXM6IFtpZF0pDQogIEl0ZW1zICAgICAgICAgICAgICAgICBJdGVtW10NCiAgQ29tbXVuaWNhdGlvblBvbGljaWVzIENvbW11bmljYXRpb25Qb2xpY3lbXQ0KICBjcmVhdGVkQXQgICAgICAgICAgICAgRGF0ZVRpbWUgICAgICAgICAgICAgIEBkZWZhdWx0KG5vdygpKQ0KICB1cGRhdGVkQXQgICAgICAgICAgICAgRGF0ZVRpbWUgICAgICAgICAgICAgIEB1cGRhdGVkQXQNCg0KICBAQHVuaXF1ZShbbmFtZSwgdmVuZG9ySWRdKQ0KfQ0KDQptb2RlbCBJdGVtQ29uZmlndXJhdGlvbiB7DQogIGlkICAgICAgICAgICAgICAgICAgIFN0cmluZyAgICAgICAgICAgICAgICBAaWQgQGRlZmF1bHQoYXV0bygpKSBAbWFwKCJfaWQiKSBAZGIuT2JqZWN0SWQNCiAgY29tcG9uZW50Q291bnQgICAgICAgSW50PyAgICAgICAgICAgICAgICAgIEBkZWZhdWx0KDEpDQogIGl0ZW1JZCAgICAgICAgICAgICAgIFN0cmluZyAgICAgICAgICAgICAgICBAdW5pcXVlIEBkYi5PYmplY3RJZA0KICBJdGVtQ29uZmlnUGFyYW1ldGVycyBJdGVtQ29uZmlnUGFyYW1ldGVyW10NCiAgSXRlbSAgICAgICAgICAgICAgICAgSXRlbSAgICAgICAgICAgICAgICAgIEByZWxhdGlvbihmaWVsZHM6IFtpdGVtSWRdLCByZWZlcmVuY2VzOiBbaWRdLCBvbkRlbGV0ZTogQ2FzY2FkZSkNCiAgY3JlYXRlZEF0ICAgICAgICAgICAgRGF0ZVRpbWUgICAgICAgICAgICAgIEBkZWZhdWx0KG5vdygpKQ0KICB1cGRhdGVkQXQgICAgICAgICAgICBEYXRlVGltZSAgICAgICAgICAgICAgQHVwZGF0ZWRBdA0KfQ0KDQptb2RlbCBJdGVtQ29uZmlnUGFyYW1ldGVyIHsNCiAgaWQgICAgICAgICAgICAgICAgICBTdHJpbmcgICAgICAgICAgICBAaWQgQGRlZmF1bHQoYXV0bygpKSBAbWFwKCJfaWQiKSBAZGIuT2JqZWN0SWQNCiAgaXRlbUNvbmZpZ3VyYXRpb25JZCBTdHJpbmcgICAgICAgICAgICBAZGIuT2JqZWN0SWQNCiAgcGFyYW1ldGVySWQgICAgICAgICBTdHJpbmcgICAgICAgICAgICBAZGIuT2JqZWN0SWQNCiAgcGlucyAgICAgICAgICAgICAgICBTdHJpbmdbXQ0KICB0eXBlICAgICAgICAgICAgICAgIFBhcmFtZXRlclR5cGUNCiAgY29tcG9uZW50TnVtYmVyICAgICBJbnQ/DQogIEl0ZW1Db25maWd1cmF0aW9uICAgSXRlbUNvbmZpZ3VyYXRpb24gQHJlbGF0aW9uKGZpZWxkczogW2l0ZW1Db25maWd1cmF0aW9uSWRdLCByZWZlcmVuY2VzOiBbaWRdLCBvbkRlbGV0ZTogQ2FzY2FkZSkNCiAgUGFyYW1ldGVyICAgICAgICAgICBQYXJhbWV0ZXIgICAgICAgICBAcmVsYXRpb24oZmllbGRzOiBbcGFyYW1ldGVySWRdLCByZWZlcmVuY2VzOiBbaWRdLCBvbkRlbGV0ZTogQ2FzY2FkZSkNCiAgY3JlYXRlZEF0ICAgICAgICAgICBEYXRlVGltZSAgICAgICAgICBAZGVmYXVsdChub3coKSkNCiAgdXBkYXRlZEF0ICAgICAgICAgICBEYXRlVGltZSAgICAgICAgICBAdXBkYXRlZEF0DQp9DQoNCm1vZGVsIERldmljZSB7DQogIGlkICAgICAgICAgICAgICAgU3RyaW5nICAgICAgICAgICAgQGlkIEBkZWZhdWx0KGF1dG8oKSkgQG1hcCgiX2lkIikgQGRiLk9iamVjdElkDQogIGRldmljZU5hbWUgICAgICAgU3RyaW5nDQogIGl0ZW1JZCAgICAgICAgICAgU3RyaW5nICAgICAgICAgICAgQGRiLk9iamVjdElkDQogIG9yZ2FuaXphdGlvbklkICAgU3RyaW5nIC8vISBQb3N0Z3JlcyBJRCAtIE9yZ2FuaXphdGlvbiBUYWJsZQ0KICBwcm9qZWN0SWQgICAgICAgIFN0cmluZyAvLyEgUG9zdGdyZXMgSUQgLSBQcm9qZWN0IFRhYmxlDQogIGRldmljZVN0YXR1cyAgICAgRGV2aWNlU3RhdGUgICAgICAgQGRlZmF1bHQoSU5BQ1RJVkUpDQogIC8vbWV0cmljcyAgICAgICAgU3RyaW5nICAgICAgICAgICAgQGRlZmF1bHQodXVpZCgpKQ0KICAvL3BlcmlvZGljRGF0YSAgIFN0cmluZz8gICAgICAgICAgIEBkZWZhdWx0KHV1aWQoKSkNCiAgbWV0YWRhdGEgICAgICAgICBKc29uPw0KICBkZXZpY2VTdGF0ZSAgICAgIEpzb24/DQogIHNlcmlhbE51bWJlciAgICAgU3RyaW5nDQogIGxvY2F0aW9uSWQgICAgICAgU3RyaW5nPyAvLyEgUG9zdGdyZXMgSUQgLSBsb2NhdGlvbiBUYWJsZQ0KICBwcm92aXNpb25TdGF0ZSAgIFByb3Zpc2lvblN0YXRlPyAgIEBkZWZhdWx0KFBFTkRJTkcpDQogIEl0ZW0gICAgICAgICAgICAgSXRlbSAgICAgICAgICAgICAgQHJlbGF0aW9uKGZpZWxkczogW2l0ZW1JZF0sIHJlZmVyZW5jZXM6IFtpZF0pDQogIENvbXBvbmVudHMgICAgICAgQ29tcG9uZW50W10NCiAgaXNEZWxldGVkICAgICAgICBCb29sZWFuICAgICAgICAgICBAZGVmYXVsdChmYWxzZSkNCiAgQ29ubmVjdGlvblBvbGljeSBDb25uZWN0aW9uUG9saWN5Pw0KICBBY2Nlc3NQb2xpY3kgICAgIEFjY2Vzc1BvbGljeT8NCiAgSW50ZXJhY3Rpb25Mb2dzICBJbnRlcmFjdGlvbkxvZ1tdDQogIERhc2hib2FyZHMgICAgICAgRGFzaGJvYXJkW10NCiAgU2Vzc2lvbnMgICAgICAgICBTZXNzaW9uW10NCiAgY3JlYXRlZEF0ICAgICAgICBEYXRlVGltZSAgICAgICAgICBAZGVmYXVsdChub3coKSkNCiAgdXBkYXRlZEF0ICAgICAgICBEYXRlVGltZSAgICAgICAgICBAdXBkYXRlZEF0DQoNCiAgQEB1bmlxdWUoW2RldmljZU5hbWUsIHNlcmlhbE51bWJlcl0pDQp9DQoNCm1vZGVsIENvbXBvbmVudCB7DQogIGlkICAgICAgICAgICAgICBTdHJpbmcgICAgICAgICBAaWQgQGRlZmF1bHQoYXV0bygpKSBAbWFwKCJfaWQiKSBAZGIuT2JqZWN0SWQNCiAgVHJhbnNhY3Rpb25zICAgIFRyYW5zYWN0aW9uW10NCiAgY29tcG9uZW50U3RhdGUgIENvbXBvbmVudFN0YXRlIEBkZWZhdWx0KFVOQVZBSUxBQkxFKQ0KICBhY3RpdmVBY3Rpb25JZCAgU3RyaW5nPyAgICAgICAgQGRiLk9iamVjdElkDQogIGNvbXBvbmVudE51bWJlciBJbnQNCiAgaXNEZWxldGVkICAgICAgIEJvb2xlYW4gICAgICAgIEBkZWZhdWx0KGZhbHNlKQ0KICBkZXZpY2VJZCAgICAgICAgU3RyaW5nICAgICAgICAgQGRiLk9iamVjdElkDQogIERldmljZSAgICAgICAgICBEZXZpY2UgICAgICAgICBAcmVsYXRpb24oZmllbGRzOiBbZGV2aWNlSWRdLCByZWZlcmVuY2VzOiBbaWRdLCBvbkRlbGV0ZTogQ2FzY2FkZSwgb25VcGRhdGU6IENhc2NhZGUpDQogIGNyZWF0ZWRBdCAgICAgICBEYXRlVGltZSAgICAgICBAZGVmYXVsdChub3coKSkNCiAgdXBkYXRlZEF0ICAgICAgIERhdGVUaW1lICAgICAgIEB1cGRhdGVkQXQNCn0NCg0KLy93aHkgd2UgYXJlIHVzaW5nIGRldmljZSBhcyBvcHRpb25hbA0KbW9kZWwgQ29ubmVjdGlvblBvbGljeSB7DQogIGlkICAgICAgICAgICAgICAgICAgICBTdHJpbmcgICAgICAgICAgICAgIEBpZCBAZGVmYXVsdChhdXRvKCkpIEBtYXAoIl9pZCIpIEBkYi5PYmplY3RJZA0KICBjb25uZWN0aW9uU3RyaW5nICAgICAgU3RyaW5nICAgICAgICAgICAgICBAdW5pcXVlDQogIGNvbW11bmljYXRpb25UeXBlICAgICBQcm90b2NvbFR5cGUgICAgICAgIEBkZWZhdWx0KE1RVFQpDQogIGNvbm5lY3Rpb25UeXBlICAgICAgICBDb25uZWN0aW9uVHlwZSAgICAgIEBkZWZhdWx0KEFQSSkNCiAgc2hhZG93TmFtZSAgICAgICAgICAgIFN0cmluZz8NCiAgY29tbXVuaWNhdGlvblBvbGljeUlkIFN0cmluZyAgICAgICAgICAgICAgQGRiLk9iamVjdElkDQogIGFwaUtleSAgICAgICAgICAgICAgICBTdHJpbmc/DQogIGRldmljZUlkICAgICAgICAgICAgICBTdHJpbmcgICAgICAgICAgICAgIEB1bmlxdWUgQGRiLk9iamVjdElkDQogIERldmljZSAgICAgICAgICAgICAgICBEZXZpY2UgICAgICAgICAgICAgIEByZWxhdGlvbihmaWVsZHM6IFtkZXZpY2VJZF0sIHJlZmVyZW5jZXM6IFtpZF0sIG9uRGVsZXRlOiBDYXNjYWRlKQ0KICBDZXJ0aWZpY2F0ZSAgICAgICAgICAgQ2VydGlmaWNhdGU/DQogIENvbW11bmljYXRpb25Qb2xpY3kgICBDb21tdW5pY2F0aW9uUG9saWN5IEByZWxhdGlvbihmaWVsZHM6IFtjb21tdW5pY2F0aW9uUG9saWN5SWRdLCByZWZlcmVuY2VzOiBbaWRdKQ0KICBjcmVhdGVkQXQgICAgICAgICAgICAgRGF0ZVRpbWUgICAgICAgICAgICBAZGVmYXVsdChub3coKSkNCiAgdXBkYXRlZEF0ICAgICAgICAgICAgIERhdGVUaW1lICAgICAgICAgICAgQHVwZGF0ZWRBdA0KfQ0KDQptb2RlbCBBY2Nlc3NQb2xpY3kgew0KICBpZCAgICAgICAgICAgICAgU3RyaW5nICAgICAgICAgQGlkIEBkZWZhdWx0KGF1dG8oKSkgQG1hcCgiX2lkIikgQGRiLk9iamVjdElkDQogIG5hbWUgICAgICAgICAgICBTdHJpbmcNCiAgYWNjb3VudElkcyAgICAgIFN0cmluZ1tdIC8vISBQb3N0Z3JlcyBJRCAtIEFjY291bnQgVGFibGUNCiAgYWNjZXNzQ29udGV4dElkIFN0cmluZz8gLy8hIFBvc3RncmVzIElEIC0gQWNjZXNzQ29udGV4dCBUYWJsZQ0KICBkZXZpY2VJZCAgICAgICAgU3RyaW5nICAgICAgICAgQHVuaXF1ZSBAZGIuT2JqZWN0SWQNCiAgaWRUYWdzICAgICAgICAgIEpzb25bXQ0KICBhY2Nlc3NDYXRlZ29yeSAgQWNjZXNzQ2F0ZWdvcnkgQGRlZmF1bHQoUFVCTElDKQ0KICBEZXZpY2UgICAgICAgICAgRGV2aWNlICAgICAgICAgQHJlbGF0aW9uKGZpZWxkczogW2RldmljZUlkXSwgcmVmZXJlbmNlczogW2lkXSwgb25EZWxldGU6IENhc2NhZGUpDQogIGNyZWF0ZWRBdCAgICAgICBEYXRlVGltZSAgICAgICBAZGVmYXVsdChub3coKSkNCiAgdXBkYXRlZEF0ICAgICAgIERhdGVUaW1lICAgICAgIEB1cGRhdGVkQXQNCn0NCg0KbW9kZWwgUGFyYW1ldGVyIHsNCiAgaWQgICAgICAgICAgICAgICAgICAgU3RyaW5nICAgICAgICAgICAgICAgIEBpZCBAZGVmYXVsdChhdXRvKCkpIEBtYXAoIl9pZCIpIEBkYi5PYmplY3RJZA0KICBuYW1lICAgICAgICAgICAgICAgICBTdHJpbmcNCiAgdmFsdWUgICAgICAgICAgICAgICAgSnNvbj8NCiAgdHlwZSAgICAgICAgICAgICAgICAgVmFyaWFibGVUeXBlDQogIHBpbkNvdW50ICAgICAgICAgICAgIEludD8NCiAgcGluVHlwZSAgICAgICAgICAgICAgUGluVHlwZT8NCiAgdmVuZG9ySWQgICAgICAgICAgICAgU3RyaW5nDQogIG9yZ2FuaXphdGlvbklkICAgICAgIFN0cmluZyAvLyEgUG9zdGdyZXMgSUQgLSBPcmdhbml6YXRpb24gVGFibGUNCiAgaXRlbVR5cGVJZHMgICAgICAgICAgU3RyaW5nW10gICAgICAgICAgICAgIEBkYi5PYmplY3RJZA0KICBtZXNzYWdpbmdQb2xpY3lJZHMgICBTdHJpbmdbXSAgICAgICAgICAgICAgQGRiLk9iamVjdElkDQogIE1lc3NhZ2luZ1BvbGljaWVzICAgIE1lc3NhZ2luZ1BvbGljeVtdICAgICBAcmVsYXRpb24oZmllbGRzOiBbbWVzc2FnaW5nUG9saWN5SWRzXSwgcmVmZXJlbmNlczogW2lkXSkNCiAgSXRlbVR5cGVzICAgICAgICAgICAgSXRlbVR5cGVbXSAgICAgICAgICAgIEByZWxhdGlvbihmaWVsZHM6IFtpdGVtVHlwZUlkc10sIHJlZmVyZW5jZXM6IFtpZF0pDQogIEl0ZW1Db25maWdQYXJhbWV0ZXJzIEl0ZW1Db25maWdQYXJhbWV0ZXJbXQ0KICBjcmVhdGVkQXQgICAgICAgICAgICBEYXRlVGltZSAgICAgICAgICAgICAgQGRlZmF1bHQobm93KCkpDQogIHVwZGF0ZWRBdCAgICAgICAgICAgIERhdGVUaW1lICAgICAgICAgICAgICBAdXBkYXRlZEF0DQoNCiAgQEB1bmlxdWUoW3ZlbmRvcklkLCBuYW1lXSkNCn0NCg0KbW9kZWwgVHJhbnNhY3Rpb24gew0KICBpZCAgICAgICAgICAgICAgICBTdHJpbmcgICAgICAgICAgQGlkIEBkZWZhdWx0KGF1dG8oKSkgQG1hcCgiX2lkIikgQGRiLk9iamVjdElkDQogIHRvcGljICAgICAgICAgICAgIFN0cmluZw0KICBRT1MgICAgICAgICAgICAgICBJbnQ/ICAgICAgICAgICAgQGRlZmF1bHQoMCkgLy9UT0RPOiBOZWVkcyB0byBiZSBSZXZpZXcNCiAgcGF5bG9hZCAgICAgICAgICAgSnNvbj8NCiAgaXNDb25maXJtYXRpb24gICAgQm9vbGVhbj8gICAgICAgIEBkZWZhdWx0KGZhbHNlKQ0KICBtZXNzYWdpbmdQb2xpY3lJZCBTdHJpbmcgICAgICAgICAgQGRiLk9iamVjdElkDQogIGFjdGlvbklkICAgICAgICAgIFN0cmluZz8gICAgICAgICBAZGIuT2JqZWN0SWQNCiAgY29tcG9uZW50SWQgICAgICAgU3RyaW5nPyAgICAgICAgIEBkYi5PYmplY3RJZA0KICBleHBpcnlEYXRlICAgICAgICBEYXRlVGltZT8NCiAgQWN0aW9uICAgICAgICAgICAgQWN0aW9uPyAgICAgICAgIEByZWxhdGlvbihmaWVsZHM6IFthY3Rpb25JZF0sIHJlZmVyZW5jZXM6IFtpZF0pDQogIENvbXBvbmVudCAgICAgICAgIENvbXBvbmVudD8gICAgICBAcmVsYXRpb24oZmllbGRzOiBbY29tcG9uZW50SWRdLCByZWZlcmVuY2VzOiBbaWRdKQ0KICBtZXRhZGF0YSAgICAgICAgICBKc29uPw0KICBNZXNzYWdpbmdQb2xpY3kgICBNZXNzYWdpbmdQb2xpY3kgQHJlbGF0aW9uKGZpZWxkczogW21lc3NhZ2luZ1BvbGljeUlkXSwgcmVmZXJlbmNlczogW2lkXSwgb25EZWxldGU6IENhc2NhZGUpDQogIGNyZWF0ZWRBdCAgICAgICAgIERhdGVUaW1lICAgICAgICBAZGVmYXVsdChub3coKSkNCiAgdXBkYXRlZEF0ICAgICAgICAgRGF0ZVRpbWUgICAgICAgIEB1cGRhdGVkQXQNCiAgU2Vzc2lvbiAgICAgICAgICAgU2Vzc2lvbj8gICAgICAgIEByZWxhdGlvbihmaWVsZHM6IFtzZXNzaW9uSWRdLCByZWZlcmVuY2VzOiBbaWRdKQ0KICBzZXNzaW9uSWQgICAgICAgICBTdHJpbmc/ICAgICAgICAgQGRiLk9iamVjdElkDQp9DQoNCm1vZGVsIEFjdGlvbiB7DQogIGlkICAgICAgICAgICAgICBTdHJpbmcgICAgICAgICBAaWQgQGRlZmF1bHQoYXV0bygpKSBAbWFwKCJfaWQiKSBAZGIuT2JqZWN0SWQNCiAgYWN0aW9uVHlwZSAgICAgIE1lc3NhZ2VUeXBlICAgIEBkZWZhdWx0KFNUQVRVUykgLy9UT0RPOiBOZWVkcyB0byBiZSBSZXZpZXdlZA0KICBhY2NvdW50SWQgICAgICAgU3RyaW5nPyAvLyEgUG9zdGdyZXMgSUQgLSBBY2NvdW50IFRhYmxlDQogIHN0YXR1cyAgICAgICAgICBCb29sZWFuPw0KICBpc1VzZXJHZW5lcmF0ZWQgQm9vbGVhbj8NCiAgaXNBdXRvbWF0ZWQgICAgIEJvb2xlYW4/DQogIGlzVmFsaWQgICAgICAgICBCb29sZWFuPw0KICBtZXRhZGF0YSAgICAgICAgSnNvbj8NCiAgY29tcG9uZW50SWRzICAgIFN0cmluZ1tdICAgICAgIEBkYi5PYmplY3RJZA0KICBUcmFuc2FjdGlvbnMgICAgVHJhbnNhY3Rpb25bXQ0KICBOb3RpZmljYXRpb25zICAgTm90aWZpY2F0aW9uW10NCiAgU2Vzc2lvbnMgICAgICAgIFNlc3Npb25bXQ0KICBjcmVhdGVkQXQgICAgICAgRGF0ZVRpbWUgICAgICAgQGRlZmF1bHQobm93KCkpDQogIHVwZGF0ZWRBdCAgICAgICBEYXRlVGltZSAgICAgICBAdXBkYXRlZEF0DQp9DQoNCm1vZGVsIENlcnRpZmljYXRlIHsNCiAgaWQgICAgICAgICAgICAgICAgIFN0cmluZyAgICAgICAgICAgQGlkIEBkZWZhdWx0KGF1dG8oKSkgQG1hcCgiX2lkIikgQGRiLk9iamVjdElkDQogIGNlcnRpZmljYXRlSWQgICAgICBTdHJpbmc/ICAgICAgICAgIEB1bmlxdWUNCiAgY2VydGlmaWNhdGVBUk4gICAgIFN0cmluZz8NCiAgY2VydGlmaWNhdGVQRU0gICAgIFN0cmluZz8NCiAgcHJpdmF0ZUtleSAgICAgICAgIFN0cmluZz8NCiAgcHVibGljS2V5ICAgICAgICAgIFN0cmluZz8NCiAgY29ubmVjdGlvblBvbGljeUlkIFN0cmluZyAgICAgICAgICAgQHVuaXF1ZSBAZGIuT2JqZWN0SWQNCiAgQ29ubmVjdGlvblBvbGljeSAgIENvbm5lY3Rpb25Qb2xpY3kgQHJlbGF0aW9uKGZpZWxkczogW2Nvbm5lY3Rpb25Qb2xpY3lJZF0sIHJlZmVyZW5jZXM6IFtpZF0sIG9uRGVsZXRlOiBDYXNjYWRlKQ0KICBhY2Nlc3NUb2tlbiAgICAgICAgU3RyaW5nPw0KICBjcmVhdGVkQXQgICAgICAgICAgRGF0ZVRpbWUgICAgICAgICBAZGVmYXVsdChub3coKSkNCiAgdXBkYXRlZEF0ICAgICAgICAgIERhdGVUaW1lICAgICAgICAgQHVwZGF0ZWRBdA0KfQ0KDQptb2RlbCBDb21tdW5pY2F0aW9uUG9saWN5IHsNCiAgaWQgICAgICAgICAgICAgICAgICAgU3RyaW5nICAgICAgICAgICAgIEBpZCBAZGVmYXVsdChhdXRvKCkpIEBtYXAoIl9pZCIpIEBkYi5PYmplY3RJZA0KICBuYW1lICAgICAgICAgICAgICAgICBTdHJpbmcNCiAgaXRlbVR5cGVJZCAgICAgICAgICAgU3RyaW5nICAgICAgICAgICAgIEBkYi5PYmplY3RJZA0KICBvcmdhbml6YXRpb25JZCAgICAgICBTdHJpbmcgLy8hIFBvc3RncmVzIElEIC0gT3JnYW5pemF0aW9uIFRhYmxlDQogIHZlbmRvcklkICAgICAgICAgICAgIFN0cmluZw0KICB2ZXJzaW9uICAgICAgICAgICAgICBGbG9hdD8NCiAgbWVzc2FnZUZvcm1hdCAgICAgICAgTWVzc2FnZUZvcm1hdD8gICAgIEBkZWZhdWx0KEpTT04pDQogIG1lc3NhZ2VTdHJ1Y3R1cmUgICAgIFN0cmluZw0KICBjb25mTWVzc2FnZVN0cnVjdHVyZSBTdHJpbmcNCiAgZGVmYXVsdENvbmZNZXNzYWdlICAgU3RyaW5nPw0KICBwcm90b2NvbCAgICAgICAgICAgICBQcm90b2NvbFR5cGUgICAgICAgQGRlZmF1bHQoTVFUVCkNCiAgaXNGaXJtd2FyZUNvbnRyb2xsZWQgQm9vbGVhbj8gICAgICAgICAgIEBkZWZhdWx0KHRydWUpDQogIE1lc3NhZ2VzICAgICAgICAgICAgIE1lc3NhZ2luZ1BvbGljeVtdDQogIENvbm5lY3Rpb25Qb2xpY2llcyAgIENvbm5lY3Rpb25Qb2xpY3lbXQ0KICBJdGVtcyAgICAgICAgICAgICAgICBJdGVtW10NCiAgSXRlbVR5cGUgICAgICAgICAgICAgSXRlbVR5cGUgICAgICAgICAgIEByZWxhdGlvbihmaWVsZHM6IFtpdGVtVHlwZUlkXSwgcmVmZXJlbmNlczogW2lkXSkNCiAgY3JlYXRlZEF0ICAgICAgICAgICAgRGF0ZVRpbWUgICAgICAgICAgIEBkZWZhdWx0KG5vdygpKQ0KICB1cGRhdGVkQXQgICAgICAgICAgICBEYXRlVGltZSAgICAgICAgICAgQHVwZGF0ZWRBdA0KfQ0KDQptb2RlbCBNZXNzYWdpbmdQb2xpY3kgew0KICBpZCAgICAgICAgICAgICAgICAgICAgU3RyaW5nICAgICAgICAgICAgICBAaWQgQGRlZmF1bHQoYXV0bygpKSBAbWFwKCJfaWQiKSBAZGIuT2JqZWN0SWQNCiAgcGFyYW1ldGVySWRzICAgICAgICAgIFN0cmluZ1tdICAgICAgICAgICAgQGRiLk9iamVjdElkDQogIHRvcGljICAgICAgICAgICAgICAgICBTdHJpbmcNCiAgUU9TICAgICAgICAgICAgICAgICAgIEludD8gICAgICAgICAgICAgICAgQGRlZmF1bHQoMCkgLy9UT0RPOiBOZWVkcyB0byBiZSByZXZpZXdlZCANCiAgcmV0YWluICAgICAgICAgICAgICAgIEJvb2xlYW4/DQogIG1lc3NhZ2VFeHBpcnkgICAgICAgICBJbnQ/DQogIGNvcnJlbGF0aW9uRGF0YSAgICAgICBTdHJpbmc/DQogIHBheWxvYWRGb3JtYXQgICAgICAgICBTdHJpbmc/DQogIGNvbmZQYXlsb2FkRm9ybWF0ICAgICBTdHJpbmc/DQogIGZyZXF1ZW5jeSAgICAgICAgICAgICBJbnQ/DQogIGFjY2Vzc1Rva2VuICAgICAgICAgICBTdHJpbmc/DQogIGlzTG9nZ2VkTWVzc2FnZSAgICAgICBCb29sZWFuICAgICAgICAgICAgIEBkZWZhdWx0KHRydWUpDQogIG1lc3NhZ2VUeXBlICAgICAgICAgICBNZXNzYWdlVHlwZSAgICAgICAgIEBkZWZhdWx0KFNUQVRVUykNCiAgY29tbWFuZFR5cGUgICAgICAgICAgIENvbW1hbmRUeXBlICAgICAgICAgQGRlZmF1bHQoUFVCTElTSCkNCiAgcG9saWN5VHlwZSAgICAgICAgICAgIFBvbGljeVR5cGUgICAgICAgICAgQGRlZmF1bHQoRVhFQ1VURSkNCiAgY29tbXVuaWNhdGlvblBvbGljeUlkIFN0cmluZyAgICAgICAgICAgICAgQGRiLk9iamVjdElkDQogIENvbW11bmljYXRpb25Qb2xpY3kgICBDb21tdW5pY2F0aW9uUG9saWN5IEByZWxhdGlvbihmaWVsZHM6IFtjb21tdW5pY2F0aW9uUG9saWN5SWRdLCByZWZlcmVuY2VzOiBbaWRdLCBvbkRlbGV0ZTogQ2FzY2FkZSwgb25VcGRhdGU6IENhc2NhZGUpDQogIFBhcmFtZXRlcnMgICAgICAgICAgICBQYXJhbWV0ZXJbXSAgICAgICAgIEByZWxhdGlvbihmaWVsZHM6IFtwYXJhbWV0ZXJJZHNdLCByZWZlcmVuY2VzOiBbaWRdKQ0KICBUcmFuc2FjdGlvbnMgICAgICAgICAgVHJhbnNhY3Rpb25bXQ0KICBzZXNzaW9uQ29uZmlnSWQgICAgICAgU3RyaW5nPyAgICAgICAgICAgICBAZGIuT2JqZWN0SWQNCiAgY3JlYXRlZEF0ICAgICAgICAgICAgIERhdGVUaW1lICAgICAgICAgICAgQGRlZmF1bHQobm93KCkpDQogIHVwZGF0ZWRBdCAgICAgICAgICAgICBEYXRlVGltZSAgICAgICAgICAgIEB1cGRhdGVkQXQNCg0KICBAQHVuaXF1ZShbY29tbXVuaWNhdGlvblBvbGljeUlkLCB0b3BpY10pDQp9DQoNCm1vZGVsIE5vdGlmaWNhdGlvbiB7DQogIGlkICAgICAgICAgICAgICAgU3RyaW5nICAgICAgICAgICBAaWQgQGRlZmF1bHQoYXV0bygpKSBAbWFwKCJfaWQiKSBAZGIuT2JqZWN0SWQNCiAgbWVzc2FnZSAgICAgICAgICBTdHJpbmcNCiAgcmVjZWlwaWVudElkICAgICBTdHJpbmcNCiAgbm90aWZpY2F0aW9uVHlwZSBOb3RpZmljYXRpb25UeXBlIEBkZWZhdWx0KExPRykNCiAgYXBwbGljYXRpb25JZCAgICBBcHBsaWNhdGlvbklkICAgIEBkZWZhdWx0KEZVUykNCiAgY29udGV4dEFjdGlvbklkICBTdHJpbmc/ICAgICAgICAgIEBkYi5PYmplY3RJZA0KICBxdWV1ZVdlaWdodCAgICAgIEZsb2F0Pw0KICBBY3Rpb24gICAgICAgICAgIEFjdGlvbj8gICAgICAgICAgQHJlbGF0aW9uKGZpZWxkczogW2NvbnRleHRBY3Rpb25JZF0sIHJlZmVyZW5jZXM6IFtpZF0pDQogIFJlY2llcHRzICAgICAgICAgUmVjaWVwdFtdDQogIGNyZWF0ZWRBdCAgICAgICAgRGF0ZVRpbWUgICAgICAgICBAZGVmYXVsdChub3coKSkNCiAgdXBkYXRlZEF0ICAgICAgICBEYXRlVGltZSAgICAgICAgIEB1cGRhdGVkQXQNCn0NCg0KbW9kZWwgUmVjaWVwdCB7DQogIGlkICAgICAgICAgICAgIFN0cmluZyAgICAgICBAaWQgQGRlZmF1bHQoYXV0bygpKSBAbWFwKCJfaWQiKSBAZGIuT2JqZWN0SWQNCiAgbm90aWZpY2F0aW9uSWQgU3RyaW5nICAgICAgIEBkYi5PYmplY3RJZA0KICByZWNlaXBpZW50SWQgICBTdHJpbmc/DQogIE5vdGlmaWNhdGlvbiAgIE5vdGlmaWNhdGlvbiBAcmVsYXRpb24oZmllbGRzOiBbbm90aWZpY2F0aW9uSWRdLCByZWZlcmVuY2VzOiBbaWRdKQ0KICBjcmVhdGVkQXQgICAgICBEYXRlVGltZSAgICAgQGRlZmF1bHQobm93KCkpDQogIHVwZGF0ZWRBdCAgICAgIERhdGVUaW1lICAgICBAdXBkYXRlZEF0DQp9DQoNCm1vZGVsIFNpbGhvdWV0dGUgew0KICBpZCAgICAgICAgICAgIFN0cmluZyAgIEBpZCBAZGVmYXVsdChhdXRvKCkpIEBtYXAoIl9pZCIpIEBkYi5PYmplY3RJZA0KICBvdXRsaW5lICAgICAgIEZsb2F0Pw0KICBzaGFkb3cgICAgICAgIEpzb24/DQogIHZpZXdMb2dJZCAgICAgU3RyaW5nICAgQHVuaXF1ZQ0KICBhY3Rpdml0eUxvZ0lkIFN0cmluZyAgIEB1bmlxdWUNCiAgY3JlYXRlZEF0ICAgICBEYXRlVGltZSBAZGVmYXVsdChub3coKSkNCiAgdXBkYXRlZEF0ICAgICBEYXRlVGltZSBAdXBkYXRlZEF0DQp9DQoNCm1vZGVsIEFjdGl2aXR5TG9nIHsNCiAgaWQgICAgICAgICAgICAgICAgICAgIFN0cmluZyAgICAgICAgICAgQGlkIEBkZWZhdWx0KGF1dG8oKSkgQG1hcCgiX2lkIikgQGRiLk9iamVjdElkDQogIEhpc3RvcmljQWN0aXZpdHlMb2dzICBJbnRlcmFjdGlvbkxvZ1tdIEByZWxhdGlvbigiaGlzdG9yaWNBY3Rpdml0eUxvZyIpDQogIFNlc3Npb25BY3Rpdml0eUxvZ3MgICBJbnRlcmFjdGlvbkxvZ1tdIEByZWxhdGlvbigic2Vzc2lvbkFjdGl2aXR5TG9nIikNCiAgSGlnaGxpZ2h0ZWRBY3Rpdml0aWVzIEludGVyYWN0aW9uTG9nW10gQHJlbGF0aW9uKCJoaWdobGlnaHRlZEFjdGl2aXR5TG9nIikNCiAgY3JlYXRlZEF0ICAgICAgICAgICAgIERhdGVUaW1lICAgICAgICAgQGRlZmF1bHQobm93KCkpDQogIHVwZGF0ZWRBdCAgICAgICAgICAgICBEYXRlVGltZSAgICAgICAgIEB1cGRhdGVkQXQNCn0NCg0KbW9kZWwgVmlld0xvZyB7DQogIGlkICAgICAgICAgICAgICAgU3RyaW5nICAgICAgICAgICBAaWQgQGRlZmF1bHQoYXV0bygpKSBAbWFwKCJfaWQiKSBAZGIuT2JqZWN0SWQNCiAgSGlzdG9yaWNWaWV3TG9ncyBJbnRlcmFjdGlvbkxvZ1tdIEByZWxhdGlvbigiaGlzdG9yaWNWaWV3TG9nIikNCiAgU2Vzc2lvblZpZXdMb2dzICBJbnRlcmFjdGlvbkxvZ1tdIEByZWxhdGlvbigic2Vzc2lvblZpZXdMb2ciKQ0KICBIaWdobGlnaHRlZFZpZXdzIEludGVyYWN0aW9uTG9nW10gQHJlbGF0aW9uKCJoaWdobGlnaHRlZFZpZXdMb2ciKQ0KICBjcmVhdGVkQXQgICAgICAgIERhdGVUaW1lICAgICAgICAgQGRlZmF1bHQobm93KCkpDQogIHVwZGF0ZWRBdCAgICAgICAgRGF0ZVRpbWUgICAgICAgICBAdXBkYXRlZEF0DQp9DQoNCm1vZGVsIEludGVyYWN0aW9uTG9nIHsNCiAgaWQgICAgICAgICAgICAgICAgICAgICAgIFN0cmluZyAgICAgICBAaWQgQGRlZmF1bHQoYXV0bygpKSBAbWFwKCJfaWQiKSBAZGIuT2JqZWN0SWQNCiAgbG9nICAgICAgICAgICAgICAgICAgICAgIEpzb24/DQogIGlwQWRkcmVzcyAgICAgICAgICAgICAgICBTdHJpbmc/DQogIGRldmljZUlkICAgICAgICAgICAgICAgICBTdHJpbmcgICAgICAgQGRiLk9iamVjdElkDQogIG9zICAgICAgICAgICAgICAgICAgICAgICBTdHJpbmc/DQogIG1ldGFkYXRhICAgICAgICAgICAgICAgICBKc29uPw0KICBmcm9tRGF0ZSAgICAgICAgICAgICAgICAgRGF0ZVRpbWU/DQogIHRvRGF0ZSAgICAgICAgICAgICAgICAgICBEYXRlVGltZT8NCiAgSGlzdG9yaWNWaWV3TG9nICAgICAgICAgIFZpZXdMb2c/ICAgICBAcmVsYXRpb24oImhpc3RvcmljVmlld0xvZyIsIGZpZWxkczogW2hpc3RvcmljVmlld0xvZ0lkXSwgcmVmZXJlbmNlczogW2lkXSkNCiAgaGlzdG9yaWNWaWV3TG9nSWQgICAgICAgIFN0cmluZz8gICAgICBAZGIuT2JqZWN0SWQNCiAgU2Vzc2lvblZpZXdMb2cgICAgICAgICAgIFZpZXdMb2c/ICAgICBAcmVsYXRpb24oInNlc3Npb25WaWV3TG9nIiwgZmllbGRzOiBbc2Vzc2lvblZpZXdMb2dJZF0sIHJlZmVyZW5jZXM6IFtpZF0pDQogIHNlc3Npb25WaWV3TG9nSWQgICAgICAgICBTdHJpbmc/ICAgICAgQGRiLk9iamVjdElkDQogIEhpZ2hsaWdodGVkVmlld0xvZyAgICAgICBWaWV3TG9nPyAgICAgQHJlbGF0aW9uKCJoaWdobGlnaHRlZFZpZXdMb2ciLCBmaWVsZHM6IFtoaWdobGlnaHRlZFZpZXdMb2dJZF0sIHJlZmVyZW5jZXM6IFtpZF0pDQogIGhpZ2hsaWdodGVkVmlld0xvZ0lkICAgICBTdHJpbmc/ICAgICAgQGRiLk9iamVjdElkDQogIEhpc3RvcmljQWN0aXZpdHlMb2cgICAgICBBY3Rpdml0eUxvZz8gQHJlbGF0aW9uKCJoaXN0b3JpY0FjdGl2aXR5TG9nIiwgZmllbGRzOiBbaGlzdG9yaWNBY3Rpdml0eUxvZ0lkXSwgcmVmZXJlbmNlczogW2lkXSkNCiAgaGlzdG9yaWNBY3Rpdml0eUxvZ0lkICAgIFN0cmluZz8gICAgICBAZGIuT2JqZWN0SWQNCiAgU2Vzc2lvbkFjdGl2aXR5TG9nICAgICAgIEFjdGl2aXR5TG9nPyBAcmVsYXRpb24oInNlc3Npb25BY3Rpdml0eUxvZyIsIGZpZWxkczogW3Nlc3Npb25BY3Rpdml0eUxvZ0lkXSwgcmVmZXJlbmNlczogW2lkXSkNCiAgc2Vzc2lvbkFjdGl2aXR5TG9nSWQgICAgIFN0cmluZz8gICAgICBAZGIuT2JqZWN0SWQNCiAgSGlnaGxpZ2h0ZWRBY3Rpdml0eUxvZyAgIEFjdGl2aXR5TG9nPyBAcmVsYXRpb24oImhpZ2hsaWdodGVkQWN0aXZpdHlMb2ciLCBmaWVsZHM6IFtoaWdobGlnaHRlZEFjdGl2aXR5TG9nSWRdLCByZWZlcmVuY2VzOiBbaWRdKQ0KICBoaWdobGlnaHRlZEFjdGl2aXR5TG9nSWQgU3RyaW5nPyAgICAgIEBkYi5PYmplY3RJZA0KICBEZXZpY2UgICAgICAgICAgICAgICAgICAgRGV2aWNlICAgICAgIEByZWxhdGlvbihmaWVsZHM6IFtkZXZpY2VJZF0sIHJlZmVyZW5jZXM6IFtpZF0pDQogIGNyZWF0ZWRBdCAgICAgICAgICAgICAgICBEYXRlVGltZSAgICAgQGRlZmF1bHQobm93KCkpDQogIHVwZGF0ZWRBdCAgICAgICAgICAgICAgICBEYXRlVGltZSAgICAgQHVwZGF0ZWRBdA0KfQ0KDQptb2RlbCBEYXNoYm9hcmQgew0KICBpZCAgICAgICAgICAgICBTdHJpbmcgICAgIEBpZCBAZGVmYXVsdChhdXRvKCkpIEBtYXAoIl9pZCIpIEBkYi5PYmplY3RJZA0KICBuYW1lICAgICAgICAgICBTdHJpbmcNCiAgcHJvamVjdElkICAgICAgU3RyaW5nICAgICBAZGIuT2JqZWN0SWQNCiAgb3JnYW5pemF0aW9uSWQgU3RyaW5nICAgICBAZGIuT2JqZWN0SWQNCiAgZGV2aWNlSWQgICAgICAgU3RyaW5nICAgICBAZGIuT2JqZWN0SWQNCiAgaXRlbUlkICAgICAgICAgU3RyaW5nICAgICBAZGIuT2JqZWN0SWQNCiAgQW5hbHl0aWNzICAgICAgQW5hbHl0aWNbXQ0KICBJdGVtICAgICAgICAgICBJdGVtICAgICAgIEByZWxhdGlvbihmaWVsZHM6IFtpdGVtSWRdLCByZWZlcmVuY2VzOiBbaWRdKQ0KICBEZXZpY2UgICAgICAgICBEZXZpY2UgICAgIEByZWxhdGlvbihmaWVsZHM6IFtkZXZpY2VJZF0sIHJlZmVyZW5jZXM6IFtpZF0pDQogIGNyZWF0ZWRBdCAgICAgIERhdGVUaW1lICAgQGRlZmF1bHQobm93KCkpDQogIHVwZGF0ZWRBdCAgICAgIERhdGVUaW1lICAgQHVwZGF0ZWRBdA0KfQ0KDQptb2RlbCBBbmFseXRpYyB7DQogIGlkICAgICAgICAgIFN0cmluZyAgICAgQGlkIEBkZWZhdWx0KGF1dG8oKSkgQG1hcCgiX2lkIikgQGRiLk9iamVjdElkDQogIG5hbWUgICAgICAgIFN0cmluZw0KICB4ICAgICAgICAgICBGbG9hdA0KICB5ICAgICAgICAgICBGbG9hdA0KICBkYXRhICAgICAgICBKc29uDQogIHBvc2l0aW9uICAgIEludA0KICBoZWlnaHQgICAgICBGbG9hdA0KICB3aWR0aCAgICAgICBGbG9hdA0KICB0ZW1wbGF0ZSAgICBKc29uDQogIGRhc2hib2FyZElkIFN0cmluZz8gICAgQGRiLk9iamVjdElkDQogIERhc2hib2FyZCAgIERhc2hib2FyZD8gQHJlbGF0aW9uKGZpZWxkczogW2Rhc2hib2FyZElkXSwgcmVmZXJlbmNlczogW2lkXSkNCiAgUXVlcmllcyAgICAgUXVlcmllc1tdDQogIGNyZWF0ZWRBdCAgIERhdGVUaW1lICAgQGRlZmF1bHQobm93KCkpDQogIHVwZGF0ZWRBdCAgIERhdGVUaW1lICAgQHVwZGF0ZWRBdA0KfQ0KDQovLyBEb24ndCBjaGFuZ2UgdGhpcyBtb2RlbCBuYW1lIHRvIFF1ZXJ5LCBpdCB3aWxsIGNhdXNlIGVycm9yIGluIGdyYXBoUWwNCm1vZGVsIFF1ZXJpZXMgew0KICBpZCAgICAgICAgIFN0cmluZyAgICBAaWQgQGRlZmF1bHQoYXV0bygpKSBAbWFwKCJfaWQiKSBAZGIuT2JqZWN0SWQNCiAgc2VydmljZSAgICBKc29uDQogIGFuYWx5dGljSWQgU3RyaW5nPyAgIEBkYi5PYmplY3RJZA0KICBBbmFseXRpYyAgIEFuYWx5dGljPyBAcmVsYXRpb24oZmllbGRzOiBbYW5hbHl0aWNJZF0sIHJlZmVyZW5jZXM6IFtpZF0pDQogIGNyZWF0ZWRBdCAgRGF0ZVRpbWUgIEBkZWZhdWx0KG5vdygpKQ0KICB1cGRhdGVkQXQgIERhdGVUaW1lICBAdXBkYXRlZEF0DQp9DQoNCm1vZGVsIFJldmlzaW9uIHsNCiAgaWQgICAgICAgICAgICAgIFN0cmluZyAgICAgQGlkIEBkZWZhdWx0KGF1dG8oKSkgQG1hcCgiX2lkIikgQGRiLk9iamVjdElkDQogIGFjY291bnRJZCAgICAgICBTdHJpbmc/DQogIGRvY3VtZW50SWQgICAgICBTdHJpbmcNCiAgZG9jdW1lbnROYW1lICAgIE1vZGVsTmFtZT8NCiAgcmVxdWVzdGVkVXBkYXRlIEpzb24NCiAgb2xkRG9jdW1lbnQgICAgIEpzb24NCiAgbmV3RG9jdW1lbnQgICAgIEpzb24NCiAgY3JlYXRlZEF0ICAgICAgIERhdGVUaW1lICAgQGRlZmF1bHQobm93KCkpDQogIHVwZGF0ZWRBdCAgICAgICBEYXRlVGltZSAgIEB1cGRhdGVkQXQNCn0NCg0KbW9kZWwgU2Vzc2lvbiB7DQogIGlkICAgICAgICAgICAgICBTdHJpbmcgICAgICAgIEBpZCBAZGVmYXVsdChhdXRvKCkpIEBtYXAoIl9pZCIpIEBkYi5PYmplY3RJZA0KICBzZXNzaW9uQ29uZmlnSWQgU3RyaW5nICAgICAgICBAZGIuT2JqZWN0SWQNCiAgU2Vzc2lvbkNvbmZpZyAgIFNlc3Npb25Db25maWcgQHJlbGF0aW9uKGZpZWxkczogW3Nlc3Npb25Db25maWdJZF0sIHJlZmVyZW5jZXM6IFtpZF0pDQogIGRldmljZUlkICAgICAgICBTdHJpbmcgICAgICAgIEBkYi5PYmplY3RJZA0KICBEZXZpY2UgICAgICAgICAgRGV2aWNlICAgICAgICBAcmVsYXRpb24oZmllbGRzOiBbZGV2aWNlSWRdLCByZWZlcmVuY2VzOiBbaWRdKQ0KICBhY3RpdmVBY3Rpb25JZCAgU3RyaW5nICAgICAgICBAZGIuT2JqZWN0SWQNCiAgQWN0aXZlQWN0aW9uICAgIEFjdGlvbiAgICAgICAgQHJlbGF0aW9uKGZpZWxkczogW2FjdGl2ZUFjdGlvbklkXSwgcmVmZXJlbmNlczogW2lkXSkNCiAgaXNBY3RpdmUgICAgICAgIEJvb2xlYW4gICAgICAgQGRlZmF1bHQodHJ1ZSkNCiAgdW5pcXVlS2V5ICAgICAgIFN0cmluZz8NCiAgVHJhbnNhY3Rpb25zICAgIFRyYW5zYWN0aW9uW10NCiAgY3JlYXRlZEF0ICAgICAgIERhdGVUaW1lICAgICAgQGRlZmF1bHQobm93KCkpDQogIHVwZGF0ZWRBdCAgICAgICBEYXRlVGltZSAgICAgIEB1cGRhdGVkQXQNCg0KICBAQHVuaXF1ZShbZGV2aWNlSWQsIHVuaXF1ZUtleSwgc2Vzc2lvbkNvbmZpZ0lkXSkNCiAgQEBpbmRleChbdW5pcXVlS2V5XSkNCn0NCg0KbW9kZWwgU2Vzc2lvbkNvbmZpZyB7DQogIGlkICAgICAgICBTdHJpbmcgICAgQGlkIEBkZWZhdWx0KGF1dG8oKSkgQG1hcCgiX2lkIikgQGRiLk9iamVjdElkDQogIHVwZGF0ZSAgICBTdHJpbmdbXQ0KICBzdGFydCAgICAgU3RyaW5nDQogIHN0b3AgICAgICBTdHJpbmcNCiAgdGltZW91dCAgIEludD8gICAgICBAZGVmYXVsdCg4NjQwMCkNCiAgY3JlYXRlZEF0IERhdGVUaW1lICBAZGVmYXVsdChub3coKSkNCiAgdXBkYXRlZEF0IERhdGVUaW1lICBAdXBkYXRlZEF0DQogIFNlc3Npb25zICAgU2Vzc2lvbltdDQp9DQo=",
  "inlineSchemaHash": "122586350e3953febf893ff43c15dff6bc4fa27dd4e503b9e41c966d8464bb81"
}

const fs = require('fs')

config.dirname = __dirname
if (!fs.existsSync(path.join(__dirname, 'schema.prisma'))) {
  const alternativePaths = [
    "src/data/prisma/generated/mongoClient",
    "data/prisma/generated/mongoClient",
  ]
  
  const alternativePath = alternativePaths.find((altPath) => {
    return fs.existsSync(path.join(process.cwd(), altPath, 'schema.prisma'))
  }) ?? alternativePaths[0]

  config.dirname = path.join(process.cwd(), alternativePath)
  config.isBundled = true
}

config.runtimeDataModel = JSON.parse("{\"models\":{\"Item\":{\"dbName\":null,\"fields\":[{\"name\":\"id\",\"dbName\":\"_id\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":true,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"String\",\"default\":{\"name\":\"auto\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"name\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"image\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"vendorId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"organizationId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"itemCode\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"itemTypeId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"metadata\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Json\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"communicationPolicyId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"firmware\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"itemVersion\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Float\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"description\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"tags\",\"kind\":\"scalar\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"isSecure\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"Boolean\",\"default\":true,\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"isDeleted\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"Boolean\",\"default\":false,\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"Devices\",\"kind\":\"object\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Device\",\"relationName\":\"DeviceToItem\",\"relationFromFields\":[],\"relationToFields\":[],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"Dashboards\",\"kind\":\"object\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Dashboard\",\"relationName\":\"DashboardToItem\",\"relationFromFields\":[],\"relationToFields\":[],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"ItemConfiguration\",\"kind\":\"object\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"ItemConfiguration\",\"relationName\":\"ItemToItemConfiguration\",\"relationFromFields\":[],\"relationToFields\":[],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"ItemType\",\"kind\":\"object\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"ItemType\",\"relationName\":\"ItemToItemType\",\"relationFromFields\":[\"itemTypeId\"],\"relationToFields\":[\"id\"],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"CommunicationPolicy\",\"kind\":\"object\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"CommunicationPolicy\",\"relationName\":\"CommunicationPolicyToItem\",\"relationFromFields\":[\"communicationPolicyId\"],\"relationToFields\":[\"id\"],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"createdAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"DateTime\",\"default\":{\"name\":\"now\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"updatedAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"DateTime\",\"isGenerated\":false,\"isUpdatedAt\":true}],\"primaryKey\":null,\"uniqueFields\":[[\"id\",\"communicationPolicyId\",\"isSecure\"],[\"name\",\"vendorId\"]],\"uniqueIndexes\":[{\"name\":null,\"fields\":[\"id\",\"communicationPolicyId\",\"isSecure\"]},{\"name\":null,\"fields\":[\"name\",\"vendorId\"]}],\"isGenerated\":false},\"ItemType\":{\"dbName\":null,\"fields\":[{\"name\":\"id\",\"dbName\":\"_id\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":true,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"String\",\"default\":{\"name\":\"auto\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"name\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"vendorId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"organizationId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"description\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"parameterIds\",\"kind\":\"scalar\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"Parameters\",\"kind\":\"object\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Parameter\",\"relationName\":\"ItemTypeToParameter\",\"relationFromFields\":[\"parameterIds\"],\"relationToFields\":[\"id\"],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"Items\",\"kind\":\"object\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Item\",\"relationName\":\"ItemToItemType\",\"relationFromFields\":[],\"relationToFields\":[],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"CommunicationPolicies\",\"kind\":\"object\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"CommunicationPolicy\",\"relationName\":\"CommunicationPolicyToItemType\",\"relationFromFields\":[],\"relationToFields\":[],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"createdAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"DateTime\",\"default\":{\"name\":\"now\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"updatedAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"DateTime\",\"isGenerated\":false,\"isUpdatedAt\":true}],\"primaryKey\":null,\"uniqueFields\":[[\"name\",\"vendorId\"]],\"uniqueIndexes\":[{\"name\":null,\"fields\":[\"name\",\"vendorId\"]}],\"isGenerated\":false},\"ItemConfiguration\":{\"dbName\":null,\"fields\":[{\"name\":\"id\",\"dbName\":\"_id\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":true,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"String\",\"default\":{\"name\":\"auto\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"componentCount\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"Int\",\"default\":1,\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"itemId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":true,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"ItemConfigParameters\",\"kind\":\"object\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"ItemConfigParameter\",\"relationName\":\"ItemConfigParameterToItemConfiguration\",\"relationFromFields\":[],\"relationToFields\":[],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"Item\",\"kind\":\"object\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Item\",\"relationName\":\"ItemToItemConfiguration\",\"relationFromFields\":[\"itemId\"],\"relationToFields\":[\"id\"],\"relationOnDelete\":\"Cascade\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"createdAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"DateTime\",\"default\":{\"name\":\"now\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"updatedAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"DateTime\",\"isGenerated\":false,\"isUpdatedAt\":true}],\"primaryKey\":null,\"uniqueFields\":[],\"uniqueIndexes\":[],\"isGenerated\":false},\"ItemConfigParameter\":{\"dbName\":null,\"fields\":[{\"name\":\"id\",\"dbName\":\"_id\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":true,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"String\",\"default\":{\"name\":\"auto\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"itemConfigurationId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"parameterId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"pins\",\"kind\":\"scalar\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"type\",\"kind\":\"enum\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"ParameterType\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"componentNumber\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Int\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"ItemConfiguration\",\"kind\":\"object\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"ItemConfiguration\",\"relationName\":\"ItemConfigParameterToItemConfiguration\",\"relationFromFields\":[\"itemConfigurationId\"],\"relationToFields\":[\"id\"],\"relationOnDelete\":\"Cascade\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"Parameter\",\"kind\":\"object\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Parameter\",\"relationName\":\"ItemConfigParameterToParameter\",\"relationFromFields\":[\"parameterId\"],\"relationToFields\":[\"id\"],\"relationOnDelete\":\"Cascade\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"createdAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"DateTime\",\"default\":{\"name\":\"now\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"updatedAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"DateTime\",\"isGenerated\":false,\"isUpdatedAt\":true}],\"primaryKey\":null,\"uniqueFields\":[],\"uniqueIndexes\":[],\"isGenerated\":false},\"Device\":{\"dbName\":null,\"fields\":[{\"name\":\"id\",\"dbName\":\"_id\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":true,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"String\",\"default\":{\"name\":\"auto\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"deviceName\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"itemId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"organizationId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"projectId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"deviceStatus\",\"kind\":\"enum\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"DeviceState\",\"default\":\"INACTIVE\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"metadata\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Json\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"deviceState\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Json\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"serialNumber\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"locationId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"provisionState\",\"kind\":\"enum\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"ProvisionState\",\"default\":\"PENDING\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"Item\",\"kind\":\"object\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Item\",\"relationName\":\"DeviceToItem\",\"relationFromFields\":[\"itemId\"],\"relationToFields\":[\"id\"],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"Components\",\"kind\":\"object\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Component\",\"relationName\":\"ComponentToDevice\",\"relationFromFields\":[],\"relationToFields\":[],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"isDeleted\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"Boolean\",\"default\":false,\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"ConnectionPolicy\",\"kind\":\"object\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"ConnectionPolicy\",\"relationName\":\"ConnectionPolicyToDevice\",\"relationFromFields\":[],\"relationToFields\":[],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"AccessPolicy\",\"kind\":\"object\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"AccessPolicy\",\"relationName\":\"AccessPolicyToDevice\",\"relationFromFields\":[],\"relationToFields\":[],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"InteractionLogs\",\"kind\":\"object\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"InteractionLog\",\"relationName\":\"DeviceToInteractionLog\",\"relationFromFields\":[],\"relationToFields\":[],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"Dashboards\",\"kind\":\"object\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Dashboard\",\"relationName\":\"DashboardToDevice\",\"relationFromFields\":[],\"relationToFields\":[],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"Sessions\",\"kind\":\"object\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Session\",\"relationName\":\"DeviceToSession\",\"relationFromFields\":[],\"relationToFields\":[],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"createdAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"DateTime\",\"default\":{\"name\":\"now\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"updatedAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"DateTime\",\"isGenerated\":false,\"isUpdatedAt\":true}],\"primaryKey\":null,\"uniqueFields\":[[\"deviceName\",\"serialNumber\"]],\"uniqueIndexes\":[{\"name\":null,\"fields\":[\"deviceName\",\"serialNumber\"]}],\"isGenerated\":false},\"Component\":{\"dbName\":null,\"fields\":[{\"name\":\"id\",\"dbName\":\"_id\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":true,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"String\",\"default\":{\"name\":\"auto\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"Transactions\",\"kind\":\"object\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Transaction\",\"relationName\":\"ComponentToTransaction\",\"relationFromFields\":[],\"relationToFields\":[],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"componentState\",\"kind\":\"enum\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"ComponentState\",\"default\":\"UNAVAILABLE\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"activeActionId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"componentNumber\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Int\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"isDeleted\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"Boolean\",\"default\":false,\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"deviceId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"Device\",\"kind\":\"object\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Device\",\"relationName\":\"ComponentToDevice\",\"relationFromFields\":[\"deviceId\"],\"relationToFields\":[\"id\"],\"relationOnDelete\":\"Cascade\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"createdAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"DateTime\",\"default\":{\"name\":\"now\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"updatedAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"DateTime\",\"isGenerated\":false,\"isUpdatedAt\":true}],\"primaryKey\":null,\"uniqueFields\":[],\"uniqueIndexes\":[],\"isGenerated\":false},\"ConnectionPolicy\":{\"dbName\":null,\"fields\":[{\"name\":\"id\",\"dbName\":\"_id\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":true,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"String\",\"default\":{\"name\":\"auto\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"connectionString\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":true,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"communicationType\",\"kind\":\"enum\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"ProtocolType\",\"default\":\"MQTT\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"connectionType\",\"kind\":\"enum\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"ConnectionType\",\"default\":\"API\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"shadowName\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"communicationPolicyId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"apiKey\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"deviceId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":true,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"Device\",\"kind\":\"object\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Device\",\"relationName\":\"ConnectionPolicyToDevice\",\"relationFromFields\":[\"deviceId\"],\"relationToFields\":[\"id\"],\"relationOnDelete\":\"Cascade\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"Certificate\",\"kind\":\"object\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Certificate\",\"relationName\":\"CertificateToConnectionPolicy\",\"relationFromFields\":[],\"relationToFields\":[],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"CommunicationPolicy\",\"kind\":\"object\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"CommunicationPolicy\",\"relationName\":\"CommunicationPolicyToConnectionPolicy\",\"relationFromFields\":[\"communicationPolicyId\"],\"relationToFields\":[\"id\"],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"createdAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"DateTime\",\"default\":{\"name\":\"now\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"updatedAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"DateTime\",\"isGenerated\":false,\"isUpdatedAt\":true}],\"primaryKey\":null,\"uniqueFields\":[],\"uniqueIndexes\":[],\"isGenerated\":false},\"AccessPolicy\":{\"dbName\":null,\"fields\":[{\"name\":\"id\",\"dbName\":\"_id\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":true,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"String\",\"default\":{\"name\":\"auto\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"name\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"accountIds\",\"kind\":\"scalar\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"accessContextId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"deviceId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":true,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"idTags\",\"kind\":\"scalar\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Json\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"accessCategory\",\"kind\":\"enum\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"AccessCategory\",\"default\":\"PUBLIC\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"Device\",\"kind\":\"object\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Device\",\"relationName\":\"AccessPolicyToDevice\",\"relationFromFields\":[\"deviceId\"],\"relationToFields\":[\"id\"],\"relationOnDelete\":\"Cascade\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"createdAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"DateTime\",\"default\":{\"name\":\"now\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"updatedAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"DateTime\",\"isGenerated\":false,\"isUpdatedAt\":true}],\"primaryKey\":null,\"uniqueFields\":[],\"uniqueIndexes\":[],\"isGenerated\":false},\"Parameter\":{\"dbName\":null,\"fields\":[{\"name\":\"id\",\"dbName\":\"_id\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":true,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"String\",\"default\":{\"name\":\"auto\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"name\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"value\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Json\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"type\",\"kind\":\"enum\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"VariableType\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"pinCount\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Int\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"pinType\",\"kind\":\"enum\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"PinType\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"vendorId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"organizationId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"itemTypeIds\",\"kind\":\"scalar\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"messagingPolicyIds\",\"kind\":\"scalar\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"MessagingPolicies\",\"kind\":\"object\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"MessagingPolicy\",\"relationName\":\"MessagingPolicyToParameter\",\"relationFromFields\":[\"messagingPolicyIds\"],\"relationToFields\":[\"id\"],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"ItemTypes\",\"kind\":\"object\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"ItemType\",\"relationName\":\"ItemTypeToParameter\",\"relationFromFields\":[\"itemTypeIds\"],\"relationToFields\":[\"id\"],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"ItemConfigParameters\",\"kind\":\"object\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"ItemConfigParameter\",\"relationName\":\"ItemConfigParameterToParameter\",\"relationFromFields\":[],\"relationToFields\":[],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"createdAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"DateTime\",\"default\":{\"name\":\"now\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"updatedAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"DateTime\",\"isGenerated\":false,\"isUpdatedAt\":true}],\"primaryKey\":null,\"uniqueFields\":[[\"vendorId\",\"name\"]],\"uniqueIndexes\":[{\"name\":null,\"fields\":[\"vendorId\",\"name\"]}],\"isGenerated\":false},\"Transaction\":{\"dbName\":null,\"fields\":[{\"name\":\"id\",\"dbName\":\"_id\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":true,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"String\",\"default\":{\"name\":\"auto\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"topic\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"QOS\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"Int\",\"default\":0,\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"payload\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Json\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"isConfirmation\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"Boolean\",\"default\":false,\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"messagingPolicyId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"actionId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"componentId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"expiryDate\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"DateTime\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"Action\",\"kind\":\"object\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Action\",\"relationName\":\"ActionToTransaction\",\"relationFromFields\":[\"actionId\"],\"relationToFields\":[\"id\"],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"Component\",\"kind\":\"object\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Component\",\"relationName\":\"ComponentToTransaction\",\"relationFromFields\":[\"componentId\"],\"relationToFields\":[\"id\"],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"metadata\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Json\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"MessagingPolicy\",\"kind\":\"object\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"MessagingPolicy\",\"relationName\":\"MessagingPolicyToTransaction\",\"relationFromFields\":[\"messagingPolicyId\"],\"relationToFields\":[\"id\"],\"relationOnDelete\":\"Cascade\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"createdAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"DateTime\",\"default\":{\"name\":\"now\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"updatedAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"DateTime\",\"isGenerated\":false,\"isUpdatedAt\":true},{\"name\":\"Session\",\"kind\":\"object\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Session\",\"relationName\":\"SessionToTransaction\",\"relationFromFields\":[\"sessionId\"],\"relationToFields\":[\"id\"],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"sessionId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false}],\"primaryKey\":null,\"uniqueFields\":[],\"uniqueIndexes\":[],\"isGenerated\":false},\"Action\":{\"dbName\":null,\"fields\":[{\"name\":\"id\",\"dbName\":\"_id\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":true,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"String\",\"default\":{\"name\":\"auto\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"actionType\",\"kind\":\"enum\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"MessageType\",\"default\":\"STATUS\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"accountId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"status\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Boolean\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"isUserGenerated\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Boolean\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"isAutomated\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Boolean\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"isValid\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Boolean\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"metadata\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Json\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"componentIds\",\"kind\":\"scalar\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"Transactions\",\"kind\":\"object\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Transaction\",\"relationName\":\"ActionToTransaction\",\"relationFromFields\":[],\"relationToFields\":[],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"Notifications\",\"kind\":\"object\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Notification\",\"relationName\":\"ActionToNotification\",\"relationFromFields\":[],\"relationToFields\":[],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"Sessions\",\"kind\":\"object\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Session\",\"relationName\":\"ActionToSession\",\"relationFromFields\":[],\"relationToFields\":[],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"createdAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"DateTime\",\"default\":{\"name\":\"now\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"updatedAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"DateTime\",\"isGenerated\":false,\"isUpdatedAt\":true}],\"primaryKey\":null,\"uniqueFields\":[],\"uniqueIndexes\":[],\"isGenerated\":false},\"Certificate\":{\"dbName\":null,\"fields\":[{\"name\":\"id\",\"dbName\":\"_id\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":true,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"String\",\"default\":{\"name\":\"auto\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"certificateId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":true,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"certificateARN\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"certificatePEM\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"privateKey\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"publicKey\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"connectionPolicyId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":true,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"ConnectionPolicy\",\"kind\":\"object\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"ConnectionPolicy\",\"relationName\":\"CertificateToConnectionPolicy\",\"relationFromFields\":[\"connectionPolicyId\"],\"relationToFields\":[\"id\"],\"relationOnDelete\":\"Cascade\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"accessToken\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"createdAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"DateTime\",\"default\":{\"name\":\"now\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"updatedAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"DateTime\",\"isGenerated\":false,\"isUpdatedAt\":true}],\"primaryKey\":null,\"uniqueFields\":[],\"uniqueIndexes\":[],\"isGenerated\":false},\"CommunicationPolicy\":{\"dbName\":null,\"fields\":[{\"name\":\"id\",\"dbName\":\"_id\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":true,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"String\",\"default\":{\"name\":\"auto\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"name\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"itemTypeId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"organizationId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"vendorId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"version\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Float\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"messageFormat\",\"kind\":\"enum\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"MessageFormat\",\"default\":\"JSON\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"messageStructure\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"confMessageStructure\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"defaultConfMessage\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"protocol\",\"kind\":\"enum\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"ProtocolType\",\"default\":\"MQTT\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"isFirmwareControlled\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"Boolean\",\"default\":true,\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"Messages\",\"kind\":\"object\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"MessagingPolicy\",\"relationName\":\"CommunicationPolicyToMessagingPolicy\",\"relationFromFields\":[],\"relationToFields\":[],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"ConnectionPolicies\",\"kind\":\"object\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"ConnectionPolicy\",\"relationName\":\"CommunicationPolicyToConnectionPolicy\",\"relationFromFields\":[],\"relationToFields\":[],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"Items\",\"kind\":\"object\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Item\",\"relationName\":\"CommunicationPolicyToItem\",\"relationFromFields\":[],\"relationToFields\":[],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"ItemType\",\"kind\":\"object\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"ItemType\",\"relationName\":\"CommunicationPolicyToItemType\",\"relationFromFields\":[\"itemTypeId\"],\"relationToFields\":[\"id\"],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"createdAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"DateTime\",\"default\":{\"name\":\"now\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"updatedAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"DateTime\",\"isGenerated\":false,\"isUpdatedAt\":true}],\"primaryKey\":null,\"uniqueFields\":[],\"uniqueIndexes\":[],\"isGenerated\":false},\"MessagingPolicy\":{\"dbName\":null,\"fields\":[{\"name\":\"id\",\"dbName\":\"_id\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":true,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"String\",\"default\":{\"name\":\"auto\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"parameterIds\",\"kind\":\"scalar\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"topic\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"QOS\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"Int\",\"default\":0,\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"retain\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Boolean\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"messageExpiry\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Int\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"correlationData\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"payloadFormat\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"confPayloadFormat\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"frequency\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Int\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"accessToken\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"isLoggedMessage\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"Boolean\",\"default\":true,\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"messageType\",\"kind\":\"enum\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"MessageType\",\"default\":\"STATUS\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"commandType\",\"kind\":\"enum\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"CommandType\",\"default\":\"PUBLISH\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"policyType\",\"kind\":\"enum\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"PolicyType\",\"default\":\"EXECUTE\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"communicationPolicyId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"CommunicationPolicy\",\"kind\":\"object\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"CommunicationPolicy\",\"relationName\":\"CommunicationPolicyToMessagingPolicy\",\"relationFromFields\":[\"communicationPolicyId\"],\"relationToFields\":[\"id\"],\"relationOnDelete\":\"Cascade\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"Parameters\",\"kind\":\"object\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Parameter\",\"relationName\":\"MessagingPolicyToParameter\",\"relationFromFields\":[\"parameterIds\"],\"relationToFields\":[\"id\"],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"Transactions\",\"kind\":\"object\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Transaction\",\"relationName\":\"MessagingPolicyToTransaction\",\"relationFromFields\":[],\"relationToFields\":[],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"sessionConfigId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"createdAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"DateTime\",\"default\":{\"name\":\"now\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"updatedAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"DateTime\",\"isGenerated\":false,\"isUpdatedAt\":true}],\"primaryKey\":null,\"uniqueFields\":[[\"communicationPolicyId\",\"topic\"]],\"uniqueIndexes\":[{\"name\":null,\"fields\":[\"communicationPolicyId\",\"topic\"]}],\"isGenerated\":false},\"Notification\":{\"dbName\":null,\"fields\":[{\"name\":\"id\",\"dbName\":\"_id\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":true,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"String\",\"default\":{\"name\":\"auto\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"message\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"receipientId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"notificationType\",\"kind\":\"enum\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"NotificationType\",\"default\":\"LOG\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"applicationId\",\"kind\":\"enum\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"ApplicationId\",\"default\":\"FUS\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"contextActionId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"queueWeight\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Float\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"Action\",\"kind\":\"object\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Action\",\"relationName\":\"ActionToNotification\",\"relationFromFields\":[\"contextActionId\"],\"relationToFields\":[\"id\"],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"Reciepts\",\"kind\":\"object\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Reciept\",\"relationName\":\"NotificationToReciept\",\"relationFromFields\":[],\"relationToFields\":[],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"createdAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"DateTime\",\"default\":{\"name\":\"now\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"updatedAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"DateTime\",\"isGenerated\":false,\"isUpdatedAt\":true}],\"primaryKey\":null,\"uniqueFields\":[],\"uniqueIndexes\":[],\"isGenerated\":false},\"Reciept\":{\"dbName\":null,\"fields\":[{\"name\":\"id\",\"dbName\":\"_id\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":true,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"String\",\"default\":{\"name\":\"auto\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"notificationId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"receipientId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"Notification\",\"kind\":\"object\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Notification\",\"relationName\":\"NotificationToReciept\",\"relationFromFields\":[\"notificationId\"],\"relationToFields\":[\"id\"],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"createdAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"DateTime\",\"default\":{\"name\":\"now\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"updatedAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"DateTime\",\"isGenerated\":false,\"isUpdatedAt\":true}],\"primaryKey\":null,\"uniqueFields\":[],\"uniqueIndexes\":[],\"isGenerated\":false},\"Silhouette\":{\"dbName\":null,\"fields\":[{\"name\":\"id\",\"dbName\":\"_id\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":true,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"String\",\"default\":{\"name\":\"auto\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"outline\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Float\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"shadow\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Json\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"viewLogId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":true,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"activityLogId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":true,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"createdAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"DateTime\",\"default\":{\"name\":\"now\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"updatedAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"DateTime\",\"isGenerated\":false,\"isUpdatedAt\":true}],\"primaryKey\":null,\"uniqueFields\":[],\"uniqueIndexes\":[],\"isGenerated\":false},\"ActivityLog\":{\"dbName\":null,\"fields\":[{\"name\":\"id\",\"dbName\":\"_id\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":true,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"String\",\"default\":{\"name\":\"auto\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"HistoricActivityLogs\",\"kind\":\"object\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"InteractionLog\",\"relationName\":\"historicActivityLog\",\"relationFromFields\":[],\"relationToFields\":[],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"SessionActivityLogs\",\"kind\":\"object\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"InteractionLog\",\"relationName\":\"sessionActivityLog\",\"relationFromFields\":[],\"relationToFields\":[],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"HighlightedActivities\",\"kind\":\"object\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"InteractionLog\",\"relationName\":\"highlightedActivityLog\",\"relationFromFields\":[],\"relationToFields\":[],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"createdAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"DateTime\",\"default\":{\"name\":\"now\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"updatedAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"DateTime\",\"isGenerated\":false,\"isUpdatedAt\":true}],\"primaryKey\":null,\"uniqueFields\":[],\"uniqueIndexes\":[],\"isGenerated\":false},\"ViewLog\":{\"dbName\":null,\"fields\":[{\"name\":\"id\",\"dbName\":\"_id\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":true,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"String\",\"default\":{\"name\":\"auto\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"HistoricViewLogs\",\"kind\":\"object\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"InteractionLog\",\"relationName\":\"historicViewLog\",\"relationFromFields\":[],\"relationToFields\":[],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"SessionViewLogs\",\"kind\":\"object\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"InteractionLog\",\"relationName\":\"sessionViewLog\",\"relationFromFields\":[],\"relationToFields\":[],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"HighlightedViews\",\"kind\":\"object\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"InteractionLog\",\"relationName\":\"highlightedViewLog\",\"relationFromFields\":[],\"relationToFields\":[],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"createdAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"DateTime\",\"default\":{\"name\":\"now\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"updatedAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"DateTime\",\"isGenerated\":false,\"isUpdatedAt\":true}],\"primaryKey\":null,\"uniqueFields\":[],\"uniqueIndexes\":[],\"isGenerated\":false},\"InteractionLog\":{\"dbName\":null,\"fields\":[{\"name\":\"id\",\"dbName\":\"_id\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":true,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"String\",\"default\":{\"name\":\"auto\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"log\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Json\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"ipAddress\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"deviceId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"os\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"metadata\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Json\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"fromDate\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"DateTime\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"toDate\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"DateTime\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"HistoricViewLog\",\"kind\":\"object\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"ViewLog\",\"relationName\":\"historicViewLog\",\"relationFromFields\":[\"historicViewLogId\"],\"relationToFields\":[\"id\"],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"historicViewLogId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"SessionViewLog\",\"kind\":\"object\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"ViewLog\",\"relationName\":\"sessionViewLog\",\"relationFromFields\":[\"sessionViewLogId\"],\"relationToFields\":[\"id\"],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"sessionViewLogId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"HighlightedViewLog\",\"kind\":\"object\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"ViewLog\",\"relationName\":\"highlightedViewLog\",\"relationFromFields\":[\"highlightedViewLogId\"],\"relationToFields\":[\"id\"],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"highlightedViewLogId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"HistoricActivityLog\",\"kind\":\"object\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"ActivityLog\",\"relationName\":\"historicActivityLog\",\"relationFromFields\":[\"historicActivityLogId\"],\"relationToFields\":[\"id\"],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"historicActivityLogId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"SessionActivityLog\",\"kind\":\"object\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"ActivityLog\",\"relationName\":\"sessionActivityLog\",\"relationFromFields\":[\"sessionActivityLogId\"],\"relationToFields\":[\"id\"],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"sessionActivityLogId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"HighlightedActivityLog\",\"kind\":\"object\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"ActivityLog\",\"relationName\":\"highlightedActivityLog\",\"relationFromFields\":[\"highlightedActivityLogId\"],\"relationToFields\":[\"id\"],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"highlightedActivityLogId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"Device\",\"kind\":\"object\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Device\",\"relationName\":\"DeviceToInteractionLog\",\"relationFromFields\":[\"deviceId\"],\"relationToFields\":[\"id\"],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"createdAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"DateTime\",\"default\":{\"name\":\"now\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"updatedAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"DateTime\",\"isGenerated\":false,\"isUpdatedAt\":true}],\"primaryKey\":null,\"uniqueFields\":[],\"uniqueIndexes\":[],\"isGenerated\":false},\"Dashboard\":{\"dbName\":null,\"fields\":[{\"name\":\"id\",\"dbName\":\"_id\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":true,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"String\",\"default\":{\"name\":\"auto\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"name\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"projectId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"organizationId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"deviceId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"itemId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"Analytics\",\"kind\":\"object\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Analytic\",\"relationName\":\"AnalyticToDashboard\",\"relationFromFields\":[],\"relationToFields\":[],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"Item\",\"kind\":\"object\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Item\",\"relationName\":\"DashboardToItem\",\"relationFromFields\":[\"itemId\"],\"relationToFields\":[\"id\"],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"Device\",\"kind\":\"object\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Device\",\"relationName\":\"DashboardToDevice\",\"relationFromFields\":[\"deviceId\"],\"relationToFields\":[\"id\"],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"createdAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"DateTime\",\"default\":{\"name\":\"now\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"updatedAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"DateTime\",\"isGenerated\":false,\"isUpdatedAt\":true}],\"primaryKey\":null,\"uniqueFields\":[],\"uniqueIndexes\":[],\"isGenerated\":false},\"Analytic\":{\"dbName\":null,\"fields\":[{\"name\":\"id\",\"dbName\":\"_id\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":true,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"String\",\"default\":{\"name\":\"auto\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"name\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"x\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Float\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"y\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Float\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"data\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Json\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"position\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Int\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"height\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Float\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"width\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Float\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"template\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Json\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"dashboardId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"Dashboard\",\"kind\":\"object\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Dashboard\",\"relationName\":\"AnalyticToDashboard\",\"relationFromFields\":[\"dashboardId\"],\"relationToFields\":[\"id\"],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"Queries\",\"kind\":\"object\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Queries\",\"relationName\":\"AnalyticToQueries\",\"relationFromFields\":[],\"relationToFields\":[],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"createdAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"DateTime\",\"default\":{\"name\":\"now\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"updatedAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"DateTime\",\"isGenerated\":false,\"isUpdatedAt\":true}],\"primaryKey\":null,\"uniqueFields\":[],\"uniqueIndexes\":[],\"isGenerated\":false},\"Queries\":{\"dbName\":null,\"fields\":[{\"name\":\"id\",\"dbName\":\"_id\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":true,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"String\",\"default\":{\"name\":\"auto\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"service\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Json\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"analyticId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"Analytic\",\"kind\":\"object\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Analytic\",\"relationName\":\"AnalyticToQueries\",\"relationFromFields\":[\"analyticId\"],\"relationToFields\":[\"id\"],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"createdAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"DateTime\",\"default\":{\"name\":\"now\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"updatedAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"DateTime\",\"isGenerated\":false,\"isUpdatedAt\":true}],\"primaryKey\":null,\"uniqueFields\":[],\"uniqueIndexes\":[],\"isGenerated\":false},\"Revision\":{\"dbName\":null,\"fields\":[{\"name\":\"id\",\"dbName\":\"_id\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":true,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"String\",\"default\":{\"name\":\"auto\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"accountId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"documentId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"documentName\",\"kind\":\"enum\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"ModelName\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"requestedUpdate\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Json\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"oldDocument\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Json\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"newDocument\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Json\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"createdAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"DateTime\",\"default\":{\"name\":\"now\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"updatedAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"DateTime\",\"isGenerated\":false,\"isUpdatedAt\":true}],\"primaryKey\":null,\"uniqueFields\":[],\"uniqueIndexes\":[],\"isGenerated\":false},\"Session\":{\"dbName\":null,\"fields\":[{\"name\":\"id\",\"dbName\":\"_id\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":true,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"String\",\"default\":{\"name\":\"auto\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"sessionConfigId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"SessionConfig\",\"kind\":\"object\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"SessionConfig\",\"relationName\":\"SessionToSessionConfig\",\"relationFromFields\":[\"sessionConfigId\"],\"relationToFields\":[\"id\"],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"deviceId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"Device\",\"kind\":\"object\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Device\",\"relationName\":\"DeviceToSession\",\"relationFromFields\":[\"deviceId\"],\"relationToFields\":[\"id\"],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"activeActionId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"ActiveAction\",\"kind\":\"object\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Action\",\"relationName\":\"ActionToSession\",\"relationFromFields\":[\"activeActionId\"],\"relationToFields\":[\"id\"],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"isActive\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"Boolean\",\"default\":true,\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"uniqueKey\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"Transactions\",\"kind\":\"object\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Transaction\",\"relationName\":\"SessionToTransaction\",\"relationFromFields\":[],\"relationToFields\":[],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"createdAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"DateTime\",\"default\":{\"name\":\"now\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"updatedAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"DateTime\",\"isGenerated\":false,\"isUpdatedAt\":true}],\"primaryKey\":null,\"uniqueFields\":[[\"deviceId\",\"uniqueKey\",\"sessionConfigId\"]],\"uniqueIndexes\":[{\"name\":null,\"fields\":[\"deviceId\",\"uniqueKey\",\"sessionConfigId\"]}],\"isGenerated\":false},\"SessionConfig\":{\"dbName\":null,\"fields\":[{\"name\":\"id\",\"dbName\":\"_id\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":true,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"String\",\"default\":{\"name\":\"auto\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"update\",\"kind\":\"scalar\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"start\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"stop\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"timeout\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"Int\",\"default\":86400,\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"createdAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"DateTime\",\"default\":{\"name\":\"now\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"updatedAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"DateTime\",\"isGenerated\":false,\"isUpdatedAt\":true},{\"name\":\"Sessions\",\"kind\":\"object\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Session\",\"relationName\":\"SessionToSessionConfig\",\"relationFromFields\":[],\"relationToFields\":[],\"isGenerated\":false,\"isUpdatedAt\":false}],\"primaryKey\":null,\"uniqueFields\":[],\"uniqueIndexes\":[],\"isGenerated\":false}},\"enums\":{\"NotificationType\":{\"values\":[{\"name\":\"ALERT\",\"dbName\":null},{\"name\":\"UPDATE\",\"dbName\":null},{\"name\":\"ERROR\",\"dbName\":null},{\"name\":\"PUSH\",\"dbName\":null},{\"name\":\"LOG\",\"dbName\":null}],\"dbName\":null},\"ApplicationId\":{\"values\":[{\"name\":\"LTH\",\"dbName\":null},{\"name\":\"FUS\",\"dbName\":null},{\"name\":\"SPT\",\"dbName\":null},{\"name\":\"PSM\",\"dbName\":null},{\"name\":\"HLO\",\"dbName\":null}],\"dbName\":null},\"MessageType\":{\"values\":[{\"name\":\"ON_OFF\",\"dbName\":null},{\"name\":\"SET_ADJUST\",\"dbName\":null},{\"name\":\"GETDATA\",\"dbName\":null},{\"name\":\"TOGGLE\",\"dbName\":null},{\"name\":\"CONTROL\",\"dbName\":null},{\"name\":\"SENSING\",\"dbName\":null},{\"name\":\"SECURITY\",\"dbName\":null},{\"name\":\"CONNECTION\",\"dbName\":null},{\"name\":\"START_STOP\",\"dbName\":null},{\"name\":\"LOCK_UNLOCK\",\"dbName\":null},{\"name\":\"ARM_DISARM\",\"dbName\":null},{\"name\":\"EMERGENCY\",\"dbName\":null},{\"name\":\"PLAYBACK\",\"dbName\":null},{\"name\":\"QUERY\",\"dbName\":null},{\"name\":\"CALIBRATION\",\"dbName\":null},{\"name\":\"DIAGNOSTIC\",\"dbName\":null},{\"name\":\"UPDATE\",\"dbName\":null},{\"name\":\"STATUS\",\"dbName\":null},{\"name\":\"WRITE\",\"dbName\":null},{\"name\":\"NOTIFICATION\",\"dbName\":null},{\"name\":\"CONFIGURATION\",\"dbName\":null},{\"name\":\"AUTHENTICATE\",\"dbName\":null},{\"name\":\"GROUPING\",\"dbName\":null},{\"name\":\"SCENE\",\"dbName\":null},{\"name\":\"GEOFENCING\",\"dbName\":null},{\"name\":\"SESSION\",\"dbName\":null},{\"name\":\"FIRMWARE\",\"dbName\":null}],\"dbName\":null},\"DeviceState\":{\"values\":[{\"name\":\"ACTIVE\",\"dbName\":null},{\"name\":\"INACTIVE\",\"dbName\":null},{\"name\":\"MAINTENANCE\",\"dbName\":null},{\"name\":\"ERROR\",\"dbName\":null},{\"name\":\"OFFLINE\",\"dbName\":null},{\"name\":\"ONLINE\",\"dbName\":null},{\"name\":\"DISABLED\",\"dbName\":null},{\"name\":\"PENDING\",\"dbName\":null},{\"name\":\"UNKNOWN\",\"dbName\":null},{\"name\":\"AVAILABLE\",\"dbName\":null},{\"name\":\"PREPARING\",\"dbName\":null},{\"name\":\"CHARGING\",\"dbName\":null},{\"name\":\"SUSPENDEDEVSE\",\"dbName\":null},{\"name\":\"SUSPENDEDEV\",\"dbName\":null},{\"name\":\"FINISHING\",\"dbName\":null},{\"name\":\"RESERVED\",\"dbName\":null},{\"name\":\"UNAVAILABLE\",\"dbName\":null},{\"name\":\"FAULTED\",\"dbName\":null}],\"dbName\":null},\"ComponentState\":{\"values\":[{\"name\":\"AVAILABLE\",\"dbName\":null},{\"name\":\"PREPARING\",\"dbName\":null},{\"name\":\"CHARGING\",\"dbName\":null},{\"name\":\"SUSPENDEDEVSE\",\"dbName\":null},{\"name\":\"SUSPENDEDEV\",\"dbName\":null},{\"name\":\"FINISHING\",\"dbName\":null},{\"name\":\"RESERVED\",\"dbName\":null},{\"name\":\"UNAVAILABLE\",\"dbName\":null},{\"name\":\"FAULTED\",\"dbName\":null}],\"dbName\":null},\"ConnectionType\":{\"values\":[{\"name\":\"API\",\"dbName\":null},{\"name\":\"MQTT\",\"dbName\":null},{\"name\":\"WEBSOCKET\",\"dbName\":null},{\"name\":\"BLUETOOTH\",\"dbName\":null}],\"dbName\":null},\"UnitType\":{\"values\":[{\"name\":\"MILLIMETER\",\"dbName\":null},{\"name\":\"CENTIMETER\",\"dbName\":null},{\"name\":\"METER\",\"dbName\":null},{\"name\":\"KILOMETER\",\"dbName\":null},{\"name\":\"GRAM\",\"dbName\":null},{\"name\":\"KILOGRAM\",\"dbName\":null},{\"name\":\"TON\",\"dbName\":null},{\"name\":\"LITER\",\"dbName\":null},{\"name\":\"MILLILITER\",\"dbName\":null},{\"name\":\"CUBIC_METER\",\"dbName\":null},{\"name\":\"SQUARE_METER\",\"dbName\":null},{\"name\":\"CUBIC_CENTIMETER\",\"dbName\":null},{\"name\":\"SQUARE_CENTIMETER\",\"dbName\":null},{\"name\":\"SQUARE_KILOMETER\",\"dbName\":null},{\"name\":\"PERCENT\",\"dbName\":null},{\"name\":\"PIECE\",\"dbName\":null},{\"name\":\"DOZEN\",\"dbName\":null},{\"name\":\"HOUR\",\"dbName\":null},{\"name\":\"MINUTE\",\"dbName\":null},{\"name\":\"SECOND\",\"dbName\":null},{\"name\":\"BYTE\",\"dbName\":null},{\"name\":\"KILOBYTE\",\"dbName\":null},{\"name\":\"MEGABYTE\",\"dbName\":null},{\"name\":\"GIGABYTE\",\"dbName\":null},{\"name\":\"TERABYTE\",\"dbName\":null},{\"name\":\"BIT\",\"dbName\":null},{\"name\":\"KILOBIT\",\"dbName\":null},{\"name\":\"MEGABIT\",\"dbName\":null},{\"name\":\"GIGABIT\",\"dbName\":null},{\"name\":\"TERABIT\",\"dbName\":null},{\"name\":\"AMPERE\",\"dbName\":null},{\"name\":\"VOLT\",\"dbName\":null},{\"name\":\"WATT\",\"dbName\":null},{\"name\":\"KILOWATT\",\"dbName\":null},{\"name\":\"HERTZ\",\"dbName\":null},{\"name\":\"NEWTON\",\"dbName\":null},{\"name\":\"PASCAL\",\"dbName\":null},{\"name\":\"JOULE\",\"dbName\":null},{\"name\":\"CALORIE\",\"dbName\":null},{\"name\":\"DECIBEL\",\"dbName\":null},{\"name\":\"LUMEN\",\"dbName\":null},{\"name\":\"CANDELA\",\"dbName\":null},{\"name\":\"KELVIN\",\"dbName\":null},{\"name\":\"FAHRENHEIT\",\"dbName\":null},{\"name\":\"CELSIUS\",\"dbName\":null},{\"name\":\"RADIAN\",\"dbName\":null},{\"name\":\"DEGREE\",\"dbName\":null},{\"name\":\"REVOLUTION\",\"dbName\":null},{\"name\":\"OTHER\",\"dbName\":null}],\"dbName\":null},\"VariableType\":{\"values\":[{\"name\":\"STRING\",\"dbName\":null},{\"name\":\"INTEGER\",\"dbName\":null},{\"name\":\"FLOAT\",\"dbName\":null},{\"name\":\"BOOLEAN\",\"dbName\":null},{\"name\":\"ARRAY\",\"dbName\":null},{\"name\":\"INTEGER_RANGE\",\"dbName\":null},{\"name\":\"FLOAT_RANGE\",\"dbName\":null},{\"name\":\"ENUM\",\"dbName\":null},{\"name\":\"JSON\",\"dbName\":null}],\"dbName\":null},\"ProtocolType\":{\"values\":[{\"name\":\"WEBSOCKET\",\"dbName\":null},{\"name\":\"MQTT\",\"dbName\":null},{\"name\":\"HTTP\",\"dbName\":null},{\"name\":\"ZIGBEE\",\"dbName\":null},{\"name\":\"BLEMESH\",\"dbName\":null}],\"dbName\":null},\"CommandType\":{\"values\":[{\"name\":\"SUBSCRIBE\",\"dbName\":null},{\"name\":\"PUBLISH\",\"dbName\":null},{\"name\":\"POST\",\"dbName\":null},{\"name\":\"GET\",\"dbName\":null}],\"dbName\":null},\"PolicyType\":{\"values\":[{\"name\":\"BOOT\",\"dbName\":null},{\"name\":\"SYNC\",\"dbName\":null},{\"name\":\"QUERY\",\"dbName\":null},{\"name\":\"EXECUTE\",\"dbName\":null}],\"dbName\":null},\"AccessCategory\":{\"values\":[{\"name\":\"PRIVATE\",\"dbName\":null},{\"name\":\"PUBLIC\",\"dbName\":null}],\"dbName\":null},\"PinType\":{\"values\":[{\"name\":\"DIGITAL\",\"dbName\":null},{\"name\":\"ANALOG\",\"dbName\":null}],\"dbName\":null},\"ParameterType\":{\"values\":[{\"name\":\"DEVICE\",\"dbName\":null},{\"name\":\"COMPONENT\",\"dbName\":null}],\"dbName\":null},\"ProvisionState\":{\"values\":[{\"name\":\"PENDING\",\"dbName\":null},{\"name\":\"IN_PROGRESS\",\"dbName\":null},{\"name\":\"COMPLETED\",\"dbName\":null},{\"name\":\"FAILED\",\"dbName\":null}],\"dbName\":null},\"ModelName\":{\"values\":[{\"name\":\"ITEM\",\"dbName\":null},{\"name\":\"ITEMTYPE\",\"dbName\":null},{\"name\":\"ITEMCONFIGURATION\",\"dbName\":null},{\"name\":\"ITEMCONFIGPARAMETER\",\"dbName\":null},{\"name\":\"DEVICE\",\"dbName\":null},{\"name\":\"COMPONENT\",\"dbName\":null},{\"name\":\"CONNECTIONPOLICY\",\"dbName\":null},{\"name\":\"ACCESSPOLICY\",\"dbName\":null},{\"name\":\"PARAMETER\",\"dbName\":null},{\"name\":\"TRANSACTION\",\"dbName\":null},{\"name\":\"ACTION\",\"dbName\":null},{\"name\":\"CERTIFICATE\",\"dbName\":null},{\"name\":\"COMMUNICATIONPOLICY\",\"dbName\":null},{\"name\":\"MESSAGINGPOLICY\",\"dbName\":null},{\"name\":\"NOTIFICATION\",\"dbName\":null},{\"name\":\"RECIEPT\",\"dbName\":null},{\"name\":\"SILHOUETTE\",\"dbName\":null},{\"name\":\"ACTIVITYLOG\",\"dbName\":null},{\"name\":\"VIEWLOG\",\"dbName\":null},{\"name\":\"INTERACTIONLOG\",\"dbName\":null},{\"name\":\"DASHBOARD\",\"dbName\":null},{\"name\":\"ANALYTIC\",\"dbName\":null},{\"name\":\"QUERIES\",\"dbName\":null}],\"dbName\":null},\"MessageFormat\":{\"values\":[{\"name\":\"JSON\",\"dbName\":null},{\"name\":\"ARRAY\",\"dbName\":null}],\"dbName\":null}},\"types\":{}}")
defineDmmfProperty(exports.Prisma, config.runtimeDataModel)
config.getQueryEngineWasmModule = undefined


const { warnEnvConflicts } = require('./runtime/library')

warnEnvConflicts({
    rootEnvPath: config.relativeEnvPaths.rootEnvPath && path.resolve(config.dirname, config.relativeEnvPaths.rootEnvPath),
    schemaEnvPath: config.relativeEnvPaths.schemaEnvPath && path.resolve(config.dirname, config.relativeEnvPaths.schemaEnvPath)
})

const PrismaClient = getPrismaClient(config)
exports.PrismaClient = PrismaClient
Object.assign(exports, Prisma)

// file annotations for bundling tools to include these files
path.join(__dirname, "query_engine-windows.dll.node");
path.join(process.cwd(), "src/data/prisma/generated/mongoClient/query_engine-windows.dll.node")

// file annotations for bundling tools to include these files
path.join(__dirname, "libquery_engine-linux-arm64-openssl-3.0.x.so.node");
path.join(process.cwd(), "src/data/prisma/generated/mongoClient/libquery_engine-linux-arm64-openssl-3.0.x.so.node")

// file annotations for bundling tools to include these files
path.join(__dirname, "libquery_engine-debian-openssl-3.0.x.so.node");
path.join(process.cwd(), "src/data/prisma/generated/mongoClient/libquery_engine-debian-openssl-3.0.x.so.node")
// file annotations for bundling tools to include these files
path.join(__dirname, "schema.prisma");
path.join(process.cwd(), "src/data/prisma/generated/mongoClient/schema.prisma")
