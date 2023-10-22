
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
 * Prisma Client JS version: 5.4.2
 * Query Engine version: ac9d7041ed77bcc8a8dbd2ab6616b39013829574
 */
Prisma.prismaVersion = {
  client: "5.4.2",
  engine: "ac9d7041ed77bcc8a8dbd2ab6616b39013829574"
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
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.ItemMetadataScalarFieldEnum = {
  id: 'id',
  field: 'field',
  isDeleted: 'isDeleted',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.ItemConfigurationScalarFieldEnum = {
  id: 'id',
  field: 'field',
  parameterId: 'parameterId',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.DeviceScalarFieldEnum = {
  id: 'id',
  deviceName: 'deviceName',
  itemId: 'itemId',
  assetId: 'assetId',
  projectId: 'projectId',
  deviceStatus: 'deviceStatus',
  pricingPolicy: 'pricingPolicy',
  metadata: 'metadata',
  isDeleted: 'isDeleted',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.AssetScalarFieldEnum = {
  id: 'id',
  serialNumber: 'serialNumber',
  location: 'location',
  activeAction: 'activeAction',
  actionHistory: 'actionHistory',
  assetState: 'assetState',
  configuration: 'configuration',
  communicationPolicyId: 'communicationPolicyId',
  isDeleted: 'isDeleted',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.ConnectionPolicyScalarFieldEnum = {
  id: 'id',
  connectionString: 'connectionString',
  connectionType: 'connectionType',
  certificate: 'certificate',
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
  unit: 'unit',
  rangeMin: 'rangeMin',
  rangeMax: 'rangeMax',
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
  bootMessage: 'bootMessage',
  statusValidateMessage: 'statusValidateMessage',
  terminateMessage: 'terminateMessage',
  customMessages: 'customMessages',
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
  responseTopic: 'responseTopic',
  correlationData: 'correlationData',
  payloadFormat: 'payloadFormat',
  confPayloadFormat: 'confPayloadFormat',
  frequency: 'frequency',
  isLoggedMessage: 'isLoggedMessage',
  messageType: 'messageType',
  CustomMessage: 'CustomMessage',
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

exports.ConnectionType = exports.$Enums.ConnectionType = {
  API: 'API',
  MQTT: 'MQTT',
  WEBSOCKET: 'WEBSOCKET',
  BLUETOOTH: 'BLUETOOTH'
};

exports.UnitType = exports.$Enums.UnitType = {
  MILLIMETER: 'MILLIMETER',
  CENTIMETER: 'CENTIMETER',
  METER: 'METER',
  KILOMETER: 'KILOMETER',
  GRAM: 'GRAM',
  KILOGRAM: 'KILOGRAM',
  TON: 'TON',
  LITER: 'LITER',
  MILLILITER: 'MILLILITER',
  CUBIC_METER: 'CUBIC_METER',
  SQUARE_METER: 'SQUARE_METER',
  CUBIC_CENTIMETER: 'CUBIC_CENTIMETER',
  SQUARE_CENTIMETER: 'SQUARE_CENTIMETER',
  SQUARE_KILOMETER: 'SQUARE_KILOMETER',
  PERCENT: 'PERCENT',
  PIECE: 'PIECE',
  DOZEN: 'DOZEN',
  HOUR: 'HOUR',
  MINUTE: 'MINUTE',
  SECOND: 'SECOND',
  BYTE: 'BYTE',
  KILOBYTE: 'KILOBYTE',
  MEGABYTE: 'MEGABYTE',
  GIGABYTE: 'GIGABYTE',
  TERABYTE: 'TERABYTE',
  BIT: 'BIT',
  KILOBIT: 'KILOBIT',
  MEGABIT: 'MEGABIT',
  GIGABIT: 'GIGABIT',
  TERABIT: 'TERABIT',
  AMPERE: 'AMPERE',
  VOLT: 'VOLT',
  WATT: 'WATT',
  KILOWATT: 'KILOWATT',
  HERTZ: 'HERTZ',
  NEWTON: 'NEWTON',
  PASCAL: 'PASCAL',
  JOULE: 'JOULE',
  CALORIE: 'CALORIE',
  DECIBEL: 'DECIBEL',
  LUMEN: 'LUMEN',
  CANDELA: 'CANDELA',
  KELVIN: 'KELVIN',
  FAHRENHEIT: 'FAHRENHEIT',
  CELSIUS: 'CELSIUS',
  RADIAN: 'RADIAN',
  DEGREE: 'DEGREE',
  REVOLUTION: 'REVOLUTION',
  OTHER: 'OTHER'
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
  ItemMetadata: 'ItemMetadata',
  ItemConfiguration: 'ItemConfiguration',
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
