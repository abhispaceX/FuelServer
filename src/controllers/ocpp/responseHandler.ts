"use strict";

import { Action, Component, Device, MessagingPolicy, Transaction } from "../../data/prisma/generated/mongoClient";
import { readOneTransaction, updateOneComponent, updateOneDevice, updateOneTransaction } from "../../data/services";

import { sendUISocketMessage } from "../websockets/ctr-socketCommunication";

/*
 * Handle requests sent to or intiated by the OCPP server
 */

export {};

/**
 * Handles a response from the WebSocket.
 *
 * @param {any} ws - The WebSocket object.
 * @param {Device} station - The device for which request is being handled.
 * @param {any} message - The response message from the WebSocket.
 * @param {any} wsUI - The WebSocket object for the user interface.
 * @param {Record<string, Function>} _logger - A logger function which logs the response or errors
 */
function responseHandler(ws: any, station: Device, message: any, wsUI: any, _logger: Record<string, Function>) {
	return new Promise((resolve, reject) => {
		let [messageType, mid, confPayload]: [number, string, Record<string, any>] = message;
		readOneTransaction({
			transaction: {
				where: {
					id: mid,
				},
				include: {
					Component: true,
				},
			},
		})
			.then((cptx: (Transaction & { Component?: Component | null }) | null) => {
				if (cptx?.Component) {
					if (cptx.Component.deviceId.toString() !== station.id.toString()) {
						let uiMsg = "This message does not correlate to the specific Chargepoint: " + JSON.stringify(message);
						sendUISocketMessage(wsUI, uiMsg);
						_logger.error("This message does not correlate to the specific Chargepoint: " + JSON.stringify(message));
						reject({ status: 400, message: "This message does not correlate to the specific Chargepoint: " + message });
					}
					updateOneTransaction({
						transaction: {
							where: {
								id: cptx.id,
							},
							data: {
								metadata: {
									...(cptx.metadata as Record<string, any>),
									status: confPayload.status || null,
								},
							},
                            include: {
                                MessagingPolicy: true,
                                Component: {
                                    include: {
                                        Device: true
                                    }
                                }
                            }
						},
					}).then((updatedCptx: Transaction & {MessagingPolicy?: MessagingPolicy | null,  Component?: Component & {Device?: Device | null} | null} | null) => {
                            if(updatedCptx?.MessagingPolicy && updatedCptx?.Component?.Device){
                                let uiMsg = "Transaction Confirmation updated and saved: " + JSON.stringify(updatedCptx);
                            sendUISocketMessage(wsUI, uiMsg);
                            _logger.info("Transaction Confirmation updated and saved: " + JSON.stringify(updatedCptx));
                            resolve({   //! I just  commented everything because, we aren't saving transaction in device and already saved changes in transaction.
                                transaction: updatedCptx,
                                chargingStation: station,
                                session: null,
                                err: null,
                                status: 200,
                                message: "Transaction Confirmation updated and saved.",
                            });
                            // updateOneComponent({
                            //     component: {
                            //         where: {
                            //             id: updatedCptx.Component.id,
                            //         },
                            //         data: {
                            //             ...((cptx?.payload as Record<string, any>)?.connectorId> 0? {}:{})
                            //         }
                            //     }
                            // })
                            // ChargingStation.findById(updatedCptx)
                            //     .then((cs) => {
                            //         let payload = updatedCptx.payload as Record<string, any>;
                            //         //Need to update this code later for 0th connector issues.
                            //         if (payload?.connectorId > 0) {
                            //             cs.connectors[payload.connectorId - 1].activeTransaction = updatedCptx.id;
                            //         } else {
                            //             cs.activeTransaction = updatedCptx.id;
                            //         }
                            //         cs.save((err, saveStatuscs) => {
                            //             if (err) {
                            //                 reject({
                            //                     transaction: null,
                            //                     chargingStation: null,
                            //                     session: null,
                            //                     err: err,
                            //                     status: 400,
                            //                     message: "Transaction Confirmation could not be updated and saved as an ActiveTransaction",
                            //                 });
                            //             }
                            //             resolve({
                            //                 transaction: updatedCptx,
                            //                 chargingStation: saveStatuscs,
                            //                 session: null,
                            //                 err: null,
                            //                 status: 200,
                            //                 message: "Transaction Confirmation updated and saved.",
                            //             });
                            //         });
                            //     })
                            //     .catch((err) => {
                            //         _logger.error(err);
                            //         reject({
                            //             transaction: null,
                            //             chargingStation: null,
                            //             session: null,
                            //             err: err,
                            //             status: 400,
                            //             message: "Transaction Confirmation could not be updated and saved as an ActiveTransaction",
                            //         });
                            //     });
                            }
                        })
						.catch((_err) => {
							_logger.error(_err);
							reject({ status: 400, message: _err });
						});
				}
			})
			.catch((err) => {
				_logger.error(err);
				reject({ status: 400, message: err });
			});
	});
}

module.exports = responseHandler;
