import { RequestEnvelope, ResponseEnvelope } from 'ask-sdk-model';
import { Skill, createAskSdkError } from 'ask-sdk-core';

import { IncomingHttpHeaders } from 'http';
import { Verifier } from '../verifier';
import { serverLogger } from "../../../../../middleware/logger/serverLogger";

/**
 * Verify request and dispatch
 *
 * This method first validate request with all provided verifiers
 * Then, invoke the skill to handle request envelope to get response
 * @param {IncomingHttpHeaders} httpRequestHeader Http request header
 * @param {string} httpRequestBody Http request body in string format
 * @param {Skill} skill ask-sdk-core custom skill instance
 * @param {Verifier[]} verifiers Array of user customized Verifier instances
 */
export async function asyncVerifyRequestAndDispatch(httpRequestHeader: IncomingHttpHeaders, httpRequestBody: RequestEnvelope, skill: Skill, verifiers: Verifier[]): Promise<ResponseEnvelope> {
    try {
        await Promise.all(verifiers.map(async (verifier) => {
            await verifier.verify(JSON.stringify(httpRequestBody), httpRequestHeader);
        }));
    } catch (err: any) {
        serverLogger.error('Request verification failed', err.message);
        throw createAskSdkError('Request verification failed', err.message);
    }

    let responseEnvelope;
    try {
        responseEnvelope = await skill.invoke(httpRequestBody);
    } catch (err: any) {
        serverLogger.error('Skill dispatch failed', err.message);
        throw createAskSdkError('Skill dispatch failed', err.message);
    }

    return responseEnvelope;
}
