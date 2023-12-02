export const MESSAGE_TYPE = {
    '2': 'CALL',
    '3': 'CALLRESULT',
    '4': 'CALLERROR'
};

export const ACTIONS_CORE = [
    "Authorize", "BootNotification", "ChangeAvailability",
    "ChangeConfiguration", "ClearCache", "DataTransfer",
    "GetConfiguration", "Heartbeat", "MeterValues",
    "RemoteStartTransaction", "RemoteStopTransaction",
    "Reset", "StartTransaction", "StatusNotification",
    "StopTransaction", "UnlockConnector"
];

export const SERVER_INIT_ACTIONS = [
    "CancelReservation", "ChangeAvailability", "ChangeConfiguration", "ClearCache", "ClearChargingProfile",
    "DataTransfer", "GetCompositeSchedule", "GetConfiguration", "GetDiagnostics", "GetLocalListVersion", 
    "RemoteStartTransaction", "RemoteStopTransaction", "ReserveNow", "Reset", "SendLocalList", "SetChargingProfile",
    "TriggerMessage", "UnlockConnector", "UpdateFirmware"
]

export const ACTIONS_FIRMWARE_MANAGEMENT = [
    "GetDiagnostics", "DiagnosticsStatusNotification",
    "FirmwareStatusNotification", "UpdateFirmware"
];

export const ACTIONS_LOCAL_AUTH_LIST_MANAGEMENT = [
    "GetLocalListVersion", "SendLocalList"
];

export const ACTIONS_SMART_CHARGING = [
    "TriggerMessage"
];

export const VALID_ACTIONS = [
    ...ACTIONS_CORE,
    ...ACTIONS_FIRMWARE_MANAGEMENT,
    ...ACTIONS_LOCAL_AUTH_LIST_MANAGEMENT,
    ...ACTIONS_SMART_CHARGING,
    ...SERVER_INIT_ACTIONS
];

export const STOP_REASONS = [
    'DeAuthorized', 'EmergencyStop', 'EVDisconnected',
    'HardReset', 'Local', 'Other', 'PowerLoss',
    'Reboot', 'Remote', 'SoftReset', 'UnlockCommand'
];

export const DIAGNOSTICS_STATUS = [
    'Idle', 'Uploaded', 'UploadFailed', 'Uploading'
];

export const FIRMWARE_STATUS = [
    'Downloaded', 'DownloadFailed', 'Downloading',
    'Idle',
    'InstallationFailed', 'Installing', 'Installed'
];