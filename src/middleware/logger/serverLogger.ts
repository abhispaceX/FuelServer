import { logger } from "wavefuel-utils";
import path from "path";

const projectRoot = path.join(__dirname, `../../../logs/server/PID_${process.pid}`);
export const serverLogger = logger.initiateLogger(projectRoot, {isConsoleLog: true, isStack: true, rotate: true});

export function getFormattedDateForLogger() {
	const currentDate = new Date();
	const year = currentDate.getFullYear();
	const month = String(currentDate.getMonth() + 1).padStart(2, "0"); // Months are zero-indexed
	const day = String(currentDate.getDate()).padStart(2, "0");

	// Format the date as "yyyy-mm-dd"
	return `${year}-${month}-${day}`;
}

export function getDeviceLogger(connectionString: String) {
	const deviceRoot = path.join(__dirname, `../../../logs/${connectionString}/${getFormattedDateForLogger()}`);
	return logger.initiateLogger(deviceRoot, {isConsoleLog: false, isStack: true, rotate: true});
}
