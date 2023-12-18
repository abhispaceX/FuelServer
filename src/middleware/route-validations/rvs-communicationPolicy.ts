import { body, param } from "express-validator";

import { $Enums } from "../../data/prisma/generated/mongoClient";

export const validateCreateCommunicationPolilcy = () => {
	return [
        body("name").isString().notEmpty().withMessage("Name must be a non-empty string"),
        body("protocol").isIn(Object.keys($Enums.ProtocolType)).withMessage("Invalid Protocol"),
        body("version").optional().isNumeric().withMessage("Version Value needs to be a Numeric")
	];
};