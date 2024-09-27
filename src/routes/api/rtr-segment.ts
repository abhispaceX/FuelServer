import express, { NextFunction, Request, Response } from "express";
import {
	srvcSegmentCreateType,
	srvcSegmentDelete,
	srvcSegmentDeleteMany,
	srvcSegmentReadById,
	srvcSegmentReadByIdType,
	srvcSegmentReadMany,
	srvcSegmentReadManyById,
	srvcRevisionCreate,
	srvcRevisionCreateMany,
} from "../../core/services";
import {
	validateSegmentCreate,
	validateSegmentDelete,
	validateSegmentRead,
	validateSegmentUpdate,
	validateSegmentsCreateMany,
	validateSegmentsDeleteMany,
	validateSegmentsReadMany,
	validateSegmentsUpdateMany,
} from "../../middleware/route-validations/rvs-segment";

import { handleAuthRouting } from "../../middleware/authentication/mw-auth";
import { cacheRoute } from "../../core/caching/mw-cache";
import { sanitizeAndValidate } from "../../middleware/route-validations";
import { ErrorCodes, ServerError } from "../../core/utils/errors/errorHandler";
import { serverLogger } from "../../core/utils/logger/serverLogger";
import { CreateThingGroupResponse } from "@aws-sdk/client-iot";
import { handleSegmentCreate, handleSegmentCreateMany, handleSegmentUpdate, handleSegmentUpdateMany } from "../../core/controllers/api/ctrl-segment";

/**
 * This file contains routes related to Segment API router
 */

const router = express.Router({ mergeParams: true });

/**
 * @typedef {Object} SegmentAndSegmentThingGroupResult
 * @property {Segment} SegmentThingGroup - The Parameter object.
 * @property {SegmentThingGroup} SegmentThingGroup - The Vendor object.
 */

