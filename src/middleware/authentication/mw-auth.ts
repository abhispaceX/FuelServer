import { NextFunction, Request, Response } from "express";
import crypto from "crypto";
import hkdf from "@panva/hkdf";
import { EncryptJWT, jwtDecrypt, JWTPayload } from "jose";
import {
    srvcAccountReadByIdType,
    srvcAccountReadFirst,
    srvcAccountReadFirstType,
    srvcAccountAccessContextReadById,
    srvcAccountAccessContextReadByIdType,
    srvcApplicationReadFirst,
    srvcDeviceReadManyByIdType,
    srvcApplicationUserReadFirst,
    srvcClusterReadByIdType,
} from "@/core/services";
import { ErrorCodes, handleError, ServerError } from "@/core/utils/errors/errorHandler";
import { postgres } from "@/core/prisma";
import { AccessContext, Account, AccountAccessContext, Cluster, Project, Role } from "@/core/prisma/generated/postgresClient";
import { ParamsDictionary } from "express-serve-static-core";


export type PassportUserStore = {
    id: string;
    accountAccessContextId: string | null | undefined;
    userId: string | null | undefined;
    provider: string | null;
    providerAccountId: string | null;
    email: string | null;
    phoneNumber: string | null;
    isVerified: boolean;
};
// Throw an error if AUTH_SECRET environment variable is not set
if (!process.env.AUTH_SECRET) {
    throw new Error("AUTH_SECRET environment variable is not set.");
}
const SECRET_KEY = process.env.AUTH_SECRET || "";

interface TokenPayload extends JWTPayload {
    data: PassportUserStore;
}

// CSRF Functions
export function generateCsrfToken(): string {
    return crypto.randomBytes(32).toString("hex");
}

export function maskToken(token: string): string {
    const mask = crypto.randomBytes(token.length / 2);
    const tokenBuffer = Buffer.from(token, "hex");
    const masked = Buffer.alloc(tokenBuffer.length);

    for (let i = 0; i < tokenBuffer.length; i++) {
        masked[i] = tokenBuffer[i] ^ mask[i];
    }

    return mask.toString("hex") + masked.toString("hex");
}

function unmaskToken(masked: string): string {
    const maskLength = masked.length / 4; // Half of the hex string is the mask
    const mask = Buffer.from(masked.slice(0, maskLength * 2), "hex");
    const maskedToken = Buffer.from(masked.slice(maskLength * 2), "hex");
    const unmasked = Buffer.alloc(maskedToken.length);

    for (let i = 0; i < maskedToken.length; i++) {
        unmasked[i] = maskedToken[i] ^ mask[i];
    }

    return unmasked.toString("hex");
}
function validateCsrfToken(token: string, masked: string): boolean {
    try {
        const unmaskedToken = unmaskToken(masked);
        return crypto.timingSafeEqual(Buffer.from(token), Buffer.from(unmaskedToken));
    } catch (err) {
        handleError({ err, shouldLog: true });
        return false;
    }
}

//Auth JWT Token
export async function generateAuthToken(payload: TokenPayload, secret: string, expiresIn: string = "7d"): Promise<string> {
    try {
        if (!payload || !secret) {
            throw new ServerError("Payload and secret parameters cannot be empty or null", ErrorCodes.ACCESS_DENIED);
        }
        const encryptionSecret = await getDerivedEncryptionKey(secret);
        const expirationTime = getExpirationTime(expiresIn);

        const token = await new EncryptJWT(payload)
            .setProtectedHeader({ alg: "dir", enc: "A256GCM" })
            .setSubject(JSON.stringify(payload))
            .setIssuer("WF-LHT")
            .setIssuedAt()
            .setExpirationTime(expirationTime)
            .encrypt(encryptionSecret);

        return token;
    } catch (err) {
        throw err;
    }
}

