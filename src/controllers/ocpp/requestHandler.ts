"use strict";

import { AccessPolicy, Action, CommunicationPolicy, Component, Device, MessagingPolicy, Transaction } from "../../data/prisma/generated/mongoClient";
import { createOneAction, readOneAction, updateOneAction } from "../../data/services/srvc-action";
import { createOneTransaction, updateOneTransaction } from "../../data/services/srvc-transaction";
import { readOneCommunicationPolicy, updateOneComponent } from "../../data/services";
import { readOneDevice, updateOneDevice } from "../../data/services/srvc-device";

import { serverLogger as logger } from "../../middleware/logger/serverLogger";
import { mongo } from "../../data/prisma";
import { sendUISocketMessage } from "../websockets/ctr-socketCommunication";

/*
 * Handle requests sent to or intiated by the OCPP server
 */

let _logger: any;

/**
 * This is a function which handles messages recieved based on OCPP 1.6 protocol
 *
 * @function
 * @exports
 * @param {(Device & { AccessPolicy?: AccessPolicy | null; Components?: Component[] | [] | null }) | null} device - Device for which the ID Tag is being validated for.
 * @param {string} action - Contains action being performed on the device.
 * @param {[number, string, string, any]} payload - Contains payload being sent to the device.
 * @param {string | number | null} idTag - Contains the ID Tag that is performing the action.
 * @param {Function} resolve - Function to run when the isAuth function ran without any errors.
 * @param {reject} reject - Function to run when the isAuth function ran into errors.
 * @throws {Error}
 *
 */
const isAuth = function (
	device: (Device & { AccessPolicy?: AccessPolicy | null; Components?: Component[] | [] | null }) | null,
	action: string,
	payload: [number, string, string, any],
	idTag: string | number | null,
	resolve: Function,
	reject: Function
) {
	try {
		let expiryDate = new Date();
		expiryDate.setSeconds(expiryDate.getSeconds() + 30);
		if (!device?.AccessPolicy?.accessCategory || device.AccessPolicy.accessCategory === "PUBLIC")
			resolve(["Accepted", { idTag: idTag, expiryDate: expiryDate }]); //! later device.AccessPolicy.accessCategory is mandatory
		else if ((device.AccessPolicy.idTags && device.AccessPolicy.idTags.length) || 0 > 0) {
			let authListIdTag = device.AccessPolicy.idTags.find((e) => {
				return e && (e as Record<string, any>).idTag === idTag;
			}) as Record<string, any>;
			if (authListIdTag && device) {
				if (authListIdTag.expiryDate > new Date().getTime() / 1000) {
					console.log("Auth Status for " + action + " request: Accepted");
					resolve(["Accepted", authListIdTag]);
					return false;
				} else if (authListIdTag.expiryDate < new Date().getTime() / 1000) {
					console.log("Auth Status for " + action + " request: Expired");
					resolve(["Expired", authListIdTag]);
					return true;
				} else {
					let activeComponent = device.Components?.find((e) => (e.metadata as Record<string, any>)?.connectorNumber === payload); //! Send payload to this function and use connectorId number to find component.
					// if (activeComponent?.activeActionId) { //! Concurrent transactions must be implemented later.
					// 	readOneAction({
					// 		action: {
					// 			where: {
					// 				id: activeComponent.activeActionId,
					// 			},
					// 		},
					// 	}).then((freshAction) => {
					// 		if (freshAction) {
					// 			mongo.transaction
					// 				.findFirst({
					// 					where: {
					// 						topic: "RemoteStartTransaction",
					// 						id: {
					// 							in: freshAction.transactionIds,
					// 						},
					// 					},
					// 				})
					// 				.then((cptx) => {
					// 					// if (
					// 					// 	cptx &&
					// 					// 	(cptx.metadata as Record<string, any>)?.expiryDate > new Date().getTime() / 1000 &&
					// 					// 	cptx.status === "Accepted"
					// 					// ) {
					// 					// 	console.log("Auth Status for " + action + " request: ConcurrentTx");
					// 					// 	resolve(["ConcurrentTx", authListIdTag]);
					// 					// } else {
					// 					// 	console.log("Auth Status for " + action + " request: Invalid");
					// 					// 	resolve(["Invalid", authListIdTag]);
					// 					// }
					// 				});
					// 		}
					// 	});
					// } else {
					// 	console.log("Auth Status for " + action + " request: Invalid");
					// 	resolve(["Invalid", authListIdTag]);
					// }
				}
			} else {
				console.log("Auth Status for " + action + " request: Invalid");
				resolve(["Invalid", idTag]);
				return true;
			}
		} else {
			console.log("Auth Status for " + action + " request: Invalid");
			resolve(["Invalid", idTag]);
			return true;
		}
	} catch (err) {
		console.log(err);
		reject(["Blocked", idTag]);
	}
};

/**
 * This is a function which handles messages recieved based on OCPP 1.6 protocol
 *
 * @function
 * @exports
 * @param {string} action - OCPP Action for which the transaction is being created
 * @param {string} idTag - Contains the ID Tag that is performing the action.
 * @param {string} chargingStationId - Id of the Charging Station on which the action is being performed
 * @param {Record<string, any>} payload - Contains payload being sent to the device or recieved from the device.
 * @param {Date} expirationTime - It is the date before which the transaction should be performed.
 * @param {number | null} [initiationDate=null] - Initiation Date of the action.
 * @param {Action} Action - (Optional) Action which has the OCPP action.
 *
 * @returns {Promise<{ transaction: Transaction | null; chargingStation: string | null; session: null; err: any; status: number | string }>} Returns a transaction which
 * @throws {Error}
 *
 */
