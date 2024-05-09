import { NextFunction, Request, RequestHandler, Response } from "express";
import { Skill, createAskSdkError } from "ask-sdk-core";
import { SkillRequestSignatureVerifier, TimestampVerifier, Verifier } from "../verifier";

import { ResponseEnvelope } from "ask-sdk-model";
import { asyncVerifyRequestAndDispatch } from "../util";
import { serverLogger } from "../../../../../middleware/logger/serverLogger";

export class ExpressAdapter {
	protected skill: Skill;
	protected verifiers: Verifier[];
	constructor(skill: Skill, verifySignature: boolean = true, verifyTimeStamp: boolean = true, verifiers: Verifier[] = []) {
		this.skill = skill;
		this.verifiers = verifiers;
		if (!this.skill) {
			serverLogger.error(this.constructor.name, "The input skill cannot be empty");
			throw createAskSdkError(this.constructor.name, "The input skill cannot be empty");
		}
		skill.appendAdditionalUserAgent("ask-express-adapter");
		if (verifySignature) {
			verifiers.push(new SkillRequestSignatureVerifier());
		}
		if (verifyTimeStamp) {
			verifiers.push(new TimestampVerifier());
		}
	}

	public getRequestHandlers(): RequestHandler[] {
		const requestHandlers: RequestHandler[] = [];
		requestHandlers.push(async (req: Request, res: Response, next: NextFunction) => {
			try {
				const responseEnvelope: ResponseEnvelope = await asyncVerifyRequestAndDispatch(req.headers, req.body, this.skill, this.verifiers);
				res.json(responseEnvelope);
			} catch (err: any) {
				res.statusCode = err.name === "AskSdk.Request verification failed Error" ? 400 : 500;
				res.json({ error: err, message: err.message });
			}
		});

		return requestHandlers;
	}
}