function splitAuthToken(token: string): string[] {
    const CHUNK_SIZE = 3000; // Adjust this value as needed
    const chunks: string[] = [];
    for (let i = 0; i < token.length; i += CHUNK_SIZE) {
        chunks.push(token.slice(i, i + CHUNK_SIZE));
    }
    return chunks;
}

function getExpirationTime(expiresIn: string): number {
    const now = Math.floor(Date.now() / 1000);
    const unit = expiresIn.slice(-1);
    const value = parseInt(expiresIn.slice(0, -1));

    switch (unit) {
        case "s":
            return now + value;
        case "m":
            return now + value * 60;
        case "h":
            return now + value * 3600;
        case "d":
            return now + value * 86400;
        default:
            throw new ServerError("Invalid expiration format. Use 's' for seconds, 'm' for minutes, 'h' for hours, 'd' for days.");
    }
}

async function getDerivedEncryptionKey(secret: string | Buffer) {
    try {
        if (!secret) {
            throw new ServerError("Secret parameter cannot be empty or null", ErrorCodes.ACCESS_DENIED);
        }
        return await hkdf("sha256", secret, "", "Lighthouse Generated Encryption Key", 32);
    } catch (error) {
        throw error;
    }
}

async function decodeAuthToken(token: string, secret: string): Promise<any | null> {
    try {
        if (!token) return null;
        const encryptionSecret = await getDerivedEncryptionKey(secret);
        const { payload, protectedHeader } = await jwtDecrypt(token, encryptionSecret, {
            clockTolerance: 15,
        });

        if (protectedHeader.alg !== "dir" || protectedHeader.enc !== "A256GCM") {
            throw new ServerError("Invalid token header", ErrorCodes.ACCESS_DENIED);
        }

        return payload;
    } catch (err) {
        throw new ServerError("Could not decode Auth Token", ErrorCodes.ACCESS_DENIED, {}, err);
    }
}

async function validateAuthentication(maskedToken: string, decoded: TokenPayload): Promise<any | null> {
    try {
        if (!maskedToken) {
            throw new ServerError("CSRF token missing", ErrorCodes.INVALID_CSRF_TOKEN);
        }
        //! Primary change to find accountSession
        const accountSession = await postgres.accountSession.findFirst({
            where: { accountId: decoded.data.id },
            include: { Account: { include: { AccountAccessContext: { select: { id: true } } } } },
        });
        if (!accountSession?.csrfToken) throw new ServerError("Account Session is missing CSRF token data.", ErrorCodes.INVALID_CSRF_TOKEN);

        if (!validateCsrfToken(accountSession?.csrfToken, maskedToken)) {
            throw new ServerError("Invalid CSRF token", ErrorCodes.INVALID_CSRF_TOKEN);
        }
        if (decoded && decoded.data.id && decoded.data.accountAccessContextId) {
            if (
                decoded?.data?.id === accountSession.Account?.id &&
                decoded?.data.accountAccessContextId === accountSession.Account?.AccountAccessContext?.id &&
                decoded.iss === "WF-LHT" &&
                decoded.exp
            ) {
                if (decoded.exp > Date.now() / 1000) return true;
                else throw new ServerError("Auth Token Expired, revalidate Auth Token", ErrorCodes.SESSION_EXPIRED);
            }
            return false;
        }
        return false;
    } catch (err) {
        handleError({ err, shouldLog: true, isFatal: false });
        return false;
    }
}

