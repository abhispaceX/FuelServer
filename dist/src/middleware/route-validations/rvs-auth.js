"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateSignin = exports.validateAdminSignup = void 0;
const express_validator_1 = require("express-validator");
const prisma_1 = require("../../core/prisma");
const errorHandler_1 = require("../../core/utils/errors/errorHandler");
const validateAdminSignup = () => {
    return [
        (0, express_validator_1.body)('clusterName').exists().notEmpty().withMessage('Invalid Cluster Name').isString().trim().toLowerCase().custom(async (val) => {
            let org = await prisma_1.postgres.cluster.findFirst({
                where: {
                    name: val,
                },
                select: {
                    name: true,
                },
            });
            if (org)
                throw new errorHandler_1.ServerError('Cluster Name Duplicate: Value Already Exists...');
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
        (0, express_validator_1.body)("clusterName").exists().notEmpty().trim().isString().withMessage("Invalid Cluster Name").custom(async (val) => {
            let org = await prisma_1.postgres.cluster.findFirst({
                where: {
                    name: val,
                },
                select: {
                    name: true,
                },
            });
            if (!org)
                throw new errorHandler_1.ServerError("Cluster Name doesn't Exist");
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoicnZzLWF1dGguanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvbWlkZGxld2FyZS9yb3V0ZS12YWxpZGF0aW9ucy9ydnMtYXV0aC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFBQSx5REFBeUM7QUFFekMsOENBQTZDO0FBQzdDLHVFQUFtRTtBQUU1RCxNQUFNLG1CQUFtQixHQUFHLEdBQUcsRUFBRTtJQUN2QyxPQUFPO1FBQ04sSUFBQSx3QkFBSSxFQUFDLGFBQWEsQ0FBQyxDQUFDLE1BQU0sRUFBRSxDQUFDLFFBQVEsRUFBRSxDQUFDLFdBQVcsQ0FBQyxzQkFBc0IsQ0FBQyxDQUFDLFFBQVEsRUFBRSxDQUFDLElBQUksRUFBRSxDQUFDLFdBQVcsRUFBRSxDQUFDLE1BQU0sQ0FBQyxLQUFLLEVBQUMsR0FBRyxFQUFDLEVBQUU7WUFDOUgsSUFBSSxHQUFHLEdBQUcsTUFBTSxpQkFBUSxDQUFDLE9BQU8sQ0FBQyxTQUFTLENBQUM7Z0JBQzFDLEtBQUssRUFBRTtvQkFDTixJQUFJLEVBQUUsR0FBRztpQkFDVDtnQkFDRCxNQUFNLEVBQUU7b0JBQ1AsSUFBSSxFQUFFLElBQUk7aUJBQ1Y7YUFDRCxDQUFDLENBQUE7WUFDRixJQUFJLEdBQUc7Z0JBQUUsTUFBTSxJQUFJLDBCQUFXLENBQUMsaURBQWlELENBQUMsQ0FBQztRQUNuRixDQUFDLENBQUM7UUFDRixJQUFBLHdCQUFJLEVBQUMsT0FBTyxDQUFDLENBQUMsTUFBTSxFQUFFLENBQUMsUUFBUSxFQUFFLENBQUMsUUFBUSxFQUFFLENBQUMsSUFBSSxFQUFFLENBQUMsT0FBTyxFQUFFO1FBQzdELElBQUEsd0JBQUksRUFBQyxhQUFhLENBQUMsQ0FBQyxNQUFNLEVBQUUsQ0FBQyxRQUFRLEVBQUUsQ0FBQyxRQUFRLEVBQUUsQ0FBQyxJQUFJLEVBQUUsQ0FBQyxhQUFhLENBQUMsS0FBSyxDQUFDO1FBQzlFLElBQUEsd0JBQUksRUFBQyxVQUFVLENBQUMsQ0FBQyxNQUFNLEVBQUUsQ0FBQyxRQUFRLEVBQUUsQ0FBQyxRQUFRLEVBQUU7UUFDL0MsSUFBQSx3QkFBSSxFQUFDLFVBQVUsQ0FBQyxDQUFDLE1BQU0sRUFBRSxDQUFDLFFBQVEsRUFBRSxDQUFDLFFBQVEsRUFBRTtLQUMvQyxDQUFBO0FBQ0YsQ0FBQyxDQUFDO0FBbEJXLFFBQUEsbUJBQW1CLHVCQWtCOUI7QUFFSyxNQUFNLGNBQWMsR0FBRyxHQUFHLEVBQUU7SUFDbEMsT0FBTztRQUNOLElBQUEsd0JBQUksRUFBQyxhQUFhLENBQUMsQ0FBQyxNQUFNLEVBQUUsQ0FBQyxRQUFRLEVBQUUsQ0FBQyxJQUFJLEVBQUUsQ0FBQyxRQUFRLEVBQUUsQ0FBQyxXQUFXLENBQUMsc0JBQXNCLENBQUMsQ0FBQyxNQUFNLENBQUMsS0FBSyxFQUFDLEdBQUcsRUFBQyxFQUFFO1lBQ2hILElBQUksR0FBRyxHQUFHLE1BQU0saUJBQVEsQ0FBQyxPQUFPLENBQUMsU0FBUyxDQUFDO2dCQUMxQyxLQUFLLEVBQUU7b0JBQ04sSUFBSSxFQUFFLEdBQUc7aUJBQ1Q7Z0JBQ0QsTUFBTSxFQUFFO29CQUNQLElBQUksRUFBRSxJQUFJO2lCQUNWO2FBQ0QsQ0FBQyxDQUFBO1lBQ0YsSUFBSSxDQUFDLEdBQUc7Z0JBQUUsTUFBTSxJQUFJLDBCQUFXLENBQUMsNEJBQTRCLENBQUMsQ0FBQztRQUMvRCxDQUFDLENBQUM7UUFDRixJQUFBLHdCQUFJLEVBQUMsT0FBTyxDQUFDLENBQUMsTUFBTSxFQUFFLENBQUMsUUFBUSxFQUFFLENBQUMsUUFBUSxFQUFFLENBQUMsSUFBSSxFQUFFLENBQUMsT0FBTyxFQUFFO1FBQzdELElBQUEsd0JBQUksRUFBQyxVQUFVLENBQUM7YUFDZCxRQUFRLENBQUMsRUFBRSxHQUFHLEVBQUUsQ0FBQyxFQUFFLENBQUM7YUFDcEIsV0FBVyxDQUFDLHFDQUFxQyxDQUFDO2FBQ2xELE9BQU8sQ0FBQyxJQUFJLENBQUM7YUFDYixXQUFXLENBQUMsb0RBQW9ELENBQUM7S0FDbkUsQ0FBQztBQUNILENBQUMsQ0FBQztBQXBCVyxRQUFBLGNBQWMsa0JBb0J6QiJ9