async function createChargingStationTransaction(
	action: string,
	idTag: string,
	chargingStationId: string,
	payload: Record<string, any>,
	expirationTime: Date,
	initiationDate: number | null = null,
	Action?: Action
): Promise<{ transaction: Transaction | null; chargingStation: string | null; session: null; err: any; status: number | string }> {
	return new Promise(async (resolve, reject) => {
		let freshStation: (Device & { Components?: Component[] }) | null = await readOneDevice({
			device: {
				where: {
					id: chargingStationId,
				},
				include: {
					Components: true,
				},
			},
		});
		let communicationPolicy: (CommunicationPolicy & { CustomMessages?: MessagingPolicy[] }) | null = await readOneCommunicationPolicy({
			communicationPolicy: {
				where: {
					id: freshStation?.communicationPolicyId,
				},
				include: {
					CustomMessages: {
						where: {
							topic: `ocpp/device/{deviceId}/${action}`,
						},
					},
				},
			},
		});
		if (!communicationPolicy?.CustomMessages?.length) {
			//! Add a proper code response later!
			logger.error("No custom messaging policy found for topic: '" + action + "'. DeviceID: " + chargingStationId);
			return;
		}
		let messagingPolicy = communicationPolicy?.CustomMessages.find((e) => e.topic === `ocpp/device/{deviceId}/${action}`);
		let component = freshStation?.Components?.find((e) => (e.metadata as Record<string, any>).connectorNumber === payload.connectorId);
		if (!messagingPolicy) {
			//! Add a proper code response later!
			logger.error("No custom messaging policy was found for topic: '" + action + "'. DeviceID: " + chargingStationId);

			return;
		}
		createOneTransaction({
			transaction: {
				data: {
					topic: action,
					payload: { ...payload, expiryDate: expirationTime },
					messagingPolicyId: messagingPolicy.id,
					...(component ? { componentId: component.id } : {}),
					...(Action ? { actionId: Action.id } : {}),
				},
			},
		})
			.then((tx: Transaction | null) => {
				resolve({ transaction: tx, chargingStation: chargingStationId, session: null, err: null, status: 200 });
			})
			.catch((err) => {
				reject({ transaction: null, chargingStation: null, session: null, err: err, status: 500 });
			});
	});
}

/**
 * Asynchronously creates a charge action or fetches existing action.
 *
 * @param {Transaction | null} tx - The primary transaction object.
 * @param {Transaction | null} [actionTx] - (Optional) The transaction of an action from which action can be fetched to which the new transaction will be binded.
 * @param {((props: {
 *    session: Action | null;
 *    transactionId: number | null;
 *    idTag: { parentIdTag: string; expiryDate: Date };
 *    message: string;
 *    status: number;
 * }) => { session: Action; transactionId: number; idTag: { parentIdTag: string; expiryDate: Date }; message: string; status: number } | void) | undefined} [res] - A success callback function.
 * @param {((props: {
 *    session: Action | null;
 *    transactionId: number | null;
 *    idTag: { parentIdTag: string; expiryDate: Date };
 *    message: string;
 *    status: number;
 * }) => { session: Action; transactionId: number; idTag: { parentIdTag: string; expiryDate: Date }; message: string; status: number } | void) | undefined} [rej] - A rejection callback function.
 *
 * @returns {Promise<{
 *    session: Action | null;
 *    transactionId: number | null;
 *    idTag: { parentIdTag: string; expiryDate: Date };
 *    message: string;
 *    status: number;
 * } | void>} A Promise that resolves to an object representing the charge session or void if there's an error.
 */
