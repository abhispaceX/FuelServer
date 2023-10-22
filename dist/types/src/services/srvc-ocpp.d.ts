export function createChargingStation(req: any, res: any, next: any): void;
export function readAllChargingStations(req: any, res: any, next: any): void;
export function createChargingStationTransaction(action: any, idTag: any, chargingStationId: any, payload: any, expirationTime: any, initiationDate: any): Promise<any>;
export function deleteChargingStation(req: any, res: any, next: any): void;
export function updateChargingStationAuthList(req: any, res: any, next: any): void;
export function createChargeSession(tx: any, res: any, rej: any): Promise<any>;
