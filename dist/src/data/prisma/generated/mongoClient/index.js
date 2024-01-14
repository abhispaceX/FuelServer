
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
 * Prisma Client JS version: 5.5.2
 * Query Engine version: aebc046ce8b88ebbcb45efe31cbe7d06fd6abc0a
 */
Prisma.prismaVersion = {
  client: "5.5.2",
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
  updatedAt: 'updatedAt'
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
  version: 'version',
  messageFormat: 'messageFormat',
  messageStructure: 'messageStructure',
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
  Revision: 'Revision'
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
      "value": "/Users/mrpurple/Development/Wavefuel/ProjectAleph/Halo/src/data/prisma/generated/mongoClient",
      "fromEnvVar": null
    },
    "config": {
      "engineType": "library"
    },
    "binaryTargets": [
      {
        "fromEnvVar": null,
        "value": "darwin-arm64",
        "native": true
      },
      {
        "fromEnvVar": null,
        "value": "linux-arm64-openssl-3.0.x"
      }
    ],
    "previewFeatures": [],
    "isCustomOutput": true
  },
  "relativeEnvPaths": {
    "rootEnvPath": "../../../../../.env",
    "schemaEnvPath": "../../../../../.env"
  },
  "relativePath": "../..",
  "clientVersion": "5.5.2",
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
  "inlineSchema": "Ly8gVGhpcyBpcyB5b3VyIFByaXNtYSBzY2hlbWEgZmlsZSwKLy8gbGVhcm4gbW9yZSBhYm91dCBpdCBpbiB0aGUgZG9jczogaHR0cHM6Ly9wcmlzLmx5L2QvcHJpc21hLXNjaGVtYQoKZ2VuZXJhdG9yIGNsaWVudCB7CiAgcHJvdmlkZXIgICAgICA9ICJwcmlzbWEtY2xpZW50LWpzIgogIG91dHB1dCAgICAgICAgPSAiLi9nZW5lcmF0ZWQvbW9uZ29DbGllbnQiCiAgYmluYXJ5VGFyZ2V0cyA9IFsibmF0aXZlIiwgImxpbnV4LWFybTY0LW9wZW5zc2wtMy4wLngiXQp9CgpnZW5lcmF0b3IgcG90aG9zIHsKICBwcm92aWRlciAgICAgPSAicHJpc21hLXBvdGhvcy10eXBlcyIKICBjbGllbnRPdXRwdXQgPSAiLi4vZ2VuZXJhdGVkL21vbmdvQ2xpZW50IgogIG91dHB1dCAgICAgICA9ICIuL3R5cGVzL21nLXBvdGhvcy10eXBlcy50cyIKfQoKLy8gZ2VuZXJhdG9yIHBvdGhvc0NydWQgewovLyAgIHByb3ZpZGVyICAgICAgICAgICAgPSAicHJpc21hLWdlbmVyYXRvci1wb3Rob3MtY29kZWdlbiIKLy8gICBnZW5lcmF0b3JDb25maWdQYXRoID0gIi4vY29uZmlnL21nX3BvdGhvcy5jb25maWcuanMiCi8vICAgLy8gWW91IG1heSBhbHNvIHNldCB0aGUgYGdlbmVyYXRvckNvbmZpZ1BhdGhgIHZpYSB0aGUgYFBPVEhPU19DUlVEX0NPTkZJR19QQVRIYCBlbnZpcm9ubWVudCB2YXJpYWJsZS4KLy8gICAvLyBUaGUgZW52aXJvbm1lbnQgdmFyaWFibGUgd2lsbCBvdmVycmlkZSB0aGUgcGF0aCBoYXJkY29kZWQgaGVyZS4KLy8gfQoKZ2VuZXJhdG9yIGVyZCB7CiAgcHJvdmlkZXIgICAgICAgICAgICAgICAgICA9ICJwcmlzbWEtZXJkLWdlbmVyYXRvciIKICBvdXRwdXQgICAgICAgICAgICAgICAgICAgID0gIi4vZG9jcy9tb25nby9NR19FUkQuc3ZnIgogIHRoZW1lICAgICAgICAgICAgICAgICAgICAgPSAiZm9yZXN0IgogIG1tZGNQYXRoICAgICAgICAgICAgICAgICAgPSAiLi9ub2RlX21vZHVsZXMvLmJpbiIKICBpbmNsdWRlUmVsYXRpb25Gcm9tRmllbGRzID0gdHJ1ZQp9CgpnZW5lcmF0b3IgZG9jcyB7CiAgcHJvdmlkZXIgPSAibm9kZSAuL25vZGVfbW9kdWxlcy9wcmlzbWEtZG9jcy1nZW5lcmF0b3IiCiAgb3V0cHV0ICAgPSAiLi9kb2NzL21vbmdvLyIKfQoKZGF0YXNvdXJjZSBkYiB7CiAgcHJvdmlkZXIgPSAibW9uZ29kYiIKICB1cmwgICAgICA9IGVudigiTU9OR09fREJfVVJJIikKfQoKZW51bSBOb3RpZmljYXRpb25UeXBlIHsKICBBTEVSVAogIFVQREFURQogIEVSUk9SCiAgUFVTSAogIExPRwp9CgplbnVtIEFwcGxpY2F0aW9uSWQgewogIExUSAogIEZVUwogIFNQVAogIFBTTQogIEhMTwp9CgplbnVtIE1lc3NhZ2VUeXBlIHsKICBPTl9PRkYKICBTRVRfQURKVVNUCiAgR0VUREFUQQogIFRPR0dMRQogIENPTlRST0wKICBTRU5TSU5HCiAgU0VDVVJJVFkKICBDT05ORUNUSU9OCiAgU1RBUlRfU1RPUAogIExPQ0tfVU5MT0NLCiAgQVJNX0RJU0FSTQogIEVNRVJHRU5DWQogIFBMQVlCQUNLCiAgUVVFUlkKICBDQUxJQlJBVElPTgogIERJQUdOT1NUSUMKICBVUERBVEUKICBTVEFUVVMKICBXUklURQogIE5PVElGSUNBVElPTgogIENPTkZJR1VSQVRJT04KICBBVVRIRU5USUNBVEUKICBHUk9VUElORwogIFNDRU5FCiAgR0VPRkVOQ0lORwogIFNFU1NJT04KICBGSVJNV0FSRQp9CgplbnVtIERldmljZVN0YXRlIHsKICBBQ1RJVkUKICBJTkFDVElWRQogIE1BSU5URU5BTkNFCiAgRVJST1IKICBPRkZMSU5FCiAgT05MSU5FCiAgRElTQUJMRUQKICBQRU5ESU5HCiAgVU5LTk9XTgogIEFWQUlMQUJMRQogIFBSRVBBUklORwogIENIQVJHSU5HCiAgU1VTUEVOREVERVZTRQogIFNVU1BFTkRFREVWCiAgRklOSVNISU5HCiAgUkVTRVJWRUQKICBVTkFWQUlMQUJMRQogIEZBVUxURUQKfQoKZW51bSBDb21wb25lbnRTdGF0ZSB7CiAgQVZBSUxBQkxFCiAgUFJFUEFSSU5HCiAgQ0hBUkdJTkcKICBTVVNQRU5ERURFVlNFCiAgU1VTUEVOREVERVYKICBGSU5JU0hJTkcKICBSRVNFUlZFRAogIFVOQVZBSUxBQkxFCiAgRkFVTFRFRAp9CgovL0lmIHlvdSBhcmUgY2hhbmdpbmcgZW51bSB2YWx1ZXMgb2YgQ29ubmVjdGlvblR5cGUgeW91IG5lZWQgdG8gY2hhbmdlIGl0IGluIGN0cmxDcmVhdGVEZXZpY2UgZnVuY3Rpb24gaW4gZnVlbHNlcnZlcgplbnVtIENvbm5lY3Rpb25UeXBlIHsKICBBUEkKICBNUVRUCiAgV0VCU09DS0VUCiAgQkxVRVRPT1RICn0KCmVudW0gVW5pdFR5cGUgewogIE1JTExJTUVURVIKICBDRU5USU1FVEVSCiAgTUVURVIKICBLSUxPTUVURVIKICBHUkFNCiAgS0lMT0dSQU0KICBUT04KICBMSVRFUgogIE1JTExJTElURVIKICBDVUJJQ19NRVRFUgogIFNRVUFSRV9NRVRFUgogIENVQklDX0NFTlRJTUVURVIKICBTUVVBUkVfQ0VOVElNRVRFUgogIFNRVUFSRV9LSUxPTUVURVIKICBQRVJDRU5UCiAgUElFQ0UKICBET1pFTgogIEhPVVIKICBNSU5VVEUKICBTRUNPTkQKICBCWVRFCiAgS0lMT0JZVEUKICBNRUdBQllURQogIEdJR0FCWVRFCiAgVEVSQUJZVEUKICBCSVQKICBLSUxPQklUCiAgTUVHQUJJVAogIEdJR0FCSVQKICBURVJBQklUCiAgQU1QRVJFCiAgVk9MVAogIFdBVFQKICBLSUxPV0FUVAogIEhFUlRaCiAgTkVXVE9OCiAgUEFTQ0FMCiAgSk9VTEUKICBDQUxPUklFCiAgREVDSUJFTAogIExVTUVOCiAgQ0FOREVMQQogIEtFTFZJTgogIEZBSFJFTkhFSVQKICBDRUxTSVVTCiAgUkFESUFOCiAgREVHUkVFCiAgUkVWT0xVVElPTgogIE9USEVSCn0KCmVudW0gVmFyaWFibGVUeXBlIHsKICBTVFJJTkcKICBJTlRFR0VSCiAgRkxPQVQKICBCT09MRUFOCiAgQVJSQVkKICBJTlRFR0VSX1JBTkdFCiAgRkxPQVRfUkFOR0UKICBFTlVNCiAgSlNPTgp9CgovL0lmIHlvdSBhcmUgY2hhbmdpbmcgZW51bSB2YWx1ZXMgb2YgUHJvdG9jb2xUeXBlIHlvdSBuZWVkIHRvIGNoYW5nZSBpdCBpbiBjdHJsQ3JlYXRlRGV2aWNlIGZ1bmN0aW9uIGluIGZ1ZWxzZXJ2ZXIKZW51bSBQcm90b2NvbFR5cGUgewogIFdFQlNPQ0tFVAogIE1RVFQKICBIVFRQCiAgWklHQkVFCiAgQkxFTUVTSAp9CgplbnVtIENvbW1hbmRUeXBlIHsKICBTVUJTQ1JJQkUKICBQVUJMSVNICiAgUE9TVAogIEdFVAp9CgplbnVtIFBvbGljeVR5cGUgewogIEJPT1QKICBTWU5DCiAgUVVFUlkKICBFWEVDVVRFCn0KCmVudW0gQWNjZXNzQ2F0ZWdvcnkgewogIFBSSVZBVEUKICBQVUJMSUMKfQoKZW51bSBQaW5UeXBlIHsKICBESUdJVEFMCiAgQU5BTE9HCn0KCmVudW0gUGFyYW1ldGVyVHlwZSB7CiAgREVWSUNFCiAgQ09NUE9ORU5UCn0KCmVudW0gUHJvdmlzaW9uU3RhdGUgewogIFBFTkRJTkcKICBJTl9QUk9HUkVTUwogIENPTVBMRVRFRAogIEZBSUxFRAp9CgplbnVtIE1vZGVsTmFtZSB7CiAgSVRFTQogIElURU1UWVBFCiAgSVRFTUNPTkZJR1VSQVRJT04KICBJVEVNQ09ORklHUEFSQU1FVEVSCiAgREVWSUNFCiAgQ09NUE9ORU5UCiAgQ09OTkVDVElPTlBPTElDWQogIEFDQ0VTU1BPTElDWQogIFBBUkFNRVRFUgogIFRSQU5TQUNUSU9OCiAgQUNUSU9OCiAgQ0VSVElGSUNBVEUKICBDT01NVU5JQ0FUSU9OUE9MSUNZCiAgTUVTU0FHSU5HUE9MSUNZCiAgTk9USUZJQ0FUSU9OCiAgUkVDSUVQVAogIFNJTEhPVUVUVEUKICBBQ1RJVklUWUxPRwogIFZJRVdMT0cKICBJTlRFUkFDVElPTkxPRwogIERBU0hCT0FSRAogIEFOQUxZVElDCiAgUVVFUklFUwp9CgplbnVtIE1lc3NhZ2VGb3JtYXQgewogIEpTT04KICBBUlJBWQp9Cgptb2RlbCBJdGVtIHsKICBpZCAgICAgICAgICAgICAgICAgICAgU3RyaW5nICAgICAgICAgICAgICBAaWQgQGRlZmF1bHQoYXV0bygpKSBAbWFwKCJfaWQiKSBAZGIuT2JqZWN0SWQKICBuYW1lICAgICAgICAgICAgICAgICAgU3RyaW5nCiAgaW1hZ2UgICAgICAgICAgICAgICAgIFN0cmluZz8gLy8hIFBvc3RncmVzIElEIC0gRG9jdW1lbnQgVGFibGUKICB2ZW5kb3JJZCAgICAgICAgICAgICAgU3RyaW5nIC8vISBQb3N0Z3JlcyBJRCAtIFZlbmRvciBUYWJsZQogIGl0ZW1Db2RlICAgICAgICAgICAgICBTdHJpbmc/CiAgaXRlbVR5cGVJZCAgICAgICAgICAgIFN0cmluZyAgICAgICAgICAgICAgQGRiLk9iamVjdElkCiAgbWV0YWRhdGEgICAgICAgICAgICAgIEpzb24/CiAgY29tbXVuaWNhdGlvblBvbGljeUlkIFN0cmluZyAgICAgICAgICAgICAgQGRiLk9iamVjdElkCiAgZmlybXdhcmUgICAgICAgICAgICAgIFN0cmluZz8KICBpdGVtVmVyc2lvbiAgICAgICAgICAgRmxvYXQ/CiAgZGVzY3JpcHRpb24gICAgICAgICAgIFN0cmluZz8KICB0YWdzICAgICAgICAgICAgICAgICAgU3RyaW5nW10KICBpc1NlY3VyZSAgICAgICAgICAgICAgQm9vbGVhbj8gICAgICAgICAgICBAZGVmYXVsdCh0cnVlKQogIGlzRGVsZXRlZCAgICAgICAgICAgICBCb29sZWFuICAgICAgICAgICAgIEBkZWZhdWx0KGZhbHNlKQogIERldmljZXMgICAgICAgICAgICAgICBEZXZpY2VbXQogIERhc2hib2FyZHMgICAgICAgICAgICBEYXNoYm9hcmRbXQogIEl0ZW1Db25maWd1cmF0aW9uICAgICBJdGVtQ29uZmlndXJhdGlvbj8KICBJdGVtVHlwZSAgICAgICAgICAgICAgSXRlbVR5cGUgICAgICAgICAgICBAcmVsYXRpb24oZmllbGRzOiBbaXRlbVR5cGVJZF0sIHJlZmVyZW5jZXM6IFtpZF0pCiAgQ29tbXVuaWNhdGlvblBvbGljeSAgIENvbW11bmljYXRpb25Qb2xpY3kgQHJlbGF0aW9uKGZpZWxkczogW2NvbW11bmljYXRpb25Qb2xpY3lJZF0sIHJlZmVyZW5jZXM6IFtpZF0pCiAgY3JlYXRlZEF0ICAgICAgICAgICAgIERhdGVUaW1lICAgICAgICAgICAgQGRlZmF1bHQobm93KCkpCiAgdXBkYXRlZEF0ICAgICAgICAgICAgIERhdGVUaW1lICAgICAgICAgICAgQHVwZGF0ZWRBdAoKICBAQHVuaXF1ZShbaWQsIGNvbW11bmljYXRpb25Qb2xpY3lJZCwgaXNTZWN1cmVdKQogIEBAdW5pcXVlKFtuYW1lLCB2ZW5kb3JJZF0pCn0KCm1vZGVsIEl0ZW1UeXBlIHsKICBpZCAgICAgICAgICAgICAgICAgICAgU3RyaW5nICAgICAgICAgICAgICAgIEBpZCBAZGVmYXVsdChhdXRvKCkpIEBtYXAoIl9pZCIpIEBkYi5PYmplY3RJZAogIG5hbWUgICAgICAgICAgICAgICAgICBTdHJpbmcKICB2ZW5kb3JJZCAgICAgICAgICAgICAgU3RyaW5nCiAgZGVzY3JpcHRpb24gICAgICAgICAgIFN0cmluZz8KICBwYXJhbWV0ZXJJZHMgICAgICAgICAgU3RyaW5nW10gICAgICAgICAgICAgIEBkYi5PYmplY3RJZAogIFBhcmFtZXRlcnMgICAgICAgICAgICBQYXJhbWV0ZXJbXSAgICAgICAgICAgQHJlbGF0aW9uKGZpZWxkczogW3BhcmFtZXRlcklkc10sIHJlZmVyZW5jZXM6IFtpZF0pCiAgSXRlbXMgICAgICAgICAgICAgICAgIEl0ZW1bXQogIENvbW11bmljYXRpb25Qb2xpY2llcyBDb21tdW5pY2F0aW9uUG9saWN5W10KICBjcmVhdGVkQXQgICAgICAgICAgICAgRGF0ZVRpbWUgICAgICAgICAgICAgIEBkZWZhdWx0KG5vdygpKQogIHVwZGF0ZWRBdCAgICAgICAgICAgICBEYXRlVGltZSAgICAgICAgICAgICAgQHVwZGF0ZWRBdAoKICBAQHVuaXF1ZShbbmFtZSwgdmVuZG9ySWRdKQp9Cgptb2RlbCBJdGVtQ29uZmlndXJhdGlvbiB7CiAgaWQgICAgICAgICAgICAgICAgICAgU3RyaW5nICAgICAgICAgICAgICAgIEBpZCBAZGVmYXVsdChhdXRvKCkpIEBtYXAoIl9pZCIpIEBkYi5PYmplY3RJZAogIGNvbXBvbmVudENvdW50ICAgICAgIEludD8gICAgICAgICAgICAgICAgICBAZGVmYXVsdCgxKQogIGl0ZW1JZCAgICAgICAgICAgICAgIFN0cmluZyAgICAgICAgICAgICAgICBAdW5pcXVlIEBkYi5PYmplY3RJZAogIEl0ZW1Db25maWdQYXJhbWV0ZXJzIEl0ZW1Db25maWdQYXJhbWV0ZXJbXQogIEl0ZW0gICAgICAgICAgICAgICAgIEl0ZW0gICAgICAgICAgICAgICAgICBAcmVsYXRpb24oZmllbGRzOiBbaXRlbUlkXSwgcmVmZXJlbmNlczogW2lkXSwgb25EZWxldGU6IENhc2NhZGUpCiAgY3JlYXRlZEF0ICAgICAgICAgICAgRGF0ZVRpbWUgICAgICAgICAgICAgIEBkZWZhdWx0KG5vdygpKQogIHVwZGF0ZWRBdCAgICAgICAgICAgIERhdGVUaW1lICAgICAgICAgICAgICBAdXBkYXRlZEF0Cn0KCm1vZGVsIEl0ZW1Db25maWdQYXJhbWV0ZXIgewogIGlkICAgICAgICAgICAgICAgICAgU3RyaW5nICAgICAgICAgICAgQGlkIEBkZWZhdWx0KGF1dG8oKSkgQG1hcCgiX2lkIikgQGRiLk9iamVjdElkCiAgaXRlbUNvbmZpZ3VyYXRpb25JZCBTdHJpbmcgICAgICAgICAgICBAZGIuT2JqZWN0SWQKICBwYXJhbWV0ZXJJZCAgICAgICAgIFN0cmluZyAgICAgICAgICAgIEBkYi5PYmplY3RJZAogIHBpbnMgICAgICAgICAgICAgICAgU3RyaW5nW10KICB0eXBlICAgICAgICAgICAgICAgIFBhcmFtZXRlclR5cGUKICBjb21wb25lbnROdW1iZXIgICAgIEludD8KICBJdGVtQ29uZmlndXJhdGlvbiAgIEl0ZW1Db25maWd1cmF0aW9uIEByZWxhdGlvbihmaWVsZHM6IFtpdGVtQ29uZmlndXJhdGlvbklkXSwgcmVmZXJlbmNlczogW2lkXSwgb25EZWxldGU6IENhc2NhZGUpCiAgUGFyYW1ldGVyICAgICAgICAgICBQYXJhbWV0ZXIgICAgICAgICBAcmVsYXRpb24oZmllbGRzOiBbcGFyYW1ldGVySWRdLCByZWZlcmVuY2VzOiBbaWRdLCBvbkRlbGV0ZTogQ2FzY2FkZSkKICBjcmVhdGVkQXQgICAgICAgICAgIERhdGVUaW1lICAgICAgICAgIEBkZWZhdWx0KG5vdygpKQogIHVwZGF0ZWRBdCAgICAgICAgICAgRGF0ZVRpbWUgICAgICAgICAgQHVwZGF0ZWRBdAp9Cgptb2RlbCBEZXZpY2UgewogIGlkICAgICAgICAgICAgICAgU3RyaW5nICAgICAgICAgICAgQGlkIEBkZWZhdWx0KGF1dG8oKSkgQG1hcCgiX2lkIikgQGRiLk9iamVjdElkCiAgZGV2aWNlTmFtZSAgICAgICBTdHJpbmcKICBpdGVtSWQgICAgICAgICAgIFN0cmluZyAgICAgICAgICAgIEBkYi5PYmplY3RJZAogIHByb2plY3RJZCAgICAgICAgU3RyaW5nIC8vISBQb3N0Z3JlcyBJRCAtIFByb2plY3QgVGFibGUKICBkZXZpY2VTdGF0dXMgICAgIERldmljZVN0YXRlICAgICAgIEBkZWZhdWx0KElOQUNUSVZFKQogIC8vbWV0cmljcyAgICAgICAgICAgU3RyaW5nICAgICAgICAgICAgQGRlZmF1bHQodXVpZCgpKQogIC8vcGVyaW9kaWNEYXRhICAgICAgU3RyaW5nPyAgICAgICAgICAgQGRlZmF1bHQodXVpZCgpKQogIG1ldGFkYXRhICAgICAgICAgSnNvbj8KICBkZXZpY2VTdGF0ZSAgICAgIEpzb24/CiAgc2VyaWFsTnVtYmVyICAgICBTdHJpbmcKICBsb2NhdGlvbklkICAgICAgIFN0cmluZz8gLy8hIFBvc3RncmVzIElEIC0gbG9jYXRpb24gVGFibGUKICBwcm92aXNpb25TdGF0ZSAgIFByb3Zpc2lvblN0YXRlPyAgIEBkZWZhdWx0KFBFTkRJTkcpCiAgSXRlbSAgICAgICAgICAgICBJdGVtICAgICAgICAgICAgICBAcmVsYXRpb24oZmllbGRzOiBbaXRlbUlkXSwgcmVmZXJlbmNlczogW2lkXSkKICBDb21wb25lbnRzICAgICAgIENvbXBvbmVudFtdCiAgaXNEZWxldGVkICAgICAgICBCb29sZWFuICAgICAgICAgICBAZGVmYXVsdChmYWxzZSkKICBDb25uZWN0aW9uUG9saWN5IENvbm5lY3Rpb25Qb2xpY3k/CiAgQWNjZXNzUG9saWN5ICAgICBBY2Nlc3NQb2xpY3k/CiAgSW50ZXJhY3Rpb25Mb2dzICBJbnRlcmFjdGlvbkxvZ1tdCiAgRGFzaGJvYXJkcyAgICAgICBEYXNoYm9hcmRbXQogIGNyZWF0ZWRBdCAgICAgICAgRGF0ZVRpbWUgICAgICAgICAgQGRlZmF1bHQobm93KCkpCiAgdXBkYXRlZEF0ICAgICAgICBEYXRlVGltZSAgICAgICAgICBAdXBkYXRlZEF0CgogIEBAdW5pcXVlKFtkZXZpY2VOYW1lLCBzZXJpYWxOdW1iZXJdKQp9Cgptb2RlbCBDb21wb25lbnQgewogIGlkICAgICAgICAgICAgICBTdHJpbmcgICAgICAgICBAaWQgQGRlZmF1bHQoYXV0bygpKSBAbWFwKCJfaWQiKSBAZGIuT2JqZWN0SWQKICBUcmFuc2FjdGlvbnMgICAgVHJhbnNhY3Rpb25bXQogIGNvbXBvbmVudFN0YXRlICBDb21wb25lbnRTdGF0ZSBAZGVmYXVsdChVTkFWQUlMQUJMRSkKICBhY3RpdmVBY3Rpb25JZCAgU3RyaW5nPyAgICAgICAgQGRiLk9iamVjdElkCiAgY29tcG9uZW50TnVtYmVyIEludAogIGlzRGVsZXRlZCAgICAgICBCb29sZWFuICAgICAgICBAZGVmYXVsdChmYWxzZSkKICBkZXZpY2VJZCAgICAgICAgU3RyaW5nICAgICAgICAgQGRiLk9iamVjdElkCiAgRGV2aWNlICAgICAgICAgIERldmljZSAgICAgICAgIEByZWxhdGlvbihmaWVsZHM6IFtkZXZpY2VJZF0sIHJlZmVyZW5jZXM6IFtpZF0sIG9uRGVsZXRlOiBDYXNjYWRlLCBvblVwZGF0ZTogQ2FzY2FkZSkKICBjcmVhdGVkQXQgICAgICAgRGF0ZVRpbWUgICAgICAgQGRlZmF1bHQobm93KCkpCiAgdXBkYXRlZEF0ICAgICAgIERhdGVUaW1lICAgICAgIEB1cGRhdGVkQXQKfQoKLy93aHkgd2UgYXJlIHVzaW5nIGRldmljZSBhcyBvcHRpb25hbAptb2RlbCBDb25uZWN0aW9uUG9saWN5IHsKICBpZCAgICAgICAgICAgICAgICAgICAgU3RyaW5nICAgICAgICAgICAgICBAaWQgQGRlZmF1bHQoYXV0bygpKSBAbWFwKCJfaWQiKSBAZGIuT2JqZWN0SWQKICBjb25uZWN0aW9uU3RyaW5nICAgICAgU3RyaW5nICAgICAgICAgICAgICBAdW5pcXVlCiAgY29tbXVuaWNhdGlvblR5cGUgICAgIFByb3RvY29sVHlwZSAgICAgICAgQGRlZmF1bHQoTVFUVCkKICBjb25uZWN0aW9uVHlwZSAgICAgICAgQ29ubmVjdGlvblR5cGUgICAgICBAZGVmYXVsdChBUEkpCiAgc2hhZG93TmFtZSAgICAgICAgICAgIFN0cmluZz8KICBjb21tdW5pY2F0aW9uUG9saWN5SWQgU3RyaW5nICAgICAgICAgICAgICBAZGIuT2JqZWN0SWQKICBhcGlLZXkgICAgICAgICAgICAgICAgU3RyaW5nPwogIGRldmljZUlkICAgICAgICAgICAgICBTdHJpbmcgICAgICAgICAgICAgIEB1bmlxdWUgQGRiLk9iamVjdElkCiAgRGV2aWNlICAgICAgICAgICAgICAgIERldmljZSAgICAgICAgICAgICAgQHJlbGF0aW9uKGZpZWxkczogW2RldmljZUlkXSwgcmVmZXJlbmNlczogW2lkXSwgb25EZWxldGU6IENhc2NhZGUpCiAgQ2VydGlmaWNhdGUgICAgICAgICAgIENlcnRpZmljYXRlPwogIENvbW11bmljYXRpb25Qb2xpY3kgICBDb21tdW5pY2F0aW9uUG9saWN5IEByZWxhdGlvbihmaWVsZHM6IFtjb21tdW5pY2F0aW9uUG9saWN5SWRdLCByZWZlcmVuY2VzOiBbaWRdKQogIGNyZWF0ZWRBdCAgICAgICAgICAgICBEYXRlVGltZSAgICAgICAgICAgIEBkZWZhdWx0KG5vdygpKQogIHVwZGF0ZWRBdCAgICAgICAgICAgICBEYXRlVGltZSAgICAgICAgICAgIEB1cGRhdGVkQXQKfQoKbW9kZWwgQWNjZXNzUG9saWN5IHsKICBpZCAgICAgICAgICAgICAgU3RyaW5nICAgICAgICAgQGlkIEBkZWZhdWx0KGF1dG8oKSkgQG1hcCgiX2lkIikgQGRiLk9iamVjdElkCiAgbmFtZSAgICAgICAgICAgIFN0cmluZwogIGFjY291bnRJZHMgICAgICBTdHJpbmdbXSAvLyEgUG9zdGdyZXMgSUQgLSBBY2NvdW50IFRhYmxlCiAgYWNjZXNzQ29udGV4dElkIFN0cmluZz8gLy8hIFBvc3RncmVzIElEIC0gQWNjZXNzQ29udGV4dCBUYWJsZQogIGRldmljZUlkICAgICAgICBTdHJpbmcgICAgICAgICBAdW5pcXVlIEBkYi5PYmplY3RJZAogIGlkVGFncyAgICAgICAgICBKc29uW10KICBhY2Nlc3NDYXRlZ29yeSAgQWNjZXNzQ2F0ZWdvcnkgQGRlZmF1bHQoUFVCTElDKQogIERldmljZSAgICAgICAgICBEZXZpY2UgICAgICAgICBAcmVsYXRpb24oZmllbGRzOiBbZGV2aWNlSWRdLCByZWZlcmVuY2VzOiBbaWRdLCBvbkRlbGV0ZTogQ2FzY2FkZSkKICBjcmVhdGVkQXQgICAgICAgRGF0ZVRpbWUgICAgICAgQGRlZmF1bHQobm93KCkpCiAgdXBkYXRlZEF0ICAgICAgIERhdGVUaW1lICAgICAgIEB1cGRhdGVkQXQKfQoKbW9kZWwgUGFyYW1ldGVyIHsKICBpZCAgICAgICAgICAgICAgICAgICBTdHJpbmcgICAgICAgICAgICAgICAgQGlkIEBkZWZhdWx0KGF1dG8oKSkgQG1hcCgiX2lkIikgQGRiLk9iamVjdElkCiAgbmFtZSAgICAgICAgICAgICAgICAgU3RyaW5nCiAgdmFsdWUgICAgICAgICAgICAgICAgSnNvbj8KICB0eXBlICAgICAgICAgICAgICAgICBWYXJpYWJsZVR5cGUKICBwaW5Db3VudCAgICAgICAgICAgICBJbnQ/CiAgcGluVHlwZSAgICAgICAgICAgICAgUGluVHlwZT8KICB2ZW5kb3JJZCAgICAgICAgICAgICBTdHJpbmcKICBpdGVtVHlwZUlkcyAgICAgICAgICBTdHJpbmdbXSAgICAgICAgICAgICAgQGRiLk9iamVjdElkCiAgbWVzc2FnaW5nUG9saWN5SWRzICAgU3RyaW5nW10gICAgICAgICAgICAgIEBkYi5PYmplY3RJZAogIE1lc3NhZ2luZ1BvbGljaWVzICAgIE1lc3NhZ2luZ1BvbGljeVtdICAgICBAcmVsYXRpb24oZmllbGRzOiBbbWVzc2FnaW5nUG9saWN5SWRzXSwgcmVmZXJlbmNlczogW2lkXSkKICBJdGVtVHlwZXMgICAgICAgICAgICBJdGVtVHlwZVtdICAgICAgICAgICAgQHJlbGF0aW9uKGZpZWxkczogW2l0ZW1UeXBlSWRzXSwgcmVmZXJlbmNlczogW2lkXSkKICBJdGVtQ29uZmlnUGFyYW1ldGVycyBJdGVtQ29uZmlnUGFyYW1ldGVyW10KICBjcmVhdGVkQXQgICAgICAgICAgICBEYXRlVGltZSAgICAgICAgICAgICAgQGRlZmF1bHQobm93KCkpCiAgdXBkYXRlZEF0ICAgICAgICAgICAgRGF0ZVRpbWUgICAgICAgICAgICAgIEB1cGRhdGVkQXQKCiAgQEB1bmlxdWUoW3ZlbmRvcklkLCBuYW1lXSkKfQoKbW9kZWwgVHJhbnNhY3Rpb24gewogIGlkICAgICAgICAgICAgICAgIFN0cmluZyAgICAgICAgICBAaWQgQGRlZmF1bHQoYXV0bygpKSBAbWFwKCJfaWQiKSBAZGIuT2JqZWN0SWQKICB0b3BpYyAgICAgICAgICAgICBTdHJpbmcKICBRT1MgICAgICAgICAgICAgICBJbnQ/ICAgICAgICAgICAgQGRlZmF1bHQoMCkgLy9UT0RPOiBOZWVkcyB0byBiZSBSZXZpZXcKICBwYXlsb2FkICAgICAgICAgICBKc29uPwogIGlzQ29uZmlybWF0aW9uICAgIEJvb2xlYW4/ICAgICAgICBAZGVmYXVsdChmYWxzZSkKICBtZXNzYWdpbmdQb2xpY3lJZCBTdHJpbmcgICAgICAgICAgQGRiLk9iamVjdElkCiAgYWN0aW9uSWQgICAgICAgICAgU3RyaW5nPyAgICAgICAgIEBkYi5PYmplY3RJZAogIGNvbXBvbmVudElkICAgICAgIFN0cmluZz8gICAgICAgICBAZGIuT2JqZWN0SWQKICBleHBpcnlEYXRlICAgICAgICBEYXRlVGltZT8KICBBY3Rpb24gICAgICAgICAgICBBY3Rpb24/ICAgICAgICAgQHJlbGF0aW9uKGZpZWxkczogW2FjdGlvbklkXSwgcmVmZXJlbmNlczogW2lkXSkKICBDb21wb25lbnQgICAgICAgICBDb21wb25lbnQ/ICAgICAgQHJlbGF0aW9uKGZpZWxkczogW2NvbXBvbmVudElkXSwgcmVmZXJlbmNlczogW2lkXSkKICBtZXRhZGF0YSAgICAgICAgICBKc29uPwogIE1lc3NhZ2luZ1BvbGljeSAgIE1lc3NhZ2luZ1BvbGljeSBAcmVsYXRpb24oZmllbGRzOiBbbWVzc2FnaW5nUG9saWN5SWRdLCByZWZlcmVuY2VzOiBbaWRdLCBvbkRlbGV0ZTogQ2FzY2FkZSkKICBjcmVhdGVkQXQgICAgICAgICBEYXRlVGltZSAgICAgICAgQGRlZmF1bHQobm93KCkpCiAgdXBkYXRlZEF0ICAgICAgICAgRGF0ZVRpbWUgICAgICAgIEB1cGRhdGVkQXQKfQoKbW9kZWwgQWN0aW9uIHsKICBpZCAgICAgICAgICAgICAgU3RyaW5nICAgICAgICAgQGlkIEBkZWZhdWx0KGF1dG8oKSkgQG1hcCgiX2lkIikgQGRiLk9iamVjdElkCiAgYWN0aW9uVHlwZSAgICAgIE1lc3NhZ2VUeXBlICAgIEBkZWZhdWx0KFNUQVRVUykgLy9UT0RPOiBOZWVkcyB0byBiZSBSZXZpZXdlZAogIGFjY291bnRJZCAgICAgICBTdHJpbmc/IC8vISBQb3N0Z3JlcyBJRCAtIEFjY291bnQgVGFibGUKICBzdGF0dXMgICAgICAgICAgQm9vbGVhbj8KICBpc1VzZXJHZW5lcmF0ZWQgQm9vbGVhbj8KICBpc0F1dG9tYXRlZCAgICAgQm9vbGVhbj8KICBpc1ZhbGlkICAgICAgICAgQm9vbGVhbj8KICBtZXRhZGF0YSAgICAgICAgSnNvbj8KICBjb21wb25lbnRJZHMgICAgU3RyaW5nW10gICAgICAgQGRiLk9iamVjdElkCiAgVHJhbnNhY3Rpb25zICAgIFRyYW5zYWN0aW9uW10KICBOb3RpZmljYXRpb25zICAgTm90aWZpY2F0aW9uW10KICBjcmVhdGVkQXQgICAgICAgRGF0ZVRpbWUgICAgICAgQGRlZmF1bHQobm93KCkpCiAgdXBkYXRlZEF0ICAgICAgIERhdGVUaW1lICAgICAgIEB1cGRhdGVkQXQKfQoKbW9kZWwgQ2VydGlmaWNhdGUgewogIGlkICAgICAgICAgICAgICAgICBTdHJpbmcgICAgICAgICAgIEBpZCBAZGVmYXVsdChhdXRvKCkpIEBtYXAoIl9pZCIpIEBkYi5PYmplY3RJZAogIGNlcnRpZmljYXRlSWQgICAgICBTdHJpbmc/ICAgICAgICAgIEB1bmlxdWUKICBjZXJ0aWZpY2F0ZUFSTiAgICAgU3RyaW5nPwogIGNlcnRpZmljYXRlUEVNICAgICBTdHJpbmc/CiAgcHJpdmF0ZUtleSAgICAgICAgIFN0cmluZz8KICBwdWJsaWNLZXkgICAgICAgICAgU3RyaW5nPwogIGNvbm5lY3Rpb25Qb2xpY3lJZCBTdHJpbmcgICAgICAgICAgIEB1bmlxdWUgQGRiLk9iamVjdElkCiAgQ29ubmVjdGlvblBvbGljeSAgIENvbm5lY3Rpb25Qb2xpY3kgQHJlbGF0aW9uKGZpZWxkczogW2Nvbm5lY3Rpb25Qb2xpY3lJZF0sIHJlZmVyZW5jZXM6IFtpZF0sIG9uRGVsZXRlOiBDYXNjYWRlKQogIGFjY2Vzc1Rva2VuICAgICAgICBTdHJpbmc/CiAgY3JlYXRlZEF0ICAgICAgICAgIERhdGVUaW1lICAgICAgICAgQGRlZmF1bHQobm93KCkpCiAgdXBkYXRlZEF0ICAgICAgICAgIERhdGVUaW1lICAgICAgICAgQHVwZGF0ZWRBdAp9Cgptb2RlbCBDb21tdW5pY2F0aW9uUG9saWN5IHsKICBpZCAgICAgICAgICAgICAgICAgICBTdHJpbmcgICAgICAgICAgICAgQGlkIEBkZWZhdWx0KGF1dG8oKSkgQG1hcCgiX2lkIikgQGRiLk9iamVjdElkCiAgbmFtZSAgICAgICAgICAgICAgICAgU3RyaW5nCiAgaXRlbVR5cGVJZCAgICAgICAgICAgU3RyaW5nICAgICAgICAgICAgIEBkYi5PYmplY3RJZAogIHZlcnNpb24gICAgICAgICAgICAgIEZsb2F0PwogIG1lc3NhZ2VGb3JtYXQgICAgICAgIE1lc3NhZ2VGb3JtYXQ/ICAgICBAZGVmYXVsdChKU09OKQogIG1lc3NhZ2VTdHJ1Y3R1cmUgICAgIFN0cmluZwogIGRlZmF1bHRDb25mTWVzc2FnZSAgIFN0cmluZz8KICBwcm90b2NvbCAgICAgICAgICAgICBQcm90b2NvbFR5cGUgICAgICAgQGRlZmF1bHQoTVFUVCkKICBpc0Zpcm13YXJlQ29udHJvbGxlZCBCb29sZWFuPyAgICAgICAgICAgQGRlZmF1bHQodHJ1ZSkKICBNZXNzYWdlcyAgICAgICAgICAgICBNZXNzYWdpbmdQb2xpY3lbXQogIENvbm5lY3Rpb25Qb2xpY2llcyAgIENvbm5lY3Rpb25Qb2xpY3lbXQogIEl0ZW1zICAgICAgICAgICAgICAgIEl0ZW1bXQogIEl0ZW1UeXBlICAgICAgICAgICAgIEl0ZW1UeXBlICAgICAgICAgICBAcmVsYXRpb24oZmllbGRzOiBbaXRlbVR5cGVJZF0sIHJlZmVyZW5jZXM6IFtpZF0pCiAgY3JlYXRlZEF0ICAgICAgICAgICAgRGF0ZVRpbWUgICAgICAgICAgIEBkZWZhdWx0KG5vdygpKQogIHVwZGF0ZWRBdCAgICAgICAgICAgIERhdGVUaW1lICAgICAgICAgICBAdXBkYXRlZEF0Cn0KCm1vZGVsIE1lc3NhZ2luZ1BvbGljeSB7CiAgaWQgICAgICAgICAgICAgICAgICAgIFN0cmluZyAgICAgICAgICAgICAgQGlkIEBkZWZhdWx0KGF1dG8oKSkgQG1hcCgiX2lkIikgQGRiLk9iamVjdElkCiAgcGFyYW1ldGVySWRzICAgICAgICAgIFN0cmluZ1tdICAgICAgICAgICAgQGRiLk9iamVjdElkCiAgdG9waWMgICAgICAgICAgICAgICAgIFN0cmluZwogIFFPUyAgICAgICAgICAgICAgICAgICBJbnQ/ICAgICAgICAgICAgICAgIEBkZWZhdWx0KDApIC8vVE9ETzogTmVlZHMgdG8gYmUgcmV2aWV3ZWQgCiAgcmV0YWluICAgICAgICAgICAgICAgIEJvb2xlYW4/CiAgbWVzc2FnZUV4cGlyeSAgICAgICAgIEludD8KICBjb3JyZWxhdGlvbkRhdGEgICAgICAgU3RyaW5nPwogIHBheWxvYWRGb3JtYXQgICAgICAgICBTdHJpbmc/CiAgY29uZlBheWxvYWRGb3JtYXQgICAgIFN0cmluZz8KICBmcmVxdWVuY3kgICAgICAgICAgICAgSW50PwogIGFjY2Vzc1Rva2VuICAgICAgICAgICBTdHJpbmc/CiAgaXNMb2dnZWRNZXNzYWdlICAgICAgIEJvb2xlYW4gICAgICAgICAgICAgQGRlZmF1bHQodHJ1ZSkKICBtZXNzYWdlVHlwZSAgICAgICAgICAgTWVzc2FnZVR5cGUgICAgICAgICBAZGVmYXVsdChTVEFUVVMpCiAgY29tbWFuZFR5cGUgICAgICAgICAgIENvbW1hbmRUeXBlICAgICAgICAgQGRlZmF1bHQoUFVCTElTSCkKICBwb2xpY3lUeXBlICAgICAgICAgICAgUG9saWN5VHlwZSAgICAgICAgICBAZGVmYXVsdChFWEVDVVRFKQogIGNvbW11bmljYXRpb25Qb2xpY3lJZCBTdHJpbmcgICAgICAgICAgICAgIEBkYi5PYmplY3RJZAogIENvbW11bmljYXRpb25Qb2xpY3kgICBDb21tdW5pY2F0aW9uUG9saWN5IEByZWxhdGlvbihmaWVsZHM6IFtjb21tdW5pY2F0aW9uUG9saWN5SWRdLCByZWZlcmVuY2VzOiBbaWRdLCBvbkRlbGV0ZTogQ2FzY2FkZSwgb25VcGRhdGU6IENhc2NhZGUpCiAgUGFyYW1ldGVycyAgICAgICAgICAgIFBhcmFtZXRlcltdICAgICAgICAgQHJlbGF0aW9uKGZpZWxkczogW3BhcmFtZXRlcklkc10sIHJlZmVyZW5jZXM6IFtpZF0pCiAgVHJhbnNhY3Rpb25zICAgICAgICAgIFRyYW5zYWN0aW9uW10KICBjcmVhdGVkQXQgICAgICAgICAgICAgRGF0ZVRpbWUgICAgICAgICAgICBAZGVmYXVsdChub3coKSkKICB1cGRhdGVkQXQgICAgICAgICAgICAgRGF0ZVRpbWUgICAgICAgICAgICBAdXBkYXRlZEF0CgogIEBAdW5pcXVlKFtjb21tdW5pY2F0aW9uUG9saWN5SWQsIHRvcGljXSkKfQoKbW9kZWwgTm90aWZpY2F0aW9uIHsKICBpZCAgICAgICAgICAgICAgIFN0cmluZyAgICAgICAgICAgQGlkIEBkZWZhdWx0KGF1dG8oKSkgQG1hcCgiX2lkIikgQGRiLk9iamVjdElkCiAgbWVzc2FnZSAgICAgICAgICBTdHJpbmcKICByZWNlaXBpZW50SWQgICAgIFN0cmluZwogIG5vdGlmaWNhdGlvblR5cGUgTm90aWZpY2F0aW9uVHlwZSBAZGVmYXVsdChMT0cpCiAgYXBwbGljYXRpb25JZCAgICBBcHBsaWNhdGlvbklkICAgIEBkZWZhdWx0KEZVUykKICBjb250ZXh0QWN0aW9uSWQgIFN0cmluZz8gICAgICAgICAgQGRiLk9iamVjdElkCiAgcXVldWVXZWlnaHQgICAgICBGbG9hdD8KICBBY3Rpb24gICAgICAgICAgIEFjdGlvbj8gICAgICAgICAgQHJlbGF0aW9uKGZpZWxkczogW2NvbnRleHRBY3Rpb25JZF0sIHJlZmVyZW5jZXM6IFtpZF0pCiAgUmVjaWVwdHMgICAgICAgICBSZWNpZXB0W10KICBjcmVhdGVkQXQgICAgICAgIERhdGVUaW1lICAgICAgICAgQGRlZmF1bHQobm93KCkpCiAgdXBkYXRlZEF0ICAgICAgICBEYXRlVGltZSAgICAgICAgIEB1cGRhdGVkQXQKfQoKbW9kZWwgUmVjaWVwdCB7CiAgaWQgICAgICAgICAgICAgU3RyaW5nICAgICAgIEBpZCBAZGVmYXVsdChhdXRvKCkpIEBtYXAoIl9pZCIpIEBkYi5PYmplY3RJZAogIG5vdGlmaWNhdGlvbklkIFN0cmluZyAgICAgICBAZGIuT2JqZWN0SWQKICByZWNlaXBpZW50SWQgICBTdHJpbmc/CiAgTm90aWZpY2F0aW9uICAgTm90aWZpY2F0aW9uIEByZWxhdGlvbihmaWVsZHM6IFtub3RpZmljYXRpb25JZF0sIHJlZmVyZW5jZXM6IFtpZF0pCiAgY3JlYXRlZEF0ICAgICAgRGF0ZVRpbWUgICAgIEBkZWZhdWx0KG5vdygpKQogIHVwZGF0ZWRBdCAgICAgIERhdGVUaW1lICAgICBAdXBkYXRlZEF0Cn0KCm1vZGVsIFNpbGhvdWV0dGUgewogIGlkICAgICAgICAgICAgU3RyaW5nICAgQGlkIEBkZWZhdWx0KGF1dG8oKSkgQG1hcCgiX2lkIikgQGRiLk9iamVjdElkCiAgb3V0bGluZSAgICAgICBGbG9hdD8KICBzaGFkb3cgICAgICAgIEpzb24/CiAgdmlld0xvZ0lkICAgICBTdHJpbmcgICBAdW5pcXVlCiAgYWN0aXZpdHlMb2dJZCBTdHJpbmcgICBAdW5pcXVlCiAgY3JlYXRlZEF0ICAgICBEYXRlVGltZSBAZGVmYXVsdChub3coKSkKICB1cGRhdGVkQXQgICAgIERhdGVUaW1lIEB1cGRhdGVkQXQKfQoKbW9kZWwgQWN0aXZpdHlMb2cgewogIGlkICAgICAgICAgICAgICAgICAgICBTdHJpbmcgICAgICAgICAgIEBpZCBAZGVmYXVsdChhdXRvKCkpIEBtYXAoIl9pZCIpIEBkYi5PYmplY3RJZAogIEhpc3RvcmljQWN0aXZpdHlMb2dzICBJbnRlcmFjdGlvbkxvZ1tdIEByZWxhdGlvbigiaGlzdG9yaWNBY3Rpdml0eUxvZyIpCiAgU2Vzc2lvbkFjdGl2aXR5TG9ncyAgIEludGVyYWN0aW9uTG9nW10gQHJlbGF0aW9uKCJzZXNzaW9uQWN0aXZpdHlMb2ciKQogIEhpZ2hsaWdodGVkQWN0aXZpdGllcyBJbnRlcmFjdGlvbkxvZ1tdIEByZWxhdGlvbigiaGlnaGxpZ2h0ZWRBY3Rpdml0eUxvZyIpCiAgY3JlYXRlZEF0ICAgICAgICAgICAgIERhdGVUaW1lICAgICAgICAgQGRlZmF1bHQobm93KCkpCiAgdXBkYXRlZEF0ICAgICAgICAgICAgIERhdGVUaW1lICAgICAgICAgQHVwZGF0ZWRBdAp9Cgptb2RlbCBWaWV3TG9nIHsKICBpZCAgICAgICAgICAgICAgIFN0cmluZyAgICAgICAgICAgQGlkIEBkZWZhdWx0KGF1dG8oKSkgQG1hcCgiX2lkIikgQGRiLk9iamVjdElkCiAgSGlzdG9yaWNWaWV3TG9ncyBJbnRlcmFjdGlvbkxvZ1tdIEByZWxhdGlvbigiaGlzdG9yaWNWaWV3TG9nIikKICBTZXNzaW9uVmlld0xvZ3MgIEludGVyYWN0aW9uTG9nW10gQHJlbGF0aW9uKCJzZXNzaW9uVmlld0xvZyIpCiAgSGlnaGxpZ2h0ZWRWaWV3cyBJbnRlcmFjdGlvbkxvZ1tdIEByZWxhdGlvbigiaGlnaGxpZ2h0ZWRWaWV3TG9nIikKICBjcmVhdGVkQXQgICAgICAgIERhdGVUaW1lICAgICAgICAgQGRlZmF1bHQobm93KCkpCiAgdXBkYXRlZEF0ICAgICAgICBEYXRlVGltZSAgICAgICAgIEB1cGRhdGVkQXQKfQoKbW9kZWwgSW50ZXJhY3Rpb25Mb2cgewogIGlkICAgICAgICAgICAgICAgICAgICAgICBTdHJpbmcgICAgICAgQGlkIEBkZWZhdWx0KGF1dG8oKSkgQG1hcCgiX2lkIikgQGRiLk9iamVjdElkCiAgbG9nICAgICAgICAgICAgICAgICAgICAgIEpzb24/CiAgaXBBZGRyZXNzICAgICAgICAgICAgICAgIFN0cmluZz8KICBkZXZpY2VJZCAgICAgICAgICAgICAgICAgU3RyaW5nICAgICAgIEBkYi5PYmplY3RJZAogIG9zICAgICAgICAgICAgICAgICAgICAgICBTdHJpbmc/CiAgbWV0YWRhdGEgICAgICAgICAgICAgICAgIEpzb24/CiAgZnJvbURhdGUgICAgICAgICAgICAgICAgIERhdGVUaW1lPwogIHRvRGF0ZSAgICAgICAgICAgICAgICAgICBEYXRlVGltZT8KICBIaXN0b3JpY1ZpZXdMb2cgICAgICAgICAgVmlld0xvZz8gICAgIEByZWxhdGlvbigiaGlzdG9yaWNWaWV3TG9nIiwgZmllbGRzOiBbaGlzdG9yaWNWaWV3TG9nSWRdLCByZWZlcmVuY2VzOiBbaWRdKQogIGhpc3RvcmljVmlld0xvZ0lkICAgICAgICBTdHJpbmc/ICAgICAgQGRiLk9iamVjdElkCiAgU2Vzc2lvblZpZXdMb2cgICAgICAgICAgIFZpZXdMb2c/ICAgICBAcmVsYXRpb24oInNlc3Npb25WaWV3TG9nIiwgZmllbGRzOiBbc2Vzc2lvblZpZXdMb2dJZF0sIHJlZmVyZW5jZXM6IFtpZF0pCiAgc2Vzc2lvblZpZXdMb2dJZCAgICAgICAgIFN0cmluZz8gICAgICBAZGIuT2JqZWN0SWQKICBIaWdobGlnaHRlZFZpZXdMb2cgICAgICAgVmlld0xvZz8gICAgIEByZWxhdGlvbigiaGlnaGxpZ2h0ZWRWaWV3TG9nIiwgZmllbGRzOiBbaGlnaGxpZ2h0ZWRWaWV3TG9nSWRdLCByZWZlcmVuY2VzOiBbaWRdKQogIGhpZ2hsaWdodGVkVmlld0xvZ0lkICAgICBTdHJpbmc/ICAgICAgQGRiLk9iamVjdElkCiAgSGlzdG9yaWNBY3Rpdml0eUxvZyAgICAgIEFjdGl2aXR5TG9nPyBAcmVsYXRpb24oImhpc3RvcmljQWN0aXZpdHlMb2ciLCBmaWVsZHM6IFtoaXN0b3JpY0FjdGl2aXR5TG9nSWRdLCByZWZlcmVuY2VzOiBbaWRdKQogIGhpc3RvcmljQWN0aXZpdHlMb2dJZCAgICBTdHJpbmc/ICAgICAgQGRiLk9iamVjdElkCiAgU2Vzc2lvbkFjdGl2aXR5TG9nICAgICAgIEFjdGl2aXR5TG9nPyBAcmVsYXRpb24oInNlc3Npb25BY3Rpdml0eUxvZyIsIGZpZWxkczogW3Nlc3Npb25BY3Rpdml0eUxvZ0lkXSwgcmVmZXJlbmNlczogW2lkXSkKICBzZXNzaW9uQWN0aXZpdHlMb2dJZCAgICAgU3RyaW5nPyAgICAgIEBkYi5PYmplY3RJZAogIEhpZ2hsaWdodGVkQWN0aXZpdHlMb2cgICBBY3Rpdml0eUxvZz8gQHJlbGF0aW9uKCJoaWdobGlnaHRlZEFjdGl2aXR5TG9nIiwgZmllbGRzOiBbaGlnaGxpZ2h0ZWRBY3Rpdml0eUxvZ0lkXSwgcmVmZXJlbmNlczogW2lkXSkKICBoaWdobGlnaHRlZEFjdGl2aXR5TG9nSWQgU3RyaW5nPyAgICAgIEBkYi5PYmplY3RJZAogIERldmljZSAgICAgICAgICAgICAgICAgICBEZXZpY2UgICAgICAgQHJlbGF0aW9uKGZpZWxkczogW2RldmljZUlkXSwgcmVmZXJlbmNlczogW2lkXSkKICBjcmVhdGVkQXQgICAgICAgICAgICAgICAgRGF0ZVRpbWUgICAgIEBkZWZhdWx0KG5vdygpKQogIHVwZGF0ZWRBdCAgICAgICAgICAgICAgICBEYXRlVGltZSAgICAgQHVwZGF0ZWRBdAp9Cgptb2RlbCBEYXNoYm9hcmQgewogIGlkICAgICAgICAgICAgIFN0cmluZyAgICAgQGlkIEBkZWZhdWx0KGF1dG8oKSkgQG1hcCgiX2lkIikgQGRiLk9iamVjdElkCiAgbmFtZSAgICAgICAgICAgU3RyaW5nCiAgcHJvamVjdElkICAgICAgU3RyaW5nICAgICBAZGIuT2JqZWN0SWQKICBvcmdhbml6YXRpb25JZCBTdHJpbmcgICAgIEBkYi5PYmplY3RJZAogIGRldmljZUlkICAgICAgIFN0cmluZyAgICAgQGRiLk9iamVjdElkCiAgaXRlbUlkICAgICAgICAgU3RyaW5nICAgICBAZGIuT2JqZWN0SWQKICBBbmFseXRpY3MgICAgICBBbmFseXRpY1tdCiAgSXRlbSAgICAgICAgICAgSXRlbSAgICAgICBAcmVsYXRpb24oZmllbGRzOiBbaXRlbUlkXSwgcmVmZXJlbmNlczogW2lkXSkKICBEZXZpY2UgICAgICAgICBEZXZpY2UgICAgIEByZWxhdGlvbihmaWVsZHM6IFtkZXZpY2VJZF0sIHJlZmVyZW5jZXM6IFtpZF0pCiAgY3JlYXRlZEF0ICAgICAgRGF0ZVRpbWUgICBAZGVmYXVsdChub3coKSkKICB1cGRhdGVkQXQgICAgICBEYXRlVGltZSAgIEB1cGRhdGVkQXQKfQoKbW9kZWwgQW5hbHl0aWMgewogIGlkICAgICAgICAgIFN0cmluZyAgICAgQGlkIEBkZWZhdWx0KGF1dG8oKSkgQG1hcCgiX2lkIikgQGRiLk9iamVjdElkCiAgbmFtZSAgICAgICAgU3RyaW5nCiAgeCAgICAgICAgICAgRmxvYXQKICB5ICAgICAgICAgICBGbG9hdAogIGRhdGEgICAgICAgIEpzb24KICBwb3NpdGlvbiAgICBJbnQKICBoZWlnaHQgICAgICBGbG9hdAogIHdpZHRoICAgICAgIEZsb2F0CiAgdGVtcGxhdGUgICAgSnNvbgogIGRhc2hib2FyZElkIFN0cmluZz8gICAgQGRiLk9iamVjdElkCiAgRGFzaGJvYXJkICAgRGFzaGJvYXJkPyBAcmVsYXRpb24oZmllbGRzOiBbZGFzaGJvYXJkSWRdLCByZWZlcmVuY2VzOiBbaWRdKQogIFF1ZXJpZXMgICAgIFF1ZXJpZXNbXQogIGNyZWF0ZWRBdCAgIERhdGVUaW1lICAgQGRlZmF1bHQobm93KCkpCiAgdXBkYXRlZEF0ICAgRGF0ZVRpbWUgICBAdXBkYXRlZEF0Cn0KCi8vIERvbid0IGNoYW5nZSB0aGlzIG1vZGVsIG5hbWUgdG8gUXVlcnksIGl0IHdpbGwgY2F1c2UgZXJyb3IgaW4gZ3JhcGhRbAptb2RlbCBRdWVyaWVzIHsKICBpZCAgICAgICAgIFN0cmluZyAgICBAaWQgQGRlZmF1bHQoYXV0bygpKSBAbWFwKCJfaWQiKSBAZGIuT2JqZWN0SWQKICBzZXJ2aWNlICAgIEpzb24KICBhbmFseXRpY0lkIFN0cmluZz8gICBAZGIuT2JqZWN0SWQKICBBbmFseXRpYyAgIEFuYWx5dGljPyBAcmVsYXRpb24oZmllbGRzOiBbYW5hbHl0aWNJZF0sIHJlZmVyZW5jZXM6IFtpZF0pCiAgY3JlYXRlZEF0ICBEYXRlVGltZSAgQGRlZmF1bHQobm93KCkpCiAgdXBkYXRlZEF0ICBEYXRlVGltZSAgQHVwZGF0ZWRBdAp9Cgptb2RlbCBSZXZpc2lvbiB7CiAgaWQgICAgICAgICAgICAgIFN0cmluZyAgICAgQGlkIEBkZWZhdWx0KGF1dG8oKSkgQG1hcCgiX2lkIikgQGRiLk9iamVjdElkCiAgYWNjb3VudElkICAgICAgIFN0cmluZz8KICBkb2N1bWVudElkICAgICAgU3RyaW5nCiAgZG9jdW1lbnROYW1lICAgIE1vZGVsTmFtZT8KICByZXF1ZXN0ZWRVcGRhdGUgSnNvbgogIG9sZERvY3VtZW50ICAgICBKc29uCiAgbmV3RG9jdW1lbnQgICAgIEpzb24KICBjcmVhdGVkQXQgICAgICAgRGF0ZVRpbWUgICBAZGVmYXVsdChub3coKSkKICB1cGRhdGVkQXQgICAgICAgRGF0ZVRpbWUgICBAdXBkYXRlZEF0Cn0K",
  "inlineSchemaHash": "00a68efa1ebc8d29abe9223a0fcc09ec43b901a3808c4980a4d1b3ff26c81138"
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

