"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateSignin = exports.validateAdminSignup = void 0;
const express_validator_1 = require("express-validator");
const prisma_1 = require("../../data/prisma");
const errorHandler_1 = require("../errors/errorHandler");
const validateAdminSignup = () => {
    return [
        (0, express_validator_1.body)('organizationName').exists().notEmpty().withMessage('Invalid Organization Name').isString().trim().toLowerCase().custom(async (val) => {
            let org = await prisma_1.postgres.organization.findUnique({
                where: {
                    name: val,
                },
                select: {
                    name: true,
                },
            });
            if (org)
                throw new errorHandler_1.ServerError('Organization Name Duplicate: Value Already Exists...');
        }),
        (0, express_validator_1.body)('email').exists().notEmpty().isString().trim().isEmail(),
        (0, express_validator_1.body)('phoneNumber').exists().notEmpty().isString().trim().isMobilePhone('any'),
        (0, express_validator_1.body)('fullName').exists().notEmpty().isString(),
        (0, express_validator_1.body)('industry').exists().notEmpty().isString()
    ];
};
exports.validateAdminSignup = validateAdminSignup;
const validateSignin = () => {
    return [
        (0, express_validator_1.body)("organizationName").exists().notEmpty().trim().isString().withMessage("Invalid Organization Name").custom(async (val) => {
            let org = await prisma_1.postgres.organization.findUnique({
                where: {
                    name: val,
                },
                select: {
                    name: true,
                },
            });
            if (!org)
                throw new errorHandler_1.ServerError("Organization Name doesn't Exist");
        }),
        (0, express_validator_1.body)("email").exists().notEmpty().isString().trim().isEmail(),
        (0, express_validator_1.body)("password")
            .isLength({ min: 6 })
            .withMessage("Password must be at least 6 digits.")
            .matches(/\d/)
            .withMessage("Current Password must contain at least one number."),
    ];
};
exports.validateSignin = validateSignin;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoicnZzLWF1dGguanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvbWlkZGxld2FyZS9yb3V0ZS12YWxpZGF0aW9ucy9ydnMtYXV0aC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFBQSx5REFBeUM7QUFFekMsOENBQTZDO0FBQzdDLHlEQUFxRDtBQUU5QyxNQUFNLG1CQUFtQixHQUFHLEdBQUcsRUFBRTtJQUN2QyxPQUFPO1FBQ04sSUFBQSx3QkFBSSxFQUFDLGtCQUFrQixDQUFDLENBQUMsTUFBTSxFQUFFLENBQUMsUUFBUSxFQUFFLENBQUMsV0FBVyxDQUFDLDJCQUEyQixDQUFDLENBQUMsUUFBUSxFQUFFLENBQUMsSUFBSSxFQUFFLENBQUMsV0FBVyxFQUFFLENBQUMsTUFBTSxDQUFDLEtBQUssRUFBQyxHQUFHLEVBQUMsRUFBRTtZQUN4SSxJQUFJLEdBQUcsR0FBRyxNQUFNLGlCQUFRLENBQUMsWUFBWSxDQUFDLFVBQVUsQ0FBQztnQkFDaEQsS0FBSyxFQUFFO29CQUNOLElBQUksRUFBRSxHQUFHO2lCQUNUO2dCQUNELE1BQU0sRUFBRTtvQkFDUCxJQUFJLEVBQUUsSUFBSTtpQkFDVjthQUNELENBQUMsQ0FBQTtZQUNGLElBQUcsR0FBRztnQkFBRSxNQUFNLElBQUksMEJBQVcsQ0FBQyxzREFBc0QsQ0FBQyxDQUFDO1FBQ3ZGLENBQUMsQ0FBQztRQUNGLElBQUEsd0JBQUksRUFBQyxPQUFPLENBQUMsQ0FBQyxNQUFNLEVBQUUsQ0FBQyxRQUFRLEVBQUUsQ0FBQyxRQUFRLEVBQUUsQ0FBQyxJQUFJLEVBQUUsQ0FBQyxPQUFPLEVBQUU7UUFDN0QsSUFBQSx3QkFBSSxFQUFDLGFBQWEsQ0FBQyxDQUFDLE1BQU0sRUFBRSxDQUFDLFFBQVEsRUFBRSxDQUFDLFFBQVEsRUFBRSxDQUFDLElBQUksRUFBRSxDQUFDLGFBQWEsQ0FBQyxLQUFLLENBQUM7UUFDOUUsSUFBQSx3QkFBSSxFQUFDLFVBQVUsQ0FBQyxDQUFDLE1BQU0sRUFBRSxDQUFDLFFBQVEsRUFBRSxDQUFDLFFBQVEsRUFBRTtRQUMvQyxJQUFBLHdCQUFJLEVBQUMsVUFBVSxDQUFDLENBQUMsTUFBTSxFQUFFLENBQUMsUUFBUSxFQUFFLENBQUMsUUFBUSxFQUFFO0tBQy9DLENBQUE7QUFDRixDQUFDLENBQUM7QUFsQlcsUUFBQSxtQkFBbUIsdUJBa0I5QjtBQUVLLE1BQU0sY0FBYyxHQUFHLEdBQUcsRUFBRTtJQUNsQyxPQUFPO1FBQ04sSUFBQSx3QkFBSSxFQUFDLGtCQUFrQixDQUFDLENBQUMsTUFBTSxFQUFFLENBQUMsUUFBUSxFQUFFLENBQUMsSUFBSSxFQUFFLENBQUMsUUFBUSxFQUFFLENBQUMsV0FBVyxDQUFDLDJCQUEyQixDQUFDLENBQUMsTUFBTSxDQUFDLEtBQUssRUFBQyxHQUFHLEVBQUMsRUFBRTtZQUMxSCxJQUFJLEdBQUcsR0FBRyxNQUFNLGlCQUFRLENBQUMsWUFBWSxDQUFDLFVBQVUsQ0FBQztnQkFDaEQsS0FBSyxFQUFFO29CQUNOLElBQUksRUFBRSxHQUFHO2lCQUNUO2dCQUNELE1BQU0sRUFBRTtvQkFDUCxJQUFJLEVBQUUsSUFBSTtpQkFDVjthQUNELENBQUMsQ0FBQTtZQUNGLElBQUcsQ0FBQyxHQUFHO2dCQUFFLE1BQU0sSUFBSSwwQkFBVyxDQUFDLGlDQUFpQyxDQUFDLENBQUM7UUFDbkUsQ0FBQyxDQUFDO1FBQ0YsSUFBQSx3QkFBSSxFQUFDLE9BQU8sQ0FBQyxDQUFDLE1BQU0sRUFBRSxDQUFDLFFBQVEsRUFBRSxDQUFDLFFBQVEsRUFBRSxDQUFDLElBQUksRUFBRSxDQUFDLE9BQU8sRUFBRTtRQUM3RCxJQUFBLHdCQUFJLEVBQUMsVUFBVSxDQUFDO2FBQ2QsUUFBUSxDQUFDLEVBQUUsR0FBRyxFQUFFLENBQUMsRUFBRSxDQUFDO2FBQ3BCLFdBQVcsQ0FBQyxxQ0FBcUMsQ0FBQzthQUNsRCxPQUFPLENBQUMsSUFBSSxDQUFDO2FBQ2IsV0FBVyxDQUFDLG9EQUFvRCxDQUFDO0tBQ25FLENBQUM7QUFDSCxDQUFDLENBQUM7QUFwQlcsUUFBQSxjQUFjLGtCQW9CekIifQ==