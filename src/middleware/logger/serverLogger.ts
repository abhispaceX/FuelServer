import { logger } from "wavefuel-utils";
import path from "path";

const projectRoot = path.join(__dirname, '../../../logs/server');
export const serverLogger = logger.initiateLogger(projectRoot);
