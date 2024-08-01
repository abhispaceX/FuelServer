import { srvcActionSequenceReadByIdType } from "../../core/services";
import { ErrorCodes, ServerError } from "../../core/utils/errors/errorHandler";
import { scheduleQueue } from "../../..";

export async function addJob(actionSequence: srvcActionSequenceReadByIdType) {
	if (!actionSequence) throw new ServerError("Invalid ActionSequence Id, review if ActionSequence Exists", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
	if (!actionSequence.cycleId || !actionSequence.Cycle)
		throw new ServerError("Invalid Cycle Id, review if Cycle Exists", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
	return await scheduleQueue.add(
		actionSequence.id,
		{ actionSequenceId: actionSequence.id },
		{
			repeat: {
				pattern: actionSequence.Cycle.cronExpr,
				key: actionSequence.Cycle.id,
			},
			jobId: actionSequence.id,
			removeOnComplete: { count: 1000 },
			removeOnFail: { count: 5000 },
		}
	);
}

export async function deleteJob(actionSequence: srvcActionSequenceReadByIdType) {
	if (!actionSequence) throw new ServerError("Invalid ActionSequence Id, review if ActionSequence Exists", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
	if (!actionSequence.cycleId || !actionSequence.Cycle)
		throw new ServerError("Invalid Cycle Id, review if Cycle Exists", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
	return await scheduleQueue.removeRepeatableByKey(actionSequence.Cycle.id);
}

export async function updateJob(actionSequence: srvcActionSequenceReadByIdType) {
	if (!actionSequence) throw new ServerError("Invalid ActionSequence Id, review if ActionSequence Exists", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
	await deleteJob(actionSequence);
	return await addJob(actionSequence);
}

export async function deleteManyJobs(actionSequences: srvcActionSequenceReadByIdType[]) {
	if (actionSequences && actionSequences.length > 0) {
		return await Promise.allSettled(
			actionSequences.map(async (actionSequence) => {
				return await deleteJob(actionSequence);
			})
		);
	} else throw new ServerError("No ActionSequences Provided", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
}
