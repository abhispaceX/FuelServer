import { AccessContext, Account, ApplicationAccessContext, Organization, Project, Role } from "../../data/prisma/generated/postgresClient";
import express, { NextFunction, Request, Response } from "express";
import { srvcDeviceReadManyByIdType } from "../../data/services";
/**
 * Express middleware for authenticating and authorizing accounts based on JWT token.
 * The JWT token should include the role and an access context object.
 * The access context object contains a list of approved routes, methods, and parameters.
 *
 * @param req - Express Request Object
 * @param res - Express Response Object
 * @param next - Next middleware function in the chain
 */
declare const authMiddleware: (req: Request, res: Response, next: NextFunction) => Promise<express.Response<any, Record<string, any>> | undefined>;
export declare const isActionAllowedByAccount: (devices: srvcDeviceReadManyByIdType, accessContext: ApplicationAccessContext & {
    FUS: AccessContext;
    Account: Account & {
        Organization: Organization;
        Role: Role;
        Projects: Project[];
    };
}) => Promise<boolean>;
export default authMiddleware;