function parseRequestRoute(req: Request): {
    route: string;
    parameterKeys: string[];
    query: Record<string, string>;
} {
    // Remove query string from originalUrl
    const urlWithoutQuery = req.originalUrl.split("?")[0];

    const routeArray = urlWithoutQuery.split("/").filter((segment) => segment !== "");
    const paramKeys = Object.keys(req.params);
    let reconstructedPath = "";
    const usedParamKeys: string[] = [];

    routeArray.forEach((segment) => {
        const matchingParamKey = paramKeys.find((key) => req.params[key] === segment);
        if (matchingParamKey) {
            reconstructedPath += "/:" + matchingParamKey;
            usedParamKeys.push(matchingParamKey);
        } else {
            reconstructedPath += "/" + segment;
        }
    });

    // Ensure the path starts with a '/'
    if (!reconstructedPath.startsWith("/")) {
        reconstructedPath = "/" + reconstructedPath;
    }

    // Parse query parameters
    const fullUrl = `${req.protocol}://${req.get("host")}${req.originalUrl}`;
    const url = new URL(fullUrl);
    const query: Record<string, string> = {};
    url.searchParams.forEach((value, key) => {
        query[key] = value;
    });

    return {
        route: reconstructedPath,
        parameterKeys: paramKeys,
        query,
    };
}

/**
 * Express middleware for authenticating and authorizing accounts based on JWT token.
 * The JWT token should include the role and an access context object.
 * The access context object contains a list of approved routes, methods, and parameters.
 *
 * @param req - Express Request Object
 * @param res - Express Response Object
 * @param next - Next middleware function in the chain
 */
export const authMiddleware = async function (req: Request, res: Response, next: NextFunction) {
    const authToken = req.cookies["auth.token"];
    const csrfToken = req.cookies["xsrf.token"] || req.headers["x-xsrf-token"];
    try {
        if (!authToken || !csrfToken) {
            throw new ServerError("Access denied. Invalid Request Structure.", ErrorCodes.ACCESS_DENIED);
        }
        // Verify the token
        const decoded: TokenPayload = await decodeAuthToken(authToken, SECRET_KEY);
        let isAuthValid = (await validateAuthentication(csrfToken, decoded)) as Boolean;
        if (isAuthValid && decoded.data) {
            let accountAccessContextId = decoded?.data?.accountAccessContextId;
            if (!accountAccessContextId) throw new ServerError("Invalid Account, No Access Context Found.", ErrorCodes.ACCESS_DENIED);
            let accountAccessContext: srvcAccountAccessContextReadByIdType = await srvcAccountAccessContextReadById(accountAccessContextId);
            if (!accountAccessContext) throw new ServerError("Could not find a Access Context to Validate.");
            let { route, parameterKeys, query } = parseRequestRoute(req);
            const currentParams = req.params;
            let accCtxs: AccessContext = accountAccessContext.AccessContexts.filter((e) => e.isRoot === true)[0];
            if (req.cluster) {
                accCtxs = accountAccessContext.AccessContexts.filter((e) => e.clusterId === req.cluster!.id)[0];
            }
            if (!accCtxs || !accCtxs.routes) throw new ServerError("Could not find a Access Context to Validate.");
            if (accCtxs.routes[route]) {
                let requestParameterKeys = Object.keys(currentParams);
                if (requestParameterKeys.length !== parameterKeys.length) return false;
                const reqSet = [...requestParameterKeys].sort();
                const paramKeySet = [...parameterKeys].sort();
                if (!reqSet.every((element, index) => element === paramKeySet[index])) {
                    throw new ServerError("Invalid Request Route, not found in AccessContext", ErrorCodes.AUTHENTICATION_FAILED);
                }
                let isValidParams = requestParameterKeys.map((e, i) => {
                    if (!accCtxs || !accCtxs.routes || !accCtxs.params)
                        throw new ServerError("Could not find a AccessContext to Authenticate", ErrorCodes.AUTHENTICATION_FAILED);
                    if (
                        accCtxs?.routes[route]?.allow ||
                        accCtxs?.params[e]?.includes(currentParams[e]) ||
                        accCtxs?.params[e]?.includes("*") ||
                        accCtxs?.routes[route]?.params[e]?.includes(currentParams[e]) ||
                        accCtxs?.routes[route]?.params[e]?.includes("*")
                    )
                        return true;
                    return false;
                });
                if (isValidParams.includes(false)) {
                    throw new ServerError("Access denied for this route.", ErrorCodes.ACCESS_DENIED);
                }
                req.accessContext = accCtxs;
                req.account = await srvcAccountReadFirst({ where: { id: decoded.data.id } });
                next();
            } else {
                throw new ServerError("Access denied for this route.", ErrorCodes.ACCESS_DENIED);
            }
        } else {
            throw new ServerError("Access denied for this route.", ErrorCodes.AUTHENTICATION_FAILED);
        }
    } catch (err) {
        next(err);
    }
};

