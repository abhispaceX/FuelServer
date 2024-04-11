import { Action, CommunicationPolicy, Component, ConnectionPolicy, Device, Item, MessagingPolicy } from "../../../data/prisma/generated/mongoClient";
import { ActionSpec } from ".";
import { srvcTransactionCreateType } from "../../../data/services";
/**
 * Asynchronously handles an HTTP action for a given device based on specified action specifications.
 *
 * @async
 * @function
 * @name handleHTTPAction
 *
 * @param {Device & {Components?: Component[]; ConnectionPolicy?: ConnectionPolicy | null; CommunicationPolicy?: CommunicationPolicy & { Messages: MessagingPolicy[] }}} device - The Device object.
 * @param {ActionSpec} actionSpec - The ActionSpec object.
 * @param {Action} action - The Action object.
 *
 * @returns {Promise<Record<string, any> | boolean>} - Returns the response received after the HTTP action is performed.
 *
 * @throws {Error} If there is an error during body generation, data validation, etc.
 */
export declare const handleHTTPAction: (device: Device & {
    Components?: Component[];
    ConnectionPolicy?: ConnectionPolicy | null;
    CommunicationPolicy?: CommunicationPolicy & {
        Messages: MessagingPolicy[];
    };
    Item: Item;
}, actionSpec: ActionSpec, action: Action) => Promise<{
    transaction: srvcTransactionCreateType | undefined;
    confMessage: string;
    actionSpec: ActionSpec;
    transactions?: undefined;
    publishResponse?: undefined;
} | {
    transactions: srvcTransactionCreateType[];
    publishResponse: {
        url: string;
        payload: Record<string, any>;
        response: any;
        status: boolean;
    };
    actionSpec: ActionSpec;
    transaction?: undefined;
    confMessage?: undefined;
}>;
