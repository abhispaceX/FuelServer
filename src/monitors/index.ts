import * as _cluster from "cluster";
import * as os from "os";
import * as path from "path";
import * as promClient from "prom-client";

import { Application, Request, Response } from "express";

import { serverLogger } from "../middleware/logger/serverLogger";

const cluster = _cluster as any as _cluster.Cluster;

const counter = (register: any) => {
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
			c.inc({ code: `worker_${cluster!.worker!.id}` });
		}, 2000);
	}

	register.registerMetric(c);
	register.registerMetric(sc);
};

const gauge = (register: any) => {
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

const histogram = (register: any) => {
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

const summary = (register: any) => {
	const s = new promClient.Summary({
		name: "fuel_server_summary",
		help: "Fuel Server Summary",
		percentiles: [0.01, 0.05, 0.5, 0.9, 0.95, 0.99, 0.999],
	});

	register.registerMetric(s);
};

export const logServerHealth = () => {
	const cpus = os.cpus();
	const cpu = cpus[0];
	const total = Object.values(cpu.times).reduce((acc, tv) => acc + tv, 0);
	const cpuUsage = process.cpuUsage();
	const currentCPUUsage = (cpuUsage.user + cpuUsage.system) / 1000;
	const perc = (currentCPUUsage / total) * 100;
	const resUsage = process.resourceUsage() as { [key: string]: any };
	for (let key of Object.keys(resUsage)) {
		resUsage[key] = Math.round(resUsage[key]);
	}
	const memUsage = process.memoryUsage() as { [key: string]: any };
	for (let key of Object.keys(memUsage)) {
		memUsage[key] = Math.round(memUsage[key] / 1024 / 1024) + "MB";
	}
	serverLogger.debug(" CPU: " + JSON.stringify(perc));
	serverLogger.debug("  MEM: " + JSON.stringify(memUsage));
	serverLogger.debug(" RES: " + JSON.stringify(resUsage));
};

export const handleMonitors = (server: Application) => {
	const register = new promClient.Registry();
	promClient.collectDefaultMetrics({ register });
	promClient.collectDefaultMetrics({
		prefix: "node_",
		gcDurationBuckets: [0.001, 0.01, 0.1, 1, 2, 5],
		register,
	});

	server.use((req, res, next) => {
		res.locals.startEpoch = Date.now();
		next();
	});

	// Create a custom histogram metric
	const httpRequestTimer = new promClient.Histogram({
		name: "fuel_server_http_request_duration_seconds",
		help: "Duration of HTTP requests in seconds",
		labelNames: ["method", "route", "code"],
		buckets: [0.1, 5, 15, 50, 100, 200, 300, 400, 500, 1000, 2000, 3000, 4000, 5000, 10000], // buckets for response time from 0.1ms to 500ms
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

	server.get("/metrics", async (req: Request, res: Response) => {
		const end = httpRequestTimer.startTimer();
		const route = req.route.path;

		res.setHeader("Content-Type", register.contentType);
		res.send(await register.metrics());
		end({ route, code: res.statusCode, method: req.method });
	});

	const date = new Date();

	// Get the year, month, and day components
	const year = date.getFullYear();
	const month = String(date.getMonth() + 1).padStart(2, "0"); // Months are zero-based, so add 1 and pad with '0'
	const day = String(date.getDate()).padStart(2, "0");

	// Concatenate the components to form the formatted date
	const formattedDate = `${year}-${month}-${day}`;
	server.get("/logs/combined", function (req, res) {
		if (req.query.deviceRoute) {
			res.sendFile(path.join("../../", `logs/device/${req.query.deviceRoute}/${formattedDate}/combined.log`));
		} else res.sendFile(path.join("../../", `logs/server/${process.pid}/${formattedDate}/combined.log`));
	});
	server.get("/logs/error", function (req, res) {
		if (req.query.deviceRoute) {
			res.sendFile(path.join("../../", `logs/device/${req.query.deviceRoute}/${formattedDate}/error.log`));
		} else res.sendFile(path.join("../../", `logs/server/${process.pid}/${formattedDate}/error.log`));
	});
	server.get("/logs/exceptions", function (req, res) {
		if (req.query.deviceRoute) {
			res.sendFile(path.join("../../", `logs/device/${req.query.deviceRoute}/${formattedDate}/exceptions.log`));
		} else res.sendFile(path.join("../../", `logs/server/${process.pid}/${formattedDate}/exceptions.log`));
	});
	server.get("/logs/rejections", function (req, res) {
		if (req.query.deviceRoute) {
			res.sendFile(path.join("../../", `logs/device/${req.query.deviceRoute}/${formattedDate}/rejections.log`));
		} else res.sendFile(path.join("../../", `logs/server/${process.pid}/${formattedDate}/rejections.log`));
	});

	server.get("/logs/performance", function (req, res) {
		if (req.query.deviceRoute) {
			res.sendFile(path.join("../../", `logs/device/${req.query.deviceRoute}/${formattedDate}/memory.log`));
		} else res.sendFile(path.join("../../", `logs/server/${process.pid}/${formattedDate}/memory.log`));
	});

	server.use((req, res, next) => {
		const responseTimeInMs = Date.now() - res.locals.startEpoch;

		httpRequestTimer.labels(req.method, req.route.path, res.statusCode.toString()).observe(responseTimeInMs);

		next();
	});
};
