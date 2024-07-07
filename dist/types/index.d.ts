import './src/core/integrity/index';
import "./types/global";
export declare function generateMessageId(workerId: any): string;
export declare function sendAndAwaitForResponseFromAllProcesses(message: any): Promise<unknown>;
export declare function sendAndAwaitForResponseFromSingleProcess(message: any, receiverPID: any): Promise<unknown>;
