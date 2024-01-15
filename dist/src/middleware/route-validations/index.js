"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sanitizeAndValidate = exports.isS3Url = exports.isValidPayload = exports.isPostgresId = exports.isDeviceValid = exports.isCommunicationPolicyValid = exports.isItemValid = exports.isItemTypeValid = exports.isParameterValid = exports.isProjectValid = exports.isVendorValid = exports.isAccountValid = exports.objectFieldCheck = void 0;
const express_validator_1 = require("express-validator");
const objectFieldCheck = (object, validFields) => {
    let keys = Object.keys(object);
    let validatorArray = keys.map((e) => {
        if (validFields.includes(e))
            return true;
        else {
            return false;
        }
    });
    if (validatorArray.includes(false))
        return false;
    return true;
};
exports.objectFieldCheck = objectFieldCheck;
const isAccountValid = (val, request) => {
    if (!request.req.organization || !request.req.organization.AccoundIds || request.req.organization.AccountIds.length > 0)
        return false;
    if (request.req.organization.AccoundIds.includes(val))
        return true;
    else
        return false;
};
exports.isAccountValid = isAccountValid;
const isVendorValid = (val, request) => {
    if (!request.req.organization || !request.req.organization.VendorIds || request.req.organization.VendorIds.length > 0)
        return false;
    if (request.req.organization.VendorIds.includes(val))
        return true;
    else
        return false;
};
exports.isVendorValid = isVendorValid;
const isProjectValid = (val, request) => {
    if (!request.req.organization || !request.req.organization.ProjectIds || request.req.organization.ProjectIds.length > 0)
        return false;
    if (request.req.organization.ProjectIds.includes(val))
        return true;
    else
        return false;
};
exports.isProjectValid = isProjectValid;
const isParameterValid = (val, request) => {
    if (!request.req.organization || !request.req.organization.ParameterIds || request.req.organization.ParameterIds.length > 0)
        return false;
    if (request.req.organization.ParameterIds.includes(val))
        return true;
    else
        return false;
};
exports.isParameterValid = isParameterValid;
const isItemTypeValid = (val, request) => {
    if (!request.req.organization || !request.req.organization.ItemTypeIds || request.req.organization.ItemTypeIds.length > 0)
        return false;
    if (request.req.organization.ItemTypeIds.includes(val))
        return true;
    else
        return false;
};
exports.isItemTypeValid = isItemTypeValid;
const isItemValid = (val, request) => {
    if (!request.req.organization || !request.req.organization.ItemIds || request.req.organization.ItemIds.length > 0)
        return false;
    if (request.req.organization.ItemIds.includes(val))
        return true;
    else
        return false;
};
exports.isItemValid = isItemValid;
const isCommunicationPolicyValid = (val, request) => {
    if (!request.req.organization || !request.req.organization.CommunicationPolicyIds || request.req.organization.CommunicationPolicyIds.length > 0)
        return false;
    if (request.req.organization.CommunicationPolicyIds.includes(val))
        return true;
    else
        return false;
};
exports.isCommunicationPolicyValid = isCommunicationPolicyValid;
const isDeviceValid = (val, request) => {
    if (!request.req.organization || !request.req.organization.DeviceIds || request.req.organization.DeviceIds.length > 0)
        return false;
    if (request.req.organization.DeviceIds.includes(val))
        return true;
    else
        return false;
};
exports.isDeviceValid = isDeviceValid;
const isPostgresId = (value) => {
    return value.match(/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/g);
};
exports.isPostgresId = isPostgresId;
const isValidPayload = (string) => {
    try {
        string = string.replace(/\$\{([^}]+)\}/g, (match) => `"${match}"`);
        string = string.replace(/\@\{([^}]+)\}/g, (match) => `"${match}"`);
        JSON.parse(string);
        return true;
    }
    catch (err) {
        return false;
    }
};
exports.isValidPayload = isValidPayload;
const isS3Url = (value) => {
    // S3 URL format: https://s3.amazonaws.com/bucket/key
    const s3UrlRegex = /^https:\/\/s3\.amazonaws\.com\/[\w-]+\/[\w-]+$/;
    if (!s3UrlRegex.test(value)) {
        return false;
    }
    return true;
};
exports.isS3Url = isS3Url;
const sanitizeAndValidate = (validations) => {
    return async (req, res, next) => {
        for (let validation of validations) {
            const result = await validation.run(req);
            if (!result.isEmpty())
                break;
        }
        const errors = (0, express_validator_1.validationResult)(req);
        if (errors.isEmpty()) {
            return next();
        }
        res.status(422).json({
            error: errors.array(),
            message: "Request is not appropriately structured for this Route. Review the API Documents.",
            data: null,
            cache: false,
        });
    };
};
exports.sanitizeAndValidate = sanitizeAndValidate;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiaW5kZXguanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvbWlkZGxld2FyZS9yb3V0ZS12YWxpZGF0aW9ucy9pbmRleC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFBQSx5REFBNEU7QUFHckUsTUFBTSxnQkFBZ0IsR0FBRyxDQUFDLE1BQVcsRUFBRSxXQUFnQixFQUFFLEVBQUU7SUFDakUsSUFBSSxJQUFJLEdBQUcsTUFBTSxDQUFDLElBQUksQ0FBQyxNQUFNLENBQUMsQ0FBQztJQUMvQixJQUFJLGNBQWMsR0FBRyxJQUFJLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBTSxFQUFFLEVBQUU7UUFDeEMsSUFBSSxXQUFXLENBQUMsUUFBUSxDQUFDLENBQUMsQ0FBQztZQUFFLE9BQU8sSUFBSSxDQUFDO2FBQ3BDLENBQUM7WUFDTCxPQUFPLEtBQUssQ0FBQztRQUNkLENBQUM7SUFDRixDQUFDLENBQUMsQ0FBQztJQUNILElBQUksY0FBYyxDQUFDLFFBQVEsQ0FBQyxLQUFLLENBQUM7UUFBRSxPQUFPLEtBQUssQ0FBQztJQUNqRCxPQUFPLElBQUksQ0FBQztBQUNiLENBQUMsQ0FBQztBQVZXLFFBQUEsZ0JBQWdCLG9CQVUzQjtBQUVLLE1BQU0sY0FBYyxHQUFHLENBQUMsR0FBVyxFQUFFLE9BQWEsRUFBRSxFQUFFO0lBQzVELElBQUksQ0FBQyxPQUFPLENBQUMsR0FBRyxDQUFDLFlBQVksSUFBSSxDQUFDLE9BQU8sQ0FBQyxHQUFHLENBQUMsWUFBWSxDQUFDLFVBQVUsSUFBSSxPQUFPLENBQUMsR0FBRyxDQUFDLFlBQVksQ0FBQyxVQUFVLENBQUMsTUFBTSxHQUFHLENBQUM7UUFBRSxPQUFPLEtBQUssQ0FBQztJQUN0SSxJQUFJLE9BQU8sQ0FBQyxHQUFHLENBQUMsWUFBWSxDQUFDLFVBQVUsQ0FBQyxRQUFRLENBQUMsR0FBRyxDQUFDO1FBQUUsT0FBTyxJQUFJLENBQUM7O1FBQzlELE9BQU8sS0FBSyxDQUFDO0FBQ25CLENBQUMsQ0FBQztBQUpXLFFBQUEsY0FBYyxrQkFJekI7QUFFSyxNQUFNLGFBQWEsR0FBRyxDQUFDLEdBQVcsRUFBRSxPQUFhLEVBQUUsRUFBRTtJQUMzRCxJQUFJLENBQUMsT0FBTyxDQUFDLEdBQUcsQ0FBQyxZQUFZLElBQUksQ0FBQyxPQUFPLENBQUMsR0FBRyxDQUFDLFlBQVksQ0FBQyxTQUFTLElBQUksT0FBTyxDQUFDLEdBQUcsQ0FBQyxZQUFZLENBQUMsU0FBUyxDQUFDLE1BQU0sR0FBRyxDQUFDO1FBQUUsT0FBTyxLQUFLLENBQUM7SUFDcEksSUFBSSxPQUFPLENBQUMsR0FBRyxDQUFDLFlBQVksQ0FBQyxTQUFTLENBQUMsUUFBUSxDQUFDLEdBQUcsQ0FBQztRQUFFLE9BQU8sSUFBSSxDQUFDOztRQUM3RCxPQUFPLEtBQUssQ0FBQztBQUNuQixDQUFDLENBQUM7QUFKVyxRQUFBLGFBQWEsaUJBSXhCO0FBRUssTUFBTSxjQUFjLEdBQUcsQ0FBQyxHQUFXLEVBQUUsT0FBYSxFQUFFLEVBQUU7SUFDNUQsSUFBSSxDQUFDLE9BQU8sQ0FBQyxHQUFHLENBQUMsWUFBWSxJQUFJLENBQUMsT0FBTyxDQUFDLEdBQUcsQ0FBQyxZQUFZLENBQUMsVUFBVSxJQUFJLE9BQU8sQ0FBQyxHQUFHLENBQUMsWUFBWSxDQUFDLFVBQVUsQ0FBQyxNQUFNLEdBQUcsQ0FBQztRQUFFLE9BQU8sS0FBSyxDQUFDO0lBQ3RJLElBQUksT0FBTyxDQUFDLEdBQUcsQ0FBQyxZQUFZLENBQUMsVUFBVSxDQUFDLFFBQVEsQ0FBQyxHQUFHLENBQUM7UUFBRSxPQUFPLElBQUksQ0FBQzs7UUFDOUQsT0FBTyxLQUFLLENBQUM7QUFDbkIsQ0FBQyxDQUFDO0FBSlcsUUFBQSxjQUFjLGtCQUl6QjtBQUVLLE1BQU0sZ0JBQWdCLEdBQUcsQ0FBQyxHQUFXLEVBQUUsT0FBYSxFQUFFLEVBQUU7SUFDOUQsSUFBSSxDQUFDLE9BQU8sQ0FBQyxHQUFHLENBQUMsWUFBWSxJQUFJLENBQUMsT0FBTyxDQUFDLEdBQUcsQ0FBQyxZQUFZLENBQUMsWUFBWSxJQUFJLE9BQU8sQ0FBQyxHQUFHLENBQUMsWUFBWSxDQUFDLFlBQVksQ0FBQyxNQUFNLEdBQUcsQ0FBQztRQUFFLE9BQU8sS0FBSyxDQUFDO0lBQzFJLElBQUksT0FBTyxDQUFDLEdBQUcsQ0FBQyxZQUFZLENBQUMsWUFBWSxDQUFDLFFBQVEsQ0FBQyxHQUFHLENBQUM7UUFBRSxPQUFPLElBQUksQ0FBQzs7UUFDaEUsT0FBTyxLQUFLLENBQUM7QUFDbkIsQ0FBQyxDQUFDO0FBSlcsUUFBQSxnQkFBZ0Isb0JBSTNCO0FBRUssTUFBTSxlQUFlLEdBQUcsQ0FBQyxHQUFXLEVBQUUsT0FBYSxFQUFFLEVBQUU7SUFDN0QsSUFBSSxDQUFDLE9BQU8sQ0FBQyxHQUFHLENBQUMsWUFBWSxJQUFJLENBQUMsT0FBTyxDQUFDLEdBQUcsQ0FBQyxZQUFZLENBQUMsV0FBVyxJQUFJLE9BQU8sQ0FBQyxHQUFHLENBQUMsWUFBWSxDQUFDLFdBQVcsQ0FBQyxNQUFNLEdBQUcsQ0FBQztRQUFFLE9BQU8sS0FBSyxDQUFDO0lBQ3hJLElBQUksT0FBTyxDQUFDLEdBQUcsQ0FBQyxZQUFZLENBQUMsV0FBVyxDQUFDLFFBQVEsQ0FBQyxHQUFHLENBQUM7UUFBRSxPQUFPLElBQUksQ0FBQzs7UUFDL0QsT0FBTyxLQUFLLENBQUM7QUFDbkIsQ0FBQyxDQUFDO0FBSlcsUUFBQSxlQUFlLG1CQUkxQjtBQUVLLE1BQU0sV0FBVyxHQUFHLENBQUMsR0FBVyxFQUFFLE9BQWEsRUFBRSxFQUFFO0lBQ3pELElBQUksQ0FBQyxPQUFPLENBQUMsR0FBRyxDQUFDLFlBQVksSUFBSSxDQUFDLE9BQU8sQ0FBQyxHQUFHLENBQUMsWUFBWSxDQUFDLE9BQU8sSUFBSSxPQUFPLENBQUMsR0FBRyxDQUFDLFlBQVksQ0FBQyxPQUFPLENBQUMsTUFBTSxHQUFHLENBQUM7UUFBRSxPQUFPLEtBQUssQ0FBQztJQUNoSSxJQUFJLE9BQU8sQ0FBQyxHQUFHLENBQUMsWUFBWSxDQUFDLE9BQU8sQ0FBQyxRQUFRLENBQUMsR0FBRyxDQUFDO1FBQUUsT0FBTyxJQUFJLENBQUM7O1FBQzNELE9BQU8sS0FBSyxDQUFDO0FBQ25CLENBQUMsQ0FBQztBQUpXLFFBQUEsV0FBVyxlQUl0QjtBQUVLLE1BQU0sMEJBQTBCLEdBQUcsQ0FBQyxHQUFXLEVBQUUsT0FBYSxFQUFFLEVBQUU7SUFDeEUsSUFBSSxDQUFDLE9BQU8sQ0FBQyxHQUFHLENBQUMsWUFBWSxJQUFJLENBQUMsT0FBTyxDQUFDLEdBQUcsQ0FBQyxZQUFZLENBQUMsc0JBQXNCLElBQUksT0FBTyxDQUFDLEdBQUcsQ0FBQyxZQUFZLENBQUMsc0JBQXNCLENBQUMsTUFBTSxHQUFHLENBQUM7UUFDOUksT0FBTyxLQUFLLENBQUM7SUFDZCxJQUFJLE9BQU8sQ0FBQyxHQUFHLENBQUMsWUFBWSxDQUFDLHNCQUFzQixDQUFDLFFBQVEsQ0FBQyxHQUFHLENBQUM7UUFBRSxPQUFPLElBQUksQ0FBQzs7UUFDMUUsT0FBTyxLQUFLLENBQUM7QUFDbkIsQ0FBQyxDQUFDO0FBTFcsUUFBQSwwQkFBMEIsOEJBS3JDO0FBRUssTUFBTSxhQUFhLEdBQUcsQ0FBQyxHQUFXLEVBQUUsT0FBYSxFQUFFLEVBQUU7SUFDM0QsSUFBSSxDQUFDLE9BQU8sQ0FBQyxHQUFHLENBQUMsWUFBWSxJQUFJLENBQUMsT0FBTyxDQUFDLEdBQUcsQ0FBQyxZQUFZLENBQUMsU0FBUyxJQUFJLE9BQU8sQ0FBQyxHQUFHLENBQUMsWUFBWSxDQUFDLFNBQVMsQ0FBQyxNQUFNLEdBQUcsQ0FBQztRQUFFLE9BQU8sS0FBSyxDQUFDO0lBQ3BJLElBQUksT0FBTyxDQUFDLEdBQUcsQ0FBQyxZQUFZLENBQUMsU0FBUyxDQUFDLFFBQVEsQ0FBQyxHQUFHLENBQUM7UUFBRSxPQUFPLElBQUksQ0FBQzs7UUFDN0QsT0FBTyxLQUFLLENBQUM7QUFDbkIsQ0FBQyxDQUFDO0FBSlcsUUFBQSxhQUFhLGlCQUl4QjtBQUVLLE1BQU0sWUFBWSxHQUFHLENBQUMsS0FBYSxFQUFFLEVBQUU7SUFDN0MsT0FBTyxLQUFLLENBQUMsS0FBSyxDQUFDLDRFQUE0RSxDQUFDLENBQUM7QUFDbEcsQ0FBQyxDQUFDO0FBRlcsUUFBQSxZQUFZLGdCQUV2QjtBQUVLLE1BQU0sY0FBYyxHQUFHLENBQUMsTUFBYyxFQUFFLEVBQUU7SUFDaEQsSUFBSSxDQUFDO1FBQ0osTUFBTSxHQUFHLE1BQU0sQ0FBQyxPQUFPLENBQUMsZ0JBQWdCLEVBQUUsQ0FBQyxLQUFhLEVBQUUsRUFBRSxDQUFDLElBQUksS0FBSyxHQUFHLENBQUMsQ0FBQztRQUMzRSxNQUFNLEdBQUcsTUFBTSxDQUFDLE9BQU8sQ0FBQyxnQkFBZ0IsRUFBRSxDQUFDLEtBQWEsRUFBRSxFQUFFLENBQUMsSUFBSSxLQUFLLEdBQUcsQ0FBQyxDQUFDO1FBQzNFLElBQUksQ0FBQyxLQUFLLENBQUMsTUFBTSxDQUFDLENBQUM7UUFDbkIsT0FBTyxJQUFJLENBQUM7SUFDYixDQUFDO0lBQUMsT0FBTyxHQUFHLEVBQUUsQ0FBQztRQUNkLE9BQU8sS0FBSyxDQUFDO0lBQ2QsQ0FBQztBQUNGLENBQUMsQ0FBQztBQVRXLFFBQUEsY0FBYyxrQkFTekI7QUFFSyxNQUFNLE9BQU8sR0FBRyxDQUFDLEtBQWEsRUFBRSxFQUFFO0lBQ3hDLHFEQUFxRDtJQUNyRCxNQUFNLFVBQVUsR0FBRyxnREFBZ0QsQ0FBQztJQUNwRSxJQUFJLENBQUMsVUFBVSxDQUFDLElBQUksQ0FBQyxLQUFLLENBQUMsRUFBRSxDQUFDO1FBQzdCLE9BQU8sS0FBSyxDQUFDO0lBQ2QsQ0FBQztJQUNELE9BQU8sSUFBSSxDQUFDO0FBQ2IsQ0FBQyxDQUFDO0FBUFcsUUFBQSxPQUFPLFdBT2xCO0FBRUssTUFBTSxtQkFBbUIsR0FBRyxDQUFDLFdBQThCLEVBQUUsRUFBRTtJQUNyRSxPQUFPLEtBQUssRUFBRSxHQUFZLEVBQUUsR0FBYSxFQUFFLElBQWtCLEVBQUUsRUFBRTtRQUNoRSxLQUFLLElBQUksVUFBVSxJQUFJLFdBQVcsRUFBRSxDQUFDO1lBQ3BDLE1BQU0sTUFBTSxHQUFHLE1BQU0sVUFBVSxDQUFDLEdBQUcsQ0FBQyxHQUFHLENBQUMsQ0FBQztZQUN6QyxJQUFJLENBQUMsTUFBTSxDQUFDLE9BQU8sRUFBRTtnQkFBRSxNQUFNO1FBQzlCLENBQUM7UUFFRCxNQUFNLE1BQU0sR0FBRyxJQUFBLG9DQUFnQixFQUFDLEdBQUcsQ0FBQyxDQUFDO1FBQ3JDLElBQUksTUFBTSxDQUFDLE9BQU8sRUFBRSxFQUFFLENBQUM7WUFDdEIsT0FBTyxJQUFJLEVBQUUsQ0FBQztRQUNmLENBQUM7UUFDRCxHQUFHLENBQUMsTUFBTSxDQUFDLEdBQUcsQ0FBQyxDQUFDLElBQUksQ0FBQztZQUNwQixLQUFLLEVBQUUsTUFBTSxDQUFDLEtBQUssRUFBRTtZQUNyQixPQUFPLEVBQUUsbUZBQW1GO1lBQzVGLElBQUksRUFBRSxJQUFJO1lBQ1YsS0FBSyxFQUFFLEtBQUs7U0FDWixDQUFDLENBQUM7SUFDSixDQUFDLENBQUM7QUFDSCxDQUFDLENBQUM7QUFsQlcsUUFBQSxtQkFBbUIsdUJBa0I5QiJ9