async function createChargeSession(
	tx: Transaction | null,
	actionTx?: Transaction | null,
	res:
		| ((props: {
				session: Action | null;
				transactionId: number | null;
				idTag: { parentIdTag: string; expiryDate: Date };
				message: string;
				status: number;
		  }) => { session: Action; transactionId: number; idTag: { parentIdTag: string; expiryDate: Date }; message: string; status: number } | void)
		| undefined = undefined,
	rej:
		| ((props: {
				session: Action | null;
				transactionId: number | null;
				idTag: { parentIdTag: string; expiryDate: Date };
				message: string;
				status: number;
		  }) => { session: Action; transactionId: number; idTag: { parentIdTag: string; expiryDate: Date }; message: string; status: number } | void)
		| undefined = undefined
): Promise<{ session: Action | null; transactionId: number | null; idTag: { parentIdTag: string; expiryDate: Date }; message: string; status: number } | void> {
	try {
		return new Promise(async (resolve, reject) => {
			if (tx) {
				//! add proper error handling for no tx scenario
				try {
					if (tx.topic === "StartTransaction") {
						let newCss: Action | null | undefined;
						if (!tx.componentId) {
							if (rej)
								rej({
									session: null,
									transactionId: null,
									idTag: {
										parentIdTag: (tx.payload as Record<string, any>)?.idTag,
										expiryDate: (tx.metadata as Record<string, any>)?.expiryDate,
									},
									message: "Didn't find any componentId for StartTransaction: " + tx.id,
									status: 500,
								});
							else
								reject({
									session: null,
									transactionId: null,
									idTag: {
										parentIdTag: (tx.payload as Record<string, any>)?.idTag,
										expiryDate: (tx.metadata as Record<string, any>)?.expiryDate,
									},
									message: "Didn't find any componentId for StartTransaction: " + tx.id,
									status: 500,
								});
							return;
						}
						if (actionTx) {
							newCss = await mongo.action.findFirst({
								where: {
									componentIds: {
										has: actionTx.componentId,
									},
									transactionIds: {
										has: actionTx.id,
									},
								},
							});
						}
						if (!newCss) {
							newCss = await createOneAction({
								action: {
									data: {
										componentIds: [tx.componentId],
										transactionIds: [tx.id],
										metadata: { ...(tx.payload as Record<string, any>) }, //!
										actionType: "SESSION",
										status: true,
									},
								},
							});
						}
						let expDate = new Date((newCss.metadata as Record<string, any>)?.expiryDate);
						await mongo.transaction.update({
							data: {
								actionId: newCss.id,
							},
							where: {
								id: tx.id,
							},
						});
						if (res)
							res({
								session: newCss,
								transactionId: Number(newCss.createdAt.getTime()),
								idTag: { parentIdTag: (newCss.metadata as Record<string, any>)?.idTag, expiryDate: expDate },
								message: "ChargingStationSession for StartTransaction Created.",
								status: 200,
							});
						else
							resolve({
								session: newCss,
								transactionId: Number(newCss.createdAt.getTime()),
								idTag: { parentIdTag: (newCss.metadata as Record<string, any>)?.idTag, expiryDate: expDate },
								message: "ChargingStationSession for StartTransaction Created.",
								status: 200,
							});
					} else if (tx.topic === "StopTransaction" && tx.actionId) {
						let payload = tx.payload as Record<string, any>;
						mongo.action.findFirst({
							where: {
								transactionIds: {
									has: tx.id,
								},
							},
						});
						readOneAction({
							action: {
								where: {
									id: tx.actionId,
								},
							},
						})
							.then((css) => {
								if (!css) {
									logger.info(
										"No ChargingStationSession linked to this StopTransaction/RemoteStopTransaction. Review Transaction Id submitted: " +
											tx.id
									);
									resolve({
										session: null,
										transactionId: null,
										idTag: { parentIdTag: payload.idTag, expiryDate: payload.expiryDate },
										message:
											"No ChargingStationSession linked to this StopTransaction/RemoteStopTransaction. Review Transaction Id submitted.",
										status: 201,
									});
								} else if (css && css.status) {
									//Check here later
									let expDate = new Date((css.metadata as Record<string, any>)?.expiryDate);
									let energyImport = 0;
									updateOneAction({
										//! This might create an issue due to its asynchronicity. Check later
										action: {
											where: {
												id: css.id,
											},
											data: {
												transactionIds: {
													push: tx.id,
												},
												status: false,
											},
										},
									}).then(async (updatedAction) => {
										let meterValues: Array<{ unit: string; context: string; measurand: string; location: string; value: string }> = (
											await mongo.transaction.findMany({
												where: {
													id: {
														in: updatedAction.transactionIds,
													},
												},
											})
										)
											.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())
											.map((e) => JSON.parse((e.payload as Record<string, any>)?.meterValue?.sampledValue))
											.filter((e) => e.measurand === "Energy.Active.Import.Register");
										if (meterValues.length) {
											//! Use tx.payload to check if it is meter value or not?
											energyImport = parseFloat(meterValues[meterValues.length - 1].value);
											energyImport -= parseFloat(meterValues[meterValues.length - 1].value);
										}
										readOneDevice({
											device: {
												where: {
													id: "", //!
												},
												include: {
													PricingPolicy: true,
												},
											},
										}).then((station) => {
											if (station) {
												// readOneProject({
												// 	project: {
												// 		where: {
												// 			id: station.projectId,
												// 		},
												// 		include: {}, //!
												// 	},
												// }).then(async (project) => {
												// 	// let chargingFee = 0 //! Correct this formula
												// 	// 	// ((station.pricingPolicy?.price || 0 + project.sessionTariff?.price || 0) * energyImport) / 1000 +
												// 	// 	// 	project.serviceFee?.price || 0 + (project?.reservationFee?.price || 0);
												// 	// css.amount = chargingFee;
												// 	// css.save((err, saveStatus) => {
												// 	// 	logger.info("Charging Session Closed for Station: " + tx.chargingStation);
												// 	// 	resolve({
												// 	// 		session: css,
												// 	// 		transactionId: Number(css.createdAt),
												// 	// 		idTag: { parentIdTag: css.idTag, expiryDate: expDate },
												// 	// 		message: "ChargeStationSession updated for the StopTransaction Request.",
												// 	// 		status: 200,
												// 	// 	});
												// 	// });
												// });
											}
										});
									});
								} else {
									let promises = new Promise((res, rej) => {
										let expDate = new Date((css.metadata as Record<string, any>)?.expiryDate);
										if (!css.status) {
											res({
												session: css,
												transactionId: Number(css.createdAt.getTime()),
												idTag: { parentIdTag: (css.metadata as Record<string, any>)?.idTag, expiryDate: expDate },
												message: "ChargeStationSession updated for the StopTransaction Request.",
											});
										}
										updateOneAction({
											action: {
												where: {
													id: css.id,
												},
												data: {
													status: false,
													transactionIds: [...css.transactionIds, tx.id],
												},
											},
										})
											.then((updatedAction: Action) => {
												logger.info({
													session: updatedAction,
													transactionId: Number(updatedAction.createdAt.getTime()),
													idTag: { parentIdTag: (updatedAction.metadata as Record<string, any>).idTag, expiryDate: expDate },
													message: "ChargeStationSession updated for the StopTransaction Request.",
												});
												logger.info(
													"Multiple Charging Stations Sessions detected, Session Closed: " +
														updatedAction.id +
														", for Component:" +
														tx.componentId
												);
												res({
													session: updatedAction,
													transactionId: Number(updatedAction.createdAt.getTime()),
													idTag: { parentIdTag: (updatedAction.metadata as Record<string, any>).idTag, expiryDate: expDate },
													message: "ChargeStationSession updated for the StopTransaction Request.",
												});
											})
											.catch((err) => {
												logger.error(err);
												rej(err);
											});
									});
									Promise.all([promises])
										.then((resp: any) => {
											resolve({
												session: resp[0].session as any, //! might not be updated and change any
												transactionId: Number(css.createdAt.getTime()),
												idTag: {
													parentIdTag: (css.metadata as Record<string, any>).idTag,
													expiryDate: (tx.metadata as Record<string, any>).expiryDate,
												},
												message:
													"Multiple ChargingStationSession linked to this StopTransaction/RemoteStopTransaction. Review Transaction Id submitted.",
												status: 200,
											});
										})
										.catch((err) => {
											logger.error(err);
										});
								}
							})
							.catch((err) => {
								reject({
									session: null,
									transactionId: null,
									idTag: null,
									message: "Find Operation Error when Looking for ChargingStationSession: " + err,
									status: 500,
								});
							});
					}
				} catch (err) {
					if (rej)
						rej({
							session: null,
							transactionId: null,
							idTag: {
								parentIdTag: (tx.payload as Record<string, any>)?.idTag,
								expiryDate: (tx.metadata as Record<string, any>)?.expiryDate,
							},
							message: "ChargingStationSession for StartTransaction was not created due to an error: " + err,
							status: 500,
						});
					else
						reject({
							session: null,
							transactionId: null,
							idTag: {
								parentIdTag: (tx.payload as Record<string, any>)?.idTag,
								expiryDate: (tx.metadata as Record<string, any>)?.expiryDate,
							},
							message: "ChargingStationSession for StartTransaction was not created due to an error: " + err,
							status: 500,
						});
				}
			}
		});
	} catch (err) {
		logger.error(err);
	}
}

