"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.handleMonitors = exports.httpRequestTimer = exports.logServerHealth = exports.register = void 0;
const _cluster = __importStar(require("cluster"));
const os = __importStar(require("os"));
const path = __importStar(require("path"));
const promClient = __importStar(require("prom-client"));
const prisma_1 = require("../data/prisma");
const serverLogger_1 = require("../middleware/logger/serverLogger");
const cluster = _cluster;
exports.register = new promClient.Registry();
const counter = (register) => {
    const c = new promClient.Counter({
        name: "fuel_server_counter",
        help: "Fuel Server Counter",
        labelNames: ["code"],
    });
    const sc = new promClient.Counter({
        name: "fuel_server_scrape_counter",
        help: "Number of scrapes (example of a counter with a collect fn)",
        collect() {
            this.inc();
        },
    });
    setInterval(() => {
        c.inc({ code: 200 });
        c.inc({ code: 400 });
        c.inc();
        c.reset();
        c.inc(15);
        c.inc({ code: 200 }, Math.random());
        c.labels("200").inc(Math.random());
    }, 5000);
    // cluster
    if (cluster.isWorker) {
        setInterval(() => {
            c.inc({ code: `worker_${cluster.worker.id}` });
        }, 2000);
    }
    register.registerMetric(c);
    register.registerMetric(sc);
};
const gauge = (register) => {
    const g = new promClient.Gauge({
        name: "fuel_server_gauge",
        help: "Fuel Server Gauge",
        labelNames: ["code"],
    });
    setInterval(() => {
        g.set({ code: 200 }, Math.random());
        g.set(Math.random());
        g.labels("300").inc();
        g.inc();
        g.set(22);
    }, 100);
    register.registerMetric(g);
};
const histogram = (register) => {
    const h = new promClient.Histogram({
        name: "fuel_server_histogram",
        help: "Fuel Server Histogram",
        labelNames: ["code"],
        buckets: [0.1, 0.3, 0.5, 0.7, 1, 3, 5, 7, 10], // 0.1 to 10 seconds
    });
    const hc = new promClient.Histogram({
        name: "fuel_server_colored_histogram",
        help: "Fuel Server Colored Histogram",
        labelNames: ["code", "color"],
        buckets: [0.1, 0.3, 0.5, 0.7, 1, 3, 5, 7, 10], // 0.1 to 10 seconds
    });
    setTimeout(() => {
        h.labels("200").observe(Math.random());
        h.labels("300").observe(Math.random());
        hc.labels("200", "blue").observe(Math.random());
        hc.labels("300", "red").observe(Math.random());
        hc.labels("300", "blue").observe(Math.random());
        hc.labels("200", "red").observe(Math.random());
    }, 10);
    register.registerMetric(h);
    register.registerMetric(hc);
};
const summary = (register) => {
    const s = new promClient.Summary({
        name: "fuel_server_summary",
        help: "Fuel Server Summary",
        percentiles: [0.01, 0.05, 0.5, 0.9, 0.95, 0.99, 0.999],
    });
    register.registerMetric(s);
};
const logServerHealth = () => {
    const cpus = os.cpus();
    const cpu = cpus[0];
    const total = Object.values(cpu.times).reduce((acc, tv) => acc + tv, 0);
    const cpuUsage = process.cpuUsage();
    const currentCPUUsage = (cpuUsage.user + cpuUsage.system) / 1000;
    const perc = (currentCPUUsage / total) * 100;
    const resUsage = process.resourceUsage();
    for (let key of Object.keys(resUsage)) {
        resUsage[key] = Math.round(resUsage[key]);
    }
    const memUsage = process.memoryUsage();
    for (let key of Object.keys(memUsage)) {
        memUsage[key] = Math.round(memUsage[key] / 1024 / 1024) + "MB";
    }
    serverLogger_1.serverLogger.debug(" CPU: " + JSON.stringify(perc));
    serverLogger_1.serverLogger.debug("  MEM: " + JSON.stringify(memUsage));
    serverLogger_1.serverLogger.debug(" RES: " + JSON.stringify(resUsage));
};
exports.logServerHealth = logServerHealth;
// Create a custom histogram metric
exports.httpRequestTimer = new promClient.Histogram({
    name: "fuel_server_http_request_duration_seconds",
    help: "Duration of HTTP requests in seconds",
    labelNames: ["method", "route", "code"],
    buckets: [0.1, 0.3, 0.5, 0.7, 1, 3, 5, 7, 10, 30], // buckets for response time from 0.1ms to 500ms
});
const handleMonitors = (server) => {
    promClient.collectDefaultMetrics({ register: exports.register });
    promClient.collectDefaultMetrics({
        prefix: "node_",
        gcDurationBuckets: [0.001, 0.01, 0.1, 1, 2, 5],
        register: exports.register,
    });
    // Other custom metrics and its usage
    // other histograms
    histogram(exports.register);
    // gauge
    gauge(exports.register);
    // summary
    summary(exports.register);
    // counter
    counter(exports.register);
    // Register the histogram
    exports.register.registerMetric(exports.httpRequestTimer);
    const date = new Date();
    // Get the year, month, and day components
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0"); // Months are zero-based, so add 1 and pad with '0'
    const day = String(date.getDate()).padStart(2, "0");
    // Concatenate the components to form the formatted date
    const formattedDate = `${year}-${month}-${day}`;
    server.get("/metrics", async (req, res) => {
        const end = exports.httpRequestTimer.startTimer();
        const route = req.route.path;
        let appMetrics = await exports.register.metrics();
        let postgresMetrics = await prisma_1.postgres.$metrics.prometheus({ globalLabels: { db: "postgres" } });
        let mongoMetrics = await prisma_1.mongo.$metrics.prometheus({ globalLabels: { db: "mongo" } });
        res.setHeader("Content-Type", exports.register.contentType);
        res.send(appMetrics + postgresMetrics + mongoMetrics);
        end({ route, code: res.statusCode, method: req.method });
    });
    server.get("/logs/combined", function (req, res) {
        if (req.query.deviceRoute) {
            res.sendFile(path.join("../../", `logs/device/${req.query.deviceRoute}/${formattedDate}/combined.log`));
        }
        else
            res.sendFile(path.join("../../", `logs/server/${process.pid}/${formattedDate}/combined.log`));
    });
    server.get("/logs/error", function (req, res) {
        if (req.query.deviceRoute) {
            res.sendFile(path.join("../../", `logs/device/${req.query.deviceRoute}/${formattedDate}/error.log`));
        }
        else
            res.sendFile(path.join("../../", `logs/server/${process.pid}/${formattedDate}/error.log`));
    });
    server.get("/logs/exceptions", function (req, res) {
        if (req.query.deviceRoute) {
            res.sendFile(path.join("../../", `logs/device/${req.query.deviceRoute}/${formattedDate}/exceptions.log`));
        }
        else
            res.sendFile(path.join("../../", `logs/server/${process.pid}/${formattedDate}/exceptions.log`));
    });
    server.get("/logs/rejections", function (req, res) {
        if (req.query.deviceRoute) {
            res.sendFile(path.join("../../", `logs/device/${req.query.deviceRoute}/${formattedDate}/rejections.log`));
        }
        else
            res.sendFile(path.join("../../", `logs/server/${process.pid}/${formattedDate}/rejections.log`));
    });
    server.get("/logs/performance", function (req, res) {
        if (req.query.deviceRoute) {
            res.sendFile(path.join("../../", `logs/device/${req.query.deviceRoute}/${formattedDate}/memory.log`));
        }
        else
            res.sendFile(path.join("../../", `logs/server/${process.pid}/${formattedDate}/memory.log`));
    });
};
exports.handleMonitors = handleMonitors;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiaW5kZXguanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi9zcmMvbW9uaXRvcnMvaW5kZXgudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQSxrREFBb0M7QUFDcEMsdUNBQXlCO0FBQ3pCLDJDQUE2QjtBQUM3Qix3REFBMEM7QUFHMUMsMkNBQWlEO0FBRWpELG9FQUFpRTtBQUVqRSxNQUFNLE9BQU8sR0FBRyxRQUFtQyxDQUFDO0FBRXZDLFFBQUEsUUFBUSxHQUFHLElBQUksVUFBVSxDQUFDLFFBQVEsRUFBRSxDQUFDO0FBRWxELE1BQU0sT0FBTyxHQUFHLENBQUMsUUFBYSxFQUFFLEVBQUU7SUFDakMsTUFBTSxDQUFDLEdBQUcsSUFBSSxVQUFVLENBQUMsT0FBTyxDQUFDO1FBQ2hDLElBQUksRUFBRSxxQkFBcUI7UUFDM0IsSUFBSSxFQUFFLHFCQUFxQjtRQUMzQixVQUFVLEVBQUUsQ0FBQyxNQUFNLENBQUM7S0FDcEIsQ0FBQyxDQUFDO0lBRUgsTUFBTSxFQUFFLEdBQUcsSUFBSSxVQUFVLENBQUMsT0FBTyxDQUFDO1FBQ2pDLElBQUksRUFBRSw0QkFBNEI7UUFDbEMsSUFBSSxFQUFFLDREQUE0RDtRQUNsRSxPQUFPO1lBQ04sSUFBSSxDQUFDLEdBQUcsRUFBRSxDQUFDO1FBQ1osQ0FBQztLQUNELENBQUMsQ0FBQztJQUVILFdBQVcsQ0FBQyxHQUFHLEVBQUU7UUFDaEIsQ0FBQyxDQUFDLEdBQUcsQ0FBQyxFQUFFLElBQUksRUFBRSxHQUFHLEVBQUUsQ0FBQyxDQUFDO1FBQ3JCLENBQUMsQ0FBQyxHQUFHLENBQUMsRUFBRSxJQUFJLEVBQUUsR0FBRyxFQUFFLENBQUMsQ0FBQztRQUNyQixDQUFDLENBQUMsR0FBRyxFQUFFLENBQUM7UUFDUixDQUFDLENBQUMsS0FBSyxFQUFFLENBQUM7UUFDVixDQUFDLENBQUMsR0FBRyxDQUFDLEVBQUUsQ0FBQyxDQUFDO1FBQ1YsQ0FBQyxDQUFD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