export const validateApplicationCode = async function (req: Request, res: Response, next: NextFunction) {
    try {
        const applicationCode = req.headers["x-application-code"] as string; // Get from query parameter
        const applicationSecretKey = req.headers["x-application-secret-key"] as string;
        if (!applicationCode) throw new ServerError("Invalid Request, could not retrieve application code.", ErrorCodes.ACCESS_DENIED);
        if (applicationCode === "PSM" || (applicationCode === "SPT" && applicationSecretKey)) {
            let { route, parameterKeys, query } = parseRequestRoute(req);
            const currentParams = req.params;
            const applicationKeys = decryptToken(applicationSecretKey);
            const application: any = await srvcApplicationReadFirst({
                where: {
                    accessKey: applicationKeys.value1,
                    clientId: applicationKeys.value2,
                },
                include: {
                    ApplicationAccessContext: {
                        include: {
                            AccessContexts: {
                                where: {
                                    isRoot: true,
                                },
                            },
                        },
                    },
                },
            });
            if (!application || applicationCode !== application?.applicationCode) {
                throw new ServerError("Invalid Client Id or Access Key, check your request configuration.", ErrorCodes.ACCESS_DENIED);
            }
            let accCtxs: AccessContext = application.ApplicationAccessContext?.AccessContexts.filter((e) => e.isRoot === true)[0];
            if (req.cluster) {
                accCtxs = application.ApplicationAccessContext?.AccessContexts.filter((e) => e.clusterId === req.cluster!.id)[0];
            }
            if (isValidAccessContext(accCtxs, route, parameterKeys, currentParams) === false)
                throw new ServerError("Access denied for this route.", ErrorCodes.ACCESS_DENIED);
            req.accessContext = accCtxs;
            req.application = application;
            next();
        } else if (applicationCode === "LHT") {
            const origin = `${req.protocol}://${req.get("host")}`;
            const isValidOrigin = origin && (origin.startsWith(`http://localhost:3000`) || origin.startsWith(process.env.CLIENT_URL!));

            if (!isValidOrigin) {
                throw new ServerError("Invalid origin for LHT application", ErrorCodes.ACCESS_DENIED);
            }
            req.application = {
                applicationCode: "LHT",
            };
            next();
        } else {
            throw new ServerError("Invalid Application Headers, check your request configuration.", ErrorCodes.ACCESS_DENIED);
        }
    } catch (err) {
        next(err);
    }
};

