import { Skill, createAskSdkError } from 'ask-sdk-core';

import { IncomingHttpHeaders } from 'http';
import { ResponseEnvelope } from 'ask-sdk-model';
import { Verifier } from '../verifier';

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
export async function asyncVerifyRequestAndDispatch(httpRequestHeader: IncomingHttpHeaders, httpRequestBody: string, skill: Skill, verifiers: Verifier[]): Promise<ResponseEnvelope> {
    try {
        await Promise.all(verifiers.map(async (verifier) => {
            await verifier.verify(httpRequestBody, httpRequestHeader);
        }));
    } catch (err: any) {
        throw createAskSdkError('Request verification failed', err.message);
    }

    let responseEnvelope;
    try {
        responseEnvelope = await skill.invoke(JSON.parse(httpRequestBody));
    } catch (err: any) {
        throw createAskSdkError('Skill dispatch failed', err.message);
    }

    return responseEnvelope;
}