/**
 * Handles an OCPP request.
 *
 * @param {any} ws - The WebSocket object.
 * @param {Device} station - The device for which request is being handled.
 * @param {[number, string, string, any]} message - The message being sent to the server or being recieved to server.
 * @param {boolean} isServerRequest - A boolean indicating whether the request is initiated by the server.
 * @param {any} wsUI - The WebSocket object for the user interface.
 * @param {Record<string, Function>} logger - A logger object with which we can log outputs of the action.
 * @param {Action} [Action] - An optional parameter representing an Action.
 */
function requestHandler(
	ws: any,
	station: Device,
	message: [number, string, string, any],
	isServerRequest: boolean,
	wsUI: any,
	logger: Record<string, Function>,
	Action?: Action
) {
	_logger = logger;
	return new Promise((resolve, reject) => {
		try {
			if (isServerRequest) {
				sendServerRequest(ws, message, station, wsUI, resolve, reject, Action);
			} else {
				sendConfirmationRequest(ws, message, station, wsUI, resolve, reject);
			}
		} catch (err) {
			reject({ status: 500, message: err });
		}
	});
}

/**
 * Handles a server request message.
 *
 * @param {[number, string, string, any]} message - The message being sent to the server or being recieved to server.
 * @param {Device} station - The device for which request is being handled.
 * @returns {Promise<void>} A Promise that resolves when the server request message is handled.
 */
async function handleServerRequestMessage([messageType, messageId, action, payload]: [number, string, string, any], station: Device) {
	let modreq = [messageType, `"` + messageId + `"`, `"` + action + `"`, JSON.stringify(payload)];
	return "[" + modreq.toString() + "]";
}

/**
 * Asynchronously validates a confirmation status.
 *
 * @param {string} action - OCPP Action
 * @param {[number, string, string, any]} message - The message being sent to the server or being recieved to server.
 * @param {Device} station - The device for which request is being handled.
 * @returns {Promise<[string, Record<string, any>]>} A Promise that resolves to an array containing a string and a Record.
 *   - The first element of the array is a string representing the validation status.
 *   - The second element is a Record containing additional information.
 * @throws {Error} If the validation fails, an Error is thrown.
 */
async function ConfStatusValidator(action: string, message: [number, string, string, any], station: Device): Promise<[string, Record<string, any>]> {
	if (message[3].idTag) {
		return new Promise((resolve, reject) => {
			readOneDevice({
				device: {
					where: {
						id: station.id,
					},
					include: {
						AccessPolicy: true,
						Components: true,
					},
				},
			}).then((updatedDevice: (Device & { AccessPolicy?: AccessPolicy | null; Components?: Component[] | [] | null }) | null) => {
				isAuth(updatedDevice, action, message, message[3].idTag, resolve, reject);
			});
		});
	} else {
		let expiryDate: Date = new Date();
		expiryDate.setSeconds(expiryDate.getSeconds() + 30);
		return ["Invalid", { idTag: "NotApplicable", expiryDate: expiryDate }];
	}
}