export const validateApplicationUser = async function (req: Request, res: Response, next: NextFunction) {
    try {
        const applicationCode = req.headers["x-application-code"] as string; // Get from query parameter
        const applicationSecretKey = req.headers["x-application-secret-key"] as string;
        const applicationUserSecretKey = req.headers["x-application-user-secret-key"] as string;
        if (!applicationCode) throw new ServerError("Invalid Request, could not retrieve application code.", ErrorCodes.ACCESS_DENIED);
        if (applicationCode === "PSM" || (applicationCode === "SPT" && applicationSecretKey && applicationUserSecretKey)) {
            let { route, parameterKeys, query } = parseRequestRoute(req);
            const currentParams = req.params;
            const applicationKeys: { accessKey: string, clientId: string } = decryptToken(applicationSecretKey);
            const application: any = await srvcApplicationReadFirst({
                where: {
                    accessKey: applicationKeys.accessKey,
                    clientId: applicationKeys.clientId,
                },
                include: {
                    ApplicationAccessContext: {
                        include: {
                            AccessContexts: {
                                where: {
                                    isRoot: true,
                                },
                            },
                        },
                    },
                },
            });
            if (!application || applicationCode !== application?.applicationCode) {
                throw new ServerError("Invalid Client Id or Access Key, check your request configuration.", ErrorCodes.ACCESS_DENIED);
            }
            let accCtxs = application.ApplicationAccessContext?.AccessContexts.filter((e) => e.isRoot === true)[0];
            if (req.cluster) {
                accCtxs = application.ApplicationAccessContext?.AccessContexts.filter((e) => e.clusterId === req.cluster!.id)[0];
            }
            if (isValidAccessContext(accCtxs, route, parameterKeys, currentParams) === false)
                throw new ServerError("Access denied for this route.", ErrorCodes.ACCESS_DENIED);
            req.application = application;
            const applicationUserKeys: { id: string, accessToken: string } = decryptToken(applicationUserSecretKey);
            const applicationUser = await srvcApplicationUserReadFirst({
                where: {
                    id: applicationUserKeys.id,
                    accessToken: applicationUserKeys.accessToken,
                },
                include: {
                    AccessContexts: true,
                    Application: true,
                },
            });
            if (!applicationUser || applicationCode !== applicationUser.Application?.applicationCode) {
                throw new ServerError("Invalid Application User Id or Access Token, check your request configuration.", ErrorCodes.ACCESS_DENIED);
            }
            if (!applicationUser.AccessContexts) throw new ServerError("Could not find a Access Context to Validate.");
            if (!req.project?.id) throw new ServerError("No Project provided.");
            accCtxs = applicationUser.AccessContexts.filter((e) => e.projectId === req.project?.id)[0];
            if (req.cluster && req.project) {
                accCtxs = applicationUser.AccessContexts.filter(
                    (e) => e.clusterId === req.cluster!.id && e.projectId === req.project!.id
                )[0];
            }
            if (isValidAccessContext(accCtxs, route, parameterKeys, currentParams) === false)
                throw new ServerError("Access denied for this route.", ErrorCodes.ACCESS_DENIED);
            req.applicationUser = applicationUser;
            req.accessContext = accCtxs;
            next();
        } else if (applicationCode === "LHT") {
            const origin = `${req.protocol}://${req.get("host")}`;
            const isValidOrigin = origin && (origin.startsWith(`http://localhost:3000`) || origin.startsWith(process.env.CLIENT_URL!));

            if (!isValidOrigin) {
                throw new ServerError("Invalid origin for LHT application", ErrorCodes.ACCESS_DENIED);
            }
            req.application = {
                applicationCode: "LHT",
            };
            next();
        } else {
            throw new ServerError("Invalid Application Headers, check your request configuration.", ErrorCodes.ACCESS_DENIED);
        }
    } catch (err) {
        next(err);
    }
};

export const handleAuthRouting = async (req: Request, res: Response, next: NextFunction) => {
    const applicationCode = req.headers["x-application-code"] as string; // Get from query parameter
    const applicationSecretKey = req.headers["x-application-secret-key"] as string;
    const applicationUserSecretKey = req.headers["x-application-user-secret-key"] as string;
    const authToken = req.cookies["auth.token"];
    const csrfToken = req.cookies["xsrf.token"] || req.headers["x-xsrf-token"];
    if (authToken && csrfToken) {
        authMiddleware(req, res, next);
    }
    else if (applicationCode && applicationSecretKey && applicationUserSecretKey) {
        validateApplicationUser(req, res, next);
    }
    else if (applicationCode && applicationSecretKey && !applicationUserSecretKey) {
        validateApplicationCode(req, res, next);
    }
    else {
        throw new ServerError("Invalid Application Headers, check your request configuration.", ErrorCodes.ACCESS_DENIED);
    }
}

