import { RequestHandler } from "express";
import { Skill } from "ask-sdk-core";
import { Verifier } from "../verifier";
export declare class ExpressAdapter {
    protected skill: Skill;
    protected verifiers: Verifier[];
    constructor(skill: Skill, verifySignature?: boolean, verifyTimeStamp?: boolean, verifiers?: Verifier[]);
    getRequestHandlers(): RequestHandler[];
}
