import express from "express";
import { googleIntentHandler } from "../../core/controllers/webhook/intents/ctrl-google-intent";
import { ErrorCodes, ServerError } from "../../core/utils/errors/errorHandler";

const router = express.Router();


router.post("/intent/handler", async (req, res, next) => {
	try {
		const authorization: string | undefined = req.headers.authorization;
		if (!authorization) throw new ServerError("Authorization not provided", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
		const accessToken: string = authorization?.split(" ")[1];
		const data = await googleIntentHandler(req.body, accessToken);
		res.setHeader('Content-Type', 'application/json');
		res.end(JSON.stringify(data));
	} catch (err) {
		next(err);
	}
});

export default router;