export const isActionAllowedByAccount = async (
    devices: srvcDeviceReadManyByIdType,
    accessContext: AccessContext
) => {
    // Extract the token from the request headers
    try {
        // if (
        //     devices &&
        //     devices.length > 0 &&
        //     accessContext
        // ) {
        //     let deviceIds: string[] = [];
        //     let projectIds: string[] = [];
        //     let accessContextProjectIds: string[];
        //     if (
        //         accessContext?.params?.projectId.includes("*")
        //     ) {
        //         accessContextProjectIds = cluster.Projects.map((e) => e.id);
        //     } else {
        //         accessContextProjectIds = accessContext.Account.Projects.map((e) => e.id);
        //     }
        //     devices.forEach((e) => {
        //         if (e && e.id && e.projectId) {
        //             deviceIds.push(e.id);
        //             projectIds.push(e.projectId);
        //         }
        //     });
        //     let accessContextProjects = await srvcProjectReadManyById(accessContextProjectIds);
        //     let projectDeviceIds = accessContextProjects
        //         .map((e) => e?.DeviceIds)
        //         .flat()
        //         .filter((e) => e !== null && e !== undefined);
        //     if (projectIds.every((value) => accessContextProjectIds.includes(value)) && deviceIds.every((value) => projectDeviceIds.includes(value)))
        //         return true;
        //     else return false;
        // } else return false;
        return true;
    } catch (err) {
        throw err;
    }
};

function decryptToken(encryptedToken: string) {
    const secretKeyHex = process.env.GENESIS_SECRET; // later change it to APPLICATION_SECRET which has 32 byte string
    if (!secretKeyHex) {
        throw new ServerError("SECRET_KEY environment variable is not set", ErrorCodes.UNIQUE_KEY_VALIDATION);
    }
    const secretKey = Buffer.from(secretKeyHex, "hex");
    const [ivHex, encryptedData] = encryptedToken.split(":");
    const iv = Buffer.from(ivHex, "hex");
    const decipher = crypto.createDecipheriv("aes-256-cbc", Buffer.from(secretKey), iv);

    let decryptedData = decipher.update(encryptedData, "hex", "utf8");
    decryptedData += decipher.final("utf8");

    return JSON.parse(decryptedData);
}

function isValidAccessContext(accCtxs: AccessContext, route: string, parameterKeys: string[], currentParams: ParamsDictionary) {
    if (!accCtxs || !accCtxs.routes) throw new ServerError("Could not find a Access Context to Validate.");
    if (accCtxs.routes[route]) {
        let requestParameterKeys = Object.keys(currentParams);
        if (requestParameterKeys.length !== parameterKeys.length) return false;
        const reqSet = [...requestParameterKeys].sort();
        const paramKeySet = [...parameterKeys].sort();
        if (!reqSet.every((element, index) => element === paramKeySet[index])) {
            throw new ServerError("Invalid Request Route, not found in AccessContext", ErrorCodes.AUTHENTICATION_FAILED);
        }
        let isValidParams = requestParameterKeys.map((e, i) => {
            if (!accCtxs || !accCtxs.routes || !accCtxs.params)
                throw new ServerError("Could not find a AccessContext to Authenticate", ErrorCodes.AUTHENTICATION_FAILED);
            if (
                accCtxs?.routes[route]?.allow ||
                accCtxs?.params[e]?.includes(currentParams[e]) ||
                accCtxs?.params[e]?.includes("*") ||
                accCtxs?.routes[route]?.params[e]?.includes(currentParams[e]) ||
                accCtxs?.routes[route]?.params[e]?.includes("*")
            )
                return true;
            return false;
        });
        if (isValidParams.includes(false)) {
            return false;
        }
        return true;
    } else {
        throw new ServerError("Access denied for this route.", ErrorCodes.ACCESS_DENIED);
    }
}