/**
 * This is a router which is used to perform a create operation on Segment and return Segment and Segment Thing Group in response.
 *
 * @function
 * @name POST /api/segment/create/one
 *
 * @property {string} name - The name of the segment. Must be a non-empty string.
 * @property {string} communicationPolicyId - The communication policy ID. Must be a non-empty string.
 * @property {string | undefined} [description] - (Optional) The description of the segment. Must be a string.
 * @property {string | undefined} [segmentCode] - (Optional) The segment code name. Must be a non-empty string.
 * @property {string | undefined} [image] - (Optional) The image URL. Must be a non-empty S3 URL provided by Lighthouse.
 * @property {boolean | undefined} [isSecure] - (Optional) The isSecure flag. Must be a boolean.
 * @property {object | undefined} [metadata] - (Optional) The metadata. Must be an object.
 * @property {object[] | undefined} [tags] - (Optional) The tags. Must be an array of objects with { key: string, value: string } format.
 * @property {string | undefined} [tags.key] - (Optional) Tag key. Must be a non-empty string.
 * @property {string | undefined} [tags.value] - (Optional) Tag value. Must be a non-empty string.
 * @property {number | undefined} [componentCount] - (Optional) The component count. Must be a number between 1 and 20.
 * @property {object[] | undefined} [parameterConfiguration] - (Optional) The parameter configuration. Must be an array of objects.
 * @property {string} [parameterConfiguration.parameterId] - The parameter ID. Must be a string.
 * @property {number[] | undefined} [parameterConfiguration.pins] - (Optional) The pins. Must be an array of numbers.
 * @property {"DEVICE" | "COMPONENT"} [parameterConfiguration.type] - (Optional) The type. Must be a non-empty string and one of the valid parameter types.
 * @property {number | undefined} [parameterConfiguration.componentNumber] - (Optional) The component number. Must be a number between 1 and 20.
 *
 * @return {SegmentAndSegmentThingGroupResult} - Express Response object includes Segment and Segment Thing Group for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.post(
	"/create/one",
	[handleAuthRouting, sanitizeAndValidate(validateSegmentCreate())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.cluster) throw new ServerError("Could not find Cluster. Invalid Read operation", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
			const { segment } = await handleSegmentCreate(req.body, req?.cluster?.id);
			res.status(200).json({ data: { segment }, message: "Segment Created Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a router which is used to perform a read operation on Segment and return it in response.
 *
 * :segmentId should be replaced with the Id of the Segment.
 *
 * @function
 * @name GET /api/segment/read/one/:segmentId
 *
 * @return {Segment} - Express Response object includes Segment for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.get(
	"/read/one/:segmentId",
	[handleAuthRouting, sanitizeAndValidate(validateSegmentRead())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			serverLogger.info("Segment Successfully Retrieved: " + req?.segment?.id, {
				documentId: req?.segment?.id,
				documentName: req?.segment?.name,
				documentType: "SEGMENT",
				operation: "READ",
				ref: {
					projectId: req?.segment?.projectId,
					spaceId: req?.segment?.spaceId,
					DeviceIds: req?.segment?.DeviceIds,
				},
			});
			res.status(200).json({ data: req.segment, message: "Segment Type Policy Retrieved Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a router which is used to perform a update operation on Segment and return it in response.
 *
 * :segmentId should be replaced with the Id of the Segment.
 *
 * @function
 * @name PATCH /api/segment/update/one/:segmentId
 *
 * @property {string | undefined} [name] - (Optional) The name of the segment. Must be a non-empty string.
 * @property {string | undefined} [communicationPolicyId] - (Optional) The communication policy ID. Must be a non-empty string.
 * @property {string | undefined} [description] - (Optional) The description of the segment. Must be a string.
 * @property {string | undefined} [segmentCode] - (Optional) The segment code name. Must be a non-empty string.
 * @property {string | undefined} [image] - (Optional) The image URL. Must be a non-empty S3 URL provided by Lighthouse.
 * @property {boolean | undefined} [isSecure] - (Optional) The isSecure flag. Must be a boolean.
 * @property {object | undefined} [metadata] - (Optional) The metadata. Must be an object.
 * @property {object[] | undefined} [tags] - (Optional) The tags. Must be an array of objects with { key: string, value: string } format.
 * @property {string | undefined} [tags.key] - (Optional) Tag key. Must be a non-empty string.
 * @property {string | undefined} [tags.value] - (Optional) Tag value. Must be a non-empty string.
 * @property {number | undefined} [componentCount] - (Optional) The component count. Must be a number between 1 and 20.
 * @property {object[] | undefined} [parameterConfiguration] - (Optional) The parameter configuration. Must be an array of objects.
 * @property {string | undefined} [parameterConfiguration.parameterId] - (Optional) The parameter ID. Must be a string.
 * @property {number[] | undefined} [parameterConfiguration.pins] - (Optional) The pins. Must be an array of numbers.
 * @property {"DEVICE" | "COMPONENT"} [parameterConfiguration.type] - (Optional) The type. Must be a non-empty string and one of the valid parameter types.
 * @property {number | undefined} [parameterConfiguration.componentNumber] - (Optional) The component number. Must be a number between 1 and 20.
 *
 * @return {Segment} - Express Response object includes Segment for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.patch(
	"/update/one/:segmentId",
	[handleAuthRouting, sanitizeAndValidate(validateSegmentUpdate())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.segment) throw new ServerError("Invalid Segment Id", ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
			const updatedSegment = await handleSegmentUpdate({ segment: req.segment, data: req.body });
			await srvcRevisionCreate({
				data: {
					documentId: updatedSegment.id,
					newDocument: updatedSegment,
					oldDocument: req.segment,
					requestedUpdate: req.body,
					accountId: req.account?.id,
				},
			});
			res.status(200).json({ data: updatedSegment, message: "Segment Type Updated Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/*
 * Protected Delete Route
 */

/*
 * Protected Delete Route
 */

