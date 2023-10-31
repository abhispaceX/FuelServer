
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
 * Prisma Client JS version: 5.4.2
 * Query Engine version: ac9d7041ed77bcc8a8dbd2ab6616b39013829574
 */
Prisma.prismaVersion = {
  client: "5.4.2",
  engine: "ac9d7041ed77bcc8a8dbd2ab6616b39013829574"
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
  vendor: 'vendor',
  itemCode: 'itemCode',
  itemTypeId: 'itemTypeId',
  metadata: 'metadata',
  configuration: 'configuration',
  communicationPolicyId: 'communicationPolicyId',
  firmware: 'firmware',
  description: 'description',
  tags: 'tags',
  isDeleted: 'isDeleted',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.ItemTypeScalarFieldEnum = {
  id: 'id',
  name: 'name',
  vendorId: 'vendorId',
  description: 'description',
  attribute: 'attribute',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.ConfigurationScalarFieldEnum = {
  id: 'id',
  field: 'field',
  parameter: 'parameter',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.DeviceScalarFieldEnum = {
  id: 'id',
  deviceName: 'deviceName',
  itemId: 'itemId',
  projectId: 'projectId',
  deviceStatus: 'deviceStatus',
  pricingPolicy: 'pricingPolicy',
  metadata: 'metadata',
  configuration: 'configuration',
  communicationPolicyId: 'communicationPolicyId',
  isDeleted: 'isDeleted',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt',
  serialNumber: 'serialNumber',
  location: 'location'
};

exports.Prisma.AssetScalarFieldEnum = {
  id: 'id',
  activeAction: 'activeAction',
  actionHistory: 'actionHistory',
  assetState: 'assetState',
  configuration: 'configuration',
  isDeleted: 'isDeleted',
  deviceId: 'deviceId',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.ConnectionPolicyScalarFieldEnum = {
  id: 'id',
  connectionString: 'connectionString',
  protocol: 'protocol',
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
  accounts: 'accounts',
  accessContext: 'accessContext',
  deviceId: 'deviceId',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.ParameterScalarFieldEnum = {
  id: 'id',
  name: 'name',
  value: 'value',
  type: 'type',
  messagingPolicy: 'messagingPolicy',
  Configuration: 'Configuration',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.TransactionScalarFieldEnum = {
  id: 'id',
  topic: 'topic',
  QOS: 'QOS',
  payload: 'payload',
  messagingPolicyId: 'messagingPolicyId',
  actionId: 'actionId',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.ActionScalarFieldEnum = {
  id: 'id',
  actionType: 'actionType',
  account: 'account',
  transaction: 'transaction',
  confTransaction: 'confTransaction',
  status: 'status',
  isUserGenerated: 'isUserGenerated',
  isautomated: 'isautomated',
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
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.ConnectionScalarFieldEnum = {
  id: 'id',
  asset: 'asset',
  connectionString: 'connectionString',
  initiationTime: 'initiationTime',
  bootAction: 'bootAction',
  deviceId: 'deviceId',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.CommunicationPolicyScalarFieldEnum = {
  id: 'id',
  name: 'name',
  version: 'version',
  protocol: 'protocol',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.MessagingPolicyScalarFieldEnum = {
  id: 'id',
  parameter: 'parameter',
  topic: 'topic',
  QOS: 'QOS',
  retain: 'retain',
  messageExpiry: 'messageExpiry',
  correlationData: 'correlationData',
  payloadFormat: 'payloadFormat',
  confPayloadFormat: 'confPayloadFormat',
  frequency: 'frequency',
  isLoggedMessage: 'isLoggedMessage',
  messageType: 'messageType',
  commandType: 'commandType',
  bootMessage: 'bootMessage',
  statusValidateMessage: 'statusValidateMessage',
  terminateMessage: 'terminateMessage',
  customMessage: 'customMessage',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.NotificationScalarFieldEnum = {
  id: 'id',
  message: 'message',
  receipientId: 'receipientId',
  notificationType: 'notificationType',
  applicationId: 'applicationId',
  contextAction: 'contextAction',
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

exports.Prisma.QueryMode = {
  default: 'default',
  insensitive: 'insensitive'
};
exports.DeviceStatus = exports.$Enums.DeviceStatus = {
  ACTIVE: 'ACTIVE',
  INACTIVE: 'INACTIVE',
  MAINTENANCE: 'MAINTENANCE',
  ERROR: 'ERROR',
  OFFLINE: 'OFFLINE',
  ONLINE: 'ONLINE',
  DISABLED: 'DISABLED',
  PENDING: 'PENDING',
  UNKNOWN: 'UNKNOWN'
};

exports.ProtocolType = exports.$Enums.ProtocolType = {
  WEBSOCKET: 'WEBSOCKET',
  MQTT: 'MQTT',
  HTTP: 'HTTP'
};

exports.ConnectionType = exports.$Enums.ConnectionType = {
  API: 'API',
  MQTT: 'MQTT',
  WEBSOCKET: 'WEBSOCKET',
  BLUETOOTH: 'BLUETOOTH'
};

exports.VariableType = exports.$Enums.VariableType = {
  STRING: 'STRING',
  INTEGER: 'INTEGER',
  FLOAT: 'FLOAT',
  BOOLEAN: 'BOOLEAN',
  STRING_ARRAY: 'STRING_ARRAY',
  INTEGER_RANGE: 'INTEGER_RANGE',
  FLOAT_RANGE: 'FLOAT_RANGE',
  ENUM: 'ENUM',
  JSON: 'JSON'
};

exports.ActionType = exports.$Enums.ActionType = {
  CONTROL: 'CONTROL',
  GETDATA: 'GETDATA',
  SENSING: 'SENSING',
  SECURITY: 'SECURITY',
  READ: 'READ',
  WRITE: 'WRITE',
  SUBSCRIBE: 'SUBSCRIBE',
  COMMAND: 'COMMAND',
  CONFIGURE: 'CONFIGURE',
  FIRMWARE: 'FIRMWARE',
  STATUS: 'STATUS',
  AUTHENTICATE: 'AUTHENTICATE',
  DIAGNOSTIC: 'DIAGNOSTIC'
};

exports.MessageType = exports.$Enums.MessageType = {
  ON_OFF: 'ON_OFF',
  SET_ADJUST: 'SET_ADJUST',
  TOGGLE: 'TOGGLE',
  CONTROL: 'CONTROL',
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
  NOTIFICATION: 'NOTIFICATION',
  CONFIGURATION: 'CONFIGURATION',
  GROUPING: 'GROUPING',
  SCENE: 'SCENE',
  GEOFENCING: 'GEOFENCING'
};

exports.CommandType = exports.$Enums.CommandType = {
  SUBSCRIBE: 'SUBSCRIBE',
  PUBLISH: 'PUBLISH'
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
  Item: 'Item',
  ItemType: 'ItemType',
  Configuration: 'Configuration',
  Device: 'Device',
  Asset: 'Asset',
  ConnectionPolicy: 'ConnectionPolicy',
  AccessPolicy: 'AccessPolicy',
  Parameter: 'Parameter',
  Transaction: 'Transaction',
  Action: 'Action',
  Certificate: 'Certificate',
  Connection: 'Connection',
  CommunicationPolicy: 'CommunicationPolicy',
  MessagingPolicy: 'MessagingPolicy',
  Notification: 'Notification',
  Reciept: 'Reciept',
  Silhouette: 'Silhouette',
  ActivityLog: 'ActivityLog',
  ViewLog: 'ViewLog',
  InteractionLog: 'InteractionLog',
  PricingPolicy: 'PricingPolicy'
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
  "clientVersion": "5.4.2",
  "engineVersion": "ac9d7041ed77bcc8a8dbd2ab6616b39013829574",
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
  "inlineSchema": "Ly8gVGhpcyBpcyB5b3VyIFByaXNtYSBzY2hlbWEgZmlsZSwNCi8vIGxlYXJuIG1vcmUgYWJvdXQgaXQgaW4gdGhlIGRvY3M6IGh0dHBzOi8vcHJpcy5seS9kL3ByaXNtYS1zY2hlbWENCg0KZ2VuZXJhdG9yIGNsaWVudCB7DQogIHByb3ZpZGVyID0gInByaXNtYS1jbGllbnQtanMiDQogIG91dHB1dCAgID0gIi4vZ2VuZXJhdGVkL21vbmdvQ2xpZW50Ig0KfQ0KDQpnZW5lcmF0b3IgcG90aG9zIHsNCiAgcHJvdmlkZXIgICAgID0gInByaXNtYS1wb3Rob3MtdHlwZXMiDQogIGNsaWVudE91dHB1dCA9ICIuLi9nZW5lcmF0ZWQvbW9uZ29DbGllbnQiDQogIG91dHB1dCAgICAgICA9ICIuL3R5cGVzL21nLXBvdGhvcy10eXBlcy50cyINCn0NCg0KLy8gZ2VuZXJhdG9yIHBvdGhvc0NydWQgew0KLy8gICBwcm92aWRlciAgICAgICAgICAgID0gInByaXNtYS1nZW5lcmF0b3ItcG90aG9zLWNvZGVnZW4iDQovLyAgIGdlbmVyYXRvckNvbmZpZ1BhdGggPSAiLi9jb25maWcvbWdfcG90aG9zLmNvbmZpZy5qcyINCi8vICAgLy8gWW91IG1heSBhbHNvIHNldCB0aGUgYGdlbmVyYXRvckNvbmZpZ1BhdGhgIHZpYSB0aGUgYFBPVEhPU19DUlVEX0NPTkZJR19QQVRIYCBlbnZpcm9ubWVudCB2YXJpYWJsZS4NCi8vICAgLy8gVGhlIGVudmlyb25tZW50IHZhcmlhYmxlIHdpbGwgb3ZlcnJpZGUgdGhlIHBhdGggaGFyZGNvZGVkIGhlcmUuDQovLyB9DQoNCmdlbmVyYXRvciBlcmQgew0KICBwcm92aWRlciAgICAgICAgICAgICAgICAgID0gInByaXNtYS1lcmQtZ2VuZXJhdG9yIg0KICBvdXRwdXQgICAgICAgICAgICAgICAgICAgID0gIi4vZG9jcy9tb25nby9NR19FUkQuc3ZnIg0KICB0aGVtZSAgICAgICAgICAgICAgICAgICAgID0gImZvcmVzdCINCiAgbW1kY1BhdGggICAgICAgICAgICAgICAgICA9ICIuL25vZGVfbW9kdWxlcy8uYmluIg0KICBpbmNsdWRlUmVsYXRpb25Gcm9tRmllbGRzID0gdHJ1ZQ0KfQ0KDQpnZW5lcmF0b3IgZG9jcyB7DQogIHByb3ZpZGVyID0gIm5vZGUgLi9ub2RlX21vZHVsZXMvcHJpc21hLWRvY3MtZ2VuZXJhdG9yIg0KICBvdXRwdXQgICA9ICIuL2RvY3MvbW9uZ28vIg0KfQ0KDQpkYXRhc291cmNlIGRiIHsNCiAgcHJvdmlkZXIgPSAibW9uZ29kYiINCiAgdXJsICAgICAgPSBlbnYoIk1PTkdPX0RCX1VSSSIpDQp9DQoNCmVudW0gTm90aWZpY2F0aW9uVHlwZSB7DQogIEFMRVJUDQogIFVQREFURQ0KICBFUlJPUg0KICBQVVNIDQogIExPRw0KfQ0KDQplbnVtIEFwcGxpY2F0aW9uSWQgew0KICBMVEgNCiAgRlVTDQogIFNQVA0KICBQU00NCiAgSExPDQp9DQoNCmVudW0gQWN0aW9uVHlwZSB7DQogIENPTlRST0wNCiAgR0VUREFUQQ0KICBTRU5TSU5HDQogIFNFQ1VSSVRZDQogIFJFQUQNCiAgV1JJVEUNCiAgU1VCU0NSSUJFDQogIENPTU1BTkQNCiAgQ09ORklHVVJFDQogIEZJUk1XQVJFDQogIFNUQVRVUw0KICBBVVRIRU5USUNBVEUNCiAgRElBR05PU1RJQw0KfQ0KDQplbnVtIE1lc3NhZ2VUeXBlIHsNCiAgT05fT0ZGDQogIFNFVF9BREpVU1QNCiAgVE9HR0xFDQogIENPTlRST0wNCiAgQ09OTkVDVElPTg0KICBTVEFSVF9TVE9QDQogIExPQ0tfVU5MT0NLDQogIEFSTV9ESVNBUk0NCiAgRU1FUkdFTkNZDQogIFBMQVlCQUNLDQogIFFVRVJZDQogIENBTElCUkFUSU9ODQogIERJQUdOT1NUSUMNCiAgVVBEQVRFDQogIFNUQVRVUw0KICBOT1RJRklDQVRJT04NCiAgQ09ORklHVVJBVElPTg0KICBHUk9VUElORw0KICBTQ0VORQ0KICBHRU9GRU5DSU5HDQp9DQoNCmVudW0gRGV2aWNlU3RhdHVzIHsNCiAgQUNUSVZFDQogIElOQUNUSVZFDQogIE1BSU5URU5BTkNFDQogIEVSUk9SDQogIE9GRkxJTkUNCiAgT05MSU5FDQogIERJU0FCTEVEDQogIFBFTkRJTkcNCiAgVU5LTk9XTg0KfQ0KDQplbnVtIENvbm5lY3Rpb25UeXBlIHsNCiAgQVBJDQogIE1RVFQNCiAgV0VCU09DS0VUDQogIEJMVUVUT09USA0KfQ0KDQplbnVtIFVuaXRUeXBlIHsNCiAgTUlMTElNRVRFUg0KICBDRU5USU1FVEVSDQogIE1FVEVSDQogIEtJTE9NRVRFUg0KICBHUkFNDQogIEtJTE9HUkFNDQogIFRPTg0KICBMSVRFUg0KICBNSUxMSUxJVEVSDQogIENVQklDX01FVEVSDQogIFNRVUFSRV9NRVRFUg0KICBDVUJJQ19DRU5USU1FVEVSDQogIFNRVUFSRV9DRU5USU1FVEVSDQogIFNRVUFSRV9LSUxPTUVURVINCiAgUEVSQ0VOVA0KICBQSUVDRQ0KICBET1pFTg0KICBIT1VSDQogIE1JTlVURQ0KICBTRUNPTkQNCiAgQllURQ0KICBLSUxPQllURQ0KICBNRUdBQllURQ0KICBHSUdBQllURQ0KICBURVJBQllURQ0KICBCSVQNCiAgS0lMT0JJVA0KICBNRUdBQklUDQogIEdJR0FCSVQNCiAgVEVSQUJJVA0KICBBTVBFUkUNCiAgVk9MVA0KICBXQVRUDQogIEtJTE9XQVRUDQogIEhFUlRaDQogIE5FV1RPTg0KICBQQVNDQUwNCiAgSk9VTEUNCiAgQ0FMT1JJRQ0KICBERUNJQkVMDQogIExVTUVODQogIENBTkRFTEENCiAgS0VMVklODQogIEZBSFJFTkhFSVQNCiAgQ0VMU0lVUw0KICBSQURJQU4NCiAgREVHUkVFDQogIFJFVk9MVVRJT04NCiAgT1RIRVINCn0NCg0KZW51bSBDdXJyZW5jeVR5cGUgew0KICBVU0QNCiAgRVVSDQogIEdCUA0KICBKUFkNCiAgQVVEDQogIENBRA0KICBDTlkNCiAgSU5SDQogIEJSTA0KICBNWE4NCn0NCg0KZW51bSBWYXJpYWJsZVR5cGUgew0KICBTVFJJTkcNCiAgSU5URUdFUg0KICBGTE9BVA0KICBCT09MRUFODQogIFNUUklOR19BUlJBWQ0KICBJTlRFR0VSX1JBTkdFDQogIEZMT0FUX1JBTkdFDQogIEVOVU0NCiAgSlNPTg0KfQ0KDQplbnVtIFByb3RvY29sVHlwZSB7DQogIFdFQlNPQ0tFVA0KICBNUVRUDQogIEhUVFANCn0NCg0KZW51bSBDb21tYW5kVHlwZSB7DQogIFNVQlNDUklCRQ0KICBQVUJMSVNIDQp9DQoNCm1vZGVsIEl0ZW0gew0KICBpZCAgICAgICAgICAgICAgICAgICAgU3RyaW5nICAgICAgICAgICAgICBAaWQgQGRlZmF1bHQoYXV0bygpKSBAbWFwKCJfaWQiKSBAZGIuT2JqZWN0SWQNCiAgbmFtZSAgICAgICAgICAgICAgICAgIFN0cmluZw0KICBpbWFnZSAgICAgICAgICAgICAgICAgU3RyaW5nPyAvLyEgUG9zdGdyZXMgSUQgLSBEb2N1bWVudCBUYWJsZQ0KICB2ZW5kb3IgICAgICAgICAgICAgIFN0cmluZyAvLyEgUG9zdGdyZXMgSUQgLSBWZW5kb3IgVGFibGUNCiAgaXRlbUNvZGUgICAgICAgICAgICAgIFN0cmluZw0KICBpdGVtVHlwZUlkICAgICAgICAgICAgU3RyaW5nICAgICAgICAgICAgICBAZGIuT2JqZWN0SWQNCiAgbWV0YWRhdGEgICAgICAgICAgICAgIEpzb24/DQogIGNvbmZpZ3VyYXRpb24gICAgICAgICBTdHJpbmcgICAgICAgICAgICAgIEB1bmlxdWUgQGRiLk9iamVjdElkDQogIGNvbW11bmljYXRpb25Qb2xpY3lJZCBTdHJpbmcgICAgICAgICAgICAgIEBkYi5PYmplY3RJZA0KICBmaXJtd2FyZSAgICAgICAgICAgICAgU3RyaW5nPw0KICBkZXNjcmlwdGlvbiAgICAgICAgICAgU3RyaW5nPw0KICB0YWdzICAgICAgICAgICAgICAgICAgU3RyaW5nW10NCiAgaXNEZWxldGVkICAgICAgICAgICAgIEJvb2xlYW4gICAgICAgICAgICAgQGRlZmF1bHQoZmFsc2UpDQogIERldmljZSAgICAgICAgICAgICAgICBEZXZpY2VbXQ0KICBJdGVtVHlwZSAgICAgICAgICAgICAgSXRlbVR5cGU/ICAgICAgICAgICBAcmVsYXRpb24oZmllbGRzOiBbaXRlbVR5cGVJZF0sIHJlZmVyZW5jZXM6IFtpZF0pDQogIENvbmZpZ3VyYXRpb24gICAgICAgICBDb25maWd1cmF0aW9uICAgICAgIEByZWxhdGlvbihmaWVsZHM6IFtjb25maWd1cmF0aW9uXSwgcmVmZXJlbmNlczogW2lkXSkNCiAgQ29tbXVuaWNhdGlvblBvbGljeSAgIENvbW11bmljYXRpb25Qb2xpY3kgQHJlbGF0aW9uKGZpZWxkczogW2NvbW11bmljYXRpb25Qb2xpY3lJZF0sIHJlZmVyZW5jZXM6IFtpZF0pDQogIGNyZWF0ZWRBdCAgICAgICAgICAgICBEYXRlVGltZSAgICAgICAgICAgIEBkZWZhdWx0KG5vdygpKQ0KICB1cGRhdGVkQXQgICAgICAgICAgICAgRGF0ZVRpbWUgICAgICAgICAgICBAdXBkYXRlZEF0DQoNCiAgQEB1bmlxdWUoW2lkLCBjb25maWd1cmF0aW9uLCBjb21tdW5pY2F0aW9uUG9saWN5SWRdKQ0KICBAQHVuaXF1ZShbbmFtZSwgdmVuZG9yXSkNCiAgQEBpbmRleChbbmFtZSwgdmVuZG9yLCBpdGVtQ29kZV0pDQp9DQoNCm1vZGVsIEl0ZW1UeXBlIHsNCiAgaWQgICAgICAgICAgU3RyaW5nICAgQGlkIEBkZWZhdWx0KGF1dG8oKSkgQG1hcCgiX2lkIikgQGRiLk9iamVjdElkDQogIG5hbWUgICAgICAgIFN0cmluZyAgIEB1bmlxdWUNCiAgdmVuZG9ySWQgICAgU3RyaW5nDQogIGRlc2NyaXB0aW9uIFN0cmluZz8NCiAgYXR0cmlidXRlICAgU3RyaW5nW10gQGRiLk9iamVjdElkDQogIEl0ZW0gICAgICAgIEl0ZW1bXQ0KICBjcmVhdGVkQXQgICBEYXRlVGltZSBAZGVmYXVsdChub3coKSkNCiAgdXBkYXRlZEF0ICAgRGF0ZVRpbWUgQHVwZGF0ZWRBdA0KDQogIEBAdW5pcXVlKFtuYW1lLCB2ZW5kb3JJZF0pDQp9DQoNCm1vZGVsIENvbmZpZ3VyYXRpb24gew0KICBpZCAgICAgICAgU3RyaW5nICAgQGlkIEBkZWZhdWx0KGF1dG8oKSkgQG1hcCgiX2lkIikgQGRiLk9iamVjdElkDQogIGZpZWxkICAgICBKc29uPw0KICBwYXJhbWV0ZXIgU3RyaW5nW10gQGRiLk9iamVjdElkDQogIEl0ZW0gICAgICBJdGVtPw0KICBBc3NldCAgICAgQXNzZXRbXQ0KICBjcmVhdGVkQXQgRGF0ZVRpbWUgQGRlZmF1bHQobm93KCkpDQogIHVwZGF0ZWRBdCBEYXRlVGltZSBAdXBkYXRlZEF0DQp9DQoNCm1vZGVsIERldmljZSB7DQogIGlkICAgICAgICAgICAgICAgICAgICBTdHJpbmcgICAgICAgICAgICBAaWQgQGRlZmF1bHQoYXV0bygpKSBAbWFwKCJfaWQiKSBAZGIuT2JqZWN0SWQNCiAgZGV2aWNlTmFtZSAgICAgICAgICAgIFN0cmluZw0KICBpdGVtSWQgICAgICAgICAgICAgICAgU3RyaW5nICAgICAgICAgICAgQGRiLk9iamVjdElkDQogIHByb2plY3RJZCAgICAgICAgICAgICBTdHJpbmcgLy8hIFBvc3RncmVzIElEIC0gUHJvamVjdCBUYWJsZQ0KICBkZXZpY2VTdGF0dXMgICAgICAgICAgRGV2aWNlU3RhdHVzICAgICAgQGRlZmF1bHQoSU5BQ1RJVkUpDQogIC8vbWV0cmljcyAgICAgICAgICAgU3RyaW5nICAgICAgICAgICAgQGRlZmF1bHQodXVpZCgpKQ0KICAvL3BlcmlvZGljRGF0YSAgICAgIFN0cmluZz8gICAgICAgICAgIEBkZWZhdWx0KHV1aWQoKSkNCiAgcHJpY2luZ1BvbGljeSAgICAgICAgIFN0cmluZz8gICAgICAgICAgIEBkYi5PYmplY3RJZA0KICBtZXRhZGF0YSAgICAgICAgICAgICAgSnNvbj8NCiAgY29uZmlndXJhdGlvbiAgICAgICAgIFN0cmluZyAgICAgICAgICAgIEBkYi5PYmplY3RJZA0KICBjb21tdW5pY2F0aW9uUG9saWN5SWQgU3RyaW5nICAgICAgICAgICAgQGRiLk9iamVjdElkDQogIEl0ZW0gICAgICAgICAgICAgICAgICBJdGVtICAgICAgICAgICAgICBAcmVsYXRpb24oZmllbGRzOiBbaXRlbUlkLCBjb25maWd1cmF0aW9uLCBjb21tdW5pY2F0aW9uUG9saWN5SWRdLCByZWZlcmVuY2VzOiBbaWQsIGNvbmZpZ3VyYXRpb24sIGNvbW11bmljYXRpb25Qb2xpY3lJZF0pDQogIEFzc2V0ICAgICAgICAgICAgICAgICBBc3NldFtdDQogIGlzRGVsZXRlZCAgICAgICAgICAgICBCb29sZWFuICAgICAgICAgICBAZGVmYXVsdChmYWxzZSkNCiAgQ29ubmVjdGlvblBvbGljeSAgICAgIENvbm5lY3Rpb25Qb2xpY3k/DQogIENvbm5lY3Rpb25IaXN0b3J5ICAgICBDb25uZWN0aW9uW10NCiAgQWNjZXNzUG9saWN5ICAgICAgICAgIEFjY2Vzc1BvbGljeVtdDQogIFByaWNpbmdQb2xpY3kgICAgICAgICBQcmljaW5nUG9saWN5PyAgICBAcmVsYXRpb24oZmllbGRzOiBbcHJpY2luZ1BvbGljeV0sIHJlZmVyZW5jZXM6IFtpZF0pDQogIEludGVyYWN0aW9uTG9nICAgICAgICBJbnRlcmFjdGlvbkxvZ1tdDQogIGNyZWF0ZWRBdCAgICAgICAgICAgICBEYXRlVGltZSAgICAgICAgICBAZGVmYXVsdChub3coKSkNCiAgdXBkYXRlZEF0ICAgICAgICAgICAgIERhdGVUaW1lICAgICAgICAgIEB1cGRhdGVkQXQNCiAgc2VyaWFsTnVtYmVyICAgICAgICAgIFN0cmluZw0KICBsb2NhdGlvbiAgICAgICAgICAgICAgU3RyaW5nPyAvLyEgUG9zdGdyZXMgSUQgLSBsb2NhdGlvbiBUYWJsZQ0KDQogIEBAdW5pcXVlKFtkZXZpY2VOYW1lLCBzZXJpYWxOdW1iZXJdKQ0KfQ0KDQptb2RlbCBBc3NldCB7DQogIGlkICAgICAgICAgICAgU3RyaW5nICAgICAgICBAaWQgQGRlZmF1bHQoYXV0bygpKSBAbWFwKCJfaWQiKSBAZGIuT2JqZWN0SWQNCiAgYWN0aXZlQWN0aW9uICBTdHJpbmc/ICAgICAgIEBkYi5PYmplY3RJZCAvLyEgTmVlZCB0byBNYW51YWxseSBBZGQgQWN0aXZlQWN0aW9uDQogIGFjdGlvbkhpc3RvcnkgU3RyaW5nW10gICAgICBAZGIuT2JqZWN0SWQgLy8hIE5lZWQgdG8gTWFudWFsbHkgUHVzaCB0byBBY3Rpb25IaXN0b3J5IEFycmF5DQogIGFzc2V0U3RhdGUgICAgU3RyaW5nPw0KICBjb25maWd1cmF0aW9uIFN0cmluZyAgICAgICAgQGRiLk9iamVjdElkDQogIGlzRGVsZXRlZCAgICAgQm9vbGVhbiAgICAgICBAZGVmYXVsdChmYWxzZSkNCiAgZGV2aWNlSWQgICAgICBTdHJpbmcgICAgICAgIEBkYi5PYmplY3RJZA0KICBDb25maWd1cmF0aW9uIENvbmZpZ3VyYXRpb24gQHJlbGF0aW9uKGZpZWxkczogW2NvbmZpZ3VyYXRpb25dLCByZWZlcmVuY2VzOiBbaWRdKQ0KICBEZXZpY2UgICAgICAgIERldmljZSAgICAgICAgQHJlbGF0aW9uKGZpZWxkczogW2RldmljZUlkXSwgcmVmZXJlbmNlczogW2lkXSwgb25EZWxldGU6IENhc2NhZGUsIG9uVXBkYXRlOiBDYXNjYWRlKQ0KICBjcmVhdGVkQXQgICAgIERhdGVUaW1lICAgICAgQGRlZmF1bHQobm93KCkpDQogIHVwZGF0ZWRBdCAgICAgRGF0ZVRpbWUgICAgICBAdXBkYXRlZEF0DQp9DQoNCm1vZGVsIENvbm5lY3Rpb25Qb2xpY3kgew0KICBpZCAgICAgICAgICAgICAgICAgICAgU3RyaW5nICAgICAgICAgICAgICBAaWQgQGRlZmF1bHQoYXV0bygpKSBAbWFwKCJfaWQiKSBAZGIuT2JqZWN0SWQNCiAgY29ubmVjdGlvblN0cmluZyAgICAgIFN0cmluZw0KICBwcm90b2NvbCAgICAgICAgICAgICAgUHJvdG9jb2xUeXBlICAgICAgICBAZGVmYXVsdChNUVRUKQ0KICBjb25uZWN0aW9uVHlwZSAgICAgICAgQ29ubmVjdGlvblR5cGUgICAgICBAZGVmYXVsdChBUEkpDQogIHNoYWRvd05hbWUgICAgICAgICAgICBTdHJpbmc/DQogIGNvbW11bmljYXRpb25Qb2xpY3lJZCBTdHJpbmcgICAgICAgICAgICAgIEBkYi5PYmplY3RJZA0KICBhcGlLZXkgICAgICAgICAgICAgICAgU3RyaW5nPw0KICBkZXZpY2VJZCAgICAgICAgICAgICAgU3RyaW5nPyAgICAgICAgICAgICBAdW5pcXVlIEBkYi5PYmplY3RJZA0KICBEZXZpY2UgICAgICAgICAgICAgICAgRGV2aWNlPyAgICAgICAgICAgICBAcmVsYXRpb24oZmllbGRzOiBbZGV2aWNlSWRdLCByZWZlcmVuY2VzOiBbaWRdLCBvbkRlbGV0ZTogQ2FzY2FkZSkNCiAgQ2VydGlmaWNhdGUgICAgICAgICAgIENlcnRpZmljYXRlPw0KICBDb21tdW5pY2F0aW9uUG9saWN5ICAgQ29tbXVuaWNhdGlvblBvbGljeSBAcmVsYXRpb24oZmllbGRzOiBbY29tbXVuaWNhdGlvblBvbGljeUlkXSwgcmVmZXJlbmNlczogW2lkXSkNCiAgY3JlYXRlZEF0ICAgICAgICAgICAgIERhdGVUaW1lICAgICAgICAgICAgQGRlZmF1bHQobm93KCkpDQogIHVwZGF0ZWRBdCAgICAgICAgICAgICBEYXRlVGltZSAgICAgICAgICAgIEB1cGRhdGVkQXQNCn0NCg0KbW9kZWwgQWNjZXNzUG9saWN5IHsNCiAgaWQgICAgICAgICAgICBTdHJpbmcgICBAaWQgQGRlZmF1bHQoYXV0bygpKSBAbWFwKCJfaWQiKSBAZGIuT2JqZWN0SWQNCiAgbmFtZSAgICAgICAgICBTdHJpbmcNCiAgYWNjb3VudHMgICAgICBTdHJpbmdbXSAvLyEgUG9zdGdyZXMgSUQgLSBBY2NvdW50IFRhYmxlDQogIGFjY2Vzc0NvbnRleHQgU3RyaW5nPyAvLyEgUG9zdGdyZXMgSUQgLSBBY2Nlc3NDb250ZXh0IFRhYmxlDQogIGRldmljZUlkICAgICAgU3RyaW5nICAgQGRiLk9iamVjdElkDQogIERldmljZSAgICAgICAgRGV2aWNlICAgQHJlbGF0aW9uKGZpZWxkczogW2RldmljZUlkXSwgcmVmZXJlbmNlczogW2lkXSwgb25EZWxldGU6IENhc2NhZGUpDQogIGNyZWF0ZWRBdCAgICAgRGF0ZVRpbWUgQGRlZmF1bHQobm93KCkpDQogIHVwZGF0ZWRBdCAgICAgRGF0ZVRpbWUgQHVwZGF0ZWRBdA0KfQ0KDQptb2RlbCBQYXJhbWV0ZXIgew0KICBpZCAgICAgICAgICAgICAgU3RyaW5nICAgICAgIEBpZCBAZGVmYXVsdChhdXRvKCkpIEBtYXAoIl9pZCIpIEBkYi5PYmplY3RJZA0KICBuYW1lICAgICAgICAgICAgU3RyaW5nDQogIHZhbHVlICAgICAgICAgICBKc29uDQogIHR5cGUgICAgICAgICAgICBWYXJpYWJsZVR5cGUNCiAgbWVzc2FnaW5nUG9saWN5IFN0cmluZ1tdICAgICBAZGIuT2JqZWN0SWQNCiAgQ29uZmlndXJhdGlvbiAgIFN0cmluZ1tdICAgICBAZGIuT2JqZWN0SWQNCiAgY3JlYXRlZEF0ICAgICAgIERhdGVUaW1lICAgICBAZGVmYXVsdChub3coKSkNCiAgdXBkYXRlZEF0ICAgICAgIERhdGVUaW1lICAgICBAdXBkYXRlZEF0DQp9DQoNCm1vZGVsIFRyYW5zYWN0aW9uIHsNCiAgaWQgICAgICAgICAgICAgICAgU3RyaW5nICAgICAgICAgIEBpZCBAZGVmYXVsdChhdXRvKCkpIEBtYXAoIl9pZCIpIEBkYi5PYmplY3RJZA0KICB0b3BpYyAgICAgICAgICAgICBTdHJpbmcNCiAgUU9TICAgICAgICAgICAgICAgSW50PyAgICAgICAgICAgIEBkZWZhdWx0KDApIC8vVE9ETzogTmVlZHMgdG8gYmUgUmV2aWV3DQogIHBheWxvYWQgICAgICAgICAgIEpzb24/DQogIG1lc3NhZ2luZ1BvbGljeUlkIFN0cmluZyAgICAgICAgICBAZGIuT2JqZWN0SWQNCiAgYWN0aW9uSWQgICAgICAgICAgU3RyaW5nPyAgICAgICAgIEBkYi5PYmplY3RJZA0KICBNZXNzYWdpbmdQb2xpY3kgICBNZXNzYWdpbmdQb2xpY3kgQHJlbGF0aW9uKGZpZWxkczogW21lc3NhZ2luZ1BvbGljeUlkXSwgcmVmZXJlbmNlczogW2lkXSwgb25EZWxldGU6IENhc2NhZGUpDQogIGNyZWF0ZWRBdCAgICAgICAgIERhdGVUaW1lICAgICAgICBAZGVmYXVsdChub3coKSkNCiAgdXBkYXRlZEF0ICAgICAgICAgRGF0ZVRpbWUgICAgICAgIEB1cGRhdGVkQXQNCn0NCg0KbW9kZWwgQWN0aW9uIHsNCiAgaWQgICAgICAgICAgICAgIFN0cmluZyAgICAgICAgIEBpZCBAZGVmYXVsdChhdXRvKCkpIEBtYXAoIl9pZCIpIEBkYi5PYmplY3RJZA0KICBhY3Rpb25UeXBlICAgICAgQWN0aW9uVHlwZSAgICAgQGRlZmF1bHQoU1RBVFVTKSAvL1RPRE86IE5lZWRzIHRvIGJlIFJldmlld2VkDQogIGFjY291bnQgICAgICAgICBTdHJpbmc/IC8vISBQb3N0Z3JlcyBJRCAtIEFjY291bnQgVGFibGUNCiAgdHJhbnNhY3Rpb24gICAgIFN0cmluZ1tdICAgICAgIEBkYi5PYmplY3RJZA0KICBjb25mVHJhbnNhY3Rpb24gU3RyaW5nW10gICAgICAgQGRiLk9iamVjdElkDQogIHN0YXR1cyAgICAgICAgICBCb29sZWFuPw0KICBpc1VzZXJHZW5lcmF0ZWQgQm9vbGVhbj8NCiAgaXNhdXRvbWF0ZWQgICAgIEJvb2xlYW4/DQogIENvbm5lY3Rpb24gICAgICBDb25uZWN0aW9uW10NCiAgTm90aWZpY2F0aW9uICAgIE5vdGlmaWNhdGlvbltdDQogIGNyZWF0ZWRBdCAgICAgICBEYXRlVGltZSAgICAgICBAZGVmYXVsdChub3coKSkNCiAgdXBkYXRlZEF0ICAgICAgIERhdGVUaW1lICAgICAgIEB1cGRhdGVkQXQNCn0NCg0KbW9kZWwgQ2VydGlmaWNhdGUgew0KICBpZCAgICAgICAgICAgICAgICAgU3RyaW5nICAgICAgICAgICAgQGlkIEBkZWZhdWx0KGF1dG8oKSkgQG1hcCgiX2lkIikgQGRiLk9iamVjdElkDQogIGNlcnRpZmljYXRlSWQgICAgICBTdHJpbmc/ICAgICAgICAgICBAdW5pcXVlDQogIGNlcnRpZmljYXRlQVJOICAgICBTdHJpbmc/DQogIGNlcnRpZmljYXRlUEVNICAgICBTdHJpbmc/DQogIHByaXZhdGVLZXkgICAgICAgICBTdHJpbmc/DQogIHB1YmxpY0tleSAgICAgICAgICBTdHJpbmc/DQogIGNvbm5lY3Rpb25Qb2xpY3lJZCBTdHJpbmcgICAgICAgICAgICBAdW5pcXVlIEBkYi5PYmplY3RJZA0KICBDb25uZWN0aW9uUG9saWN5ICAgQ29ubmVjdGlvblBvbGljeT8gQHJlbGF0aW9uKGZpZWxkczogW2Nvbm5lY3Rpb25Qb2xpY3lJZF0sIHJlZmVyZW5jZXM6IFtpZF0sIG9uRGVsZXRlOiBDYXNjYWRlKQ0KICBjcmVhdGVkQXQgICAgICAgICAgRGF0ZVRpbWUgICAgICAgICAgQGRlZmF1bHQobm93KCkpDQogIHVwZGF0ZWRBdCAgICAgICAgICBEYXRlVGltZSAgICAgICAgICBAdXBkYXRlZEF0DQp9DQoNCm1vZGVsIENvbm5lY3Rpb24gew0KICBpZCAgICAgICAgICAgICAgIFN0cmluZyAgICBAaWQgQGRlZmF1bHQoYXV0bygpKSBAbWFwKCJfaWQiKSBAZGIuT2JqZWN0SWQNCiAgYXNzZXQgICAgICAgICAgICBTdHJpbmcgICAgQGRiLk9iamVjdElkDQogIGNvbm5lY3Rpb25TdHJpbmcgU3RyaW5nDQogIGluaXRpYXRpb25UaW1lICAgRGF0ZVRpbWU/DQogIGJvb3RBY3Rpb24gICAgICAgU3RyaW5nPyAgIEBkYi5PYmplY3RJZA0KICBkZXZpY2VJZCAgICAgICAgIFN0cmluZyAgICBAZGIuT2JqZWN0SWQNCiAgRGV2aWNlICAgICAgICAgICBEZXZpY2UgICAgQHJlbGF0aW9uKGZpZWxkczogW2RldmljZUlkXSwgcmVmZXJlbmNlczogW2lkXSwgb25EZWxldGU6IENhc2NhZGUpDQogIEFjdGlvbiAgICAgICAgICAgQWN0aW9uPyAgIEByZWxhdGlvbihmaWVsZHM6IFtib290QWN0aW9uXSwgcmVmZXJlbmNlczogW2lkXSkNCiAgY3JlYXRlZEF0ICAgICAgICBEYXRlVGltZSAgQGRlZmF1bHQobm93KCkpDQogIHVwZGF0ZWRBdCAgICAgICAgRGF0ZVRpbWUgIEB1cGRhdGVkQXQNCn0NCg0KbW9kZWwgQ29tbXVuaWNhdGlvblBvbGljeSB7DQogIGlkICAgICAgIFN0cmluZyAgICAgICBAaWQgQGRlZmF1bHQoYXV0bygpKSBAbWFwKCJfaWQiKSBAZGIuT2JqZWN0SWQNCiAgbmFtZSAgICAgU3RyaW5nICAgICAgIEB1bmlxdWUNCiAgdmVyc2lvbiAgRmxvYXQ/DQogIHByb3RvY29sIFByb3RvY29sVHlwZSBAZGVmYXVsdChNUVRUKQ0KICBCb290TWVzc2FnZSAgICAgICAgICAgTWVzc2FnaW5nUG9saWN5W10gICBAcmVsYXRpb24oIkJvb3RNZXNzYWdlIikNCiAgU3RhdHVzVmFsaWRhdGVNZXNzYWdlIE1lc3NhZ2luZ1BvbGljeVtdICAgQHJlbGF0aW9uKCJTdGF0dXNWYWxpZGF0ZU1lc3NhZ2UiKQ0KICBUZXJtaW5hdGVNZXNzYWdlICAgICAgTWVzc2FnaW5nUG9saWN5W10gICBAcmVsYXRpb24oIlRlcm1pbmF0ZU1lc3NhZ2UiKQ0KICBDdXN0b21NZXNzYWdlICAgICAgICAgTWVzc2FnaW5nUG9saWN5W10gICBAcmVsYXRpb24oIkN1c3RvbU1lc3NhZ2UiKQ0KICBDb25uZWN0aW9uUG9saWN5ICAgICAgQ29ubmVjdGlvblBvbGljeVtdDQogIEl0ZW0gICAgICAgICAgICAgICAgICBJdGVtW10NCiAgY3JlYXRlZEF0ICAgICAgICAgICAgIERhdGVUaW1lICAgICAgICAgICBAZGVmYXVsdChub3coKSkNCiAgdXBkYXRlZEF0ICAgICAgICAgICAgIERhdGVUaW1lICAgICAgICAgICBAdXBkYXRlZEF0DQp9DQoNCm1vZGVsIE1lc3NhZ2luZ1BvbGljeSB7DQogIGlkICAgICAgICAgICAgICAgICAgICBTdHJpbmcgICAgICAgICAgICAgICBAaWQgQGRlZmF1bHQoYXV0bygpKSBAbWFwKCJfaWQiKSBAZGIuT2JqZWN0SWQNCiAgcGFyYW1ldGVyICAgICAgICAgICAgIFN0cmluZ1tdICAgICAgICAgICAgIEBkYi5PYmplY3RJZA0KICB0b3BpYyAgICAgICAgICAgICAgICAgU3RyaW5nDQogIFFPUyAgICAgICAgICAgICAgICAgICBJbnQgICAgICAgICAgICAgICAgICBAZGVmYXVsdCgwKSAvL1RPRE86IE5lZWRzIHRvIGJlIHJldmlld2VkIA0KICByZXRhaW4gICAgICAgICAgICAgICAgQm9vbGVhbj8NCiAgbWVzc2FnZUV4cGlyeSAgICAgICAgIEludD8NCiAgY29ycmVsYXRpb25EYXRhICAgICAgIFN0cmluZz8NCiAgcGF5bG9hZEZvcm1hdCAgICAgICAgIFN0cmluZ1tdDQogIGNvbmZQYXlsb2FkRm9ybWF0ICAgICBTdHJpbmdbXQ0KICBmcmVxdWVuY3kgICAgICAgICAgICAgSW50Pw0KICBpc0xvZ2dlZE1lc3NhZ2UgICAgICAgQm9vbGVhbiAgICAgICAgICAgICAgQGRlZmF1bHQodHJ1ZSkNCiAgbWVzc2FnZVR5cGUgICAgICAgICAgIE1lc3NhZ2VUeXBlICAgICAgICAgIEBkZWZhdWx0KFNUQVRVUykNCiAgY29tbWFuZFR5cGUgICAgICAgICAgIENvbW1hbmRUeXBlICAgICAgICAgIEBkZWZhdWx0KFBVQkxJU0gpDQogIGJvb3RNZXNzYWdlICAgICAgICAgICBTdHJpbmc/ICAgICAgICAgICAgICBAZGIuT2JqZWN0SWQNCiAgc3RhdHVzVmFsaWRhdGVNZXNzYWdlIFN0cmluZz8gICAgICAgICAgICAgIEBkYi5PYmplY3RJZA0KICB0ZXJtaW5hdGVNZXNzYWdlICAgICAgU3RyaW5nPyAgICAgICAgICAgICAgQGRiLk9iamVjdElkDQogIGN1c3RvbU1lc3NhZ2UgICAgICAgICBTdHJpbmc/ICAgICAgICAgICAgICBAZGIuT2JqZWN0SWQNCiAgQm9vdE1lc3NhZ2UgICAgICAgICAgIENvbW11bmljYXRpb25Qb2xpY3k/IEByZWxhdGlvbigiQm9vdE1lc3NhZ2UiLCBmaWVsZHM6IFtib290TWVzc2FnZV0sIHJlZmVyZW5jZXM6IFtpZF0pDQogIFN0YXR1c1ZhbGlkYXRlTWVzc2FnZSBDb21tdW5pY2F0aW9uUG9saWN5PyBAcmVsYXRpb24oIlN0YXR1c1ZhbGlkYXRlTWVzc2FnZSIsIGZpZWxkczogW3N0YXR1c1ZhbGlkYXRlTWVzc2FnZV0sIHJlZmVyZW5jZXM6IFtpZF0pDQogIFRlcm1pbmF0ZU1lc3NhZ2UgICAgICBDb21tdW5pY2F0aW9uUG9saWN5PyBAcmVsYXRpb24oIlRlcm1pbmF0ZU1lc3NhZ2UiLCBmaWVsZHM6IFt0ZXJtaW5hdGVNZXNzYWdlXSwgcmVmZXJlbmNlczogW2lkXSkNCiAgQ3VzdG9tTWVzc2FnZSAgICAgICAgIENvbW11bmljYXRpb25Qb2xpY3k/IEByZWxhdGlvbigiQ3VzdG9tTWVzc2FnZSIsIGZpZWxkczogW2N1c3RvbU1lc3NhZ2VdLCByZWZlcmVuY2VzOiBbaWRdKQ0KICBUcmFuc2FjdGlvbiAgICAgICAgICAgVHJhbnNhY3Rpb25bXQ0KICBjcmVhdGVkQXQgICAgICAgICAgICAgRGF0ZVRpbWUgICAgICAgICAgICAgQGRlZmF1bHQobm93KCkpDQogIHVwZGF0ZWRBdCAgICAgICAgICAgICBEYXRlVGltZSAgICAgICAgICAgICBAdXBkYXRlZEF0DQp9DQoNCm1vZGVsIE5vdGlmaWNhdGlvbiB7DQogIGlkICAgICAgICAgICAgICAgU3RyaW5nICAgICAgICAgICBAaWQgQGRlZmF1bHQoYXV0bygpKSBAbWFwKCJfaWQiKSBAZGIuT2JqZWN0SWQNCiAgbWVzc2FnZSAgICAgICAgICBTdHJpbmcNCiAgcmVjZWlwaWVudElkICAgICBTdHJpbmcNCiAgbm90aWZpY2F0aW9uVHlwZSBOb3RpZmljYXRpb25UeXBlIEBkZWZhdWx0KExPRykNCiAgYXBwbGljYXRpb25JZCAgICBBcHBsaWNhdGlvbklkICAgIEBkZWZhdWx0KEZVUykNCiAgY29udGV4dEFjdGlvbiAgICBTdHJpbmc/ICAgICAgICAgIEBkYi5PYmplY3RJZA0KICBxdWV1ZVdlaWdodCAgICAgIEZsb2F0Pw0KICBBY3Rpb24gICAgICAgICAgIEFjdGlvbj8gICAgICAgICAgQHJlbGF0aW9uKGZpZWxkczogW2NvbnRleHRBY3Rpb25dLCByZWZlcmVuY2VzOiBbaWRdKQ0KICBSZWNpZXB0ICAgICAgICAgIFJlY2llcHRbXQ0KICBjcmVhdGVkQXQgICAgICAgIERhdGVUaW1lICAgICAgICAgQGRlZmF1bHQobm93KCkpDQogIHVwZGF0ZWRBdCAgICAgICAgRGF0ZVRpbWUgICAgICAgICBAdXBkYXRlZEF0DQp9DQoNCm1vZGVsIFJlY2llcHQgew0KICBpZCAgICAgICAgICAgICBTdHJpbmcgICAgICAgQGlkIEBkZWZhdWx0KGF1dG8oKSkgQG1hcCgiX2lkIikgQGRiLk9iamVjdElkDQogIG5vdGlmaWNhdGlvbklkIFN0cmluZyAgICAgICBAZGIuT2JqZWN0SWQNCiAgcmVjZWlwaWVudElkICAgU3RyaW5nPw0KICBOb3RpZmljYXRpb24gICBOb3RpZmljYXRpb24gQHJlbGF0aW9uKGZpZWxkczogW25vdGlmaWNhdGlvbklkXSwgcmVmZXJlbmNlczogW2lkXSkNCiAgY3JlYXRlZEF0ICAgICAgRGF0ZVRpbWUgICAgIEBkZWZhdWx0KG5vdygpKQ0KICB1cGRhdGVkQXQgICAgICBEYXRlVGltZSAgICAgQHVwZGF0ZWRBdA0KfQ0KDQptb2RlbCBTaWxob3VldHRlIHsNCiAgaWQgICAgICAgICAgICBTdHJpbmcgICBAaWQgQGRlZmF1bHQoYXV0bygpKSBAbWFwKCJfaWQiKSBAZGIuT2JqZWN0SWQNCiAgb3V0bGluZSAgICAgICBGbG9hdD8NCiAgc2hhZG93ICAgICAgICBKc29uPw0KICB2aWV3TG9nSWQgICAgIFN0cmluZyAgIEB1bmlxdWUNCiAgYWN0aXZpdHlMb2dJZCBTdHJpbmcgICBAdW5pcXVlDQogIGNyZWF0ZWRBdCAgICAgRGF0ZVRpbWUgQGRlZmF1bHQobm93KCkpDQogIHVwZGF0ZWRBdCAgICAgRGF0ZVRpbWUgQHVwZGF0ZWRBdA0KfQ0KDQptb2RlbCBBY3Rpdml0eUxvZyB7DQogIGlkICAgICAgICAgICAgICAgICAgU3RyaW5nICAgICAgICAgICBAaWQgQGRlZmF1bHQoYXV0bygpKSBAbWFwKCJfaWQiKSBAZGIuT2JqZWN0SWQNCiAgSGlzdG9yaWNBY3Rpdml0eUxvZyBJbnRlcmFjdGlvbkxvZ1tdIEByZWxhdGlvbigiaGlzdG9yaWNBY3Rpdml0eUxvZyIpDQogIFNlc3Npb25BY3Rpdml0eUxvZyAgSW50ZXJhY3Rpb25Mb2dbXSBAcmVsYXRpb24oInNlc3Npb25BY3Rpdml0eUxvZyIpDQogIEhpZ2hsaWdodGVkQWN0aXZpdHkgSW50ZXJhY3Rpb25Mb2dbXSBAcmVsYXRpb24oImhpZ2hsaWdodGVkQWN0aXZpdHlMb2ciKQ0KICBjcmVhdGVkQXQgICAgICAgICAgIERhdGVUaW1lICAgICAgICAgQGRlZmF1bHQobm93KCkpDQogIHVwZGF0ZWRBdCAgICAgICAgICAgRGF0ZVRpbWUgICAgICAgICBAdXBkYXRlZEF0DQp9DQoNCm1vZGVsIFZpZXdMb2cgew0KICBpZCAgICAgICAgICAgICAgU3RyaW5nICAgICAgICAgICBAaWQgQGRlZmF1bHQoYXV0bygpKSBAbWFwKCJfaWQiKSBAZGIuT2JqZWN0SWQNCiAgSGlzdG9yaWNWaWV3TG9nIEludGVyYWN0aW9uTG9nW10gQHJlbGF0aW9uKCJoaXN0b3JpY1ZpZXdMb2ciKQ0KICBTZXNzaW9uVmlld0xvZyAgSW50ZXJhY3Rpb25Mb2dbXSBAcmVsYXRpb24oInNlc3Npb25WaWV3TG9nIikNCiAgSGlnaGxpZ2h0ZWRWaWV3IEludGVyYWN0aW9uTG9nW10gQHJlbGF0aW9uKCJoaWdobGlnaHRlZFZpZXdMb2ciKQ0KICBjcmVhdGVkQXQgICAgICAgRGF0ZVRpbWUgICAgICAgICBAZGVmYXVsdChub3coKSkNCiAgdXBkYXRlZEF0ICAgICAgIERhdGVUaW1lICAgICAgICAgQHVwZGF0ZWRBdA0KfQ0KDQptb2RlbCBJbnRlcmFjdGlvbkxvZyB7DQogIGlkICAgICAgICAgICAgICAgICAgICAgICBTdHJpbmcgICAgICAgQGlkIEBkZWZhdWx0KGF1dG8oKSkgQG1hcCgiX2lkIikgQGRiLk9iamVjdElkDQogIGxvZyAgICAgICAgICAgICAgICAgICAgICBKc29uPw0KICBpcEFkZHJlc3MgICAgICAgICAgICAgICAgU3RyaW5nPw0KICBkZXZpY2VJZCAgICAgICAgICAgICAgICAgU3RyaW5nICAgICAgIEBkYi5PYmplY3RJZA0KICBvcyAgICAgICAgICAgICAgICAgICAgICAgU3RyaW5nPw0KICBtZXRhZGF0YSAgICAgICAgICAgICAgICAgSnNvbj8NCiAgZnJvbURhdGUgICAgICAgICAgICAgICAgIERhdGVUaW1lPw0KICB0b0RhdGUgICAgICAgICAgICAgICAgICAgRGF0ZVRpbWU/DQogIEhpc3RvcmljVmlld0xvZyAgICAgICAgICBWaWV3TG9nPyAgICAgQHJlbGF0aW9uKCJoaXN0b3JpY1ZpZXdMb2ciLCBmaWVsZHM6IFtoaXN0b3JpY1ZpZXdMb2dJZF0sIHJlZmVyZW5jZXM6IFtpZF0pDQogIGhpc3RvcmljVmlld0xvZ0lkICAgICAgICBTdHJpbmc/ICAgICAgQGRiLk9iamVjdElkDQogIFNlc3Npb25WaWV3TG9nICAgICAgICAgICBWaWV3TG9nPyAgICAgQHJlbGF0aW9uKCJzZXNzaW9uVmlld0xvZyIsIGZpZWxkczogW3Nlc3Npb25WaWV3TG9nSWRdLCByZWZlcmVuY2VzOiBbaWRdKQ0KICBzZXNzaW9uVmlld0xvZ0lkICAgICAgICAgU3RyaW5nPyAgICAgIEBkYi5PYmplY3RJZA0KICBIaWdobGlnaHRlZFZpZXdMb2cgICAgICAgVmlld0xvZz8gICAgIEByZWxhdGlvbigiaGlnaGxpZ2h0ZWRWaWV3TG9nIiwgZmllbGRzOiBbaGlnaGxpZ2h0ZWRWaWV3TG9nSWRdLCByZWZlcmVuY2VzOiBbaWRdKQ0KICBoaWdobGlnaHRlZFZpZXdMb2dJZCAgICAgU3RyaW5nPyAgICAgIEBkYi5PYmplY3RJZA0KICBIaXN0b3JpY0FjdGl2aXR5TG9nICAgICAgQWN0aXZpdHlMb2c/IEByZWxhdGlvbigiaGlzdG9yaWNBY3Rpdml0eUxvZyIsIGZpZWxkczogW2hpc3RvcmljQWN0aXZpdHlMb2dJZF0sIHJlZmVyZW5jZXM6IFtpZF0pDQogIGhpc3RvcmljQWN0aXZpdHlMb2dJZCAgICBTdHJpbmc/ICAgICAgQGRiLk9iamVjdElkDQogIFNlc3Npb25BY3Rpdml0eUxvZyAgICAgICBBY3Rpdml0eUxvZz8gQHJlbGF0aW9uKCJzZXNzaW9uQWN0aXZpdHlMb2ciLCBmaWVsZHM6IFtzZXNzaW9uQWN0aXZpdHlMb2dJZF0sIHJlZmVyZW5jZXM6IFtpZF0pDQogIHNlc3Npb25BY3Rpdml0eUxvZ0lkICAgICBTdHJpbmc/ICAgICAgQGRiLk9iamVjdElkDQogIEhpZ2hsaWdodGVkQWN0aXZpdHlMb2cgICBBY3Rpdml0eUxvZz8gQHJlbGF0aW9uKCJoaWdobGlnaHRlZEFjdGl2aXR5TG9nIiwgZmllbGRzOiBbaGlnaGxpZ2h0ZWRBY3Rpdml0eUxvZ0lkXSwgcmVmZXJlbmNlczogW2lkXSkNCiAgaGlnaGxpZ2h0ZWRBY3Rpdml0eUxvZ0lkIFN0cmluZz8gICAgICBAZGIuT2JqZWN0SWQNCiAgRGV2aWNlICAgICAgICAgICAgICAgICAgIERldmljZSAgICAgICBAcmVsYXRpb24oZmllbGRzOiBbZGV2aWNlSWRdLCByZWZlcmVuY2VzOiBbaWRdKQ0KICBjcmVhdGVkQXQgICAgICAgICAgICAgICAgRGF0ZVRpbWUgICAgIEBkZWZhdWx0KG5vdygpKQ0KICB1cGRhdGVkQXQgICAgICAgICAgICAgICAgRGF0ZVRpbWUgICAgIEB1cGRhdGVkQXQNCn0NCg0KbW9kZWwgUHJpY2luZ1BvbGljeSB7DQogIGlkICAgICAgICBTdHJpbmcgICAgICAgQGlkIEBkZWZhdWx0KGF1dG8oKSkgQG1hcCgiX2lkIikgQGRiLk9iamVjdElkDQogIGFtb3VudCAgICBJbnQgICAgICAgICAgQGRlZmF1bHQoMTApDQogIGN1cnJlbmN5ICBDdXJyZW5jeVR5cGUgQGRlZmF1bHQoSU5SKQ0KICBEZXZpY2UgICAgRGV2aWNlW10NCiAgY3JlYXRlZEF0IERhdGVUaW1lICAgICBAZGVmYXVsdChub3coKSkNCiAgdXBkYXRlZEF0IERhdGVUaW1lICAgICBAdXBkYXRlZEF0DQp9DQo=",
  "inlineSchemaHash": "8e25a22d72cd2e7d9f83c9b3b5d2d38a8e72a9c6118d9d780eecf69fcdeaf6d1"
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

config.runtimeDataModel = JSON.parse("{\"models\":{\"Item\":{\"dbName\":null,\"fields\":[{\"name\":\"id\",\"dbName\":\"_id\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":true,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"String\",\"default\":{\"name\":\"auto\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"name\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"image\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"vendor\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"itemCode\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"itemTypeId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"metadata\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Json\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"configuration\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":true,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"communicationPolicyId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"firmware\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"description\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"tags\",\"kind\":\"scalar\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"isDeleted\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"Boolean\",\"default\":false,\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"Device\",\"kind\":\"object\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Device\",\"relationName\":\"DeviceToItem\",\"relationFromFields\":[],\"relationToFields\":[],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"ItemType\",\"kind\":\"object\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"ItemType\",\"relationName\":\"ItemToItemType\",\"relationFromFields\":[\"itemTypeId\"],\"relationToFields\":[\"id\"],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"Configuration\",\"kind\":\"object\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Configuration\",\"relationName\":\"ConfigurationToItem\",\"relationFromFields\":[\"configuration\"],\"relationToFields\":[\"id\"],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"CommunicationPolicy\",\"kind\":\"object\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"CommunicationPolicy\",\"relationName\":\"CommunicationPolicyToItem\",\"relationFromFields\":[\"communicationPolicyId\"],\"relationToFields\":[\"id\"],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"createdAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"DateTime\",\"default\":{\"name\":\"now\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"updatedAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"DateTime\",\"isGenerated\":false,\"isUpdatedAt\":true}],\"primaryKey\":null,\"uniqueFields\":[[\"id\",\"configuration\",\"communicationPolicyId\"],[\"name\",\"vendor\"]],\"uniqueIndexes\":[{\"name\":null,\"fields\":[\"id\",\"configuration\",\"communicationPolicyId\"]},{\"name\":null,\"fields\":[\"name\",\"vendor\"]}],\"isGenerated\":false},\"ItemType\":{\"dbName\":null,\"fields\":[{\"name\":\"id\",\"dbName\":\"_id\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":true,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"String\",\"default\":{\"name\":\"auto\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"name\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":true,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"vendorId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"description\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"attribute\",\"kind\":\"scalar\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"Item\",\"kind\":\"object\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Item\",\"relationName\":\"ItemToItemType\",\"relationFromFields\":[],\"relationToFields\":[],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"createdAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"DateTime\",\"default\":{\"name\":\"now\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"updatedAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"DateTime\",\"isGenerated\":false,\"isUpdatedAt\":true}],\"primaryKey\":null,\"uniqueFields\":[[\"name\",\"vendorId\"]],\"uniqueIndexes\":[{\"name\":null,\"fields\":[\"name\",\"vendorId\"]}],\"isGenerated\":false},\"Configuration\":{\"dbName\":null,\"fields\":[{\"name\":\"id\",\"dbName\":\"_id\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":true,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"String\",\"default\":{\"name\":\"auto\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"field\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Json\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"parameter\",\"kind\":\"scalar\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"Item\",\"kind\":\"object\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Item\",\"relationName\":\"ConfigurationToItem\",\"relationFromFields\":[],\"relationToFields\":[],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"Asset\",\"kind\":\"object\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Asset\",\"relationName\":\"AssetToConfiguration\",\"relationFromFields\":[],\"relationToFields\":[],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"createdAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"DateTime\",\"default\":{\"name\":\"now\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"updatedAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"DateTime\",\"isGenerated\":false,\"isUpdatedAt\":true}],\"primaryKey\":null,\"uniqueFields\":[],\"uniqueIndexes\":[],\"isGenerated\":false},\"Device\":{\"dbName\":null,\"fields\":[{\"name\":\"id\",\"dbName\":\"_id\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":true,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"String\",\"default\":{\"name\":\"auto\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"deviceName\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"itemId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"projectId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"deviceStatus\",\"kind\":\"enum\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"DeviceStatus\",\"default\":\"INACTIVE\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"pricingPolicy\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"metadata\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Json\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"configuration\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"communicationPolicyId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"Item\",\"kind\":\"object\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Item\",\"relationName\":\"DeviceToItem\",\"relationFromFields\":[\"itemId\",\"configuration\",\"communicationPolicyId\"],\"relationToFields\":[\"id\",\"configuration\",\"communicationPolicyId\"],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"Asset\",\"kind\":\"object\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Asset\",\"relationName\":\"AssetToDevice\",\"relationFromFields\":[],\"relationToFields\":[],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"isDeleted\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"Boolean\",\"default\":false,\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"ConnectionPolicy\",\"kind\":\"object\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"ConnectionPolicy\",\"relationName\":\"ConnectionPolicyToDevice\",\"relationFromFields\":[],\"relationToFields\":[],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"ConnectionHistory\",\"kind\":\"object\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Connection\",\"relationName\":\"ConnectionToDevice\",\"relationFromFields\":[],\"relationToFields\":[],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"AccessPolicy\",\"kind\":\"object\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"AccessPolicy\",\"relationName\":\"AccessPolicyToDevice\",\"relationFromFields\":[],\"relationToFields\":[],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"PricingPolicy\",\"kind\":\"object\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"PricingPolicy\",\"relationName\":\"DeviceToPricingPolicy\",\"relationFromFields\":[\"pricingPolicy\"],\"relationToFields\":[\"id\"],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"InteractionLog\",\"kind\":\"object\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"InteractionLog\",\"relationName\":\"DeviceToInteractionLog\",\"relationFromFields\":[],\"relationToFields\":[],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"createdAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"DateTime\",\"default\":{\"name\":\"now\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"updatedAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"DateTime\",\"isGenerated\":false,\"isUpdatedAt\":true},{\"name\":\"serialNumber\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"location\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false}],\"primaryKey\":null,\"uniqueFields\":[[\"deviceName\",\"serialNumber\"]],\"uniqueIndexes\":[{\"name\":null,\"fields\":[\"deviceName\",\"serialNumber\"]}],\"isGenerated\":false},\"Asset\":{\"dbName\":null,\"fields\":[{\"name\":\"id\",\"dbName\":\"_id\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":true,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"String\",\"default\":{\"name\":\"auto\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"activeAction\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"actionHistory\",\"kind\":\"scalar\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"assetState\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"configuration\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"isDeleted\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"Boolean\",\"default\":false,\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"deviceId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"Configuration\",\"kind\":\"object\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Configuration\",\"relationName\":\"AssetToConfiguration\",\"relationFromFields\":[\"configuration\"],\"relationToFields\":[\"id\"],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"Device\",\"kind\":\"object\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Device\",\"relationName\":\"AssetToDevice\",\"relationFromFields\":[\"deviceId\"],\"relationToFields\":[\"id\"],\"relationOnDelete\":\"Cascade\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"createdAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"DateTime\",\"default\":{\"name\":\"now\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"updatedAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"DateTime\",\"isGenerated\":false,\"isUpdatedAt\":true}],\"primaryKey\":null,\"uniqueFields\":[],\"uniqueIndexes\":[],\"isGenerated\":false},\"ConnectionPolicy\":{\"dbName\":null,\"fields\":[{\"name\":\"id\",\"dbName\":\"_id\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":true,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"String\",\"default\":{\"name\":\"auto\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"connectionString\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"protocol\",\"kind\":\"enum\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"ProtocolType\",\"default\":\"MQTT\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"connectionType\",\"kind\":\"enum\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"ConnectionType\",\"default\":\"API\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"shadowName\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"communicationPolicyId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"apiKey\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"deviceId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":true,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"Device\",\"kind\":\"object\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Device\",\"relationName\":\"ConnectionPolicyToDevice\",\"relationFromFields\":[\"deviceId\"],\"relationToFields\":[\"id\"],\"relationOnDelete\":\"Cascade\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"Certificate\",\"kind\":\"object\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Certificate\",\"relationName\":\"CertificateToConnectionPolicy\",\"relationFromFields\":[],\"relationToFields\":[],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"CommunicationPolicy\",\"kind\":\"object\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"CommunicationPolicy\",\"relationName\":\"CommunicationPolicyToConnectionPolicy\",\"relationFromFields\":[\"communicationPolicyId\"],\"relationToFields\":[\"id\"],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"createdAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"DateTime\",\"default\":{\"name\":\"now\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"updatedAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"DateTime\",\"isGenerated\":false,\"isUpdatedAt\":true}],\"primaryKey\":null,\"uniqueFields\":[],\"uniqueIndexes\":[],\"isGenerated\":false},\"AccessPolicy\":{\"dbName\":null,\"fields\":[{\"name\":\"id\",\"dbName\":\"_id\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":true,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"String\",\"default\":{\"name\":\"auto\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"name\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"accounts\",\"kind\":\"scalar\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"accessContext\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"deviceId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"Device\",\"kind\":\"object\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Device\",\"relationName\":\"AccessPolicyToDevice\",\"relationFromFields\":[\"deviceId\"],\"relationToFields\":[\"id\"],\"relationOnDelete\":\"Cascade\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"createdAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"DateTime\",\"default\":{\"name\":\"now\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"updatedAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"DateTime\",\"isGenerated\":false,\"isUpdatedAt\":true}],\"primaryKey\":null,\"uniqueFields\":[],\"uniqueIndexes\":[],\"isGenerated\":false},\"Parameter\":{\"dbName\":null,\"fields\":[{\"name\":\"id\",\"dbName\":\"_id\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":true,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"String\",\"default\":{\"name\":\"auto\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"name\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"value\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Json\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"type\",\"kind\":\"enum\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"VariableType\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"messagingPolicy\",\"kind\":\"scalar\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"Configuration\",\"kind\":\"scalar\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"createdAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"DateTime\",\"default\":{\"name\":\"now\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"updatedAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"DateTime\",\"isGenerated\":false,\"isUpdatedAt\":true}],\"primaryKey\":null,\"uniqueFields\":[],\"uniqueIndexes\":[],\"isGenerated\":false},\"Transaction\":{\"dbName\":null,\"fields\":[{\"name\":\"id\",\"dbName\":\"_id\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":true,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"String\",\"default\":{\"name\":\"auto\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"topic\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"QOS\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"Int\",\"default\":0,\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"payload\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Json\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"messagingPolicyId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"actionId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"MessagingPolicy\",\"kind\":\"object\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"MessagingPolicy\",\"relationName\":\"MessagingPolicyToTransaction\",\"relationFromFields\":[\"messagingPolicyId\"],\"relationToFields\":[\"id\"],\"relationOnDelete\":\"Cascade\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"createdAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"DateTime\",\"default\":{\"name\":\"now\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"updatedAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"DateTime\",\"isGenerated\":false,\"isUpdatedAt\":true}],\"primaryKey\":null,\"uniqueFields\":[],\"uniqueIndexes\":[],\"isGenerated\":false},\"Action\":{\"dbName\":null,\"fields\":[{\"name\":\"id\",\"dbName\":\"_id\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":true,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"String\",\"default\":{\"name\":\"auto\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"actionType\",\"kind\":\"enum\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"ActionType\",\"default\":\"STATUS\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"account\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"transaction\",\"kind\":\"scalar\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"confTransaction\",\"kind\":\"scalar\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"status\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Boolean\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"isUserGenerated\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Boolean\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"isautomated\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Boolean\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"Connection\",\"kind\":\"object\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Connection\",\"relationName\":\"ActionToConnection\",\"relationFromFields\":[],\"relationToFields\":[],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"Notification\",\"kind\":\"object\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Notification\",\"relationName\":\"ActionToNotification\",\"relationFromFields\":[],\"relationToFields\":[],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"createdAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"DateTime\",\"default\":{\"name\":\"now\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"updatedAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"DateTime\",\"isGenerated\":false,\"isUpdatedAt\":true}],\"primaryKey\":null,\"uniqueFields\":[],\"uniqueIndexes\":[],\"isGenerated\":false},\"Certificate\":{\"dbName\":null,\"fields\":[{\"name\":\"id\",\"dbName\":\"_id\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":true,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"String\",\"default\":{\"name\":\"auto\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"certificateId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":true,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"certificateARN\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"certificatePEM\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"privateKey\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"publicKey\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"connectionPolicyId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":true,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"ConnectionPolicy\",\"kind\":\"object\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"ConnectionPolicy\",\"relationName\":\"CertificateToConnectionPolicy\",\"relationFromFields\":[\"connectionPolicyId\"],\"relationToFields\":[\"id\"],\"relationOnDelete\":\"Cascade\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"createdAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"DateTime\",\"default\":{\"name\":\"now\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"updatedAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"DateTime\",\"isGenerated\":false,\"isUpdatedAt\":true}],\"primaryKey\":null,\"uniqueFields\":[],\"uniqueIndexes\":[],\"isGenerated\":false},\"Connection\":{\"dbName\":null,\"fields\":[{\"name\":\"id\",\"dbName\":\"_id\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":true,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"String\",\"default\":{\"name\":\"auto\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"asset\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"connectionString\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"initiationTime\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"DateTime\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"bootAction\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"deviceId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"Device\",\"kind\":\"object\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Device\",\"relationName\":\"ConnectionToDevice\",\"relationFromFields\":[\"deviceId\"],\"relationToFields\":[\"id\"],\"relationOnDelete\":\"Cascade\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"Action\",\"kind\":\"object\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Action\",\"relationName\":\"ActionToConnection\",\"relationFromFields\":[\"bootAction\"],\"relationToFields\":[\"id\"],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"createdAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"DateTime\",\"default\":{\"name\":\"now\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"updatedAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"DateTime\",\"isGenerated\":false,\"isUpdatedAt\":true}],\"primaryKey\":null,\"uniqueFields\":[],\"uniqueIndexes\":[],\"isGenerated\":false},\"CommunicationPolicy\":{\"dbName\":null,\"fields\":[{\"name\":\"id\",\"dbName\":\"_id\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":true,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"String\",\"default\":{\"name\":\"auto\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"name\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":true,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"version\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Float\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"protocol\",\"kind\":\"enum\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"ProtocolType\",\"default\":\"MQTT\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"BootMessage\",\"kind\":\"object\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"MessagingPolicy\",\"relationName\":\"BootMessage\",\"relationFromFields\":[],\"relationToFields\":[],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"StatusValidateMessage\",\"kind\":\"object\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"MessagingPolicy\",\"relationName\":\"StatusValidateMessage\",\"relationFromFields\":[],\"relationToFields\":[],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"TerminateMessage\",\"kind\":\"object\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"MessagingPolicy\",\"relationName\":\"TerminateMessage\",\"relationFromFields\":[],\"relationToFields\":[],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"CustomMessage\",\"kind\":\"object\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"MessagingPolicy\",\"relationName\":\"CustomMessage\",\"relationFromFields\":[],\"relationToFields\":[],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"ConnectionPolicy\",\"kind\":\"object\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"ConnectionPolicy\",\"relationName\":\"CommunicationPolicyToConnectionPolicy\",\"relationFromFields\":[],\"relationToFields\":[],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"Item\",\"kind\":\"object\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Item\",\"relationName\":\"CommunicationPolicyToItem\",\"relationFromFields\":[],\"relationToFields\":[],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"createdAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"DateTime\",\"default\":{\"name\":\"now\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"updatedAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"DateTime\",\"isGenerated\":false,\"isUpdatedAt\":true}],\"primaryKey\":null,\"uniqueFields\":[],\"uniqueIndexes\":[],\"isGenerated\":false},\"MessagingPolicy\":{\"dbName\":null,\"fields\":[{\"name\":\"id\",\"dbName\":\"_id\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":true,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"String\",\"default\":{\"name\":\"auto\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"parameter\",\"kind\":\"scalar\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"topic\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"QOS\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"Int\",\"default\":0,\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"retain\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Boolean\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"messageExpiry\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Int\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"correlationData\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"payloadFormat\",\"kind\":\"scalar\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"confPayloadFormat\",\"kind\":\"scalar\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"frequency\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Int\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"isLoggedMessage\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"Boolean\",\"default\":true,\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"messageType\",\"kind\":\"enum\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"MessageType\",\"default\":\"STATUS\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"commandType\",\"kind\":\"enum\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"CommandType\",\"default\":\"PUBLISH\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"bootMessage\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"statusValidateMessage\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"terminateMessage\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"customMessage\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"BootMessage\",\"kind\":\"object\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"CommunicationPolicy\",\"relationName\":\"BootMessage\",\"relationFromFields\":[\"bootMessage\"],\"relationToFields\":[\"id\"],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"StatusValidateMessage\",\"kind\":\"object\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"CommunicationPolicy\",\"relationName\":\"StatusValidateMessage\",\"relationFromFields\":[\"statusValidateMessage\"],\"relationToFields\":[\"id\"],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"TerminateMessage\",\"kind\":\"object\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"CommunicationPolicy\",\"relationName\":\"TerminateMessage\",\"relationFromFields\":[\"terminateMessage\"],\"relationToFields\":[\"id\"],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"CustomMessage\",\"kind\":\"object\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"CommunicationPolicy\",\"relationName\":\"CustomMessage\",\"relationFromFields\":[\"customMessage\"],\"relationToFields\":[\"id\"],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"Transaction\",\"kind\":\"object\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Transaction\",\"relationName\":\"MessagingPolicyToTransaction\",\"relationFromFields\":[],\"relationToFields\":[],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"createdAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"DateTime\",\"default\":{\"name\":\"now\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"updatedAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"DateTime\",\"isGenerated\":false,\"isUpdatedAt\":true}],\"primaryKey\":null,\"uniqueFields\":[],\"uniqueIndexes\":[],\"isGenerated\":false},\"Notification\":{\"dbName\":null,\"fields\":[{\"name\":\"id\",\"dbName\":\"_id\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":true,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"String\",\"default\":{\"name\":\"auto\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"message\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"receipientId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"notificationType\",\"kind\":\"enum\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"NotificationType\",\"default\":\"LOG\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"applicationId\",\"kind\":\"enum\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"ApplicationId\",\"default\":\"FUS\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"contextAction\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"queueWeight\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Float\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"Action\",\"kind\":\"object\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Action\",\"relationName\":\"ActionToNotification\",\"relationFromFields\":[\"contextAction\"],\"relationToFields\":[\"id\"],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"Reciept\",\"kind\":\"object\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Reciept\",\"relationName\":\"NotificationToReciept\",\"relationFromFields\":[],\"relationToFields\":[],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"createdAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"DateTime\",\"default\":{\"name\":\"now\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"updatedAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"DateTime\",\"isGenerated\":false,\"isUpdatedAt\":true}],\"primaryKey\":null,\"uniqueFields\":[],\"uniqueIndexes\":[],\"isGenerated\":false},\"Reciept\":{\"dbName\":null,\"fields\":[{\"name\":\"id\",\"dbName\":\"_id\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":true,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"String\",\"default\":{\"name\":\"auto\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"notificationId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"receipientId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"Notification\",\"kind\":\"object\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Notification\",\"relationName\":\"NotificationToReciept\",\"relationFromFields\":[\"notificationId\"],\"relationToFields\":[\"id\"],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"createdAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"DateTime\",\"default\":{\"name\":\"now\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"updatedAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"DateTime\",\"isGenerated\":false,\"isUpdatedAt\":true}],\"primaryKey\":null,\"uniqueFields\":[],\"uniqueIndexes\":[],\"isGenerated\":false},\"Silhouette\":{\"dbName\":null,\"fields\":[{\"name\":\"id\",\"dbName\":\"_id\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":true,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"String\",\"default\":{\"name\":\"auto\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"outline\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Float\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"shadow\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Json\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"viewLogId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":true,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"activityLogId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":true,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"createdAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"DateTime\",\"default\":{\"name\":\"now\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"updatedAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"DateTime\",\"isGenerated\":false,\"isUpdatedAt\":true}],\"primaryKey\":null,\"uniqueFields\":[],\"uniqueIndexes\":[],\"isGenerated\":false},\"ActivityLog\":{\"dbName\":null,\"fields\":[{\"name\":\"id\",\"dbName\":\"_id\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":true,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"String\",\"default\":{\"name\":\"auto\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"HistoricActivityLog\",\"kind\":\"object\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"InteractionLog\",\"relationName\":\"historicActivityLog\",\"relationFromFields\":[],\"relationToFields\":[],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"SessionActivityLog\",\"kind\":\"object\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"InteractionLog\",\"relationName\":\"sessionActivityLog\",\"relationFromFields\":[],\"relationToFields\":[],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"HighlightedActivity\",\"kind\":\"object\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"InteractionLog\",\"relationName\":\"highlightedActivityLog\",\"relationFromFields\":[],\"relationToFields\":[],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"createdAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"DateTime\",\"default\":{\"name\":\"now\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"updatedAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"DateTime\",\"isGenerated\":false,\"isUpdatedAt\":true}],\"primaryKey\":null,\"uniqueFields\":[],\"uniqueIndexes\":[],\"isGenerated\":false},\"ViewLog\":{\"dbName\":null,\"fields\":[{\"name\":\"id\",\"dbName\":\"_id\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":true,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"String\",\"default\":{\"name\":\"auto\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"HistoricViewLog\",\"kind\":\"object\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"InteractionLog\",\"relationName\":\"historicViewLog\",\"relationFromFields\":[],\"relationToFields\":[],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"SessionViewLog\",\"kind\":\"object\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"InteractionLog\",\"relationName\":\"sessionViewLog\",\"relationFromFields\":[],\"relationToFields\":[],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"HighlightedView\",\"kind\":\"object\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"InteractionLog\",\"relationName\":\"highlightedViewLog\",\"relationFromFields\":[],\"relationToFields\":[],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"createdAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"DateTime\",\"default\":{\"name\":\"now\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"updatedAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"DateTime\",\"isGenerated\":false,\"isUpdatedAt\":true}],\"primaryKey\":null,\"uniqueFields\":[],\"uniqueIndexes\":[],\"isGenerated\":false},\"InteractionLog\":{\"dbName\":null,\"fields\":[{\"name\":\"id\",\"dbName\":\"_id\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":true,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"String\",\"default\":{\"name\":\"auto\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"log\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Json\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"ipAddress\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"deviceId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"os\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"metadata\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Json\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"fromDate\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"DateTime\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"toDate\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"DateTime\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"HistoricViewLog\",\"kind\":\"object\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"ViewLog\",\"relationName\":\"historicViewLog\",\"relationFromFields\":[\"historicViewLogId\"],\"relationToFields\":[\"id\"],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"historicViewLogId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"SessionViewLog\",\"kind\":\"object\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"ViewLog\",\"relationName\":\"sessionViewLog\",\"relationFromFields\":[\"sessionViewLogId\"],\"relationToFields\":[\"id\"],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"sessionViewLogId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"HighlightedViewLog\",\"kind\":\"object\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"ViewLog\",\"relationName\":\"highlightedViewLog\",\"relationFromFields\":[\"highlightedViewLogId\"],\"relationToFields\":[\"id\"],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"highlightedViewLogId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"HistoricActivityLog\",\"kind\":\"object\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"ActivityLog\",\"relationName\":\"historicActivityLog\",\"relationFromFields\":[\"historicActivityLogId\"],\"relationToFields\":[\"id\"],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"historicActivityLogId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"SessionActivityLog\",\"kind\":\"object\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"ActivityLog\",\"relationName\":\"sessionActivityLog\",\"relationFromFields\":[\"sessionActivityLogId\"],\"relationToFields\":[\"id\"],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"sessionActivityLogId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"HighlightedActivityLog\",\"kind\":\"object\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"ActivityLog\",\"relationName\":\"highlightedActivityLog\",\"relationFromFields\":[\"highlightedActivityLogId\"],\"relationToFields\":[\"id\"],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"highlightedActivityLogId\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":false,\"isUnique\":false,\"isId\":false,\"isReadOnly\":true,\"hasDefaultValue\":false,\"type\":\"String\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"Device\",\"kind\":\"object\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Device\",\"relationName\":\"DeviceToInteractionLog\",\"relationFromFields\":[\"deviceId\"],\"relationToFields\":[\"id\"],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"createdAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"DateTime\",\"default\":{\"name\":\"now\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"updatedAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"DateTime\",\"isGenerated\":false,\"isUpdatedAt\":true}],\"primaryKey\":null,\"uniqueFields\":[],\"uniqueIndexes\":[],\"isGenerated\":false},\"PricingPolicy\":{\"dbName\":null,\"fields\":[{\"name\":\"id\",\"dbName\":\"_id\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":true,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"String\",\"default\":{\"name\":\"auto\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"amount\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"Int\",\"default\":10,\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"currency\",\"kind\":\"enum\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"CurrencyType\",\"default\":\"INR\",\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"Device\",\"kind\":\"object\",\"isList\":true,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"Device\",\"relationName\":\"DeviceToPricingPolicy\",\"relationFromFields\":[],\"relationToFields\":[],\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"createdAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":true,\"type\":\"DateTime\",\"default\":{\"name\":\"now\",\"args\":[]},\"isGenerated\":false,\"isUpdatedAt\":false},{\"name\":\"updatedAt\",\"kind\":\"scalar\",\"isList\":false,\"isRequired\":true,\"isUnique\":false,\"isId\":false,\"isReadOnly\":false,\"hasDefaultValue\":false,\"type\":\"DateTime\",\"isGenerated\":false,\"isUpdatedAt\":true}],\"primaryKey\":null,\"uniqueFields\":[],\"uniqueIndexes\":[],\"isGenerated\":false}},\"enums\":{\"NotificationType\":{\"values\":[{\"name\":\"ALERT\",\"dbName\":null},{\"name\":\"UPDATE\",\"dbName\":null},{\"name\":\"ERROR\",\"dbName\":null},{\"name\":\"PUSH\",\"dbName\":null},{\"name\":\"LOG\",\"dbName\":null}],\"dbName\":null},\"ApplicationId\":{\"values\":[{\"name\":\"LTH\",\"dbName\":null},{\"name\":\"FUS\",\"dbName\":null},{\"name\":\"SPT\",\"dbName\":null},{\"name\":\"PSM\",\"dbName\":null},{\"name\":\"HLO\",\"dbName\":null}],\"dbName\":null},\"ActionType\":{\"values\":[{\"name\":\"CONTROL\",\"dbName\":null},{\"name\":\"GETDATA\",\"dbName\":null},{\"name\":\"SENSING\",\"dbName\":null},{\"name\":\"SECURITY\",\"dbName\":null},{\"name\":\"READ\",\"dbName\":null},{\"name\":\"WRITE\",\"dbName\":null},{\"name\":\"SUBSCRIBE\",\"dbName\":null},{\"name\":\"COMMAND\",\"dbName\":null},{\"name\":\"CONFIGURE\",\"dbName\":null},{\"name\":\"FIRMWARE\",\"dbName\":null},{\"name\":\"STATUS\",\"dbName\":null},{\"name\":\"AUTHENTICATE\",\"dbName\":null},{\"name\":\"DIAGNOSTIC\",\"dbName\":null}],\"dbName\":null},\"MessageType\":{\"values\":[{\"name\":\"ON_OFF\",\"dbName\":null},{\"name\":\"SET_ADJUST\",\"dbName\":null},{\"name\":\"TOGGLE\",\"dbName\":null},{\"name\":\"CONTROL\",\"dbName\":null},{\"name\":\"CONNECTION\",\"dbName\":null},{\"name\":\"START_STOP\",\"dbName\":null},{\"name\":\"LOCK_UNLOCK\",\"dbName\":null},{\"name\":\"ARM_DISARM\",\"dbName\":null},{\"name\":\"EMERGENCY\",\"dbName\":null},{\"name\":\"PLAYBACK\",\"dbName\":null},{\"name\":\"QUERY\",\"dbName\":null},{\"name\":\"CALIBRATION\",\"dbName\":null},{\"name\":\"DIAGNOSTIC\",\"dbName\":null},{\"name\":\"UPDATE\",\"dbName\":null},{\"name\":\"STATUS\",\"dbName\":null},{\"name\":\"NOTIFICATION\",\"dbName\":null},{\"name\":\"CONFIGURATION\",\"dbName\":null},{\"name\":\"GROUPING\",\"dbName\":null},{\"name\":\"SCENE\",\"dbName\":null},{\"name\":\"GEOFENCING\",\"dbName\":null}],\"dbName\":null},\"DeviceStatus\":{\"values\":[{\"name\":\"ACTIVE\",\"dbName\":null},{\"name\":\"INACTIVE\",\"dbName\":null},{\"name\":\"MAINTENANCE\",\"dbName\":null},{\"name\":\"ERROR\",\"dbName\":null},{\"name\":\"OFFLINE\",\"dbName\":null},{\"name\":\"ONLINE\",\"dbName\":null},{\"name\":\"DISABLED\",\"dbName\":null},{\"name\":\"PENDING\",\"dbName\":null},{\"name\":\"UNKNOWN\",\"dbName\":null}],\"dbName\":null},\"ConnectionType\":{\"values\":[{\"name\":\"API\",\"dbName\":null},{\"name\":\"MQTT\",\"dbName\":null},{\"name\":\"WEBSOCKET\",\"dbName\":null},{\"name\":\"BLUETOOTH\",\"dbName\":null}],\"dbName\":null},\"UnitType\":{\"values\":[{\"name\":\"MILLIMETER\",\"dbName\":null},{\"name\":\"CENTIMETER\",\"dbName\":null},{\"name\":\"METER\",\"dbName\":null},{\"name\":\"KILOMETER\",\"dbName\":null},{\"name\":\"GRAM\",\"dbName\":null},{\"name\":\"KILOGRAM\",\"dbName\":null},{\"name\":\"TON\",\"dbName\":null},{\"name\":\"LITER\",\"dbName\":null},{\"name\":\"MILLILITER\",\"dbName\":null},{\"name\":\"CUBIC_METER\",\"dbName\":null},{\"name\":\"SQUARE_METER\",\"dbName\":null},{\"name\":\"CUBIC_CENTIMETER\",\"dbName\":null},{\"name\":\"SQUARE_CENTIMETER\",\"dbName\":null},{\"name\":\"SQUARE_KILOMETER\",\"dbName\":null},{\"name\":\"PERCENT\",\"dbName\":null},{\"name\":\"PIECE\",\"dbName\":null},{\"name\":\"DOZEN\",\"dbName\":null},{\"name\":\"HOUR\",\"dbName\":null},{\"name\":\"MINUTE\",\"dbName\":null},{\"name\":\"SECOND\",\"dbName\":null},{\"name\":\"BYTE\",\"dbName\":null},{\"name\":\"KILOBYTE\",\"dbName\":null},{\"name\":\"MEGABYTE\",\"dbName\":null},{\"name\":\"GIGABYTE\",\"dbName\":null},{\"name\":\"TERABYTE\",\"dbName\":null},{\"name\":\"BIT\",\"dbName\":null},{\"name\":\"KILOBIT\",\"dbName\":null},{\"name\":\"MEGABIT\",\"dbName\":null},{\"name\":\"GIGABIT\",\"dbName\":null},{\"name\":\"TERABIT\",\"dbName\":null},{\"name\":\"AMPERE\",\"dbName\":null},{\"name\":\"VOLT\",\"dbName\":null},{\"name\":\"WATT\",\"dbName\":null},{\"name\":\"KILOWATT\",\"dbName\":null},{\"name\":\"HERTZ\",\"dbName\":null},{\"name\":\"NEWTON\",\"dbName\":null},{\"name\":\"PASCAL\",\"dbName\":null},{\"name\":\"JOULE\",\"dbName\":null},{\"name\":\"CALORIE\",\"dbName\":null},{\"name\":\"DECIBEL\",\"dbName\":null},{\"name\":\"LUMEN\",\"dbName\":null},{\"name\":\"CANDELA\",\"dbName\":null},{\"name\":\"KELVIN\",\"dbName\":null},{\"name\":\"FAHRENHEIT\",\"dbName\":null},{\"name\":\"CELSIUS\",\"dbName\":null},{\"name\":\"RADIAN\",\"dbName\":null},{\"name\":\"DEGREE\",\"dbName\":null},{\"name\":\"REVOLUTION\",\"dbName\":null},{\"name\":\"OTHER\",\"dbName\":null}],\"dbName\":null},\"CurrencyType\":{\"values\":[{\"name\":\"USD\",\"dbName\":null},{\"name\":\"EUR\",\"dbName\":null},{\"name\":\"GBP\",\"dbName\":null},{\"name\":\"JPY\",\"dbName\":null},{\"name\":\"AUD\",\"dbName\":null},{\"name\":\"CAD\",\"dbName\":null},{\"name\":\"CNY\",\"dbName\":null},{\"name\":\"INR\",\"dbName\":null},{\"name\":\"BRL\",\"dbName\":null},{\"name\":\"MXN\",\"dbName\":null}],\"dbName\":null},\"VariableType\":{\"values\":[{\"name\":\"STRING\",\"dbName\":null},{\"name\":\"INTEGER\",\"dbName\":null},{\"name\":\"FLOAT\",\"dbName\":null},{\"name\":\"BOOLEAN\",\"dbName\":null},{\"name\":\"STRING_ARRAY\",\"dbName\":null},{\"name\":\"INTEGER_RANGE\",\"dbName\":null},{\"name\":\"FLOAT_RANGE\",\"dbName\":null},{\"name\":\"ENUM\",\"dbName\":null},{\"name\":\"JSON\",\"dbName\":null}],\"dbName\":null},\"ProtocolType\":{\"values\":[{\"name\":\"WEBSOCKET\",\"dbName\":null},{\"name\":\"MQTT\",\"dbName\":null},{\"name\":\"HTTP\",\"dbName\":null}],\"dbName\":null},\"CommandType\":{\"values\":[{\"name\":\"SUBSCRIBE\",\"dbName\":null},{\"name\":\"PUBLISH\",\"dbName\":null}],\"dbName\":null}},\"types\":{}}")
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
path.join(__dirname, "query_engine-windows.dll.node");
path.join(process.cwd(), "src/data/prisma/generated/mongoClient/query_engine-windows.dll.node")
// file annotations for bundling tools to include these files
path.join(__dirname, "schema.prisma");
path.join(process.cwd(), "src/data/prisma/generated/mongoClient/schema.prisma")
