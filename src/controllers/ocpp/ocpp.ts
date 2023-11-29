let MESSAGE_TYPE = {
    '2': 'CALL',
    '3': 'CALLRESULT',
    '4': 'CALLERROR'
};

let ACTIONS_CORE = [
    "Authorize", "BootNotification", "ChangeAvailability",
    "ChangeConfiguration", "ClearCache", "DataTransfer",
    "GetConfiguration", "Heartbeat", "MeterValues",
    "RemoteStartTransaction", "RemoteStopTransaction",
    "Reset", "StartTransaction", "StatusNotification",
    "StopTransaction", "UnlockConnector"
];

let SERVER_INIT_ACTIONS = [
    "CancelReservation", "ChangeAvailability", "ChangeConfiguration", "ClearCache", "ClearChargingProfile",
    "DataTransfer", "GetCompositeSchedule", "GetConfiguration", "GetDiagnostics", "GetLocalListVersion", 
    "RemoteStartTransaction", "RemoteStopTransaction", "ReserveNow", "Reset", "SendLocalList", "SetChargingProfile",
    "TriggerMessage", "UnlockConnector", "UpdateFirmware"
]

let ACTIONS_FIRMWARE_MANAGEMENT = [
    "GetDiagnostics", "DiagnosticsStatusNotification",
    "FirmwareStatusNotification", "UpdateFirmware"
];

let ACTIONS_LOCAL_AUTH_LIST_MANAGEMENT = [
    "GetLocalListVersion", "SendLocalList"
];

let ACTIONS_SMART_CHARGING = [
    "TriggerMessage"
];

let VALID_ACTIONS = [
    ...ACTIONS_CORE,
    ...ACTIONS_FIRMWARE_MANAGEMENT,
    ...ACTIONS_LOCAL_AUTH_LIST_MANAGEMENT,
    ...ACTIONS_SMART_CHARGING,
    ...SERVER_INIT_ACTIONS
];

let STOP_REASONS = [
    'DeAuthorized', 'EmergencyStop', 'EVDisconnected',
    'HardReset', 'Local', 'Other', 'PowerLoss',
    'Reboot', 'Remote', 'SoftReset', 'UnlockCommand'
];

let DIAGNOSTICS_STATUS = [
    'Idle', 'Uploaded', 'UploadFailed', 'Uploading'
];

let FIRMWARE_STATUS = [
    'Downloaded', 'DownloadFailed', 'Downloading',
    'Idle',
    'InstallationFailed', 'Installing', 'Installed'
];

module.exports.MESSAGE_TYPE = MESSAGE_TYPE;
module.exports.VALID_ACTIONS = VALID_ACTIONS;
module.exports.STOP_REASONS = STOP_REASONS;
module.exports.DIAGNOSTICS_STATUS = DIAGNOSTICS_STATUS;
module.exports.FIRMWARE_STATUS = FIRMWARE_STATUS;
module.exports.SERVER_INIT_ACTIONS = SERVER_INIT_ACTIONS;