/**
 * This is a router which is used to perform a delete operation on Segment and return it in response.
 *
 * ":segmentId" should be replaced with the Id of the Segment.
 *
 * @function
 * @name DELETE /api/segment/delete/one/:segmentId
 *
 * @return {Segment} - Express Response object includes Segment for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.delete(
	"/delete/one/:segmentId",
	[handleAuthRouting, sanitizeAndValidate(validateSegmentDelete())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.segment) throw new ServerError("Could not find Segment. Invalid Read operation", ErrorCodes.FAILED_TO_DELETE_DOCUMENT);
			const segment = await srvcSegmentDelete({ where: { id: req.segment?.id } });
			serverLogger.info("Segment Successfully Deleted: " + segment?.id, {
				documentId: segment?.id,
				documentName: segment?.name,
				documentType: "SEGMENT",
				operation: "DELETE",
				ref: {
					projectId: segment?.projectId,
					spaceId: segment?.spaceId,
					DeviceIds: segment?.DeviceIds,
				},
			});
			res.status(200).json({ data: segment, message: "Segment Type Deleted Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a router which is used to perform a create operation on multiple Segments and return array of Segment and Segment Thing Group in response.
 *
 * @function
 * @name POST /api/segment/create/many
 *
 * @property {object[]} data - The array of segment input object.
 * @property {string} data[].name - The name of the segment. Must be a non-empty string.
 * @property {string} data[].communicationPolicyId - The communication policy ID. Must be a non-empty string.
 * @property {string | undefined} [data[].description] - (Optional) The description of the segment. Must be a string.
 * @property {string | undefined} [data[].segmentCode] - (Optional) The segment code name. Must be a non-empty string.
 * @property {string | undefined} [data[].image] - (Optional) The image URL. Must be a non-empty S3 URL provided by Lighthouse.
 * @property {boolean | undefined} [data[].isSecure] - (Optional) The isSecure flag. Must be a boolean.
 * @property {object | undefined} [data[].metadata] - (Optional) The metadata. Must be an object.
 * @property {object[] | undefined} [data[].tags] - (Optional) The tags. Must be an array of objects with { key: string, value: string } format.
 * @property {string | undefined} [data[].tags.key] - (Optional) Tag key. Must be a non-empty string.
 * @property {string | undefined} [data[].tags.value] - (Optional) Tag value. Must be a non-empty string.
 * @property {number | undefined} [data[].componentCount] - (Optional) The component count. Must be a number between 1 and 20.
 * @property {object[] | undefined} [data[].parameterConfiguration] - (Optional) The parameter configuration. Must be an array of objects.
 * @property {string} [data[].parameterConfiguration.parameterId] - The parameter ID. Must be a string.
 * @property {number[] | undefined} [data[].parameterConfiguration.pins] - (Optional) The pins. Must be an array of numbers.
 * @property {"DEVICE" | "COMPONENT"} [data[].parameterConfiguration.type] - (Optional) The type. Must be a non-empty string and one of the valid parameter types.
 * @property {number | undefined} [data[].parameterConfiguration.componentNumber] - (Optional) The component number. Must be a number between 1 and 20.
 *
 * @return {SegmentAndSegmentThingGroupResult[]} - Express Response array of objects includes Segment and Segment Thing Group for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.post(
	"/create/many",
	[handleAuthRouting, sanitizeAndValidate(validateSegmentsCreateMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (req.body.data.length > 20) {
				throw new ServerError(
					"Max Limit Breach: No More than 20 Documents can be created at one time.",
					ErrorCodes.FAILED_TO_CREATE_DOCUMENT
				);
			}
			if (!req.cluster) throw new ServerError("Could not find Cluster. Invalid Read operation", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
			const resp = await handleSegmentCreateMany(req.body.data, req?.cluster?.id);
			const response = resp.filter((res) => res.status === "fulfilled") as
				| PromiseFulfilledResult<{
					segment: srvcSegmentCreateType;
					segmentThingGroup: CreateThingGroupResponse;
				}>[]
				| undefined;
			if (!response) throw new ServerError("No SegmentTypes were created, something went wrong.", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
			res.status(200).json({ data: resp, message: "Segments Created Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a router which is used to perform a read operation on multiple Segment and return it in response.
 *
 * @function
 * @name POST /api/segment/read/many
 *
 * @property {object} where - The condition object for querying records with segment fields.
 * @property {object} [orderBy] - Use orderBy to sort a list of records or a nested list of records by a particular field or set of fields.
 * @property {object} [select] - Use select to return specific fields by assigning true to it.
 * @property {number} [skip] - uses skip to skip a certain number of results.
 * @property {number} [take] - uses take to  select a limited range.
 *
 * @return {Segment[]} - Express Response array of objects includes Segment for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.post(
	"/read/many",
	[handleAuthRouting, sanitizeAndValidate(validateSegmentsReadMany()), cacheRoute()],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			const segments = await srvcSegmentReadMany({
				where: { ...req.body.where, clusterId: req.cluster?.id },
				select: req.body.select,
				orderBy: req.body.orderBy,
				skip: req.body.skip,
				take: req.body.take,
			});
			res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(segments), 90);
			serverLogger.info("Segments Successfully Retrieved.", {
				documentType: "SEGMENT",
				operation: "READMANY",
				context: {
					query: JSON.stringify({
						where: { ...req.body.where, clusterId: req.cluster?.id },
						select: req.body.select,
						orderBy: req.body.orderBy,
						skip: req.body.skip,
						take: req.body.take,
					}),
				},
			});
			res.status(200).json({ data: segments, message: "Segments Read Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a router which is used to perform a update operation on multiple Segments and return array of Segments in response.
 *
 * @function
 * @name PATCH /api/segment/update/many
 *
 * @property {object[]} data - The array of segment input object.
 * @property {string} data[].id - The Id of the segment. Must be a non-empty string.
 * @property {string} [data[].name] - The name of the segment. Must be a non-empty string.
 * @property {string} [data[].communicationPolicyId] - The communication policy ID. Must be a non-empty string.
 * @property {string | undefined} [data[].description] - (Optional) The description of the segment. Must be a string.
 * @property {string | undefined} [data[].segmentCode] - (Optional) The segment code name. Must be a non-empty string.
 * @property {string | undefined} [data[].image] - (Optional) The image URL. Must be a non-empty S3 URL provided by Lighthouse.
 * @property {boolean | undefined} [data[].isSecure] - (Optional) The isSecure flag. Must be a boolean.
 * @property {object | undefined} [data[].metadata] - (Optional) The metadata. Must be an object.
 * @property {object[] | undefined} [data[].tags] - (Optional) The tags. Must be an array of objects with { key: string, value: string } format.
 * @property {string | undefined} [data[].tags.key] - (Optional) Tag key. Must be a non-empty string.
 * @property {string | undefined} [data[].tags.value] - (Optional) Tag value. Must be a non-empty string.
 * @property {number | undefined} [data[].componentCount] - (Optional) The component count. Must be a number between 1 and 20.
 * @property {object[] | undefined} [data[].parameterConfiguration] - (Optional) The parameter configuration. Must be an array of objects.
 * @property {string} [data[].parameterConfiguration.parameterId] - The parameter ID. Must be a string.
 * @property {number[] | undefined} [data[].parameterConfiguration.pins] - (Optional) The pins. Must be an array of numbers.
 * @property {"DEVICE" | "COMPONENT"} [data[].parameterConfiguration.type] - (Optional) The type. Must be a non-empty string and one of the valid parameter types.
 * @property {number | undefined} [data[].parameterConfiguration.componentNumber] - (Optional) The component number. Must be a number between 1 and 20.
 *
 * @return {Segment[]} - Express Response array of objects includes Segment for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.patch(
	"/update/many",
	[handleAuthRouting, sanitizeAndValidate(validateSegmentsUpdateMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (req.body.data.length > 20) {
				throw new ServerError(
					"Max Limit Breach: No More than 20 Documents can be created at one time.",
					ErrorCodes.FAILED_TO_UPDATE_DOCUMENT
				);
			}
			const updatedSegments = await handleSegmentUpdateMany({ data: req.body.data });
			if (updatedSegments.documentStore && updatedSegments.documentStore.length > 0)
				await srvcRevisionCreateMany({ data: updatedSegments.documentStore });
			res.status(200).json({ data: updatedSegments.segments, message: "Segments Updated Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a router which is used to perform a delete operation on multiple Segments and return array of Segments in response.
 *
 * @function
 * @name DELETE /api/segment/delete/many
 *
 * @property {string[]} ids - Array of Segment Ids to be deleted.
 *
 * @return {Segment[]} - Express Response array of objects includes Segment for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.delete(
	"/delete/many",
	[handleAuthRouting, sanitizeAndValidate(validateSegmentsDeleteMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			const segments = await srvcSegmentReadManyById(req.body.data.ids);
			if (segments && segments.length > 0) {
				await srvcSegmentDeleteMany({ where: { id: { in: req.body.data.ids } } });
			}
			serverLogger.info("Segments Successfully Deleted", {
				documentIds: req.body.data.ids,
				documentType: "SEGMENT",
				operation: "DELETEMANY",
			});
			res.status(200).json({ data: segments, message: "Segments Deleted Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a middleware to retrieve a Segment by ID and attach it to the request object.
 *
 * @function
 * @name segmentIdMiddleware
 * @memberof router
 * @property {Request} req - Express Request object containing client request information.
 * @property {Response} res - Express Response object for sending the server response.
 * @property {NextFunction} next - Express NextFunction to pass control to the next middleware.
 *
 * @throws {Error} If the specified Segment is not found.
 *
 */

router.param("segmentId", async (req, res, next) => {
	try {
		const segment: srvcSegmentReadByIdType = await srvcSegmentReadById(req.params.segmentId);
		if (!segment) throw new ServerError("Could not find the specified Segment. Check your url parameters.", ErrorCodes.FAILED_TO_READ_DOCUMENT);
		else {
			req.segment = segment;
			next();
		}
	} catch (err) {
		next(err);
	}
});

export default router;
