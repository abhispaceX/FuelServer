import { NextFunction, Request, Response } from "express";
type FetchFunction = () => Promise<any>;
type WriteFunction = (data: any) => Promise<any>;
/**
 * Middleware function for various caching strategies.
 * @param {string} strategy [strategy='CacheAside'] - Caching strategy to use (default is 'CacheAside')
 * @param {FetchFunction} fetchFn [fetchFn] - Optional custom data fetching function
 * @param {WriteFunction} writeFn [writeFn] - Optional custom data writing function
 * @returns {Function} Express middleware function
 */
export declare function cacheMiddleware(strategy?: string, fetchFn?: FetchFunction, writeFn?: WriteFunction): (req: Request, res: Response, next: NextFunction) => Promise<void>;
export {};
