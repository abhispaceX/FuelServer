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
        // let postgresMetrics = await (postgres as any).$metrics.prometheus({ globalLabels: { db: "postgres" } });
        // let mongoMetrics = await (mongo as any).$metrics.prometheus({ globalLabels: { db: "mongo" } });
        res.setHeader("Content-Type", exports.register.contentType);
        res.send(appMetrics);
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiaW5kZXguanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi9zcmMvbW9uaXRvcnMvaW5kZXgudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQSxrREFBb0M7QUFDcEMsdUNBQXlCO0FBQ3pCLDJDQUE2QjtBQUM3Qix3REFBMEM7QUFLMUMsTUFBTSxPQUFPLEdBQUcsUUFBbUMsQ0FBQztBQUV2QyxRQUFBLFFBQVEsR0FBRyxJQUFJLFVBQVUsQ0FBQyxRQUFRLEVBQUUsQ0FBQztBQUVsRCxNQUFNLE9BQU8sR0FBRyxDQUFDLFFBQWEsRUFBRSxFQUFFO0lBQ2pDLE1BQU0sQ0FBQyxHQUFHLElBQUksVUFBVSxDQUFDLE9BQU8sQ0FBQztRQUNoQyxJQUFJLEVBQUUscUJBQXFCO1FBQzNCLElBQUksRUFBRSxxQkFBcUI7UUFDM0IsVUFBVSxFQUFFLENBQUMsTUFBTSxDQUFDO0tBQ3BCLENBQUMsQ0FBQztJQUVILE1BQU0sRUFBRSxHQUFHLElBQUksVUFBVSxDQUFDLE9BQU8sQ0FBQztRQUNqQyxJQUFJLEVBQUUsNEJBQTRCO1FBQ2xDLElBQUksRUFBRSw0REFBNEQ7UUFDbEUsT0FBTztZQUNOLElBQUksQ0FBQyxHQUFHLEVBQUUsQ0FBQztRQUNaLENBQUM7S0FDRCxDQUFDLENBQUM7SUFFSCxXQUFXLENBQUMsR0FBRyxFQUFFO1FBQ2hCLENBQUMsQ0FBQyxHQUFHLENBQUMsRUFBRSxJQUFJLEVBQUUsR0FBRyxFQUFFLENBQUMsQ0FBQztRQUNyQixDQUFDLENBQUMsR0FBRyxDQUFDLEVBQUUsSUFBSSxFQUFFLEdBQUcsRUFBRSxDQUFDLENBQUM7UUFDckIsQ0FBQyxDQUFDLEdBQUcsRUFBRSxDQUFDO1FBQ1IsQ0FBQyxDQUFDLEtBQUssRUFBRSxDQUFDO1FBQ1YsQ0FBQyxDQUFDLEdBQUcsQ0FBQyxFQUFFLENBQUMsQ0FBQztRQUNWLENBQUMsQ0FBQyxHQUFHLENBQUMsRUFBRSxJQUFJLEVBQUUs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