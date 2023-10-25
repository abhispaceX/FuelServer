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
exports.handleMonitors = exports.logServerHealth = void 0;
const _cluster = __importStar(require("cluster"));
const os = __importStar(require("os"));
const path = __importStar(require("path"));
const promClient = __importStar(require("prom-client"));
const serverLogger_1 = require("../middleware/logger/serverLogger");
const cluster = _cluster;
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
const handleMonitors = (server) => {
    const register = new promClient.Registry();
    promClient.collectDefaultMetrics({ register });
    promClient.collectDefaultMetrics({
        prefix: "node_",
        gcDurationBuckets: [0.001, 0.01, 0.1, 1, 2, 5],
        register,
    });
    // Create a custom histogram metric
    const httpRequestTimer = new promClient.Histogram({
        name: "fuel_server_http_request_duration_seconds",
        help: "Duration of HTTP requests in seconds",
        labelNames: ["method", "route", "code"],
        buckets: [0.1, 0.3, 0.5, 0.7, 1, 3, 5, 7, 10], // 0.1 to 10 seconds
    });
    // Other custom metrics and its usage
    // other histograms
    histogram(register);
    // gauge
    gauge(register);
    // summary
    summary(register);
    // counter
    counter(register);
    // Register the histogram
    register.registerMetric(httpRequestTimer);
    server.get("/metrics", async (req, res) => {
        const end = httpRequestTimer.startTimer();
        const route = req.route.path;
        res.setHeader("Content-Type", register.contentType);
        res.send(await register.metrics());
        end({ route, code: res.statusCode, method: req.method });
    });
    server.get("/logs/combined", function (req, res) {
        if (req.query.deviceRoute) {
            res.sendFile(path.join('../../', "logs/device/" + req.query.deviceRoute + "/combined.log"));
        }
        else
            res.sendFile(path.join('../../', "logs/server/combined.log"));
    });
    server.get("/logs/error", function (req, res) {
        if (req.query.deviceRoute) {
            res.sendFile(path.join('../../', "logs/device/" + req.query.deviceRoute + "/error.log"));
        }
        else
            res.sendFile(path.join('../../', "logs/server/error.log"));
    });
    server.get("/logs/exceptions", function (req, res) {
        if (req.query.deviceRoute) {
            res.sendFile(path.join('../../', "logs/device/" + req.query.deviceRoute + "/exceptions.log"));
        }
        else
            res.sendFile(path.join('../../', "logs/server/exceptions.log"));
    });
    server.get("/logs/rejections", function (req, res) {
        if (req.query.deviceRoute) {
            res.sendFile(path.join('../../', "logs/device/" + req.query.deviceRoute + "/rejections.log"));
        }
        else
            res.sendFile(path.join('../../', "logs/server/rejections.log"));
    });
    server.get("/logs/performance", function (req, res) {
        if (req.query.deviceRoute) {
            res.sendFile(path.join('../../', "logs/device/" + req.query.deviceRoute + "/memory.log"));
        }
        else
            res.sendFile(path.join('../../', "logs/server/memory.log"));
    });
};
exports.handleMonitors = handleMonitors;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiaW5kZXguanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi9zcmMvbW9uaXRvcnMvaW5kZXgudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQSxrREFBb0M7QUFDcEMsdUNBQXlCO0FBQ3pCLDJDQUE2QjtBQUM3Qix3REFBMEM7QUFJMUMsb0VBQWlFO0FBRWpFLE1BQU0sT0FBTyxHQUFHLFFBQW1DLENBQUM7QUFFcEQsTUFBTSxPQUFPLEdBQUcsQ0FBQyxRQUFhLEVBQUUsRUFBRTtJQUNqQyxNQUFNLENBQUMsR0FBRyxJQUFJLFVBQVUsQ0FBQyxPQUFPLENBQUM7UUFDaEMsSUFBSSxFQUFFLHFCQUFxQjtRQUMzQixJQUFJLEVBQUUscUJBQXFCO1FBQzNCLFVBQVUsRUFBRSxDQUFDLE1BQU0sQ0FBQztLQUNwQixDQUFDLENBQUM7SUFFSCxNQUFNLEVBQUUsR0FBRyxJQUFJLFVBQVUsQ0FBQyxPQUFPLENBQUM7UUFDakMsSUFBSSxFQUFFLDRCQUE0QjtRQUNsQyxJQUFJLEVBQUUsNERBQTREO1FBQ2xFLE9BQU87WUFDTixJQUFJLENBQUMsR0FBRyxFQUFFLENBQUM7UUFDWixDQUFDO0tBQ0QsQ0FBQyxDQUFDO0lBRUgsV0FBVyxDQUFDLEdBQUcsRUFBRTtRQUNoQixDQUFDLENBQUMsR0FBRyxDQUFDLEVBQUUsSUFBSSxFQUFFLEdBQUcsRUFBRSxDQUFDLENBQUM7UUFDckIsQ0FBQyxDQUFDLEdBQUcsQ0FBQyxFQUFFLElBQUksRUFBRSxHQUFHLEVBQUUsQ0FBQyxDQUFDO1FBQ3JCLENBQUMsQ0FBQyxHQUFHLEVBQUUsQ0FBQztRQUNSLENBQUMsQ0FBQyxLQUFLLEVBQUUsQ0FBQztRQUNWLENBQUMsQ0FBQyxHQUFHLENBQUMsRUFBRSxDQUFDLENBQUM7UUFDVixDQUFDLENBQUMsR0FBRyxDQUFDLEVBQUUsSUFBSSxFQUFFLEdBQUcsRUFBRSxFQUFFLElBQUksQ0FBQyxNQUFNLEVBQUUsQ0FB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