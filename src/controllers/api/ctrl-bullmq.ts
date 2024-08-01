import { Queue } from "bullmq";
import { srvcActionSequenceReadByIdType, srvcCycleReadByIdType, srvcSceneReadByIdType } from "../../core/services";
import { ErrorCodes, ServerError } from "../../core/utils/errors/errorHandler";

const myQueue = new Queue("ScheduleQueue", {
	connection: {
		host: process.env.REDIS_HOST,
		port: process.env.REDIS_PORT ? +process.env.REDIS_PORT : undefined,
	},
});

export async function addJob(actionSequence: srvcActionSequenceReadByIdType) {
	if (!actionSequence) throw new ServerError("Invalid ActionSequence Id, review if ActionSequence Exists", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
	if (!actionSequence.cycleId || !actionSequence.Cycle)
		throw new ServerError("Invalid Cycle Id, review if Cycle Exists", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
	await myQueue.add(
		actionSequence.id,
		{ actionSequenceId: actionSequence.id },
		{
			attempts: 5,
			repeat: {
				pattern: actionSequence.Cycle.cronExpr,
				key: actionSequence.Cycle.id,
			},
			jobId: actionSequence.id,
		}
	);
	return await myQueue.add(
		actionSequence.id,
		{ actionSequenceId: actionSequence.id },
		{
			repeat: {
				pattern: actionSequence.Cycle.cronExpr,
				key: actionSequence.Cycle.id,
			},
			jobId: actionSequence.id,
		}
	);
}

export async function deleteJob(actionSequence: srvcActionSequenceReadByIdType) {
	if (!actionSequence) throw new ServerError("Invalid ActionSequence Id, review if ActionSequence Exists", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
	if (!actionSequence.cycleId || !actionSequence.Cycle)
		throw new ServerError("Invalid Cycle Id, review if Cycle Exists", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
	return await myQueue.removeRepeatableByKey(actionSequence.Cycle.id);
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