config.runtimeDataModel = JSON.parse("{\"models\":{\"Item\":{\"dbName\":null,\"fields\":[{\"name\":\"id\",\"dbName\":\"_id\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":true,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"String\",\"default\":{\"name\":\"auto\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"name\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"image\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"vendorId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"itemCode\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"itemTypeId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"metadata\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Json\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"communicationPolicyId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"firmware\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"itemVersion\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Float\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"description\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"tags\",\"kind\":\"scalar\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"isSecure\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"Boolean\",\"default\":true,\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"isDeleted\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"Boolean\",\"default\":false,\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"Devices\",\"kind\":\"object\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Device\",\"relationName\":\"DeviceToItem\",\"relationFromFields\":[],\"relationToFields\":[],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"Dashboards\",\"kind\":\"object\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Dashboard\",\"relationName\":\"DashboardToItem\",\"relationFromFields\":[],\"relationToFields\":[],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"ItemConfiguration\",\"kind\":\"object\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"ItemConfiguration\",\"relationName\":\"ItemToItemConfiguration\",\"relationFromFields\":[],\"relationToFields\":[],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"ItemType\",\"kind\":\"object\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"ItemType\",\"relationName\":\"ItemToItemType\",\"relationFromFields\":[\"itemTypeId\"],\"relationToFields\":[\"id\"],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"CommunicationPolicy\",\"kind\":\"object\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"CommunicationPolicy\",\"relationName\":\"CommunicationPolicyToItem\",\"relationFromFields\":[\"communicationPolicyId\"],\"relationToFields\":[\"id\"],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"createdAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"DateTime\",\"default\":{\"name\":\"now\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"updatedAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"DateTime\",\"isGenerated\":false,\"isUpdatedAt\":true}],\"primaryKey\":null,\"uniqueFields\":[[\"id\",\"communicationPolicyId\",\"isSecure\"],[\"name\",\"vendorId\"]],\"uniqueIndexes\":[{\"name\":null,\"fields\":[\"id\",\"communicationPolicyId\",\"isSecure\"]},{\"name\":null,\"fields\":[\"name\",\"vendorId\"]}],\"isGenerated\":false},\"ItemType\":{\"dbName\":null,\"fields\":[{\"name\":\"id\",\"dbName\":\"_id\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":true,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"String\",\"default\":{\"name\":\"auto\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"name\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"vendorId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"description\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"parameterIds\",\"kind\":\"scalar\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"Parameters\",\"kind\":\"object\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Parameter\",\"relationName\":\"ItemTypeToParameter\",\"relationFromFields\":[\"parameterIds\"],\"relationToFields\":[\"id\"],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"Items\",\"kind\":\"object\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Item\",\"relationName\":\"ItemToItemType\",\"relationFromFields\":[],\"relationToFields\":[],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"CommunicationPolicies\",\"kind\":\"object\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"CommunicationPolicy\",\"relationName\":\"CommunicationPolicyToItemType\",\"relationFromFields\":[],\"relationToFields\":[],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"createdAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"DateTime\",\"default\":{\"name\":\"now\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"updatedAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"DateTime\",\"isGenerated\":false,\"isUpdatedAt\":true}],\"primaryKey\":null,\"uniqueFields\":[[\"name\",\"vendorId\"]],\"uniqueIndexes\":[{\"name\":null,\"fields\":[\"name\",\"vendorId\"]}],\"isGenerated\":false},\"ItemConfiguration\":{\"dbName\":null,\"fields\":[{\"name\":\"id\",\"dbName\":\"_id\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":true,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"String\",\"default\":{\"name\":\"auto\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"componentCount\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"Int\",\"default\":1,\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"itemId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":true,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"ItemConfigParameters\",\"kind\":\"object\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"ItemConfigParameter\",\"relationName\":\"ItemConfigParameterToItemConfiguration\",\"relationFromFields\":[],\"relationToFields\":[],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"Item\",\"kind\":\"object\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Item\",\"relationName\":\"ItemToItemConfiguration\",\"relationFromFields\":[\"itemId\"],\"relationToFields\":[\"id\"],\"relationOnDelete\":\"Cascade\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"createdAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"DateTime\",\"default\":{\"name\":\"now\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"updatedAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"DateTime\",\"isGenerated\":false,\"isUpdatedAt\":true}],\"primaryKey\":null,\"uniqueFields\":[],\"uniqueIndexes\":[],\"isGenerated\":false},\"ItemConfigParameter\":{\"dbName\":null,\"fields\":[{\"name\":\"id\",\"dbName\":\"_id\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":true,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"String\",\"default\":{\"name\":\"auto\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"itemConfigurationId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"parameterId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"pins\",\"kind\":\"scalar\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"type\",\"kind\":\"enum\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"ParameterType\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"componentNumber\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Int\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"ItemConfiguration\",\"kind\":\"object\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"ItemConfiguration\",\"relationName\":\"ItemConfigParameterToItemConfiguration\",\"relationFromFields\":[\"itemConfigurationId\"],\"relationToFields\":[\"id\"],\"relationOnDelete\":\"Cascade\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"Parameter\",\"kind\":\"object\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Parameter\",\"relationName\":\"ItemConfigParameterToParameter\",\"relationFromFields\":[\"parameterId\"],\"relationToFields\":[\"id\"],\"relationOnDelete\":\"Cascade\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"createdAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"DateTime\",\"default\":{\"name\":\"now\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"updatedAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"DateTime\",\"isGenerated\":false,\"isUpdatedAt\":true}],\"primaryKey\":null,\"uniqueFields\":[],\"uniqueIndexes\":[],\"isGenerated\":false},\"Device\":{\"dbName\":null,\"fields\":[{\"name\":\"id\",\"dbName\":\"_id\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":true,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"String\",\"default\":{\"name\":\"auto\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"deviceName\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"itemId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"projectId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"deviceStatus\",\"kind\":\"enum\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"DeviceState\",\"default\":\"INACTIVE\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"metadata\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Json\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"deviceState\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Json\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"serialNumber\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"locationId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"provisionState\",\"kind\":\"enum\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"ProvisionState\",\"default\":\"PENDING\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"Item\",\"kind\":\"object\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Item\",\"relationName\":\"DeviceToItem\",\"relationFromFields\":[\"itemId\"],\"relationToFields\":[\"id\"],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"Components\",\"kind\":\"object\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Component\",\"relationName\":\"ComponentToDevice\",\"relationFromFields\":[],\"relationToFields\":[],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"isDeleted\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"Boolean\",\"default\":false,\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"ConnectionPolicy\",\"kind\":\"object\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"ConnectionPolicy\",\"relationName\":\"ConnectionPolicyToDevice\",\"relationFromFields\":[],\"relationToFields\":[],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"AccessPolicy\",\"kind\":\"object\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"AccessPolicy\",\"relationName\":\"AccessPolicyToDevice\",\"relationFromFields\":[],\"relationToFields\":[],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"InteractionLogs\",\"kind\":\"object\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"InteractionLog\",\"relationName\":\"DeviceToInteractionLog\",\"relationFromFields\":[],\"relationToFields\":[],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"Dashboards\",\"kind\":\"object\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Dashboard\",\"relationName\":\"DashboardToDevice\",\"relationFromFields\":[],\"relationToFields\":[],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"createdAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"DateTime\",\"default\":{\"name\":\"now\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"updatedAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"DateTime\",\"isGenerated\":false,\"isUpdatedAt\":true}],\"primaryKey\":null,\"uniqueFields\":[[\"deviceName\",\"serialNumber\"]],\"uniqueIndexes\":[{\"name\":null,\"fields\":[\"deviceName\",\"serialNumber\"]}],\"isGenerated\":false},\"Component\":{\"dbName\":null,\"fields\":[{\"name\":\"id\",\"dbName\":\"_id\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":true,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"String\",\"default\":{\"name\":\"auto\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"Transactions\",\"kind\":\"object\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Transaction\",\"relationName\":\"ComponentToTransaction\",\"relationFromFields\":[],\"relationToFields\":[],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"componentState\",\"kind\":\"enum\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"ComponentState\",\"default\":\"UNAVAILABLE\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"activeActionId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"componentNumber\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Int\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"isDeleted\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"Boolean\",\"default\":false,\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"deviceId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"Device\",\"kind\":\"object\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Device\",\"relationName\":\"ComponentToDevice\",\"relationFromFields\":[\"deviceId\"],\"relationToFields\":[\"id\"],\"relationOnDelete\":\"Cascade\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"createdAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"DateTime\",\"default\":{\"name\":\"now\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"updatedAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"DateTime\",\"isGenerated\":false,\"isUpdatedAt\":true}],\"primaryKey\":null,\"uniqueFields\":[],\"uniqueIndexes\":[],\"isGenerated\":false},\"ConnectionPolicy\":{\"dbName\":null,\"fields\":[{\"name\":\"id\",\"dbName\":\"_id\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":true,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"String\",\"default\":{\"name\":\"auto\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"connectionString\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":true,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"communicationType\",\"kind\":\"enum\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"ProtocolType\",\"default\":\"MQTT\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"connectionType\",\"kind\":\"enum\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"ConnectionType\",\"default\":\"API\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"shadowName\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"communicationPolicyId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"apiKey\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"deviceId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":true,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"Device\",\"kind\":\"object\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Device\",\"relationName\":\"ConnectionPolicyToDevice\",\"relationFromFields\":[\"deviceId\"],\"relationToFields\":[\"id\"],\"relationOnDelete\":\"Cascade\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"Certificate\",\"kind\":\"object\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Certificate\",\"relationName\":\"CertificateToConnectionPolicy\",\"relationFromFields\":[],\"relationToFields\":[],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"CommunicationPolicy\",\"kind\":\"object\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"CommunicationPolicy\",\"relationName\":\"CommunicationPolicyToConnectionPolicy\",\"relationFromFields\":[\"communicationPolicyId\"],\"relationToFields\":[\"id\"],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"createdAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"DateTime\",\"default\":{\"name\":\"now\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"updatedAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"DateTime\",\"isGenerated\":false,\"isUpdatedAt\":true}],\"primaryKey\":null,\"uniqueFields\":[],\"uniqueIndexes\":[],\"isGenerated\":false},\"AccessPolicy\":{\"dbName\":null,\"fields\":[{\"name\":\"id\",\"dbName\":\"_id\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":true,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"String\",\"default\":{\"name\":\"auto\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"name\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"accountIds\",\"kind\":\"scalar\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"accessContextId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"deviceId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":true,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"idTags\",\"kind\":\"scalar\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Json\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"accessCategory\",\"kind\":\"enum\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"AccessCategory\",\"default\":\"PUBLIC\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"Device\",\"kind\":\"object\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Device\",\"relationName\":\"AccessPolicyToDevice\",\"relationFromFields\":[\"deviceId\"],\"relationToFields\":[\"id\"],\"relationOnDelete\":\"Cascade\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"createdAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"DateTime\",\"default\":{\"name\":\"now\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"updatedAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"DateTime\",\"isGenerated\":false,\"isUpdatedAt\":true}],\"primaryKey\":null,\"uniqueFields\":[],\"uniqueIndexes\":[],\"isGenerated\":false},\"Parameter\":{\"dbName\":null,\"fields\":[{\"name\":\"id\",\"dbName\":\"_id\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":true,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"String\",\"default\":{\"name\":\"auto\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"name\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"value\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Json\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"type\",\"kind\":\"enum\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"VariableType\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"pinCount\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Int\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"pinType\",\"kind\":\"enum\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"PinType\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"vendorId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"itemTypeIds\",\"kind\":\"scalar\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"messagingPolicyIds\",\"kind\":\"scalar\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"MessagingPolicies\",\"kind\":\"object\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"MessagingPolicy\",\"relationName\":\"MessagingPolicyToParameter\",\"relationFromFields\":[\"messagingPolicyIds\"],\"relationToFields\":[\"id\"],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"ItemTypes\",\"kind\":\"object\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"ItemType\",\"relationName\":\"ItemTypeToParameter\",\"relationFromFields\":[\"itemTypeIds\"],\"relationToFields\":[\"id\"],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"ItemConfigParameters\",\"kind\":\"object\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"ItemConfigParameter\",\"relationName\":\"ItemConfigParameterToParameter\",\"relationFromFields\":[],\"relationToFields\":[],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"createdAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"DateTime\",\"default\":{\"name\":\"now\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"updatedAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"DateTime\",\"isGenerated\":false,\"isUpdatedAt\":true}],\"primaryKey\":null,\"uniqueFields\":[[\"vendorId\",\"name\"]],\"uniqueIndexes\":[{\"name\":null,\"fields\":[\"vendorId\",\"name\"]}],\"isGenerated\":false},\"Transaction\":{\"dbName\":null,\"fields\":[{\"name\":\"id\",\"dbName\":\"_id\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":true,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"String\",\"default\":{\"name\":\"auto\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"topic\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"QOS\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"Int\",\"default\":0,\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"payload\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Json\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"isConfirmation\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"Boolean\",\"default\":false,\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"messagingPolicyId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"actionId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"componentId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"expiryDate\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"DateTime\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"Action\",\"kind\":\"object\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Action\",\"relationName\":\"ActionToTransaction\",\"relationFromFields\":[\"actionId\"],\"relationToFields\":[\"id\"],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"Component\",\"kind\":\"object\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Component\",\"relationName\":\"ComponentToTransaction\",\"relationFromFields\":[\"componentId\"],\"relationToFields\":[\"id\"],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"metadata\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Json\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"MessagingPolicy\",\"kind\":\"object\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"MessagingPolicy\",\"relationName\":\"MessagingPolicyToTransaction\",\"relationFromFields\":[\"messagingPolicyId\"],\"relationToFields\":[\"id\"],\"relationOnDelete\":\"Cascade\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"createdAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"DateTime\",\"default\":{\"name\":\"now\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"updatedAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"DateTime\",\"isGenerated\":false,\"isUpdatedAt\":true}],\"primaryKey\":null,\"uniqueFields\":[],\"uniqueIndexes\":[],\"isGenerated\":false},\"Action\":{\"dbName\":null,\"fields\":[{\"name\":\"id\",\"dbName\":\"_id\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":true,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"String\",\"default\":{\"name\":\"auto\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"actionType\",\"kind\":\"enum\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"MessageType\",\"default\":\"STATUS\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"accountId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"status\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Boolean\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"isUserGenerated\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Boolean\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"isAutomated\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Boolean\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"isValid\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Boolean\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"metadata\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Json\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"componentIds\",\"kind\":\"scalar\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"Transactions\",\"kind\":\"object\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Transaction\",\"relationName\":\"ActionToTransaction\",\"relationFromFields\":[],\"relationToFields\":[],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"Notifications\",\"kind\":\"object\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Notification\",\"relationName\":\"ActionToNotification\",\"relationFromFields\":[],\"relationToFields\":[],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"createdAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"DateTime\",\"default\":{\"name\":\"now\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"updatedAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"DateTime\",\"isGenerated\":false,\"isUpdatedAt\":true}],\"primaryKey\":null,\"uniqueFields\":[],\"uniqueIndexes\":[],\"isGenerated\":false},\"Certificate\":{\"dbName\":null,\"fields\":[{\"name\":\"id\",\"dbName\":\"_id\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":true,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"String\",\"default\":{\"name\":\"auto\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"certificateId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":true,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"certificateARN\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"certificatePEM\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"privateKey\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"publicKey\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"connectionPolicyId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":true,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"ConnectionPolicy\",\"kind\":\"object\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"ConnectionPolicy\",\"relationName\":\"CertificateToConnectionPolicy\",\"relationFromFields\":[\"connectionPolicyId\"],\"relationToFields\":[\"id\"],\"relationOnDelete\":\"Cascade\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"accessToken\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"createdAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"DateTime\",\"default\":{\"name\":\"now\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"updatedAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"DateTime\",\"isGenerated\":false,\"isUpdatedAt\":true}],\"primaryKey\":null,\"uniqueFields\":[],\"uniqueIndexes\":[],\"isGenerated\":false},\"CommunicationPolicy\":{\"dbName\":null,\"fields\":[{\"name\":\"id\",\"dbName\":\"_id\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":true,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"String\",\"default\":{\"name\":\"auto\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"name\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"itemTypeId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"version\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Float\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"messageFormat\",\"kind\":\"enum\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"MessageFormat\",\"default\":\"JSON\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"messageStructure\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"defaultConfMessage\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"protocol\",\"kind\":\"enum\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"ProtocolType\",\"default\":\"MQTT\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"isFirmwareControlled\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"Boolean\",\"default\":true,\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"Messages\",\"kind\":\"object\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"MessagingPolicy\",\"relationName\":\"CommunicationPolicyToMessagingPolicy\",\"relationFromFields\":[],\"relationToFields\":[],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"ConnectionPolicies\",\"kind\":\"object\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"ConnectionPolicy\",\"relationName\":\"CommunicationPolicyToConnectionPolicy\",\"relationFromFields\":[],\"relationToFields\":[],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"Items\",\"kind\":\"object\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Item\",\"relationName\":\"CommunicationPolicyToItem\",\"relationFromFields\":[],\"relationToFields\":[],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"ItemType\",\"kind\":\"object\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"ItemType\",\"relationName\":\"CommunicationPolicyToItemType\",\"relationFromFields\":[\"itemTypeId\"],\"relationToFields\":[\"id\"],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"createdAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"DateTime\",\"default\":{\"name\":\"now\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"updatedAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"DateTime\",\"isGenerated\":false,\"isUpdatedAt\":true}],\"primaryKey\":null,\"uniqueFields\":[],\"uniqueIndexes\":[],\"isGenerated\":false},\"MessagingPolicy\":{\"dbName\":null,\"fields\":[{\"name\":\"id\",\"dbName\":\"_id\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":true,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"String\",\"default\":{\"name\":\"auto\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"parameterIds\",\"kind\":\"scalar\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"topic\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"QOS\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"Int\",\"default\":0,\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"retain\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Boolean\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"messageExpiry\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Int\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"correlationData\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"payloadFormat\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"confPayloadFormat\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"frequency\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Int\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"accessToken\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"isLoggedMessage\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"Boolean\",\"default\":true,\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"messageType\",\"kind\":\"enum\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"MessageType\",\"default\":\"STATUS\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"commandType\",\"kind\":\"enum\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"CommandType\",\"default\":\"PUBLISH\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"policyType\",\"kind\":\"enum\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"PolicyType\",\"default\":\"EXECUTE\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"communicationPolicyId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"CommunicationPolicy\",\"kind\":\"object\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"CommunicationPolicy\",\"relationName\":\"CommunicationPolicyToMessagingPolicy\",\"relationFromFields\":[\"communicationPolicyId\"],\"relationToFields\":[\"id\"],\"relationOnDelete\":\"Cascade\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"Parameters\",\"kind\":\"object\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Parameter\",\"relationName\":\"MessagingPolicyToParameter\",\"relationFromFields\":[\"parameterIds\"],\"relationToFields\":[\"id\"],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"Transactions\",\"kind\":\"object\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Transaction\",\"relationName\":\"MessagingPolicyToTransaction\",\"relationFromFields\":[],\"relationToFields\":[],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"createdAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"DateTime\",\"default\":{\"name\":\"now\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"updatedAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"DateTime\",\"isGenerated\":false,\"isUpdatedAt\":true}],\"primaryKey\":null,\"uniqueFields\":[[\"communicationPolicyId\",\"topic\"]],\"uniqueIndexes\":[{\"name\":null,\"fields\":[\"communicationPolicyId\",\"topic\"]}],\"isGenerated\":false},\"Notification\":{\"dbName\":null,\"fields\":[{\"name\":\"id\",\"dbName\":\"_id\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":true,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"String\",\"default\":{\"name\":\"auto\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"message\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"receipientId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"notificationType\",\"kind\":\"enum\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"NotificationType\",\"default\":\"LOG\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"applicationId\",\"kind\":\"enum\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"ApplicationId\",\"default\":\"FUS\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"contextActionId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"queueWeight\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Float\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"Action\",\"kind\":\"object\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Action\",\"relationName\":\"ActionToNotification\",\"relationFromFields\":[\"contextActionId\"],\"relationToFields\":[\"id\"],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"Reciepts\",\"kind\":\"object\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Reciept\",\"relationName\":\"NotificationToReciept\",\"relationFromFields\":[],\"relationToFields\":[],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"createdAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"DateTime\",\"default\":{\"name\":\"now\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"updatedAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"DateTime\",\"isGenerated\":false,\"isUpdatedAt\":true}],\"primaryKey\":null,\"uniqueFields\":[],\"uniqueIndexes\":[],\"isGenerated\":false},\"Reciept\":{\"dbName\":null,\"fields\":[{\"name\":\"id\",\"dbName\":\"_id\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":true,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"String\",\"default\":{\"name\":\"auto\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"notificationId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"receipientId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"Notification\",\"kind\":\"object\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Notification\",\"relationName\":\"NotificationToReciept\",\"relationFromFields\":[\"notificationId\"],\"relationToFields\":[\"id\"],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"createdAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"DateTime\",\"default\":{\"name\":\"now\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"updatedAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"DateTime\",\"isGenerated\":false,\"isUpdatedAt\":true}],\"primaryKey\":null,\"uniqueFields\":[],\"uniqueIndexes\":[],\"isGenerated\":false},\"Silhouette\":{\"dbName\":null,\"fields\":[{\"name\":\"id\",\"dbName\":\"_id\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":true,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"String\",\"default\":{\"name\":\"auto\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"outline\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Float\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"shadow\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Json\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"viewLogId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":true,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"activityLogId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":true,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"createdAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"DateTime\",\"default\":{\"name\":\"now\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"updatedAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"DateTime\",\"isGenerated\":false,\"isUpdatedAt\":true}],\"primaryKey\":null,\"uniqueFields\":[],\"uniqueIndexes\":[],\"isGenerated\":false},\"ActivityLog\":{\"dbName\":null,\"fields\":[{\"name\":\"id\",\"dbName\":\"_id\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":true,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"String\",\"default\":{\"name\":\"auto\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"HistoricActivityLogs\",\"kind\":\"object\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"InteractionLog\",\"relationName\":\"historicActivityLog\",\"relationFromFields\":[],\"relationToFields\":[],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"SessionActivityLogs\",\"kind\":\"object\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"InteractionLog\",\"relationName\":\"sessionActivityLog\",\"relationFromFields\":[],\"relationToFields\":[],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"HighlightedActivities\",\"kind\":\"object\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"InteractionLog\",\"relationName\":\"highlightedActivityLog\",\"relationFromFields\":[],\"relationToFields\":[],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"createdAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"DateTime\",\"default\":{\"name\":\"now\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"updatedAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"DateTime\",\"isGenerated\":false,\"isUpdatedAt\":true}],\"primaryKey\":null,\"uniqueFields\":[],\"uniqueIndexes\":[],\"isGenerated\":false},\"ViewLog\":{\"dbName\":null,\"fields\":[{\"name\":\"id\",\"dbName\":\"_id\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":true,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"String\",\"default\":{\"name\":\"auto\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"HistoricViewLogs\",\"kind\":\"object\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"InteractionLog\",\"relationName\":\"historicViewLog\",\"relationFromFields\":[],\"relationToFields\":[],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"SessionViewLogs\",\"kind\":\"object\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"InteractionLog\",\"relationName\":\"sessionViewLog\",\"relationFromFields\":[],\"relationToFields\":[],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"HighlightedViews\",\"kind\":\"object\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"InteractionLog\",\"relationName\":\"highlightedViewLog\",\"relationFromFields\":[],\"relationToFields\":[],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"createdAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"DateTime\",\"default\":{\"name\":\"now\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"updatedAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"DateTime\",\"isGenerated\":false,\"isUpdatedAt\":true}],\"primaryKey\":null,\"uniqueFields\":[],\"uniqueIndexes\":[],\"isGenerated\":false},\"InteractionLog\":{\"dbName\":null,\"fields\":[{\"name\":\"id\",\"dbName\":\"_id\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":true,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"String\",\"default\":{\"name\":\"auto\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"log\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Json\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"ipAddress\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"deviceId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"os\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"metadata\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Json\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"fromDate\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"DateTime\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"toDate\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"DateTime\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"HistoricViewLog\",\"kind\":\"object\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"ViewLog\",\"relationName\":\"historicViewLog\",\"relationFromFields\":[\"historicViewLogId\"],\"relationToFields\":[\"id\"],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"historicViewLogId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"SessionViewLog\",\"kind\":\"object\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"ViewLog\",\"relationName\":\"sessionViewLog\",\"relationFromFields\":[\"sessionViewLogId\"],\"relationToFields\":[\"id\"],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"sessionViewLogId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"HighlightedViewLog\",\"kind\":\"object\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"ViewLog\",\"relationName\":\"highlightedViewLog\",\"relationFromFields\":[\"highlightedViewLogId\"],\"relationToFields\":[\"id\"],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"highlightedViewLogId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"HistoricActivityLog\",\"kind\":\"object\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"ActivityLog\",\"relationName\":\"historicActivityLog\",\"relationFromFields\":[\"historicActivityLogId\"],\"relationToFields\":[\"id\"],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"historicActivityLogId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"SessionActivityLog\",\"kind\":\"object\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"ActivityLog\",\"relationName\":\"sessionActivityLog\",\"relationFromFields\":[\"sessionActivityLogId\"],\"relationToFields\":[\"id\"],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"sessionActivityLogId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"HighlightedActivityLog\",\"kind\":\"object\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"ActivityLog\",\"relationName\":\"highlightedActivityLog\",\"relationFromFields\":[\"highlightedActivityLogId\"],\"relationToFields\":[\"id\"],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"highlightedActivityLogId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"Device\",\"kind\":\"object\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Device\",\"relationName\":\"DeviceToInteractionLog\",\"relationFromFields\":[\"deviceId\"],\"relationToFields\":[\"id\"],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"createdAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"DateTime\",\"default\":{\"name\":\"now\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"updatedAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"DateTime\",\"isGenerated\":false,\"isUpdatedAt\":true}],\"primaryKey\":null,\"uniqueFields\":[],\"uniqueIndexes\":[],\"isGenerated\":false},\"Dashboard\":{\"dbName\":null,\"fields\":[{\"name\":\"id\",\"dbName\":\"_id\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":true,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"String\",\"default\":{\"name\":\"auto\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"name\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"projectId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"organizationId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"deviceId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"itemId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"Analytics\",\"kind\":\"object\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Analytic\",\"relationName\":\"AnalyticToDashboard\",\"relationFromFields\":[],\"relationToFields\":[],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"Item\",\"kind\":\"object\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Item\",\"relationName\":\"DashboardToItem\",\"relationFromFields\":[\"itemId\"],\"relationToFields\":[\"id\"],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"Device\",\"kind\":\"object\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Device\",\"relationName\":\"DashboardToDevice\",\"relationFromFields\":[\"deviceId\"],\"relationToFields\":[\"id\"],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"createdAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"DateTime\",\"default\":{\"name\":\"now\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"updatedAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"DateTime\",\"isGenerated\":false,\"isUpdatedAt\":true}],\"primaryKey\":null,\"uniqueFields\":[],\"uniqueIndexes\":[],\"isGenerated\":false},\"Analytic\":{\"dbName\":null,\"fields\":[{\"name\":\"id\",\"dbName\":\"_id\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":true,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"String\",\"default\":{\"name\":\"auto\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"name\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"x\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Float\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"y\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Float\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"data\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Json\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"position\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Int\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"height\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Float\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"width\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Float\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"template\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Json\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"dashboardId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"Dashboard\",\"kind\":\"object\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Dashboard\",\"relationName\":\"AnalyticToDashboard\",\"relationFromFields\":[\"dashboardId\"],\"relationToFields\":[\"id\"],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"Queries\",\"kind\":\"object\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Queries\",\"relationName\":\"AnalyticToQueries\",\"relationFromFields\":[],\"relationToFields\":[],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"createdAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"DateTime\",\"default\":{\"name\":\"now\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"updatedAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"DateTime\",\"isGenerated\":false,\"isUpdatedAt\":true}],\"primaryKey\":null,\"uniqueFields\":[],\"uniqueIndexes\":[],\"isGenerated\":false},\"Queries\":{\"dbName\":null,\"fields\":[{\"name\":\"id\",\"dbName\":\"_id\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":true,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"String\",\"default\":{\"name\":\"auto\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"service\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Json\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"analyticId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"Analytic\",\"kind\":\"object\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Analytic\",\"relationName\":\"AnalyticToQueries\",\"relationFromFields\":[\"analyticId\"],\"relationToFields\":[\"id\"],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"createdAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"DateTime\",\"default\":{\"name\":\"now\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"updatedAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"DateTime\",\"isGenerated\":false,\"isUpdatedAt\":true}],\"primaryKey\":null,\"uniqueFields\":[],\"uniqueIndexes\":[],\"isGenerated\":false},\"Revision\":{\"dbName\":null,\"fields\":[{\"name\":\"id\",\"dbName\":\"_id\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":true,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"String\",\"default\":{\"name\":\"auto\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"accountId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"documentId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"documentName\",\"kind\":\"enum\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"ModelName\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"requestedUpdate\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Json\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"oldDocument\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Json\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"newDocument\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Json\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"createdAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"DateTime\",\"default\":{\"name\":\"now\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"updatedAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"DateTime\",\"isGenerated\":false,\"isUpdatedAt\":true}],\"primaryKey\":null,\"uniqueFields\":[],\"uniqueIndexes\":[],\"isGenerated\":false}},\"enums\":{\"NotificationType\":{\"values\":[{\"name\":\"ALERT\",\"dbName\":null},{\"name\":\"UPDATE\",\"dbName\":null},{\"name\":\"ERROR\",\"dbName\":null},{\"name\":\"PUSH\",\"dbName\":null},{\"name\":\"LOG\",\"dbName\":null}],\"dbName\":null},\"ApplicationId\":{\"values\":[{\"name\":\"LTH\",\"dbName\":null},{\"name\":\"FUS\",\"dbName\":null},{\"name\":\"SPT\",\"dbName\":null},{\"name\":\"PSM\",\"dbName\":null},{\"name\":\"HLO\",\"dbName\":null}],\"dbName\":null},\"MessageType\":{\"values\":[{\"name\":\"ON_OFF\",\"dbName\":null},{\"name\":\"SET_ADJUST\",\"dbName\":null},{\"name\":\"GETDATA\",\"dbName\":null},{\"name\":\"TOGGLE\",\"dbName\":null},{\"name\":\"CONTROL\",\"dbName\":null},{\"name\":\"SENSING\",\"dbName\":null},{\"name\":\"SECURITY\",\"dbName\":null},{\"name\":\"CONNECTION\",\"dbName\":null},{\"name\":\"START_STOP\",\"dbName\":null},{\"name\":\"LOCK_UNLOCK\",\"dbName\":null},{\"name\":\"ARM_DISARM\",\"dbName\":null},{\"name\":\"EMERGENCY\",\"dbName\":null},{\"name\":\"PLAYBACK\",\"dbName\":null},{\"name\":\"QUERY\",\"dbName\":null},{\"name\":\"CALIBRATION\",\"dbName\":null},{\"name\":\"DIAGNOSTIC\",\"dbName\":null},{\"name\":\"UPDATE\",\"dbName\":null},{\"name\":\"STATUS\",\"dbName\":null},{\"name\":\"WRITE\",\"dbName\":null},{\"name\":\"NOTIFICATION\",\"dbName\":null},{\"name\":\"CONFIGURATION\",\"dbName\":null},{\"name\":\"AUTHENTICATE\",\"dbName\":null},{\"name\":\"GROUPING\",\"dbName\":null},{\"name\":\"SCENE\",\"dbName\":null},{\"name\":\"GEOFENCING\",\"dbName\":null},{\"name\":\"SESSION\",\"dbName\":null},{\"name\":\"FIRMWARE\",\"dbName\":null}],\"dbName\":null},\"DeviceState\":{\"values\":[{\"name\":\"ACTIVE\",\"dbName\":null},{\"name\":\"INACTIVE\",\"dbName\":null},{\"name\":\"MAINTENANCE\",\"dbName\":null},{\"name\":\"ERROR\",\"dbName\":null},{\"name\":\"OFFLINE\",\"dbName\":null},{\"name\":\"ONLINE\",\"dbName\":null},{\"name\":\"DISABLED\",\"dbName\":null},{\"name\":\"PENDING\",\"dbName\":null},{\"name\":\"UNKNOWN\",\"dbName\":null},{\"name\":\"AVAILABLE\",\"dbName\":null},{\"name\":\"PREPARING\",\"dbName\":null},{\"name\":\"CHARGING\",\"dbName\":null},{\"name\":\"SUSPENDEDEVSE\",\"dbName\":null},{\"name\":\"SUSPENDEDEV\",\"dbName\":null},{\"name\":\"FINISHING\",\"dbName\":null},{\"name\":\"RESERVED\",\"dbName\":null},{\"name\":\"UNAVAILABLE\",\"dbName\":null},{\"name\":\"FAULTED\",\"dbName\":null}],\"dbName\":null},\"ComponentState\":{\"values\":[{\"name\":\"AVAILABLE\",\"dbName\":null},{\"name\":\"PREPARING\",\"dbName\":null},{\"name\":\"CHARGING\",\"dbName\":null},{\"name\":\"SUSPENDEDEVSE\",\"dbName\":null},{\"name\":\"SUSPENDEDEV\",\"dbName\":null},{\"name\":\"FINISHING\",\"dbName\":null},{\"name\":\"RESERVED\",\"dbName\":null},{\"name\":\"UNAVAILABLE\",\"dbName\":null},{\"name\":\"FAULTED\",\"dbName\":null}],\"dbName\":null},\"ConnectionType\":{\"values\":[{\"name\":\"API\",\"dbName\":null},{\"name\":\"MQTT\",\"dbName\":null},{\"name\":\"WEBSOCKET\",\"dbName\":null},{\"name\":\"BLUETOOTH\",\"dbName\":null}],\"dbName\":null},\"UnitType\":{\"values\":[{\"name\":\"MILLIMETER\",\"dbName\":null},{\"name\":\"CENTIMETER\",\"dbName\":null},{\"name\":\"METER\",\"dbName\":null},{\"name\":\"KILOMETER\",\"dbName\":null},{\"name\":\"GRAM\",\"dbName\":null},{\"name\":\"KILOGRAM\",\"dbName\":null},{\"name\":\"TON\",\"dbName\":null},{\"name\":\"LITER\",\"dbName\":null},{\"name\":\"MILLILITER\",\"dbName\":null},{\"name\":\"CUBIC_METER\",\"dbName\":null},{\"name\":\"SQUARE_METER\",\"dbName\":null},{\"name\":\"CUBIC_CENTIMETER\",\"dbName\":null},{\"name\":\"SQUARE_CENTIMETER\",\"dbName\":null},{\"name\":\"SQUARE_KILOMETER\",\"dbName\":null},{\"name\":\"PERCENT\",\"dbName\":null},{\"name\":\"PIECE\",\"dbName\":null},{\"name\":\"DOZEN\",\"dbName\":null},{\"name\":\"HOUR\",\"dbName\":null},{\"name\":\"MINUTE\",\"dbName\":null},{\"name\":\"SECOND\",\"dbName\":null},{\"name\":\"BYTE\",\"dbName\":null},{\"name\":\"KILOBYTE\",\"dbName\":null},{\"name\":\"MEGABYTE\",\"dbName\":null},{\"name\":\"GIGABYTE\",\"dbName\":null},{\"name\":\"TERABYTE\",\"dbName\":null},{\"name\":\"BIT\",\"dbName\":null},{\"name\":\"KILOBIT\",\"dbName\":null},{\"name\":\"MEGABIT\",\"dbName\":null},{\"name\":\"GIGABIT\",\"dbName\":null},{\"name\":\"TERABIT\",\"dbName\":null},{\"name\":\"AMPERE\",\"dbName\":null},{\"name\":\"VOLT\",\"dbName\":null},{\"name\":\"WATT\",\"dbName\":null},{\"name\":\"KILOWATT\",\"dbName\":null},{\"name\":\"HERTZ\",\"dbName\":null},{\"name\":\"NEWTON\",\"dbName\":null},{\"name\":\"PASCAL\",\"dbName\":null},{\"name\":\"JOULE\",\"dbName\":null},{\"name\":\"CALORIE\",\"dbName\":null},{\"name\":\"DECIBEL\",\"dbName\":null},{\"name\":\"LUMEN\",\"dbName\":null},{\"name\":\"CANDELA\",\"dbName\":null},{\"name\":\"KELVIN\",\"dbName\":null},{\"name\":\"FAHRENHEIT\",\"dbName\":null},{\"name\":\"CELSIUS\",\"dbName\":null},{\"name\":\"RADIAN\",\"dbName\":null},{\"name\":\"DEGREE\",\"dbName\":null},{\"name\":\"REVOLUTION\",\"dbName\":null},{\"name\":\"OTHER\",\"dbName\":null}],\"dbName\":null},\"VariableType\":{\"values\":[{\"name\":\"STRING\",\"dbName\":null},{\"name\":\"INTEGER\",\"dbName\":null},{\"name\":\"FLOAT\",\"dbName\":null},{\"name\":\"BOOLEAN\",\"dbName\":null},{\"name\":\"ARRAY\",\"dbName\":null},{\"name\":\"INTEGER_RANGE\",\"dbName\":null},{\"name\":\"FLOAT_RANGE\",\"dbName\":null},{\"name\":\"ENUM\",\"dbName\":null},{\"name\":\"JSON\",\"dbName\":null}],\"dbName\":null},\"ProtocolType\":{\"values\":[{\"name\":\"WEBSOCKET\",\"dbName\":null},{\"name\":\"MQTT\",\"dbName\":null},{\"name\":\"HTTP\",\"dbName\":null},{\"name\":\"ZIGBEE\",\"dbName\":null},{\"name\":\"BLEMESH\",\"dbName\":null}],\"dbName\":null},\"CommandType\":{\"values\":[{\"name\":\"SUBSCRIBE\",\"dbName\":null},{\"name\":\"PUBLISH\",\"dbName\":null},{\"name\":\"POST\",\"dbName\":null},{\"name\":\"GET\",\"dbName\":null}],\"dbName\":null},\"PolicyType\":{\"values\":[{\"name\":\"BOOT\",\"dbName\":null},{\"name\":\"SYNC\",\"dbName\":null},{\"name\":\"QUERY\",\"dbName\":null},{\"name\":\"EXECUTE\",\"dbName\":null}],\"dbName\":null},\"AccessCategory\":{\"values\":[{\"name\":\"PRIVATE\",\"dbName\":null},{\"name\":\"PUBLIC\",\"dbName\":null}],\"dbName\":null},\"PinType\":{\"values\":[{\"name\":\"DIGITAL\",\"dbName\":null},{\"name\":\"ANALOG\",\"dbName\":null}],\"dbName\":null},\"ParameterType\":{\"values\":[{\"name\":\"DEVICE\",\"dbName\":null},{\"name\":\"COMPONENT\",\"dbName\":null}],\"dbName\":null},\"ProvisionState\":{\"values\":[{\"name\":\"PENDING\",\"dbName\":null},{\"name\":\"IN_PROGRESS\",\"dbName\":null},{\"name\":\"COMPLETED\",\"dbName\":null},{\"name\":\"FAILED\",\"dbName\":null}],\"dbName\":null},\"ModelName\":{\"values\":[{\"name\":\"ITEM\",\"dbName\":null},{\"name\":\"ITEMTYPE\",\"dbName\":null},{\"name\":\"ITEMCONFIGURATION\",\"dbName\":null},{\"name\":\"ITEMCONFIGPARAMETER\",\"dbName\":null},{\"name\":\"DEVICE\",\"dbName\":null},{\"name\":\"COMPONENT\",\"dbName\":null},{\"name\":\"CONNECTIONPOLICY\",\"dbName\":null},{\"name\":\"ACCESSPOLICY\",\"dbName\":null},{\"name\":\"PARAMETER\",\"dbName\":null},{\"name\":\"TRANSACTION\",\"dbName\":null},{\"name\":\"ACTION\",\"dbName\":null},{\"name\":\"CERTIFICATE\",\"dbName\":null},{\"name\":\"COMMUNICATIONPOLICY\",\"dbName\":null},{\"name\":\"MESSAGINGPOLICY\",\"dbName\":null},{\"name\":\"NOTIFICATION\",\"dbName\":null},{\"name\":\"RECIEPT\",\"dbName\":null},{\"name\":\"SILHOUETTE\",\"dbName\":null},{\"name\":\"ACTIVITYLOG\",\"dbName\":null},{\"name\":\"VIEWLOG\",\"dbName\":null},{\"name\":\"INTERACTIONLOG\",\"dbName\":null},{\"name\":\"DASHBOARD\",\"dbName\":null},{\"name\":\"ANALYTIC\",\"dbName\":null},{\"name\":\"QUERIES\",\"dbName\":null}],\"dbName\":null},\"MessageFormat\":{\"values\":[{\"name\":\"JSON\",\"dbName\":null},{\"name\":\"ARRAY\",\"dbName\":null}],\"dbName\":null}},\"types\":{}}")
defineDmmfProperty(exports.Prisma, config.runtimeDataModel)



const { warnEnvConflicts } = require('./runtime/library')

warnEnvConflicts({
    rootEnvPath: config.relativeEnvPaths.rootEnvPath && path.resolve(config.dirname, config.relativeEnvPaths.rootEnvPath),
    schemaEnvPath: config.relativeEnvPaths.schemaEnvPath && path.resolve(config.dirname, config.relativeEnvPaths.schemaEnvPath)
})

const PrismaClient = getPrismaClient(config)
exports.PrismaClient = PrismaClient
Object.assign(exports, Prisma)

// file annotations for bundling tools to include these files
path.join(__dirname, "libquery_engine-darwin-arm64.dylib.node");
path.join(process.cwd(), "src/data/prisma/generated/mongoClient/libquery_engine-darwin-arm64.dylib.node")

// file annotations for bundling tools to include these files
path.join(__dirname, "libquery_engine-linux-arm64-openssl-3.0.x.so.node");
path.join(process.cwd(), "src/data/prisma/generated/mongoClient/libquery_engine-linux-arm64-openssl-3.0.x.so.node")
// file annotations for bundling tools to include these files
path.join(__dirname, "schema.prisma");
path.join(process.cwd(), "src/data/prisma/generated/mongoClient/schema.prisma")