/**
 * Asynchronously handles a confirmation message.
 *
 * @param {string} action - The action associated with the confirmation message.
 * @param {[number, string, string, any]} message - The message being sent to the server or being recieved to server
 * @param {Device} station - The device for which request is being handled.
 * @returns {Promise<string>} A Promise that resolves to a string representing the response message for confirmtion status.
 * @throws {Error} If an error occurs during the handling process, an Error is thrown.
 */
async function handleConfMessage(action: string, message: [number, string, string, any], station: Device): Promise<string> {
	let resp: string;
	let currentTime: Date = new Date();
	let authStatus: [string, Record<string, any>] = await ConfStatusValidator(action, message, station);
	let expiryDate = () => {
		if (authStatus[1]) {
			return authStatus[1].expiryDate;
		} else {
			let expiryDate: Date = new Date();
			expiryDate.setSeconds(expiryDate.getSeconds() + 30);
			return expiryDate;
		}
	};
	let conf: [number, string] = [3, `"` + message[1] + `"`];
	if (action === "Authorize") {
		conf.push(
			JSON.stringify({
				idTagInfo: { expiryDate: expiryDate(), parentIdTag: message[3].idTag, status: authStatus[0] },
			})
		);
	} else if (action === "BootNotification") {
		let confStatus = () => {
			return "Accepted";
			// if (station.id === message[3].boxSerialNumber) return "Accepted"; //! Later add proper validation!
			// else return "Accepted"; //'Rejected'
		};
		updateOneDevice({
			device: {
				where: {
					id: station.id,
				},
				data: {
					deviceStatus: "ACTIVE",
				},
			},
		})
			.then((updatedDevice) => {
				if (updatedDevice.metadata) _logger.info("Charging Station " + updatedDevice.id + " has been Booted");
			})
			.catch((err) => _logger.error(err));
		conf.push(JSON.stringify({ status: confStatus(), currentTime: currentTime, interval: 60 }));
	} else if (action === "Heartbeat") {
		conf.push(JSON.stringify({ currentTime: currentTime }));
	} else if (action === "MeterValues") {
		if (message[3].transactionId) {
			try {
				readOneDevice({
					device: {
						where: {
							id: station.id,
						},
						include: {
							Components: true,
						},
					},
				})
					.then((freshStation: (Device & { Components?: Component[] }) | null) => {
						if (freshStation?.Components) {
							//! Handle the else condition properly
							let station = freshStation;
							mongo.action
								.findFirst({
									where: {
										createdAt: new Date(message[3].transactionId),
										componentIds: {
											hasSome: station.Components?.map((e) => e.id),
										},
									},
								})
								.then(async (freshAction: Action | null) => {
									if (freshAction) {
										let recentEnergyConsumption = 0;
										let meterValues: Array<{ unit: string; context: string; measurand: string; location: string; value: string }> = (
											await mongo.transaction.findMany({
												where: {
													id: {
														in: freshAction.transactionIds,
													},
												},
											})
										)
											.filter((e) => (e.payload as Record<string, any>)?.meterValue)
											.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())
											.map((e) => (e.payload as Record<string, any>)?.meterValue[0]?.sampledValue);

										let {
											transaction: newTransaction,
										}: {
											transaction: Transaction | null;
											chargingStation: string | null;
											session: null;
											err: any;
											status: number | string;
										} = await createChargingStationTransaction(
											action,
											message[3].idTag,
											station.id,
											message[3],
											expiryDate(),
											null,
											freshAction
										);
										//! Use tx.payload to check if it is meter value or not?
										if (newTransaction) {
											updateOneAction({
												action: {
													where: {
														id: freshAction.id,
													},
													data: {
														transactionIds: [...freshAction.transactionIds, newTransaction.id],
													},
												},
											});
										}
										meterValues.push(message[3].meterValue[0].sampledValue);
										// recentEnergyConsumption = parseFloat(meterValues[meterValues.length - 1].value) - parseFloat(meterValues[0].value);
										// readOneDevice({
										// 	device: {
										// 		where: {
										// 			id: freshAction.Connections[0].deviceId,
										// 		},
										// 		include: {
										// 			PricingPolicy: true,
										// 		},
										// 	},
										// }).then((freshDevice: (Device & { PricingPolicy?: PricingPolicy }) | null) => {
										// 	if (freshDevice) {
										// 		readOneProject({
										// 			project: {
										// 				where: {
										// 					id: freshDevice.projectId,
										// 				},
										// 			},
										// 		}).then(async (freshProject: Project | null) => {
										// 			if (freshProject) {
										// 				let energyVal = recentEnergyConsumption;
										// 				let amount: number =
										// 					(((freshDevice.PricingPolicy?.amount || 0) + (freshProject.sessionTariff?.price || 0)) *
										// 						parseFloat(energyVal + "")) /
										// 						1000 +
										// 					(freshProject.serviceFee.price || 0);
										// 				_logger.info("Meter Value: " + [message[3].meterValue[0].sampledValue]);
										// 				updateOneAction({
										// 					action: {
										// 						data: {
										// 							metadata: {
										// 								set: {
										// 									amount: amount,
										// 								},
										// 							},
										// 						},
										// 						where: {},
										// 					},
										// 				}).then((updatedAction) => {
										// 					if (updatedAction) {
										// 						_logger.info(
										// 							"Charging Station " +
										// 								(freshDevice.metadata as Record<string, any>).boxSerialNumber +
										// 								" Session " +
										// 								updatedAction.id +
										// 								"Meter Value was updated with: " +
										// 								message[3].meterValue[0].sampledValue
										// 						);
										// 					}
										// 				});
										// 			}
										// 		});
										// 	}
										// });
									}
								})
								.catch((err) => {
									logger.error("MeterValues: " + err);
								});
						}
					})
					.catch((err) => {
						logger.error("MeterValues: " + err);
					});
			} catch (err) {
				_logger.error(err);
			}
		}
		conf.push(JSON.stringify({}));
	} else if (action === "DataTransfer") {
		conf.push(JSON.stringify({ status: "Accepted", data: "Confirmation Data" }));
	} else if (action === "DiagnosticsStatusNotification") {
		conf.push(JSON.stringify({}));
	} else if (action === "FirmwareStatusNotification") {
		conf.push(JSON.stringify({}));
	} else if (action === "StartTransaction") {
		try {
			let freshStation: Device | null = await readOneDevice({
				device: {
					where: {
						id: station.id,
					},
				},
			});
			let expirationTime: Date = expiryDate();
			let now = new Date();
			let csResp = await createChargingStationTransaction(
				action,
				message[3].idTag,
				station.id.toString(),
				message[3],
				expirationTime,
				message[3].transactionId
			);
			if (csResp.transaction) {
				if (authStatus[0] === "Accepted") {
					let component = (
						await mongo.component.findMany({
							// Change this to findFirst
							where: {
								deviceId: freshStation?.id,
							},
						})
					).find((e) => (e.metadata as Record<string, any>)?.connectorNumber === message[3].connectorId);
					if (component) {
						let recentRemoteStartTransaction = await mongo.transaction.findFirst({
							orderBy: {
								createdAt: "desc",
							},
							where: {
								topic: "RemoteStartTransaction",
								componentId: component.id,
							},
						});
						let recentStopTransaction = await mongo.transaction.findFirst({
							where: {
								topic: {
									in: ["StopTransaction", "MeterValues"], //! if metervalues are called post session somehow, it might create an issue.
								},
								componentId: component.id,
								createdAt: {
									gte: recentRemoteStartTransaction?.createdAt,
								},
								...(recentRemoteStartTransaction?.actionId ? { actionId: recentRemoteStartTransaction.actionId } : {}),
							},
						});
						let css;
						if (recentStopTransaction) {
							// ({ session: newCss, transactionId: Number(newCss.initiationDate), idTag: { parentIdTag: newCss.idTag, expiryDate: expDate }, message: 'ChargingStationSession for StartTransaction Created.', status: 200 })
							css = await createChargeSession(csResp.transaction);
						} else {
							css = await createChargeSession(csResp.transaction, recentRemoteStartTransaction);
						}
						// There is no place to put expiryDate.
						if (css?.session) {
							let tid = css.session.createdAt.getTime();
							if (component) {
								if (css.status === 200 && css.session) {
									conf.push(
										JSON.stringify({
											idTagInfo: {
												expiryDate: (csResp.transaction.payload as Record<string, any>)?.expiryDate || now.toISOString(), // No expiry in transaction
												parentIdTag: (csResp.transaction.payload as Record<string, any>)?.idTag, // Where to place Id Tag.
												status: authStatus[0],
											},
											transactionId: tid,
										})
									);
								} else {
									conf.push(
										JSON.stringify({
											idTagInfo: {
												expiryDate: now.toISOString(),
												parentIdTag: (csResp.transaction.payload as Record<string, any>)?.idTag,
												status: "Rejected",
											},
										})
									);
								}
							}
						} else {
							conf.push(
								JSON.stringify({
									idTagInfo: {
										expiryDate: now.toISOString(),
										parentIdTag: (csResp.transaction.payload as Record<string, any>)?.idTag,
										status: "Rejected",
									},
								})
							);
						}
					}
				}
			}
			//logger.info(resp);
		} catch (err) {
			_logger.error(err);
		}
	} else if (action === "StatusNotification") {
		readOneDevice({
			device: {
				where: {
					id: station.id,
				},
			},
		})
			.then(async (doc) => {
				if (doc) {
					if (
						!(
							message[3].status === "Available" ||
							message[3].status === "Preparing" ||
							message[3].status === "Charging" ||
							message[3].status === "SuspendedEVSE" ||
							message[3].status === "SuspendedEV" ||
							message[3].status === "Finishing" ||
							message[3].status === "Reserved" ||
							message[3].status === "Unavailable" ||
							message[3].status === "Faulted"
						)
					) {
						message[3].status = "Faulted";
					}
					if (message[3].connectorId === 0) {
						updateOneDevice({
							device: {
								data: {
									deviceStatus: message[3].status.toUpperCase(),
								},
								where: {
									id: doc.id,
								},
							},
						});
					} else {
						let component = (
							await mongo.component.findMany({
								// Change this to findFirst
								where: {
									deviceId: doc?.id,
								},
							})
						).find((e) => (e.metadata as Record<string, any>)?.connectorNumber === message[3].connectorId);
						if (component) {
							updateOneComponent({
								component: {
									where: {
										id: component.id,
									},
									data: {
										componentState: message[3].status.toUpperCase(), //! Where to place charging status of component
									},
									include: {
										Device: {
											include: {
												Components: true,
											},
										},
									},
								},
							}).then((updatedComponent: Component & { Device?: Device & { Components?: Component[] } }) => {
								if (!updatedComponent || !updatedComponent.Device || !updatedComponent.Device.Components) {
									_logger.error("No component was updated!");
								} else {
									let availableConnectors = updatedComponent.Device?.Components.filter((e) => {
										return e.componentState === "AVAILABLE";
									});
									let usedConnectors = updatedComponent.Device?.Components.filter((e) => {
										return e.componentState !== "UNAVAILABLE";
									});
									if (message[3].status === "FAULTED") {
										_logger.info(
											"Charging Station " + station.id + "'s Connector " + message[3].connectorId + " status updated to Faulted"
										);
									}
									let newComponentState: "CHARGING" | "UNAVAILABLE" | "AVAILABLE" | "" = "";
									if (availableConnectors.length === 0) {
										if (usedConnectors.length !== 0) newComponentState = "CHARGING";
										else newComponentState = "UNAVAILABLE";
									} else {
										newComponentState = "AVAILABLE";
									}
									updateOneComponent({
										component: {
											data: {
												componentState: newComponentState,
											},
											where: {
												id: updatedComponent.id,
											},
										},
									});
								}
							});
						}
					}
				}
			})
			.catch((err) => {
				_logger.error(err);
				_logger.info("Charging Station " + station.id + " status updated to " + message[3].status);
			});
		conf.push(JSON.stringify({}));
	} else if (action === "StopTransaction") {
		try {
			let expirationTime = expiryDate();
			let csResp = await createChargingStationTransaction(
				action,
				message[3].idTag,
				station.id.toString(),
				message[3],
				expirationTime,
				message[3].transactionId
			);
			if (csResp.transaction) {
				await mongo.action.updateMany({
					data: {
						transactionIds: {
							push: csResp.transaction?.id,
						},
						status: false,
					},
					where: {
						createdAt: new Date(message[3].transactionId),
					},
				});
			}
			conf.push(
				JSON.stringify({
					idTagInfo: {
						expiryDate: expirationTime,
						parentIdTag: message[3].idTag,
						status: authStatus[0],
					},
				})
			);
		} catch (err) {
			_logger.error(err);
		}
	} else {
		_logger.info("Action not authorized... yet");
	}
	resp = "[" + conf.toString() + "]";
	return resp;
}

