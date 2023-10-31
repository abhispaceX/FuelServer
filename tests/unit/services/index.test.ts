import * as services from "../../../src/data/services/index";

import { Prisma } from "../../../src/data/prisma/generated/postgresClient";

describe("Access Context", () => {
	test("Create and Delete Access Context", async () => {
		let accessContext = await services.createOneAccessContext({
			accessContext: {
				data: {},
			},
		});
		let keys = ["id", "routes", "methods", "actions", "params", "query", "expirationDate", "createdAt", "updatedAt"];
		expect(Object.keys(accessContext).toString() === keys.toString()).toBe(true);
		accessContext = await services.deleteOneAccessContext({
			accessContext: {
				where: {
					id: accessContext.id,
				},
				select: {
					id: true,
					routes: true,
					methods: true,
					actions: true,
					params: true,
					query: true,
					expirationDate: true,
					createdAt: true,
					updatedAt: true,
				},
			},
		});
		expect(Object.keys(accessContext).toString() === keys.toString()).toBe(true);
	}, 60000);
	test("Create Many and Delete Many Access Context", async () => {
		let createMany = [
			{
				accessContext: {
					data: {},
				},
			},
			{
				accessContext: {
					data: {},
				},
			},
			{
				accessContext: {
					data: {},
				},
			},
		];
		let deleteMany: any = [];
		let accessContexts = await services.createManyAccessContext(createMany);
		let keys = ["id", "routes", "methods", "actions", "params", "query", "expirationDate", "createdAt", "updatedAt"];
		for (let accessContext of accessContexts) {
			expect(Object.keys(accessContext).toString() === keys.toString()).toBe(true);
			deleteMany.push({
				accessContext: {
					where: {
						id: accessContext.id,
					},
					select: {
						id: true,
						routes: true,
						methods: true,
						actions: true,
						params: true,
						query: true,
						expirationDate: true,
						createdAt: true,
						updatedAt: true,
					},
				},
			});
		}
		accessContexts = await services.deleteManyAccessContext(deleteMany);
		for (let accessContext of accessContexts) {
			expect(Object.keys(accessContext).toString() === keys.toString()).toBe(true);
		}
	}, 60000);
});
