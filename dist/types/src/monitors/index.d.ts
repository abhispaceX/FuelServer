import * as promClient from "prom-client";
import { Application } from "express";
export declare const register: promClient.Registry<"text/plain; version=0.0.4; charset=utf-8">;
export declare const logServerHealth: () => void;
export declare const httpRequestTimer: promClient.Histogram<"code" | "method" | "route">;
export declare const handleMonitors: (server: Application) => void;