/**
 * Handles the Confirmation message and sends a confirmation response using the OCPP client WebSocket.
 *
 * @param {any} wsOCPPClient - The OCPP client WebSocket object.
 * @param {[number, string, string, any]} message - The message being sent to the server or being recieved to server
 * @param {Device} station - The device for which request is being handled.
 * @param {any} wsUI - The WebSocket object for the user interface.
 * @param {Function} cbres - The callback function to be executed on successful confirmation.
 * @param {Function} cbrej - The callback function to be executed on rejected confirmation.
 */
function sendConfirmationRequest(wsOCPPClient: any, message: [number, string, string, any], station: Device, wsUI: any, cbres: Function, cbrej: Function) {
	try {
		let [messageType, messageId, action, payload] = message;
		handleConfMessage(action, message, station).then((resp) => {
			//sendUISocketMessage(wsUI, resp)
			wsOCPPClient.send(resp, (err: any) => {
				if (err) cbrej({ status: 400, message: err });
				else {
					let message = action + " Confirmation sent to " + station.id + ": " + resp;
					sendUISocketMessage(wsUI, message);
					_logger.info(message);
					cbres({ status: 200, message: message });
				}
			});
		});
	} catch (err) {
		cbrej({ status: 500, message: err });
	}
}

/**
 * Asynchronously sends a session request using the WebSocket.
 *
 * @param {any} ws - The WebSocket object.
 * @param {[number, string, string, any]} req - The message being sent to the server or being recieved to server
 * @param {Device} station - The device for which request is being handled.
 * @param {any} wsUI - The WebSocket object for the user interface.
 * @param {Function} cbres - The callback function to be executed on successful session request.
 * @param {Function} cbrej - The callback function to be executed on rejected session request.
 * @param {{
*   transaction: Transaction | null;
*   chargingStation: string | null;
*   session: null;
*   err: any;
*   status: number | string;
* }} tx - The transaction object.
* @param {Action} [Action] - An optional parameter representing an Action.
* @throws {Error} If an error occurs during the asynchronous process.
* @returns {Promise<void>} A Promise that resolves when the session request is sent.
*/
async function sendSessionRequest(
	ws: any,
	req: [number, string, string, any],
	station: Device,
	wsUI: any,
	cbres: Function,
	cbrej: Function,
	tx: { transaction: Transaction | null; chargingStation: string | null; session: null; err: any; status: number | string },
	Action?: Action
) {
	let [messageType, messageId, action, payload] = req;
	let resp: any;
	try {
		if (tx.transaction && tx.transaction.topic === "RemoteStartTransaction") {
			let listener = (raw: any) => {
				if (ws.isAlive === true) {
					if (Buffer.isBuffer(raw)) {
						raw = raw.toString();
					}
					let msg = JSON.parse(raw.data);
					if (msg[2] === "StartTransaction" && msg[3].idTag === payload.idTag) {
						let log = "StartTransaction " + msg[1] + " initiated by RemoteStartTransaction: " + req;
						_logger.info(log);
						sendUISocketMessage(wsUI, log);
						cbres({ status: 200, message: log, transaction: tx.transaction, startTransaction: msg });
						ws.removeEventListener("message", listener);
					}
				}
			};
			ws.addEventListener("message", listener);
			resp = await handleServerRequestMessage(req, station);
			ws.send(resp, (err: any) => {
				if (err) {
					_logger.error("Websocket Error: " + err);
					if (tx.transaction) {
						tx.status = "Invalid";
						updateOneTransaction({
							transaction: {
								where: {
									id: tx.transaction.id,
								},
								data: {
									payload: { ...(tx.transaction.payload as Record<string, any>), expiryDate: new Date().toISOString() },
								},
							},
						});
						cbrej({ status: 400, message: err, transaction: tx.transaction });
					}
				} else {
					let message = action + " Request sent to " + station.id + " with the following payload: " + resp;
					sendUISocketMessage(wsUI, message);
					_logger.info(message);
				}
			});
		} else if (tx.transaction && tx.transaction.topic === "RemoteStopTransaction") {
			readOneDevice({
				device: {
					where: {
						id: station.id,
					},
				},
			})
				.then(async (freshStation: Device | null) => {
					if (freshStation) {
						//! handle else properly.
						let listener = (raw: any) => {
							if (ws.isAlive === true) {
								if (Buffer.isBuffer(raw)) {
									raw = raw.toString();
								}
								let msg = JSON.parse(raw.data);
								if (msg[2] === "StopTransaction" && msg[3].transactionId === payload.transactionId) {
									let log = "StopTransaction " + msg[1] + " initiated by RemoteStopTransaction: " + req;
									_logger.info(log);
									sendUISocketMessage(wsUI, log);
									cbres({ status: 200, message: log, transaction: tx.transaction, startTransaction: msg });
									ws.removeEventListener("message", listener);
								}
							}
						};
						ws.addEventListener("message", listener);
						req[3] = { transactionId: payload.transactionId };
						resp = await handleServerRequestMessage(req, freshStation);
						ws.send(resp, (err: any) => {
							if (err) {
								_logger.error("Websocket Error: " + err);
								if (tx.transaction) {
									tx.status = "Invalid";
									updateOneTransaction({
										transaction: {
											where: {
												id: tx.transaction.id,
											},
											data: {
												payload: { ...(tx.transaction.payload as Record<string, any>), expiryDate: new Date().toISOString() },
											},
										},
									});
									mongo.action.updateMany({
										data: {
											transactionIds: {
												push: tx.transaction.id,
											},
										},
										where: {
											createdAt: new Date(payload.transactionId),
										},
									});
									cbrej({ status: 400, message: err, transaction: tx.transaction });
								}
							} else {
								let message = action + " Request sent to " + station.id + " with the following payload: " + resp;
								sendUISocketMessage(wsUI, message);
								_logger.info(message);
							}
						});
					}
				})
				.catch((err) => {
					logger.error(err);
				});
		} else {
			cbrej({ status: 500, message: "Invalid Transaction", transaction: tx.transaction });
		}
	} catch (err) {
		logger.error(err);
	}
}

