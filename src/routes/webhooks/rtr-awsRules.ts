import {
	confirmHTTPRule,
	processStatus,
	processTopic,
} from "../../core/controllers/webhook/ctrl-awsRule";
import express from "express";
import { ServerError } from "../../core/utils/errors/errorHandler";

const router = express.Router();

router.post("/process", async (req, res, next) => {
	try {
		if (req.body.confirmationToken) {
			let resp = await confirmHTTPRule(req.body);
			res.status(200).json({
				message: `Shadow Successfully Confirmed`,
				data: resp,
			});
		} else {
			throw new ServerError("Invalid Body Parameters");
		}
	} catch (err) {
		next(err);
	}
});

router.post("/process/handle", async (req, res, next) => {
	try {
		if (req.body.confirmationToken) {
			let resp = await confirmHTTPRule(req.body);
			res.status(200).json({
				message: `Shadow Successfully Confirmed`,
				data: resp,
			});
		} else {
			if (req.body.topicName) {
				const resp = await processTopic(req.body.topicName, req.body);
				res.status(200).json({ data: resp, message: "Shadow Successfully Confirmed" });
			} else {
				throw new ServerError("Invalid Body Parameters");
			}
		}
	} catch (err) {
		next(err);
	}
});

router.post("/publish", async (req, res, next) => {
	try {
		if (req.body.confirmationToken) {
			let resp = await confirmHTTPRule(req.body);
			res.status(200).json({
				message: `Shadow Successfully Confirmed`,
				data: resp,
			});
		} else {
			throw new ServerError("Invalid Body Parameters");
		}
	} catch (err) {
		next(err);
	}
});

router.post("/publish/handle", async (req, res, next) => {
	try {
		if (req.body.confirmationToken) {
			let resp = await confirmHTTPRule(req.body);
			res.status(200).json({
				message: `Shadow Successfully Confirmed`,
				data: resp,
			});
		} else {
			if (req.body.topicName) {
				const resp = await processTopic(req.body.topicName, req.body);
				res.status(200).json({ data: resp, message: "Shadow Successfully Confirmed" });
			} else {
				throw new ServerError("Invalid Body Parameters");
			}
		}
	} catch (err) {
		next(err);
	}
});

router.post("/status", async (req, res, next) => {
	try {
		if (req.body.confirmationToken) {
			let resp = await confirmHTTPRule(req.body);
			res.status(200).json({
				message: `Shadow Successfully Confirmed`,
				data: resp,
			});
		} else {
			throw new ServerError("Invalid Body Parameters");
		}
	} catch (err) {
		next(err);
	}
});

router.post("/status/handle", async (req, res, next) => {
	try {
		if (req.body.confirmationToken) {
			let resp = await confirmHTTPRule(req.body);
			res.status(200).json({
				message: `Shadow Successfully Confirmed`,
				data: resp,
			});
		} else {
			if (req.body.topicName) {
				const resp = await processStatus(req.body);
				res.status(200).json({ data: resp, message: "Shadow Successfully Confirmed" });
			} else {
				throw new ServerError("Invalid Body Parameters");
			}
		}
	} catch (err) {
		next(err);
	}
});

export default router;
