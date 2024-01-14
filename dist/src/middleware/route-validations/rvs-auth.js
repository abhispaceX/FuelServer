"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateSignin = exports.validateAdminSignup = void 0;
const express_validator_1 = require("express-validator");
const prisma_1 = require("../../data/prisma");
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
                throw new Error('Organization Name Duplicate: Value Already Exists...');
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
                throw new Error("Organization Name doesn't Exist");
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoicnZzLWF1dGguanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvbWlkZGxld2FyZS9yb3V0ZS12YWxpZGF0aW9ucy9ydnMtYXV0aC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFDQSx5REFBeUY7QUFFekYsOENBQTZDO0FBRXRDLE1BQU0sbUJBQW1CLEdBQUcsR0FBRyxFQUFFO0lBQ3ZDLE9BQU87UUFDTixJQUFBLHdCQUFJLEVBQUMsa0JBQWtCLENBQUMsQ0FBQyxNQUFNLEVBQUUsQ0FBQyxRQUFRLEVBQUUsQ0FBQyxXQUFXLENBQUMsMkJBQTJCLENBQUMsQ0FBQyxRQUFRLEVBQUUsQ0FBQyxJQUFJLEVBQUUsQ0FBQyxXQUFXLEVBQUUsQ0FBQyxNQUFNLENBQUMsS0FBSyxFQUFDLEdBQUcsRUFBQyxFQUFFO1lBQ3hJLElBQUksR0FBRyxHQUFHLE1BQU0saUJBQVEsQ0FBQyxZQUFZLENBQUMsVUFBVSxDQUFDO2dCQUNoRCxLQUFLLEVBQUU7b0JBQ04sSUFBSSxFQUFFLEdBQUc7aUJBQ1Q7Z0JBQ0QsTUFBTSxFQUFFO29CQUNQLElBQUksRUFBRSxJQUFJO2lCQUNWO2FBQ0QsQ0FBQyxDQUFBO1lBQ0YsSUFBRyxHQUFHO2dCQUFFLE1BQU0sSUFBSSxLQUFLLENBQUMsc0RBQXNELENBQUMsQ0FBQztRQUNqRixDQUFDLENBQUM7UUFDRixJQUFBLHdCQUFJLEVBQUMsT0FBTyxDQUFDLENBQUMsTUFBTSxFQUFFLENBQUMsUUFBUSxFQUFFLENBQUMsUUFBUSxFQUFFLENBQUMsSUFBSSxFQUFFLENBQUMsT0FBTyxFQUFFO1FBQzdELElBQUEsd0JBQUksRUFBQyxhQUFhLENBQUMsQ0FBQyxNQUFNLEVBQUUsQ0FBQyxRQUFRLEVBQUUsQ0FBQyxRQUFRLEVBQUUsQ0FBQyxJQUFJLEVBQUUsQ0FBQyxhQUFhLENBQUMsS0FBSyxDQUFDO1FBQzlFLElBQUEsd0JBQUksRUFBQyxVQUFVLENBQUMsQ0FBQyxNQUFNLEVBQUUsQ0FBQyxRQUFRLEVBQUUsQ0FBQyxRQUFRLEVBQUU7UUFDL0MsSUFBQSx3QkFBSSxFQUFDLFVBQVUsQ0FBQyxDQUFDLE1BQU0sRUFBRSxDQUFDLFFBQVEsRUFBRSxDQUFDLFFBQVEsRUFBRTtLQUMvQyxDQUFBO0FBQ0YsQ0FBQyxDQUFDO0FBbEJXLFFBQUEsbUJBQW1CLHVCQWtCOUI7QUFFSyxNQUFNLGNBQWMsR0FBRyxHQUFHLEVBQUU7SUFDbEMsT0FBTztRQUNOLElBQUEsd0JBQUksRUFBQyxrQkFBa0IsQ0FBQyxDQUFDLE1BQU0sRUFBRSxDQUFDLFFBQVEsRUFBRSxDQUFDLElBQUksRUFBRSxDQUFDLFFBQVEsRUFBRSxDQUFDLFdBQVcsQ0FBQywyQkFBMkIsQ0FBQyxDQUFDLE1BQU0sQ0FBQyxLQUFLLEVBQUMsR0FBRyxFQUFDLEVBQUU7WUFDMUgsSUFBSSxHQUFHLEdBQUcsTUFBTSxpQkFBUSxDQUFDLFlBQVksQ0FBQyxVQUFVLENBQUM7Z0JBQ2hELEtBQUssRUFBRTtvQkFDTixJQUFJLEVBQUUsR0FBRztpQkFDVDtnQkFDRCxNQUFNLEVBQUU7b0JBQ1AsSUFBSSxFQUFFLElBQUk7aUJBQ1Y7YUFDRCxDQUFDLENBQUE7WUFDRixJQUFHLENBQUMsR0FBRztnQkFBRSxNQUFNLElBQUksS0FBSyxDQUFDLGlDQUFpQyxDQUFDLENBQUM7UUFDN0QsQ0FBQyxDQUFDO1FBQ0YsSUFBQSx3QkFBSSxFQUFDLE9BQU8sQ0FBQyxDQUFDLE1BQU0sRUFBRSxDQUFDLFFBQVEsRUFBRSxDQUFDLFFBQVEsRUFBRSxDQUFDLElBQUksRUFBRSxDQUFDLE9BQU8sRUFBRTtRQUM3RCxJQUFBLHdCQUFJLEVBQUMsVUFBVSxDQUFDO2FBQ2QsUUFBUSxDQUFDLEVBQUUsR0FBRyxFQUFFLENBQUMsRUFBRSxDQUFDO2FBQ3BCLFdBQVcsQ0FBQyxxQ0FBcUMsQ0FBQzthQUNsRCxPQUFPLENBQUMsSUFBSSxDQUFDO2FBQ2IsV0FBVyxDQUFDLG9EQUFvRCxDQUFDO0tBQ25FLENBQUM7QUFDSCxDQUFDLENBQUM7QUFwQlcsUUFBQSxjQUFjLGtCQW9CekIifQ==