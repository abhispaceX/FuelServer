/**
 * This file contains routes related to Communication Policy API router
 */

import * as controller from "../../controllers/mqtt/ctr-iot-firmware";

import express, { NextFunction, Request, Response } from "express";

import { cacheMiddleware } from "../../middleware/caching/mw-cache";
import { handleActionRouting } from "../../controllers/api/ctrl-action";
import { mongo } from "../../data/prisma";
import { serverLogger } from "../../middleware/logger/serverLogger";
import { sanitizeAndValidate } from "../../middleware/route-validations";
import { validateCreateCommunicationPolilcy } from "../../middleware/route-validations/rvs-communicationPolicy";

const router = express.Router();

/**
 * This is a router which is used to perform a create one operation on communication policy and return it in response.
 *
 * @function
 * @name createOneCommunicationPolicyAPIHandler
 * @memberof router
 * @param {Request} req - Express Request object containing client request information.
 * @param {Response} res - Express Response object for sending the server response.
 * @param {NextFunction} next - Express NextFunction to pass control to the next middleware.
 *
 * @throws {Error} If there is an error while handling the action routing.
 *
 */
router.post("/action/create", [sanitizeAndValidate(validateCreateCommunicationPolilcy())], async (req: Request, res: Response, next: NextFunction) => {

});


export default router;