/**
 * Asynchronously sends a server request using the WebSocket.
 *
 * @param {any} ws - The WebSocket object.
 * @param {[number, string, string, any]} req - The message being sent to the server or being recieved to server
 * @param {Device} station - The device for which request is being handled.
 * @param {any} wsUI - The WebSocket object for the user interface.
 * @param {Function} cbres - The callback function to be executed on successful server request.
 * @param {Function} cbrej - The callback function to be executed on rejected server request.
 * @param {Action} [Action] - An optional parameter representing an Action.
 * @throws {Error} If an error occurs during the asynchronous process.
 * @returns {Promise<void>} A Promise that resolves when the server request is sent.
 */
async function sendServerRequest(ws: any, req: [number, string, string, any], station: Device, wsUI: any, cbres: Function, cbrej: Function, Action?: Action) {
	try {
		let [messageType, messageId, action, payload] = req;
		let [confStatus, idToken] = (await ConfStatusValidator(action, req, station)) as [string, Record<string, any>];
		createChargingStationTransaction(action, idToken.idTag, station.id.toString(), payload, idToken.expiryDate, null, Action)
			.then(async (tx) => {
				if (tx.transaction) {
					req[1] = tx.transaction.id.toString();
					if (tx.transaction?.topic === "RemoteStartTransaction" || tx.transaction?.topic === "RemoteStopTransaction") {
						sendSessionRequest(ws, req, station, wsUI, cbres, cbrej, tx, Action);
					} else {
						let resp = await handleServerRequestMessage(req, station);
						ws.send(resp, (err: any) => {
							if (err) {
								_logger.error("Websocket Error: " + err);
								if (tx.transaction) {
									tx.status = "Invalid";
									updateOneTransaction({
										transaction: {
											where: {
												id: tx.transaction.id,
											},
											data: {
												payload: { ...(tx.transaction.payload as Record<string, any>), idTag: new Date().toISOString() },
											},
										},
									});
									cbrej({ status: 400, message: err, transaction: tx.transaction });
								}
							} else {
								let message = action + " Request sent to " + station.id + " with the following payload: " + resp;
								sendUISocketMessage(wsUI, message);
								_logger.info(message);
								cbres({ status: 200, message: message, transaction: tx.transaction });
							}
						});
					}
				}
				//sendUISocketMessage(wsUI, resp);
			})
			.catch((err) => {
				_logger.error(err);
			});
	} catch (err) {
		cbrej({ status: 500, message: err });
	}
}

module.exports = requestHandler;
