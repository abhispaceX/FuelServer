import * as services from "../../../src/data/services/index";

import { Prisma } from "../../../src/data/prisma/generated/postgresClient";

// describe("AccessContext", () => {
// 	test("CRUD AccessContext", async () => {
// 		let createAccessContext = await services.createOneAccessContext({
// 			accessContext: {
// 				data: {},
// 			},
// 		});
// 		let keys = ["id", "routes", "methods", "actions", "params", "query", "expirationDate", "createdAt"];
// 		expect(Object.keys(createAccessContext).toString() === keys.toString()).toBe(true);
// 		let updateAccessContext = await services.updateOneAccessContext({
// 			accessContext: {
// 				where: {
// 					id: createAccessContext.id,
// 				},
// 				data: {
// 					methods: [{ method: "method field" }],
// 				},
// 			},
// 		});
// 		expect(Object.keys(updateAccessContext).toString() === keys.toString()).toBe(true);
// 		let readAccessContext = await services.readOneAccessContext({
// 			accessContext: {
// 				where: {
// 					id: createAccessContext.id,
// 				},
// 			},
// 		});
// 		expect(Object.keys(createAccessContext || {}).toString() === keys.toString()).toBe(true);
// 		let deleteAccessContext = await services.deleteOneAccessContext({
// 			accessContext: {
// 				where: {
// 					id: createAccessContext.id,
// 				},
// 				select: {
// 					id: true,
// 					routes: true,
// 					methods: true,
// 					actions: true,
// 					params: true,
// 					query: true,
// 					expirationDate: true,
// 					createdAt: true,
// 					updatedAt: true,
// 				},
// 			},
// 		});
// 		expect(Object.keys(deleteAccessContext).toString() === keys.toString()).toBe(true);
// 	}, 60000);
// 	test("CRUD Many AccessContext", async () => {
// 		let createMany = [
// 			{
// 				accessContext: {
// 					data: {},
// 				},
// 			},
// 			{
// 				accessContext: {
// 					data: {},
// 				},
// 			},
// 			{
// 				accessContext: {
// 					data: {},
// 				},
// 			},
// 		];
// 		let deleteMany: any = [];
// 		let accessContexts = await services.createManyAccessContext(createMany);
// 		let keys = ["id", "routes", "methods", "actions", "params", "query", "expirationDate", "createdAt"];
// 		for (let accessContext of accessContexts) {
// 			expect(Object.keys(accessContext).toString() === keys.toString()).toBe(true);
// 			deleteMany.push({
// 				accessContext: {
// 					where: {
// 						id: accessContext.id,
// 					},
// 					select: {
// 						id: true,
// 						routes: true,
// 						methods: true,
// 						actions: true,
// 						params: true,
// 						query: true,
// 						expirationDate: true,
// 						createdAt: true,
// 						updatedAt: true,
// 					},
// 				},
// 			});
// 		}
// 		let updateMany = {
// 			accessContext: {
// 				where: {
// 					id: "2f5876d2-6106-4c85-a5e6-529ed8d7416b",
// 				},
// 				data: {
// 					query: [
// 						{
// 							create: "All",
// 							read: "All",
// 							update: "All",
// 							delete: "All",
// 						},
// 					],
// 				},
// 			},
// 		};
// 		let updateManyAccessContexts = await services.updateManyAccessContext(updateMany);
// 		let updateManykeys = {
// 			count: 1,
// 		};
// 		expect(updateManyAccessContexts.toString() === updateManykeys.toString()).toBe(true);
// 		let readMany = {
// 			accessContext: {},
// 		};
// 		accessContexts = await services.readManyAccessContext(readMany);

// 		for (let accessContext of accessContexts) {
// 			expect(Object.keys(accessContext).toString() === keys.toString()).toBe(true);
// 		}
// 		accessContexts = await services.deleteManyAccessContext(deleteMany);
// 		for (let accessContext of accessContexts) {
// 			expect(Object.keys(accessContext).toString() === keys.toString()).toBe(true);
// 		}
// 	}, 60000);
// });

// describe("Role", () => {
// 	test("CRUD Role", async () => {
// 		let createRole = await services.createOneRole({
// 			role: {
// 				data: {
// 					name: "Hello World",
// 					organizationId: "88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24",
// 					accessContextId: "",
// 				},
// 			},
// 			accessContext: {
// 				data: {},
// 			},
// 		});
// 		let keys = [
// 			"id",
// 			"name",
// 			"createdAt",
// 			"updatedAt",
// 			"AccessContext",
// 			"PSMApplicationRoleContext",
// 			"LHTApplicationRoleContext",
// 			"HLOApplicationRoleContext",
// 			"FUSApplicationRoleContext",
// 			"Organization",
// 		];
// 		expect(Object.keys(createRole).toString() === keys.toString()).toBe(true);
// 		let updateRole = await services.updateOneRole({
// 			role: {
// 				where: {
// 					id: createRole.id,
// 				},
// 				data: {
// 					name: "Bye World",
// 				},
// 			},
// 		});
// 		expect(Object.keys(updateRole).toString() === keys.toString()).toBe(true);
// 		let readRole = await services.readOneRole({
// 			role: {
// 				where: {
// 					id: createRole.id,
// 				},
// 			},
// 		});
// 		expect(Object.keys(createRole || {}).toString() === keys.toString()).toBe(true);
// 		let deleteRole = await services.deleteOneRole({
// 			role: {
// 				where: {
// 					id: createRole.id,
// 				},
// 				select: {
// 					id: true,
// 					name: true,
// 					createdAt: true,
// 					updatedAt: true,
// 					AccessContext: true,
// 					PSMApplicationRoleContext: true,
// 					LHTApplicationRoleContext: true,
// 					HLOApplicationRoleContext: true,
// 					FUSApplicationRoleContext: true,
// 					Organization: true,
// 				},
// 			},
// 		});
// 		expect(Object.keys(deleteRole).toString() === keys.toString()).toBe(true);
// 	}, 60000);
// 	test("CRUD Many Role", async () => {
// 		let createMany = [
// 			{
// 				role: {
// 					data: {
// 						name: "Hello World 3",
// 						organizationId: "88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24",
// 						accessContextId: "",
// 					},
// 				},
// 				accessContext: {
// 					data: {},
// 				},
// 			},
// 			{
// 				role: {
// 					data: {
// 						name: "Hello World 2",
// 						organizationId: "88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24",
// 						accessContextId: "",
// 					},
// 				},
// 				accessContext: {
// 					data: {},
// 				},
// 			},
// 			{
// 				role: {
// 					data: {
// 						name: "Hello World 1",
// 						organizationId: "88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24",
// 						accessContextId: "",
// 					},
// 				},
// 				accessContext: {
// 					data: {},
// 				},
// 			},
// 		];
// 		let deleteMany: any = [];
// 		let roles = await services.createManyRole(createMany);
// 		let keys = [
// 			"id",
// 			"name",
// 			"createdAt",
// 			"updatedAt",
// 			"AccessContext",
// 			"PSMApplicationRoleContext",
// 			"LHTApplicationRoleContext",
// 			"HLOApplicationRoleContext",
// 			"FUSApplicationRoleContext",
// 			"Organization",
// 		];
// 		for (let role of roles) {
// 			expect(Object.keys(role).toString() === keys.toString()).toBe(true);
// 			deleteMany.push({
// 				role: {
// 					where: {
// 						id: role.id,
// 					},
// 					select: {
// 						id: true,
// 						name: true,
// 						createdAt: true,
// 						updatedAt: true,
// 						AccessContext: true,
// 						PSMApplicationRoleContext: true,
// 						LHTApplicationRoleContext: true,
// 						HLOApplicationRoleContext: true,
// 						FUSApplicationRoleContext: true,
// 						Organization: true,
// 					},
// 				},
// 			});
// 		}
// 		let updateMany = {
// 			role: {
// 				where: {
// 					name: "Hello World 2",
// 				},
// 				data: {
// 					query: [
// 						{
// 							create: "All",
// 							read: "All",
// 							update: "All",
// 							delete: "All",
// 						},
// 					],
// 				},
// 			},
// 		};
// 		let updateManyRoles = await services.updateManyRole({
// 			role: {
// 				where: {
// 					name: "Hello World 2",
// 					organizationId: roles[1].id,
// 				},
// 				data: {
// 					name: "Hello World 4",
// 				},
// 			},
// 		});
// 		let updateManykeys = {
// 			count: 1,
// 		};
// 		expect(updateManyRoles.toString() === updateManykeys.toString()).toBe(true);
// 		let readMany = {
// 			role: {},
// 		};
// 		roles = await services.readManyRole(readMany);
// 		for (let role of roles) {
// 			expect(Object.keys(role).toString() === keys.toString()).toBe(true);
// 		}
// 		roles = await services.deleteManyRole(deleteMany);
// 		for (let role of roles) {
// 			expect(Object.keys(role).toString() === keys.toString()).toBe(true);
// 		}
// 	}, 60000);
// });

// describe("Location", () => {
// 	test("CRUD Location", async () => {
// 		let createLocation = await services.createOneLocation({
// 			location: {
// 				data: {},
// 			},
// 		});
// 		let keys = ["id", "lat", "lon", "isDeleted", "LocationType", "hierarcy", "createdAt", "Address"];
// 		expect(Object.keys(createLocation).toString() === keys.toString()).toBe(true);
// 		// let updateLocation = await services.updateOneLocation({
// 		// 	location: {
// 		// 		where: {
// 		// 			id: createLocation.id,
// 		// 		},
// 		// 		data: {
// 		// 			methods: [{ method: "method field" }],
// 		// 		},
// 		// 	},
// 		// });
// 		// expect(Object.keys(updateLocation).toString() === keys.toString()).toBe(true);
// 		// let readLocation = await services.readOneLocation({
// 		// 	location: {
// 		// 		where: {
// 		// 			id: createLocation.id,
// 		// 		},
// 		// 	},
// 		// });
// 		// expect(Object.keys(createLocation || {}).toString() === keys.toString()).toBe(true);
// 		let deleteLocation = await services.deleteOneLocation({
// 			location: {
// 				where: {
// 					id: createLocation.id,
// 				},
// 				select: {
// 					id: true,
// 					lat: true,
// 					lon: true,
// 					isDeleted: true,
// 					LocationType: true,
// 					hierarcy: true,
// 					createdAt: true,
// 					updatedAt: true,
// 					Address: true,
// 				},
// 			},
// 		});
// 		expect(Object.keys(deleteLocation).toString() === keys.toString()).toBe(true);
// 	}, 60000);
// 	test("CRUD Many Location", async () => {
// 		let createMany = [
// 			{
// 				location: {
// 					data: {},
// 				},
// 			},
// 			{
// 				location: {
// 					data: {},
// 				},
// 			},
// 			{
// 				location: {
// 					data: {},
// 				},
// 			},
// 		];
// 		let deleteMany: any = [];
// 		let locations = await services.createManyLocation(createMany);
// 		let keys = ["id", "lat", "lon", "isDeleted", "LocationType", "hierarcy", "createdAt", "Address"];
// 		for (let location of locations) {
// 			expect(Object.keys(location).toString() === keys.toString()).toBe(true);
// 			deleteMany.push({
// 				location: {
// 					where: {
// 						id: location.id,
// 					},
// 					select: {
// 						id: true,
// 						lat: true,
// 						lon: true,
// 						isDeleted: true,
// 						LocationType: true,
// 						hierarcy: true,
// 						createdAt: true,
// 						updatedAt: true,
// 						Address: true,
// 					},
// 				},
// 			});
// 		}
// 		// let updateMany = {
// 		// 	location: {
// 		// 		where: {
// 		// 			id: "2f5876d2-6106-4c85-a5e6-529ed8d7416b",
// 		// 		},
// 		// 		data: {
// 		// 			query: [
// 		// 				{
// 		// 					create: "All",
// 		// 					read: "All",
// 		// 					update: "All",
// 		// 					delete: "All",
// 		// 				},
// 		// 			],
// 		// 		},
// 		// 	},
// 		// };
// 		// let updateManyLocations = await services.updateManyLocation(updateMany);
// 		// let updateManykeys = {
// 		// 	count: 1,
// 		// };
// 		// expect(updateManyLocations.toString() === updateManykeys.toString()).toBe(true);
// 		// let readMany = {
// 		// 	location: {},
// 		// };
// 		// locations = await services.readManyLocation(readMany);
// 		// for (let location of locations) {
// 		// 	expect(Object.keys(location).toString() === keys.toString()).toBe(true);
// 		// }
// 		locations = await services.deleteManyLocation(deleteMany);
// 		for (let location of locations) {
// 			expect(Object.keys(location).toString() === keys.toString()).toBe(true);
// 		}
// 	}, 60000);
// });

// describe("Address", () => {
// 	test("CRUD Address", async () => {
// 		let createAddress = await services.createOneAddress({
// 			address: {
// 				data: {
// 					zip: 500045,
// 				},
// 			},
// 			location: {
// 				data: {},
// 			},
// 		});
// 		let keys = [
// 			"id",
// 			"house",
// 			"block",
// 			"street",
// 			"city",
// 			"state",
// 			"country",
// 			"zip",
// 			"isDeleted",
// 			"createdAt",
// 			"updatedAt",
// 			"User",
// 			"Project",
// 			"OperatingUnit",
// 			"Location",
// 		];
// 		expect(Object.keys(createAddress).toString() === keys.toString()).toBe(true);
// 		// let updateAddress = await services.updateOneAddress({
// 		// 	address: {
// 		// 		where: {
// 		// 			id: createAddress.id,
// 		// 		},
// 		// 		data: {
// 		// 			methods: [{ method: "method field" }],
// 		// 		},
// 		// 	},
// 		// });
// 		// expect(Object.keys(updateAddress).toString() === keys.toString()).toBe(true);
// 		// let readAddress = await services.readOneAddress({
// 		// 	address: {
// 		// 		where: {
// 		// 			id: createAddress.id,
// 		// 		},
// 		// 	},
// 		// });
// 		// expect(Object.keys(createAddress || {}).toString() === keys.toString()).toBe(true);
// 		let deleteAddress = await services.deleteOneAddress({
// 			address: {
// 				where: {
// 					id: createAddress.id,
// 				},
// 				select: {
// 					id: true,
// 					house: true,
// 					block: true,
// 					street: true,
// 					city: true,
// 					state: true,
// 					country: true,
// 					zip: true,
// 					isDeleted: true,
// 					createdAt: true,
// 					updatedAt: true,
// 					User: true,
// 					Project: true,
// 					OperatingUnit: true,
// 					Location: true,
// 				},
// 			},
// 		});
// 		expect(Object.keys(deleteAddress).toString() === keys.toString()).toBe(true);
// 	}, 60000);
// 	test("CRUD Many Address", async () => {
// 		let createMany = [
// 			{
// 				address: {
// 					data: {
// 						zip: 500045,
// 					},
// 				},
// 				location: {
// 					data: {},
// 				},
// 			},
// 			{
// 				address: {
// 					data: {
// 						zip: 500045,
// 					},
// 				},
// 				location: {
// 					data: {},
// 				},
// 			},
// 			{
// 				address: {
// 					data: {
// 						zip: 500045,
// 					},
// 				},
// 				location: {
// 					data: {},
// 				},
// 			},
// 		];
// 		let deleteMany: any = [];
// 		let addresss = await services.createManyAddress(createMany);
// 		let keys = ["id", "routes", "methods", "actions", "params", "query", "expirationDate", "createdAt"];
// 		for (let address of addresss) {
// 			expect(Object.keys(address).toString() === keys.toString()).toBe(true);
// 			deleteMany.push({
// 				address: {
// 					where: {
// 						id: address.id,
// 					},
// 					select: {
// 						id: true,
// 						routes: true,
// 						methods: true,
// 						actions: true,
// 						params: true,
// 						query: true,
// 						expirationDate: true,
// 						createdAt: true,
// 						updatedAt: true,
// 					},
// 				},
// 			});
// 		}
// 		// let updateMany = {
// 		// 	address: {
// 		// 		where: {
// 		// 			id: "2f5876d2-6106-4c85-a5e6-529ed8d7416b",
// 		// 		},
// 		// 		data: {
// 		// 			query: [
// 		// 				{
// 		// 					create: "All",
// 		// 					read: "All",
// 		// 					update: "All",
// 		// 					delete: "All",
// 		// 				},
// 		// 			],
// 		// 		},
// 		// 	},
// 		// };
// 		// let updateManyAddresss = await services.updateManyAddress(updateMany);
// 		// let updateManykeys = {
// 		// 	count: 1,
// 		// };
// 		// expect(updateManyAddresss.toString() === updateManykeys.toString()).toBe(true);
// 		// let readMany = {
// 		// 	address: {},
// 		// };
// 		// addresss = await services.readManyAddress(readMany);
// 		// for (let address of addresss) {
// 		// 	expect(Object.keys(address).toString() === keys.toString()).toBe(true);
// 		// }
// 		addresss = await services.deleteManyAddress(deleteMany);
// 		for (let address of addresss) {
// 			expect(Object.keys(address).toString() === keys.toString()).toBe(true);
// 		}
// 	}, 60000);
// });

// describe("ApplicationAccessContext", () => {
// 	test("CRUD ApplicationAccessContext", async () => {
// 		let createApplicationAccessContext = await services.createOneApplicationAccessContext({
// 			applicationAccessContext: {
// 				data: {},
// 			},
// 		});
// 		let keys = ["id", "accessToken", "createdAt", "PSM", "LHT", "HLO", "FUS", "Account"];
// 		expect(Object.keys(createApplicationAccessContext).toString() === keys.toString()).toBe(true);
// 		let updateApplicationAccessContext = await services.updateOneApplicationAccessContext({
// 			applicationAccessContext: {
// 				where: {
// 					id: createApplicationAccessContext.id,
// 				},
// 				data: {},
// 			},
// 		});
// 		expect(Object.keys(updateApplicationAccessContext).toString() === keys.toString()).toBe(true);
// 		let readApplicationAccessContext = await services.readOneApplicationAccessContext({
// 			applicationAccessContext: {
// 				where: {
// 					id: createApplicationAccessContext.id,
// 				},
// 			},
// 		});
// 		expect(Object.keys(createApplicationAccessContext || {}).toString() === keys.toString()).toBe(true);
// 		let deleteApplicationAccessContext = await services.deleteOneApplicationAccessContext({
// 			applicationAccessContext: {
// 				where: {
// 					id: createApplicationAccessContext.id,
// 				},
// 				select: {
// 					id: true,
// 					accessToken: true,
// 					createdAt: true,
// 					updatedAt: true,
// 					PSM: true,
// 					LHT: true,
// 					HLO: true,
// 					FUS: true,
// 					Account: true,
// 				},
// 			},
// 		});
// 		expect(Object.keys(deleteApplicationAccessContext).toString() === keys.toString()).toBe(true);
// 	}, 60000);
// 	test("CRUD Many ApplicationAccessContext", async () => {
// 		let createMany = [
// 			{
// 				applicationAccessContext: {
// 					data: {},
// 				},
// 			},
// 			{
// 				applicationAccessContext: {
// 					data: {},
// 				},
// 			},
// 			{
// 				applicationAccessContext: {
// 					data: {},
// 				},
// 			},
// 		];
// 		let deleteMany: any = [];
// 		let applicationAccessContexts = await services.createManyApplicationAccessContext(createMany);
// 		let keys = ["id", "routes", "methods", "actions", "params", "query", "expirationDate", "createdAt"];
// 		for (let applicationAccessContext of applicationAccessContexts) {
// 			expect(Object.keys(applicationAccessContext).toString() === keys.toString()).toBe(true);
// 			deleteMany.push({
// 				applicationAccessContext: {
// 					where: {
// 						id: applicationAccessContext.id,
// 					},
// 					select: {
// 						id: true,
// 						routes: true,
// 						methods: true,
// 						actions: true,
// 						params: true,
// 						query: true,
// 						expirationDate: true,
// 						createdAt: true,
// 						updatedAt: true,
// 					},
// 				},
// 			});
// 		}
// 		let updateMany = {
// 			applicationAccessContext: {
// 				where: {
// 					id: "2f5876d2-6106-4c85-a5e6-529ed8d7416b",
// 				},
// 				data: {
// 					query: [
// 						{
// 							create: "All",
// 							read: "All",
// 							update: "All",
// 							delete: "All",
// 						},
// 					],
// 				},
// 			},
// 		};
// 		let updateManyApplicationAccessContexts = await services.updateManyApplicationAccessContext(updateMany);
// 		let updateManykeys = {
// 			count: 1,
// 		};
// 		expect(updateManyApplicationAccessContexts.toString() === updateManykeys.toString()).toBe(true);
// 		let readMany = {
// 			applicationAccessContext: {},
// 		};
// 		applicationAccessContexts = await services.readManyApplicationAccessContext(readMany);

// 		for (let applicationAccessContext of applicationAccessContexts) {
// 			expect(Object.keys(applicationAccessContext).toString() === keys.toString()).toBe(true);
// 		}
// 		applicationAccessContexts = await services.deleteManyApplicationAccessContext(deleteMany);
// 		for (let applicationAccessContext of applicationAccessContexts) {
// 			expect(Object.keys(applicationAccessContext).toString() === keys.toString()).toBe(true);
// 		}
// 	}, 60000);
// });

// describe("ApplicationRoleContext", () => {
// 	test("CRUD ApplicationRoleContext", async () => {
// 		let createApplicationRoleContext = await services.createOneApplicationRoleContext({
// 			applicationRoleContext: {
// 				data: {},
// 			},
// 		});
// 		let keys = ["id", "routes", "methods", "actions", "params", "query", "expirationDate", "createdAt"];
// 		expect(Object.keys(createApplicationRoleContext).toString() === keys.toString()).toBe(true);
// 		let updateApplicationRoleContext = await services.updateOneApplicationRoleContext({
// 			applicationRoleContext: {
// 				where: {
// 					id: createApplicationRoleContext.id,
// 				},
// 				data: {},
// 			},
// 		});
// 		expect(Object.keys(updateApplicationRoleContext).toString() === keys.toString()).toBe(true);
// 		let readApplicationRoleContext = await services.readOneApplicationRoleContext({
// 			applicationRoleContext: {
// 				where: {
// 					id: createApplicationRoleContext.id,
// 				},
// 			},
// 		});
// 		expect(Object.keys(createApplicationRoleContext || {}).toString() === keys.toString()).toBe(true);
// 		let deleteApplicationRoleContext = await services.deleteOneApplicationRoleContext({
// 			applicationRoleContext: {
// 				where: {
// 					id: createApplicationRoleContext.id,
// 				},
// 				select: {
// 					id: true,
// 					PSM: true,
// 					LHT: true,
// 					HLO: true,
// 					FUS: true,
// 					psmRoleContextId: true,
// 					lhtRoleContextId: true,
// 					hloRoleContextId: true,
// 					fusRoleContextId: true,
// 					Account: true,
// 					createdAt: true,
// 					updatedAt: true,
// 				},
// 			},
// 		});
// 		expect(Object.keys(deleteApplicationRoleContext).toString() === keys.toString()).toBe(true);
// 	}, 60000);
// 	test("CRUD Many ApplicationRoleContext", async () => {
// 		let createMany = [
// 			{
// 				applicationRoleContext: {
// 					data: {},
// 				},
// 			},
// 			{
// 				applicationRoleContext: {
// 					data: {},
// 				},
// 			},
// 			{
// 				applicationRoleContext: {
// 					data: {},
// 				},
// 			},
// 		];
// 		let deleteMany: any = [];
// 		let applicationRoleContexts = await services.createManyApplicationRoleContext(createMany);
// 		let keys = [
// 			"id",
// 			"PSM",
// 			"LHT",
// 			"HLO",
// 			"FUS",
// 			"psmRoleContextId",
// 			"lhtRoleContextId",
// 			"hloRoleContextId",
// 			"fusRoleContextId",
// 			"Account",
// 			"createdAt",
// 			"updatedAt",
// 		];
// 		for (let applicationRoleContext of applicationRoleContexts) {
// 			expect(Object.keys(applicationRoleContext).toString() === keys.toString()).toBe(true);
// 			deleteMany.push({
// 				applicationRoleContext: {
// 					where: {
// 						id: applicationRoleContext.id,
// 					},
// 					select: {
// 						id: true,
// 						routes: true,
// 						methods: true,
// 						actions: true,
// 						params: true,
// 						query: true,
// 						expirationDate: true,
// 						createdAt: true,
// 						updatedAt: true,
// 					},
// 				},
// 			});
// 		}
// 		let updateMany = {
// 			applicationRoleContext: {
// 				where: {
// 					id: "2f5876d2-6106-4c85-a5e6-529ed8d7416b",
// 				},
// 				data: {
// 					query: [
// 						{
// 							create: "All",
// 							read: "All",
// 							update: "All",
// 							delete: "All",
// 						},
// 					],
// 				},
// 			},
// 		};
// 		let updateManyApplicationRoleContexts = await services.updateManyApplicationRoleContext(updateMany);
// 		let updateManykeys = {
// 			count: 1,
// 		};
// 		expect(updateManyApplicationRoleContexts.toString() === updateManykeys.toString()).toBe(true);
// 		let readMany = {
// 			applicationRoleContext: {},
// 		};
// 		applicationRoleContexts = await services.readManyApplicationRoleContext(readMany);
// 		for (let applicationRoleContext of applicationRoleContexts) {
// 			expect(Object.keys(applicationRoleContext).toString() === keys.toString()).toBe(true);
// 		}
// 		applicationRoleContexts = await services.deleteManyApplicationRoleContext(deleteMany);
// 		for (let applicationRoleContext of applicationRoleContexts) {
// 			expect(Object.keys(applicationRoleContext).toString() === keys.toString()).toBe(true);
// 		}
// 	}, 60000);
// });

// describe("User", () => {
// 	test("CRUD User", async () => {
// 		let createUser = await services.createOneUser({
// 			user: {
// 				data: {
// 					firstName: "Dummy",
// 					lastName: "Baka",
// 				},
// 			},
// 			address: {
// 				data: {
// 					zip: 500045,
// 				},
// 			},
// 			location: {
// 				data: {},
// 			},
// 		});
// 		let keys = [
// 			"id",
// 			"silhouetteId",
// 			"firstName",
// 			"lastName",
// 			"dob",
// 			"occupation",
// 			"profileStatus",
// 			"addressId",
// 			"isDeleted",
// 			"createdAt",
// 			"updatedAt",
// 			"Account",
// 			"Ticket",
// 			"ServiceReport",
// 			"ServiceLog",
// 		];
// 		expect(Object.keys(createUser).toString() === keys.toString()).toBe(true);
// 		let updateUser = await services.updateOneUser({
// 			user: {
// 				where: {
// 					id: createUser.id,
// 				},
// 				data: {
// 					firstName: "Updated Dummy",
// 				},
// 			},
// 		});
// 		expect(Object.keys(updateUser).toString() === keys.toString()).toBe(true);
// 		let readUser = await services.readOneUser({
// 			user: {
// 				where: {
// 					id: createUser.id,
// 				},
// 			},
// 		});
// 		expect(Object.keys(createUser || {}).toString() === keys.toString()).toBe(true);
// 		let deleteUser = await services.deleteOneUser({
// 			user: {
// 				where: {
// 					id: createUser.id,
// 				},
// 				select: {
// 					id: true,
// 					silhouetteId: true,
// 					firstName: true,
// 					lastName: true,
// 					dob: true,
// 					occupation: true,
// 					profileStatus: true,
// 					addressId: true,
// 					isDeleted: true,
// 					createdAt: true,
// 					Account: true,
// 					Ticket: true,
// 					ServiceReport: true,
// 					ServiceLog: true,
// 				},
// 			},
// 		});
// 		expect(Object.keys(deleteUser).toString() === keys.toString()).toBe(true);
// 	}, 60000);
// 	test("CRUD Many User", async () => {
// 		let createMany = [
// 			{
// 				user: {
// 					data: {
// 						firstName: "Dummy",
// 						lastName: "Baka",
// 					},
// 				},
// 				address: {
// 					data: {
// 						zip: 500045,
// 					},
// 				},
// 				location: {
// 					data: {},
// 				},
// 			},
// 			{
// 				user: {
// 					data: {
// 						firstName: "Dummy",
// 						lastName: "Baka",
// 					},
// 				},
// 				address: {
// 					data: {
// 						zip: 500045,
// 					},
// 				},
// 				location: {
// 					data: {},
// 				},
// 			},
// 			{
// 				user: {
// 					data: {
// 						firstName: "Dummy",
// 						lastName: "Baka",
// 					},
// 				},
// 				address: {
// 					data: {
// 						zip: 500045,
// 					},
// 				},
// 				location: {
// 					data: {},
// 				},
// 			},
// 		];
// 		let deleteMany: any = [];
// 		let users = await services.createManyUser(createMany);
// 		let keys = [
// 			"id",
// 			"silhouetteId",
// 			"firstName",
// 			"lastName",
// 			"dob",
// 			"occupation",
// 			"profileStatus",
// 			"addressId",
// 			"isDeleted",
// 			"createdAt",
// 			"updatedAt",
// 			"Account",
// 			"Ticket",
// 			"ServiceReport",
// 			"ServiceLog",
// 		];
// 		for (let user of users) {
// 			expect(Object.keys(user).toString() === keys.toString()).toBe(true);
// 			deleteMany.push({
// 				user: {
// 					where: {
// 						id: user.id,
// 					},
// 					select: {
// 						id: true,
// 						silhouetteId: true,
// 						firstName: true,
// 						lastName: true,
// 						dob: true,
// 						occupation: true,
// 						profileStatus: true,
// 						addressId: true,
// 						isDeleted: true,
// 						createdAt: true,
// 						Account: true,
// 						Ticket: true,
// 						ServiceReport: true,
// 						ServiceLog: true,
// 					},
// 				},
// 			});
// 		}
// 		let updateMany = {
// 			user: {
// 				where: {
// 					id: "2f5876d2-6106-4c85-a5e6-529ed8d7416b",
// 				},
// 				data: {
// 					query: [
// 						{
// 							create: "All",
// 							read: "All",
// 							update: "All",
// 							delete: "All",
// 						},
// 					],
// 				},
// 			},
// 		};
// 		let updateManyUsers = await services.updateManyUser(updateMany);
// 		let updateManykeys = {
// 			count: 1,
// 		};
// 		expect(updateManyUsers.toString() === updateManykeys.toString()).toBe(true);
// 		let readMany = {
// 			user: {},
// 		};
// 		users = await services.readManyUser(readMany);

// 		for (let user of users) {
// 			expect(Object.keys(user).toString() === keys.toString()).toBe(true);
// 		}
// 		users = await services.deleteManyUser(deleteMany);
// 		for (let user of users) {
// 			expect(Object.keys(user).toString() === keys.toString()).toBe(true);
// 		}
// 	}, 60000);
// });

// describe("Account", () => {
// 	test("CRUD Account", async () => {
// 		let createAccount = await services.createOneAccount({
// 			account: {
// 				data: {
// 					email: "dummy@bakayaro.in",
// 					phoneNumber: "1231231231",
// 					organizationId: "88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24",
// 					userId: "",
// 					accessContextId: "",
// 					roleId: "",
// 				},
// 			},
// 			accessContext: {
// 				data: {},
// 			},
// 			address: {
// 				data: {
// 					zip: 123123,
// 				},
// 			},
// 			applicationAccessContext: {
// 				data: {},
// 			},
// 			applicationRoleContext: {
// 				data: {},
// 			},
// 			location: {
// 				data: {},
// 			},
// 			role: {
// 				where: {},
// 			},
// 			user: {
// 				data: {
// 					firstName: "Dummy",
// 					lastName: "Baka",
// 				},
// 			},
// 		});
// 		let keys = [
// 			"id",
// 			"email",
// 			"passwordHash",
// 			"salt",
// 			"phoneNumber",
// 			"device",
// 			"isDeleted",
// 			"createdAt",
// 			"Organization",
// 			"User",
// 			"AccessContext",
// 			"Role",
// 			"Project",
// 		];

// 		expect(Object.keys(createAccount).toString() === keys.toString()).toBe(true);
// 		let updateAccount = await services.updateOneAccount({
// 			account: {
// 				where: {
// 					id: createAccount.id,
// 				},
// 				data: {
// 					email: "updatedDummy@baka.com",
// 				},
// 			},
// 		});
// 		expect(Object.keys(updateAccount).toString() === keys.toString()).toBe(true);
// 		let readAccount = await services.readOneAccount({
// 			account: {
// 				where: {
// 					id: createAccount.id,
// 				},
// 			},
// 		});
// 		expect(Object.keys(createAccount).toString() === keys.toString()).toBe(true);
// 		let deleteAccount = await services.deleteOneAccount({
// 			account: {
// 				where: {
// 					id: createAccount.id,
// 				},
// 				select: {
// 					id: true,
// 					email: true,
// 					passwordHash: true,
// 					salt: true,
// 					phoneNumber: true,
// 					device: true,
// 					isDeleted: true,
// 					createdAt: true,
// 					Organization: true,
// 					User: true,
// 					AccessContext: true,
// 					Role: true,
// 					Project: true,
// 				},
// 			},
// 		});
// 		expect(Object.keys(deleteAccount).toString() === keys.toString()).toBe(true);
// 	}, 60000);
// 	test("CRUD Many Account", async () => {
// 		let createMany = [
// 			{
// 				account: {
// 					data: {
// 						email: "dummy@bakayaro.in",
// 						phoneNumber: "1231231231",
// 						organizationId: "88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24",
// 						userId: "",
// 						accessContextId: "",
// 						roleId: "",
// 					},
// 				},
// 				accessContext: {
// 					data: {},
// 				},
// 				address: {
// 					data: {
// 						zip: 123123,
// 					},
// 				},
// 				applicationAccessContext: {
// 					data: {},
// 				},
// 				applicationRoleContext: {
// 					data: {},
// 				},
// 				location: {
// 					data: {},
// 				},
// 				role: {
// 					where: {},
// 				},
// 				user: {
// 					data: {
// 						firstName: "Dummy",
// 						lastName: "Baka",
// 					},
// 				},
// 			},
// 			{
// 				account: {
// 					data: {
// 						email: "dummy@bakayaro.in",
// 						phoneNumber: "1231231231",
// 						organizationId: "88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24",
// 						userId: "",
// 						accessContextId: "",
// 						roleId: "",
// 					},
// 				},
// 				accessContext: {
// 					data: {},
// 				},
// 				address: {
// 					data: {
// 						zip: 123123,
// 					},
// 				},
// 				applicationAccessContext: {
// 					data: {},
// 				},
// 				applicationRoleContext: {
// 					data: {},
// 				},
// 				location: {
// 					data: {},
// 				},
// 				role: {
// 					where: {},
// 				},
// 				user: {
// 					data: {
// 						firstName: "Dummy",
// 						lastName: "Baka",
// 					},
// 				},
// 			},
// 			{
// 				account: {
// 					data: {
// 						email: "dummy@bakayaro.in",
// 						phoneNumber: "1231231231",
// 						organizationId: "88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24",
// 						userId: "",
// 						accessContextId: "",
// 						roleId: "",
// 					},
// 				},
// 				accessContext: {
// 					data: {},
// 				},
// 				address: {
// 					data: {
// 						zip: 123123,
// 					},
// 				},
// 				applicationAccessContext: {
// 					data: {},
// 				},
// 				applicationRoleContext: {
// 					data: {},
// 				},
// 				location: {
// 					data: {},
// 				},
// 				role: {
// 					where: {},
// 				},
// 				user: {
// 					data: {
// 						firstName: "Dummy",
// 						lastName: "Baka",
// 					},
// 				},
// 			},
// 		];
// 		let deleteMany: any = [];
// 		let accounts = await services.createManyAccount(createMany);
// 		let keys = [
// 			"id",
// 			"email",
// 			"passwordHash",
// 			"salt",
// 			"phoneNumber",
// 			"device",
// 			"isDeleted",
// 			"createdAt",
// 			"Organization",
// 			"User",
// 			"AccessContext",
// 			"Role",
// 			"Project",
// 		];
// 		for (let account of accounts) {
// 			expect(Object.keys(account).toString() === keys.toString()).toBe(true);
// 			deleteMany.push({
// 				account: {
// 					where: {
// 						id: account.id,
// 					},
// 					select: {
// 						id: true,
// 						email: true,
// 						passwordHash: true,
// 						salt: true,
// 						phoneNumber: true,
// 						device: true,
// 						isDeleted: true,
// 						createdAt: true,
// 						Organization: true,
// 						User: true,
// 						AccessContext: true,
// 						Role: true,
// 						Project: true,
// 					},
// 				},
// 			});
// 		}
// 		let updateMany = {
// 			account: {
// 				where: {
// 					id: "2f5876d2-6106-4c85-a5e6-529ed8d7416b",
// 				},
// 				data: {
// 					query: [
// 						{
// 							create: "All",
// 							read: "All",
// 							update: "All",
// 							delete: "All",
// 						},
// 					],
// 				},
// 			},
// 		};
// 		let updateManyAccounts = await services.updateManyAccount(updateMany);
// 		let updateManykeys = {
// 			count: 1,
// 		};
// 		expect(updateManyAccounts.toString() === updateManykeys.toString()).toBe(true);
// 		let readMany = {
// 			account: {},
// 		};
// 		accounts = await services.readManyAccount(readMany);

// 		for (let account of accounts) {
// 			expect(Object.keys(account).toString() === keys.toString()).toBe(true);
// 		}
// 		accounts = await services.deleteManyAccount(deleteMany);
// 		for (let account of accounts) {
// 			expect(Object.keys(account).toString() === keys.toString()).toBe(true);
// 		}
// 	}, 60000);
// });

// describe("Organization", () => {
// 	test("CRUD Organization", async () => {
// 		let createOrganization = await services.createOneOrganization({
// 			organization: {
// 				data: {
// 					name: "Bakayaro12789",
// 				},
// 				select: {
// 					id: true,
// 					name: true,
// 					serviceType: true,
// 					asset: true,
// 					item: true,
// 					isDeleted: true,
// 					createdAt: true,
// 				}
// 			},
// 			account: {
// 				data: {
// 					email: "dummy@bakayaro.in",
// 					phoneNumber: "1231231231",
// 					organizationId: "88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24",
// 					userId: "",
// 					accessContextId: "",
// 					roleId: "",
// 				},
// 			},
// 			accessContext: {
// 				data: {},
// 			},
// 			address: {
// 				data: {
// 					zip: 123123,
// 				},
// 			},
// 			applicationAccessContext: {
// 				data: {},
// 			},
// 			applicationRoleContext: {
// 				data: {},
// 			},
// 			location: {
// 				data: {},
// 			},
// 			role: {
// 				where: {
// 				},
// 			},
// 			user: {
// 				data: {
// 					firstName: "Dummy",
// 					lastName: "Baka",
// 				},
// 			},
// 		});
// 		let keys = [
// 			"id",
// 			"name",
// 			"serviceType",
// 			"asset",
// 			"item",
// 			"isDeleted",
// 			"createdAt",
// 		];
// 		expect(Object.keys(createOrganization).toString() === keys.toString()).toBe(true);
// 		let updateOrganization = await services.updateOneOrganization({
// 			organization: {
// 				where: {
// 					id: createOrganization.id,
// 				},
// 				data: {
// 					name: "UpdatedBaka" + createOrganization.id,
// 				},
// 				select: {
// 					id: true,
// 					name: true,
// 					serviceType: true,
// 					asset: true,
// 					item: true,
// 					isDeleted: true,
// 					createdAt: true,
// 				}
// 			},
// 		});
// 		expect(Object.keys(updateOrganization).toString() === keys.toString()).toBe(true);
// 		let readOrganization = await services.readOneOrganization({
// 			organization: {
// 				where: {
// 					id: createOrganization.id,
// 				},
// 				select: {
// 					id: true,
// 					name: true,
// 					serviceType: true,
// 					asset: true,
// 					item: true,
// 					isDeleted: true,
// 					createdAt: true,
// 				}
// 			},
// 		});
// 		expect(Object.keys(createOrganization || {}).toString() === keys.toString()).toBe(true);
// 		let deleteOrganization = await services.deleteOneOrganization({
// 			organization: {
// 				where: {
// 					id: createOrganization.id,
// 				},
// 				select: {
// 					id: true,
// 					name: true,
// 					serviceType: true,
// 					asset: true,
// 					item: true,
// 					isDeleted: true,
// 					createdAt: true,
// 				},
// 			},
// 		});
// 		expect(Object.keys(deleteOrganization).toString() === keys.toString()).toBe(true);
// 	}, 60000);
// 	test("CRUD Many Organization", async () => {
// 		let createMany = [
// 			{
// 				organization: {
// 					data: {
// 						name: "Bakayaro" + (Math.random() * 1000000),
// 					},
// 					select: {
// 						id: true,
// 						name: true,
// 						serviceType: true,
// 						asset: true,
// 						item: true,
// 						isDeleted: true,
// 						createdAt: true,
// 					},
// 				},
// 				account: {
// 					data: {
// 						email: "dummy@bakayaro.in",
// 						phoneNumber: "1231231231",
// 						organizationId: "88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24",
// 						userId: "",
// 						accessContextId: "",
// 						roleId: "",
// 					},
// 				},
// 				accessContext: {
// 					data: {},
// 				},
// 				address: {
// 					data: {
// 						zip: 123123,
// 					},
// 				},
// 				applicationAccessContext: {
// 					data: {},
// 				},
// 				applicationRoleContext: {
// 					data: {},
// 				},
// 				location: {
// 					data: {},
// 				},
// 				role: {
// 					where: {},
// 				},
// 				user: {
// 					data: {
// 						firstName: "Dummy",
// 						lastName: "Baka",
// 					},
// 				},
// 			},
// 			{
// 				organization: {
// 					data: {
// 						name: "Bakayaro" + (Math.random() * 1000000),
// 					},
// 					select: {
// 						id: true,
// 						name: true,
// 						serviceType: true,
// 						asset: true,
// 						item: true,
// 						isDeleted: true,
// 						createdAt: true,
// 					},
// 				},
// 				account: {
// 					data: {
// 						email: "dummy@bakayaro.in",
// 						phoneNumber: "1231231231",
// 						organizationId: "88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24",
// 						userId: "",
// 						accessContextId: "",
// 						roleId: "",
// 					},
// 				},
// 				accessContext: {
// 					data: {},
// 				},
// 				address: {
// 					data: {
// 						zip: 123123,
// 					},
// 				},
// 				applicationAccessContext: {
// 					data: {},
// 				},
// 				applicationRoleContext: {
// 					data: {},
// 				},
// 				location: {
// 					data: {},
// 				},
// 				role: {
// 					where: {},
// 				},
// 				user: {
// 					data: {
// 						firstName: "Dummy",
// 						lastName: "Baka",
// 					},
// 				},
// 			},
// 			{
// 				organization: {
// 					data: {
// 						name: "Bakayaro" + (Math.random() * 1000000),
// 					},
// 					select: {
// 						id: true,
// 						name: true,
// 						serviceType: true,
// 						asset: true,
// 						item: true,
// 						isDeleted: true,
// 						createdAt: true,
// 					},
// 				},
// 				account: {
// 					data: {
// 						email: "dummy@bakayaro.in",
// 						phoneNumber: "1231231231",
// 						organizationId: "88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24",
// 						userId: "",
// 						accessContextId: "",
// 						roleId: "",
// 					},
// 				},
// 				accessContext: {
// 					data: {},
// 				},
// 				address: {
// 					data: {
// 						zip: 123123,
// 					},
// 				},
// 				applicationAccessContext: {
// 					data: {},
// 				},
// 				applicationRoleContext: {
// 					data: {},
// 				},
// 				location: {
// 					data: {},
// 				},
// 				role: {
// 					where: {},
// 				},
// 				user: {
// 					data: {
// 						firstName: "Dummy",
// 						lastName: "Baka",
// 					},
// 				},
// 			},
// 			{
// 				organization: {
// 					data: {
// 						name: "Bakayaro" + (Math.random() * 1000000),
// 					},
// 					select: {
// 						id: true,
// 						name: true,
// 						serviceType: true,
// 						asset: true,
// 						item: true,
// 						isDeleted: true,
// 						createdAt: true,
// 					},
// 				},
// 				account: {
// 					data: {
// 						email: "dummy@bakayaro.in",
// 						phoneNumber: "1231231231",
// 						organizationId: "88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24",
// 						userId: "",
// 						accessContextId: "",
// 						roleId: "",
// 					},
// 				},
// 				accessContext: {
// 					data: {},
// 				},
// 				address: {
// 					data: {
// 						zip: 123123,
// 					},
// 				},
// 				applicationAccessContext: {
// 					data: {},
// 				},
// 				applicationRoleContext: {
// 					data: {},
// 				},
// 				location: {
// 					data: {},
// 				},
// 				role: {
// 					where: {},
// 				},
// 				user: {
// 					data: {
// 						firstName: "Dummy",
// 						lastName: "Baka",
// 					},
// 				},
// 			},
// 			{
// 				organization: {
// 					data: {
// 						name: "Bakayaro" + (Math.random() * 1000000),
// 					},
// 					select: {
// 						id: true,
// 						name: true,
// 						serviceType: true,
// 						asset: true,
// 						item: true,
// 						isDeleted: true,
// 						createdAt: true,
// 					},
// 				},
// 				account: {
// 					data: {
// 						email: "dummy@bakayaro.in",
// 						phoneNumber: "1231231231",
// 						organizationId: "88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24",
// 						userId: "",
// 						accessContextId: "",
// 						roleId: "",
// 					},
// 				},
// 				accessContext: {
// 					data: {},
// 				},
// 				address: {
// 					data: {
// 						zip: 123123,
// 					},
// 				},
// 				applicationAccessContext: {
// 					data: {},
// 				},
// 				applicationRoleContext: {
// 					data: {},
// 				},
// 				location: {
// 					data: {},
// 				},
// 				role: {
// 					where: {},
// 				},
// 				user: {
// 					data: {
// 						firstName: "Dummy",
// 						lastName: "Baka",
// 					},
// 				},
// 			},
// 		];
// 		let deleteMany: any = [];
// 		let organizations = await services.createManyOrganization(createMany);
// 		let keys = ["id", "name", "serviceType", "asset", "item", "isDeleted", "createdAt"];
// 		for (let organization of organizations) {
// 			expect(Object.keys(organization).toString() === keys.toString()).toBe(true);
// 			deleteMany.push({
// 				organization: {
// 					where: {
// 						id: organization.id,
// 					},
// 					select: {
// 						id: true,
// 						name: true,
// 						serviceType: true,
// 						asset: true,
// 						item: true,
// 						isDeleted: true,
// 						createdAt: true,
// 					},
// 				},
// 			});
// 		}
// 		let updateMany = {
// 			organization: {
// 				where: {
// 					id: organizations[0].id,
// 				},
// 				data: {
// 					query: [
// 						{
// 							create: "All",
// 							read: "All",
// 							update: "All",
// 							delete: "All",
// 						},
// 					],
// 				},
// 				select: {
// 					id: true,
// 					name: true,
// 					serviceType: true,
// 					asset: true,
// 					item: true,
// 					isDeleted: true,
// 					createdAt: true,
// 				},
// 			},
// 		};
// 		let updateManyOrganizations = await services.updateManyOrganization({
// 			organization: {
// 				where: {
// 					id: organizations[0].id,
// 				},
// 				data: {
// 					name: "UpdatedBaka" + organizations[0].id,
// 				},
// 			},
// 		});
// 		let updateManykeys = {
// 			count: 1,
// 		};
// 		expect(updateManyOrganizations.toString() === updateManykeys.toString()).toBe(true);
// 		let readMany = {
// 			organization: {
// 				select: {
// 					id: true,
// 					name: true,
// 					serviceType: true,
// 					asset: true,
// 					item: true,
// 					isDeleted: true,
// 					createdAt: true,
// 				},
// 			},
// 		};
// 		organizations = await services.readManyOrganization(readMany);
// 		for (let organization of organizations) {
// 			expect(Object.keys(organization).toString() === keys.toString()).toBe(true);
// 		}
// 		organizations = await services.deleteManyOrganization(deleteMany);
// 		for (let organization of organizations) {
// 			expect(Object.keys(organization).toString() === keys.toString()).toBe(true);
// 		}
// 	}, 60000);
// });

describe("Scene", () => {
	test("CRUD Scene", async () => {
		let createScene = await services.createOneScene({
			scene: {
				data: {
					name: "BakaScene",
					segmentId: "3c0146d0-4468-4503-9d28-4043d9b10307",
					operatingUnitId: "871cc820-6093-4959-868d-92903c465b93",
					projectId: "bb48c787-f860-4d07-b9e3-394252cd0b7a",
				},
				select: {
					id: true,
					projectId: true,
					segmentId: true,
					operatingUnitId: true,
					name: true,
					status: true,
					createdAt: true,
					updatedAt: true,
				},
			},
		});
		let keys = ["id", "projectId", "segmentId", "operatingUnitId", "name", "status", "createdAt"];

		expect(Object.keys(createScene).toString() === keys.toString()).toBe(true);
		// let updateScene = await services.updateOneScene({
		// 	scene: {
		// 		where: {
		// 			id: createScene.id,
		// 		},
		// 		data: {
		// 			methods: [{ method: "method field" }],
		// 		},
		// 	},
		// });
		// expect(Object.keys(updateScene).toString() === keys.toString()).toBe(true);
		// let readScene = await services.readOneScene({
		// 	scene: {
		// 		where: {
		// 			id: createScene.id,
		// 		},
		// 	},
		// });
		// expect(Object.keys(createScene || {}).toString() === keys.toString()).toBe(true);
		let deleteScene = await services.deleteOneScene({
			scene: {
				where: {
					id: createScene.id,
				},
				select: {
					id: true,
					projectId: true,
					segmentId: true,
					operatingUnitId: true,
					name: true,
					status: true,
					createdAt: true,
					updatedAt: true,
				},
			},
		});
		expect(Object.keys(deleteScene).toString() === keys.toString()).toBe(true);
	}, 60000);
	test("CRUD Many Scene", async () => {
		let createMany = [
			{
				scene: {
					data: {
						name: "BakaScene1",
						segmentId: "3c0146d0-4468-4503-9d28-4043d9b10307",
						operatingUnitId: "871cc820-6093-4959-868d-92903c465b93",
						projectId: "bb48c787-f860-4d07-b9e3-394252cd0b7a",
					},
					select: {
						id: true,
						projectId: true,
						segmentId: true,
						operatingUnitId: true,
						name: true,
						status: true,
						createdAt: true,
						updatedAt: true,
					},
				},
			},
			{
				scene: {
					data: {
						name: "BakaScene2",
						segmentId: "3c0146d0-4468-4503-9d28-4043d9b10307",
						operatingUnitId: "871cc820-6093-4959-868d-92903c465b93",
						projectId: "bb48c787-f860-4d07-b9e3-394252cd0b7a",
					},
					select: {
						id: true,
						projectId: true,
						segmentId: true,
						operatingUnitId: true,
						name: true,
						status: true,
						createdAt: true,
						updatedAt: true,
					},
				},
			},
			{
				scene: {
					data: {
						name: "BakaScene3",
						segmentId: "3c0146d0-4468-4503-9d28-4043d9b10307",
						operatingUnitId: "871cc820-6093-4959-868d-92903c465b93",
						projectId: "bb48c787-f860-4d07-b9e3-394252cd0b7a",
					},
					select: {
						id: true,
						projectId: true,
						segmentId: true,
						operatingUnitId: true,
						name: true,
						status: true,
						createdAt: true,
						updatedAt: true,
					},
				},
			},
		];
		let deleteMany: any = [];
		let scenes = await services.createManyScene(createMany);
		let keys = ["id", "projectId", "segmentId", "operatingUnitId", "name", "status", "createdAt"];
		for (let scene of scenes) {
			expect(Object.keys(scene).toString() === keys.toString()).toBe(true);
			deleteMany.push({
				scene: {
					where: {
						id: scene.id,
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
		// let updateMany = {
		// 	scene: {
		// 		where: {
		// 			id: "2f5876d2-6106-4c85-a5e6-529ed8d7416b",
		// 		},
		// 		data: {
		// 			query: [
		// 				{
		// 					create: "All",
		// 					read: "All",
		// 					update: "All",
		// 					delete: "All",
		// 				},
		// 			],
		// 		},
		// 	},
		// };
		// let updateManyScenes = await services.updateManyScene(updateMany);
		// let updateManykeys = {
		// 	count: 1,
		// };
		// expect(updateManyScenes.toString() === updateManykeys.toString()).toBe(true);
		// let readMany = {
		// 	scene: {},
		// };
		// scenes = await services.readManyScene(readMany);

		// for (let scene of scenes) {
		// 	expect(Object.keys(scene).toString() === keys.toString()).toBe(true);
		// }
		scenes = await services.deleteManyScene(deleteMany);
		for (let scene of scenes) {
			expect(Object.keys(scene).toString() === keys.toString()).toBe(true);
		}
	}, 60000);
});

describe("Routine", () => {
	test("CRUD Routine", async () => {
		let createRoutine = await services.createOneRoutine({
			routine: {
				data: {
					name: "BakaRoutine",
					sceneId: "9bec1c82-1c09-4c4b-acba-7cdff1a1a220",
					scheduleId: "1010e051-fa74-40e9-99fd-89753a5fb5b6",
				},
				select: {
					id: true,
					name: true,
					createdAt: true,
					updatedAt: true,
				},
			},
		});
		let keys = ["id", "name", "createdAt"];

		expect(Object.keys(createRoutine).toString() === keys.toString()).toBe(true);
		// let updateRoutine = await services.updateOneRoutine({
		// 	routine: {
		// 		where: {
		// 			id: createRoutine.id,
		// 		},
		// 		data: {
		// 			methods: [{ method: "method field" }],
		// 		},
		// 	},
		// });
		// expect(Object.keys(updateRoutine).toString() === keys.toString()).toBe(true);
		// let readRoutine = await services.readOneRoutine({
		// 	routine: {
		// 		where: {
		// 			id: createRoutine.id,
		// 		},
		// 	},
		// });
		// expect(Object.keys(createRoutine || {}).toString() === keys.toString()).toBe(true);
		let deleteRoutine = await services.deleteOneRoutine({
			routine: {
				where: {
					id: createRoutine.id,
				},
				select: {
					id: true,
					name: true,
					createdAt: true,
					updatedAt: true,
				},
			},
		});
		expect(Object.keys(deleteRoutine).toString() === keys.toString()).toBe(true);
	}, 60000);
	test("CRUD Many Routine", async () => {
		let createMany = [
			{
				routine: {
					data: {
						name: "BakaRoutine1",
						sceneId: "9bec1c82-1c09-4c4b-acba-7cdff1a1a220",
						scheduleId: "1010e051-fa74-40e9-99fd-89753a5fb5b6",
					},
					select: {
						id: true,
						name: true,
						createdAt: true,
						updatedAt: true,
					},
				},
			},
			{
				routine: {
					data: {
						name: "BakaRoutine2",
						sceneId: "9bec1c82-1c09-4c4b-acba-7cdff1a1a220",
						scheduleId: "1010e051-fa74-40e9-99fd-89753a5fb5b6",
					},
					select: {
						id: true,
						name: true,
						createdAt: true,
						updatedAt: true,
					},
				},
			},
			{
				routine: {
					data: {
						name: "BakaRoutine3",
						sceneId: "9bec1c82-1c09-4c4b-acba-7cdff1a1a220",
						scheduleId: "1010e051-fa74-40e9-99fd-89753a5fb5b6",
					},
					select: {
						id: true,
						name: true,
						createdAt: true,
						updatedAt: true,
					},
				},
			},
		];
		let deleteMany: any = [];
		let routines = await services.createManyRoutine(createMany);
		let keys = ["id", "name", "createdAt"];
		for (let routine of routines) {
			expect(Object.keys(routine).toString() === keys.toString()).toBe(true);
			deleteMany.push({
				routine: {
					where: {
						id: routine.id,
					},
					select: {
						id: true,
						name: true,
						createdAt: true,
						updatedAt: true,
					},
				},
			});
		}
		// let updateMany = {
		// 	routine: {
		// 		where: {
		// 			id: "2f5876d2-6106-4c85-a5e6-529ed8d7416b",
		// 		},
		// 		data: {
		// 			query: [
		// 				{
		// 					create: "All",
		// 					read: "All",
		// 					update: "All",
		// 					delete: "All",
		// 				},
		// 			],
		// 		},
		// 	},
		// };
		// let updateManyRoutines = await services.updateManyRoutine(updateMany);
		// let updateManykeys = {
		// 	count: 1,
		// };
		// expect(updateManyRoutines.toString() === updateManykeys.toString()).toBe(true);
		// let readMany = {
		// 	routine: {},
		// };
		// routines = await services.readManyRoutine(readMany);

		// for (let routine of routines) {
		// 	expect(Object.keys(routine).toString() === keys.toString()).toBe(true);
		// }
		routines = await services.deleteManyRoutine(deleteMany);
		for (let routine of routines) {
			expect(Object.keys(routine).toString() === keys.toString()).toBe(true);
		}
	}, 60000);
});

describe("Trigger", () => {
	test("CRUD Trigger", async () => {
		let createTrigger = await services.createOneTrigger({
			trigger: {
				data: {
					name: "BakaTrigger",
					eventId: "62c53807-b13b-4051-ae21-0f9033bb8d24",
				},
				select: {
					id: true,
					name: true,
					createdAt: true,
					updatedAt: true,
					event: true,
				},
			},
		});
		let keys = ["id", "name", "createdAt", "event"];
		// expect(Object.keys(createTrigger).toString() === keys.toString()).toBe(true);
		// let updateTrigger = await services.updateOneTrigger({
		// 	trigger: {
		// 		where: {
		// 			id: createTrigger.id,
		// 		},
		// 		data: {
		// 			methods: [{ method: "method field" }],
		// 		},
		// 	},
		// });
		// expect(Object.keys(updateTrigger).toString() === keys.toString()).toBe(true);
		// let readTrigger = await services.readOneTrigger({
		// 	trigger: {
		// 		where: {
		// 			id: createTrigger.id,
		// 		},
		// 	},
		// });
		// expect(Object.keys(createTrigger || {}).toString() === keys.toString()).toBe(true);
		let deleteTrigger = await services.deleteOneTrigger({
			trigger: {
				where: {
					id: createTrigger.id,
				},
				select: {
					id: true,
					name: true,
					createdAt: true,
					updatedAt: true,
					event: true,
				},
			},
		});
		expect(Object.keys(deleteTrigger).toString() === keys.toString()).toBe(true);
	}, 60000);
	test("CRUD Many Trigger", async () => {
		let createMany = [
			{
				trigger: {
					data: {
						name: "BakaTrigger",
						eventId: "62c53807-b13b-4051-ae21-0f9033bb8d24",
					},
				},
				select: {
					id: true,
					name: true,
					createdAt: true,
					updatedAt: true,
					event: true,
				},
			},
			{
				trigger: {
					data: {
						name: "BakaTrigger",
						eventId: "62c53807-b13b-4051-ae21-0f9033bb8d24",
					},
					select: {
						id: true,
						name: true,
						createdAt: true,
						updatedAt: true,
						event: true,
					},
				},
			},
			{
				trigger: {
					data: {
						name: "BakaTrigger",
						eventId: "62c53807-b13b-4051-ae21-0f9033bb8d24",
					},
					select: {
						id: true,
						name: true,
						createdAt: true,
						updatedAt: true,
						event: true,
					},
				},
			},
		];
		let deleteMany: any = [];
		let triggers = await services.createManyTrigger(createMany);
		let keys = ["id", "name", "createdAt", "event"];
		for (let trigger of triggers) {
			expect(Object.keys(trigger).toString() === keys.toString()).toBe(true);
			deleteMany.push({
				trigger: {
					where: {
						id: trigger.id,
					},
					select: {
						id: true,
						name: true,
						createdAt: true,
						updatedAt: true,
						event: true,
					},
				},
			});
		}
		// let updateMany = {
		// 	trigger: {
		// 		where: {
		// 			id: "2f5876d2-6106-4c85-a5e6-529ed8d7416b",
		// 		},
		// 		data: {
		// 			query: [
		// 				{
		// 					create: "All",
		// 					read: "All",
		// 					update: "All",
		// 					delete: "All",
		// 				},
		// 			],
		// 		},
		// 	},
		// };
		// let updateManyTriggers = await services.updateManyTrigger(updateMany);
		// let updateManykeys = {
		// 	count: 1,
		// };
		// expect(updateManyTriggers.toString() === updateManykeys.toString()).toBe(true);
		// let readMany = {
		// 	trigger: {},
		// };
		// triggers = await services.readManyTrigger(readMany);

		// for (let trigger of triggers) {
		// 	expect(Object.keys(trigger).toString() === keys.toString()).toBe(true);
		// }
		triggers = await services.deleteManyTrigger(deleteMany);
		for (let trigger of triggers) {
			expect(Object.keys(trigger).toString() === keys.toString()).toBe(true);
		}
	}, 60000);
});

describe("ActionSequence", () => {
	test("CRUD ActionSequence", async () => {
		let createActionSequence = await services.createOneActionSequence({
			actionSequence: {
				data: {
					action: "BakaAction",
					order: 12,
					time: new Date(),
				},
				select: {
					id: true,
					action: true,
					time: true,
					order: true,
					createdAt: true,
				},
			},
		});
		let keys = ["id", "action", "time", "order", "createdAt"];
		expect(Object.keys(createActionSequence).toString() === keys.toString()).toBe(true);
		// let updateActionSequence = await services.updateOneActionSequence({
		// 	actionSequence: {
		// 		where: {
		// 			id: createActionSequence.id,
		// 		},
		// 		data: {
		// 			methods: [{ method: "method field" }],
		// 		},
		// 	},
		// });
		// expect(Object.keys(updateActionSequence).toString() === keys.toString()).toBe(true);
		// let readActionSequence = await services.readOneActionSequence({
		// 	actionSequence: {
		// 		where: {
		// 			id: createActionSequence.id,
		// 		},
		// 	},
		// });
		// expect(Object.keys(createActionSequence || {}).toString() === keys.toString()).toBe(true);
		let deleteActionSequence = await services.deleteOneActionSequence({
			actionSequence: {
				where: {
					id: createActionSequence.id,
				},
				select: {
					id: true,
					action: true,
					time: true,
					order: true,
					createdAt: true,
				},
			},
		});
		expect(Object.keys(deleteActionSequence).toString() === keys.toString()).toBe(true);
	}, 60000);
	test("CRUD Many ActionSequence", async () => {
		let createMany = [
			{
				actionSequence: {
					data: {
						action: "BakaAction1",
						order: 12,
						time: new Date(),
					},
				},
				select: {
					id: true,
					action: true,
					time: true,
					order: true,
					createdAt: true,
				},
			},
			{
				actionSequence: {
					data: {
						action: "BakaAction2",
						order: 12,
						time: new Date(),
					},
				},
				select: {
					id: true,
					action: true,
					time: true,
					order: true,
					createdAt: true,
				},
			},
			{
				actionSequence: {
					data: {
						action: "BakaAction3",
						order: 12,
						time: new Date(),
					},
				},
				select: {
					id: true,
					action: true,
					time: true,
					order: true,
					createdAt: true,
				},
			},
		];
		let deleteMany: any = [];
		let actionSequences = await services.createManyActionSequence(createMany);
		let keys = ["id", "action", "time", "order", "createdAt"];
		for (let actionSequence of actionSequences) {
			expect(Object.keys(actionSequence).toString() === keys.toString()).toBe(true);
			deleteMany.push({
				actionSequence: {
					where: {
						id: actionSequence.id,
					},
					select: {
						id: true,
						action: true,
						time: true,
						order: true,
						createdAt: true,
					},
				},
			});
		}
		// let updateMany = {
		// 	actionSequence: {
		// 		where: {
		// 			id: "2f5876d2-6106-4c85-a5e6-529ed8d7416b",
		// 		},
		// 		data: {
		// 			query: [
		// 				{
		// 					create: "All",
		// 					read: "All",
		// 					update: "All",
		// 					delete: "All",
		// 				},
		// 			],
		// 		},
		// 	},
		// };
		// let updateManyActionSequences = await services.updateManyActionSequence(updateMany);
		// let updateManykeys = {
		// 	count: 1,
		// };
		// expect(updateManyActionSequences.toString() === updateManykeys.toString()).toBe(true);
		// let readMany = {
		// 	actionSequence: {},
		// };
		// actionSequences = await services.readManyActionSequence(readMany);

		// for (let actionSequence of actionSequences) {
		// 	expect(Object.keys(actionSequence).toString() === keys.toString()).toBe(true);
		// }
		actionSequences = await services.deleteManyActionSequence(deleteMany);
		for (let actionSequence of actionSequences) {
			expect(Object.keys(actionSequence).toString() === keys.toString()).toBe(true);
		}
	}, 60000);
});

describe("Schedule", () => {
	test("CRUD Schedule", async () => {
		let createSchedule = await services.createOneSchedule({
			schedule: {
				data: {
					cycleId: "f0afeece-d95e-4a1e-8089-947239ddca42",
				},
				select: {
					id: true,
					createdAt: true,
					updatedAt: true,
				},
			},
		});
		let keys = ["id", "createdAt"];
		expect(Object.keys(createSchedule).toString() === keys.toString()).toBe(true);
		// let updateSchedule = await services.updateOneSchedule({
		// 	schedule: {
		// 		where: {
		// 			id: createSchedule.id,
		// 		},
		// 		data: {
		// 			methods: [{ method: "method field" }],
		// 		},
		// 	},
		// });
		// expect(Object.keys(updateSchedule).toString() === keys.toString()).toBe(true);
		// let readSchedule = await services.readOneSchedule({
		// 	schedule: {
		// 		where: {
		// 			id: createSchedule.id,
		// 		},
		// 	},
		// });
		// expect(Object.keys(createSchedule || {}).toString() === keys.toString()).toBe(true);
		let deleteSchedule = await services.deleteOneSchedule({
			schedule: {
				where: {
					id: createSchedule.id,
				},
				select: {
					id: true,
					createdAt: true,
					updatedAt: true,
				},
			},
		});
		expect(Object.keys(deleteSchedule).toString() === keys.toString()).toBe(true);
	}, 60000);
	test("CRUD Many Schedule", async () => {
		let createMany = [
			{
				schedule: {
					data: {
						cycleId: "f0afeece-d95e-4a1e-8089-947239ddca42",
					},
					select: {
						id: true,
						createdAt: true,
						updatedAt: true,
					},
				},
			},
			{
				schedule: {
					data: {
						cycleId: "f0afeece-d95e-4a1e-8089-947239ddca42",
					},
					select: {
						id: true,
						createdAt: true,
						updatedAt: true,
					},
				},
			},
			{
				schedule: {
					data: {
						cycleId: "f0afeece-d95e-4a1e-8089-947239ddca42",
					},
					select: {
						id: true,
						createdAt: true,
						updatedAt: true,
					},
				},
			},
		];
		let deleteMany: any = [];
		let schedules = await services.createManySchedule(createMany);
		let keys = ["id", "createdAt"];
		for (let schedule of schedules) {
			expect(Object.keys(schedule).toString() === keys.toString()).toBe(true);
			deleteMany.push({
				schedule: {
					where: {
						id: schedule.id,
					},
					select: {
						id: true,
						createdAt: true,
						updatedAt: true,
					},
				},
			});
		}
		// let updateMany = {
		// 	schedule: {
		// 		where: {
		// 			id: "2f5876d2-6106-4c85-a5e6-529ed8d7416b",
		// 		},
		// 		data: {
		// 			query: [
		// 				{
		// 					create: "All",
		// 					read: "All",
		// 					update: "All",
		// 					delete: "All",
		// 				},
		// 			],
		// 		},
		// 	},
		// };
		// let updateManySchedules = await services.updateManySchedule(updateMany);
		// let updateManykeys = {
		// 	count: 1,
		// };
		// expect(updateManySchedules.toString() === updateManykeys.toString()).toBe(true);
		// let readMany = {
		// 	schedule: {},
		// };
		// schedules = await services.readManySchedule(readMany);

		// for (let schedule of schedules) {
		// 	expect(Object.keys(schedule).toString() === keys.toString()).toBe(true);
		// }
		schedules = await services.deleteManySchedule(deleteMany);
		for (let schedule of schedules) {
			expect(Object.keys(schedule).toString() === keys.toString()).toBe(true);
		}
	}, 60000);
});

describe("AutomationLog", () => {
	test("CRUD AutomationLog", async () => {
		let createAutomationLog = await services.createOneAutomationLog({
			automationLog: {
				data: {},
			},
			select: {
				id: true,
				fromDate: true,
				toDate: true,
				createdAt: true,
				updatedAt: true,
			},
		});
		let keys = ["id", "fromDate", "toDate", "createdAt"];
		expect(Object.keys(createAutomationLog).toString() === keys.toString()).toBe(true);
		// let updateAutomationLog = await services.updateOneAutomationLog({
		// 	automationLog: {
		// 		where: {
		// 			id: createAutomationLog.id,
		// 		},
		// 		data: {
		// 			methods: [{ method: "method field" }],
		// 		},
		// 	},
		// });
		// expect(Object.keys(updateAutomationLog).toString() === keys.toString()).toBe(true);
		// let readAutomationLog = await services.readOneAutomationLog({
		// 	automationLog: {
		// 		where: {
		// 			id: createAutomationLog.id,
		// 		},
		// 	},
		// });
		// expect(Object.keys(createAutomationLog || {}).toString() === keys.toString()).toBe(true);
		let deleteAutomationLog = await services.deleteOneAutomationLog({
			automationLog: {
				where: {
					id: createAutomationLog.id,
				},
				select: {
					id: true,
					fromDate: true,
					toDate: true,
					createdAt: true,
					updatedAt: true,
				},
			},
		});
		expect(Object.keys(deleteAutomationLog).toString() === keys.toString()).toBe(true);
	}, 60000);
	test("CRUD Many AutomationLog", async () => {
		let createMany = [
			{
				automationLog: {
					data: {},
				},
				select: {
					id: true,
					fromDate: true,
					toDate: true,
					createdAt: true,
					updatedAt: true,
				},
			},
			{
				automationLog: {
					data: {},
				},
				select: {
					id: true,
					fromDate: true,
					toDate: true,
					createdAt: true,
					updatedAt: true,
				},
			},
			{
				automationLog: {
					data: {},
				},
				select: {
					id: true,
					fromDate: true,
					toDate: true,
					createdAt: true,
					updatedAt: true,
				},
			},
		];
		let deleteMany: any = [];
		let automationLogs = await services.createManyAutomationLog(createMany);
		let keys = ["id", "fromDate", "toDate", "createdAt"];
		for (let automationLog of automationLogs) {
			expect(Object.keys(automationLog).toString() === keys.toString()).toBe(true);
			deleteMany.push({
				automationLog: {
					where: {
						id: automationLog.id,
					},
					select: {
						id: true,
						fromDate: true,
						toDate: true,
						createdAt: true,
						updatedAt: true,
					},
				},
			});
		}
		// let updateMany = {
		// 	automationLog: {
		// 		where: {
		// 			id: "2f5876d2-6106-4c85-a5e6-529ed8d7416b",
		// 		},
		// 		data: {
		// 			query: [
		// 				{
		// 					create: "All",
		// 					read: "All",
		// 					update: "All",
		// 					delete: "All",
		// 				},
		// 			],
		// 		},
		// 	},
		// };
		// let updateManyAutomationLogs = await services.updateManyAutomationLog(updateMany);
		// let updateManykeys = {
		// 	count: 1,
		// };
		// expect(updateManyAutomationLogs.toString() === updateManykeys.toString()).toBe(true);
		// let readMany = {
		// 	automationLog: {},
		// };
		// automationLogs = await services.readManyAutomationLog(readMany);

		// for (let automationLog of automationLogs) {
		// 	expect(Object.keys(automationLog).toString() === keys.toString()).toBe(true);
		// }
		automationLogs = await services.deleteManyAutomationLog(deleteMany);
		for (let automationLog of automationLogs) {
			expect(Object.keys(automationLog).toString() === keys.toString()).toBe(true);
		}
	}, 60000);
});

describe("Event", () => {
	test("CRUD Event", async () => {
		let createEvent = await services.createOneEvent({
			event: {
				data: {
					eventTypeId: "cbcf16a2-2867-4f18-a83e-5f19aa5e4c80",
					actionSequenceId: "94cee3f9-3599-41c9-b792-68adf2956532",
					device: "BakaDevice",
				},
				select: {
					id: true,
					device: true,
					createdAt: true,
					updatedAt: true,
				},
			},
			condition: {
				data: {
					parameter: "BakaParameter",
				},
			},
		});
		let keys = ["id", "device", "createdAt"];
		expect(Object.keys(createEvent).toString() === keys.toString()).toBe(true);
		// let updateEvent = await services.updateOneEvent({
		// 	event: {
		// 		where: {
		// 			id: createEvent.id,
		// 		},
		// 		data: {
		// 			methods: [{ method: "method field" }],
		// 		},
		// 	},
		// });
		// expect(Object.keys(updateEvent).toString() === keys.toString()).toBe(true);
		// let readEvent = await services.readOneEvent({
		// 	event: {
		// 		where: {
		// 			id: createEvent.id,
		// 		},
		// 	},
		// });
		// expect(Object.keys(createEvent || {}).toString() === keys.toString()).toBe(true);
		let deleteEvent = await services.deleteOneEvent({
			event: {
				where: {
					id: createEvent.id,
				},
				select: {
					id: true,
					device: true,
					createdAt: true,
					updatedAt: true,
				},
			},
		});
		expect(Object.keys(deleteEvent).toString() === keys.toString()).toBe(true);
	}, 60000);
	test("CRUD Many Event", async () => {
		let createMany = [
			{
				event: {
					data: {
						eventTypeId: "cbcf16a2-2867-4f18-a83e-5f19aa5e4c80",
						actionSequenceId: "94cee3f9-3599-41c9-b792-68adf2956532",
						device: "BakaDevice",
					},
					select: {
						id: true,
						device: true,
						createdAt: true,
						updatedAt: true,
					},
				},
				condition: {
					data: {
						parameter: "BakaParameter",
					},
				},
			},
			{
				event: {
					data: {
						eventTypeId: "cbcf16a2-2867-4f18-a83e-5f19aa5e4c80",
						actionSequenceId: "94cee3f9-3599-41c9-b792-68adf2956532",
						device: "BakaDevice",
					},
					select: {
						id: true,
						device: true,
						createdAt: true,
						updatedAt: true,
					},
				},
				condition: {
					data: {
						parameter: "BakaParameter",
					},
				},
			},
			{
				event: {
					data: {
						eventTypeId: "cbcf16a2-2867-4f18-a83e-5f19aa5e4c80",
						actionSequenceId: "94cee3f9-3599-41c9-b792-68adf2956532",
						device: "BakaDevice",
					},
					select: {
						id: true,
						device: true,
						createdAt: true,
						updatedAt: true,
					},
				},
				condition: {
					data: {
						parameter: "BakaParameter",
					},
				},
			},
		];
		let deleteMany: any = [];
		let events = await services.createManyEvent(createMany);
		let keys = ["id", "device", "createdAt"];
		for (let event of events) {
			expect(Object.keys(event).toString() === keys.toString()).toBe(true);
			deleteMany.push({
				event: {
					where: {
						id: event.id,
					},
					select: {
						id: true,
						device: true,
						createdAt: true,
						updatedAt: true,
					},
				},
			});
		}
		// let updateMany = {
		// 	event: {
		// 		where: {
		// 			id: "2f5876d2-6106-4c85-a5e6-529ed8d7416b",
		// 		},
		// 		data: {
		// 			query: [
		// 				{
		// 					create: "All",
		// 					read: "All",
		// 					update: "All",
		// 					delete: "All",
		// 				},
		// 			],
		// 		},
		// 	},
		// };
		// let updateManyEvents = await services.updateManyEvent(updateMany);
		// let updateManykeys = {
		// 	count: 1,
		// };
		// expect(updateManyEvents.toString() === updateManykeys.toString()).toBe(true);
		// let readMany = {
		// 	event: {},
		// };
		// events = await services.readManyEvent(readMany);

		// for (let event of events) {
		// 	expect(Object.keys(event).toString() === keys.toString()).toBe(true);
		// }
		events = await services.deleteManyEvent(deleteMany);
		for (let event of events) {
			expect(Object.keys(event).toString() === keys.toString()).toBe(true);
		}
	}, 60000);
});

describe("Condition", () => {
	test("CRUD Condition", async () => {
		let createCondition = await services.createOneCondition({
			condition: {
				data: {
					parameter: "BakaParameter",
				},
				select: {
					id: true,
					parameter: true,
					rangeMin: true,
					rangeMax: true,
					isMet: true,
					createdAt: true,
					updatedAt: true,
				},
			},
		});
		let keys = ["id", "parameter", "rangeMin", "rangeMax", "isMet", "createdAt"];
		expect(Object.keys(createCondition).toString() === keys.toString()).toBe(true);
		// let updateCondition = await services.updateOneCondition({
		// 	condition: {
		// 		where: {
		// 			id: createCondition.id,
		// 		},
		// 		data: {
		// 			methods: [{ method: "method field" }],
		// 		},
		// 	},
		// });
		// expect(Object.keys(updateCondition).toString() === keys.toString()).toBe(true);
		// let readCondition = await services.readOneCondition({
		// 	condition: {
		// 		where: {
		// 			id: createCondition.id,
		// 		},
		// 	},
		// });
		// expect(Object.keys(createCondition || {}).toString() === keys.toString()).toBe(true);
		let deleteCondition = await services.deleteOneCondition({
			condition: {
				where: {
					id: createCondition.id,
				},
				select: {
					id: true,
					parameter: true,
					rangeMin: true,
					rangeMax: true,
					isMet: true,
					createdAt: true,
					updatedAt: true,
				},
			},
		});
		expect(Object.keys(deleteCondition).toString() === keys.toString()).toBe(true);
	}, 60000);
	test("CRUD Many Condition", async () => {
		let createMany = [
			{
				condition: {
					data: {
						parameter: "BakaParameter",
					},
					select: {
						id: true,
						parameter: true,
						rangeMin: true,
						rangeMax: true,
						isMet: true,
						createdAt: true,
						updatedAt: true,
					},
				},
			},
			{
				condition: {
					data: {
						parameter: "BakaParameter",
					},
					select: {
						id: true,
						parameter: true,
						rangeMin: true,
						rangeMax: true,
						isMet: true,
						createdAt: true,
						updatedAt: true,
					},
				},
			},
			{
				condition: {
					data: {
						parameter: "BakaParameter",
					},
					select: {
						id: true,
						parameter: true,
						rangeMin: true,
						rangeMax: true,
						isMet: true,
						createdAt: true,
						updatedAt: true,
					},
				},
			},
		];
		let deleteMany: any = [];
		let conditions = await services.createManyCondition(createMany);
		let keys = ["id", "parameter", "rangeMin", "rangeMax", "isMet", "createdAt"];
		for (let condition of conditions) {
			expect(Object.keys(condition).toString() === keys.toString()).toBe(true);
			deleteMany.push({
				condition: {
					where: {
						id: condition.id,
					},
					select: {
						id: true,
						parameter: true,
						rangeMin: true,
						rangeMax: true,
						isMet: true,
						createdAt: true,
						updatedAt: true,
					},
				},
			});
		}
		// let updateMany = {
		// 	condition: {
		// 		where: {
		// 			id: "2f5876d2-6106-4c85-a5e6-529ed8d7416b",
		// 		},
		// 		data: {
		// 			query: [
		// 				{
		// 					create: "All",
		// 					read: "All",
		// 					update: "All",
		// 					delete: "All",
		// 				},
		// 			],
		// 		},
		// 	},
		// };
		// let updateManyConditions = await services.updateManyCondition(updateMany);
		// let updateManykeys = {
		// 	count: 1,
		// };
		// expect(updateManyConditions.toString() === updateManykeys.toString()).toBe(true);
		// let readMany = {
		// 	condition: {},
		// };
		// conditions = await services.readManyCondition(readMany);

		// for (let condition of conditions) {
		// 	expect(Object.keys(condition).toString() === keys.toString()).toBe(true);
		// }
		conditions = await services.deleteManyCondition(deleteMany);
		for (let condition of conditions) {
			expect(Object.keys(condition).toString() === keys.toString()).toBe(true);
		}
	}, 60000);
});

describe("Project", () => {
	test("CRUD Project", async () => {
		let createProject = await services.createOneProject({
			project: {
				data: {
					name: "BakaProject",
					organizationId: "88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24",
				},
				select: {
					id: true,
					name: true,
					description: true,
					status: true,
					assets: true,
					accessCategory: true,
					installationDate: true,
					serviceReport: true,
					isLocked: true,
					isDeleted: true,
					createdAt: true,
					updatedAt: true,
				},
			},
		});
		let keys = [
			"id",
			"name",
			"description",
			"status",
			"assets",
			"accessCategory",
			"installationDate",
			"serviceReport",
			"isLocked",
			"isDeleted",
			"createdAt",
			"updatedAt",
		];

		expect(Object.keys(createProject).toString() === keys.toString()).toBe(true);
		// let updateProject = await services.updateOneProject({
		// 	project: {
		// 		where: {
		// 			id: createProject.id,
		// 		},
		// 		data: {
		// 			methods: [{ method: "method field" }],
		// 		},
		// 	},
		// });
		// expect(Object.keys(updateProject).toString() === keys.toString()).toBe(true);
		// let readProject = await services.readOneProject({
		// 	project: {
		// 		where: {
		// 			id: createProject.id,
		// 		},
		// 	},
		// });
		// expect(Object.keys(createProject || {}).toString() === keys.toString()).toBe(true);
		let deleteProject = await services.deleteOneProject({
			project: {
				where: {
					id: createProject.id,
				},
				select: {
					id: true,
					name: true,
					description: true,
					status: true,
					assets: true,
					accessCategory: true,
					installationDate: true,
					serviceReport: true,
					isLocked: true,
					isDeleted: true,
					createdAt: true,
					updatedAt: true,
				},
			},
		});
		expect(Object.keys(deleteProject).toString() === keys.toString()).toBe(true);
	}, 60000);
	test("CRUD Many Project", async () => {
		let createMany = [
			{
				project: {
					data: {
						name: "BakaProject1",
						organizationId: "88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24",
					},
					select: {
						id: true,
						name: true,
						description: true,
						status: true,
						assets: true,
						accessCategory: true,
						installationDate: true,
						serviceReport: true,
						isLocked: true,
						isDeleted: true,
						createdAt: true,
						updatedAt: true,
					},
				},
			},
			{
				project: {
					data: {
						name: "BakaProject2",
						organizationId: "88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24",
					},
					select: {
						id: true,
						name: true,
						description: true,
						status: true,
						assets: true,
						accessCategory: true,
						installationDate: true,
						serviceReport: true,
						isLocked: true,
						isDeleted: true,
						createdAt: true,
						updatedAt: true,
					},
				},
			},
			{
				project: {
					data: {
						name: "BakaProject3",
						organizationId: "88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24",
					},
					select: {
						id: true,
						name: true,
						description: true,
						status: true,
						assets: true,
						accessCategory: true,
						installationDate: true,
						serviceReport: true,
						isLocked: true,
						isDeleted: true,
						createdAt: true,
						updatedAt: true,
					},
				},
			},
		];
		let deleteMany: any = [];
		let projects = await services.createManyProject(createMany);
		let keys = [
			"id",
			"name",
			"description",
			"status",
			"assets",
			"accessCategory",
			"installationDate",
			"serviceReport",
			"isLocked",
			"isDeleted",
			"createdAt",
			"updatedAt",
		];

		for (let project of projects) {
			expect(Object.keys(project).toString() === keys.toString()).toBe(true);
			deleteMany.push({
				project: {
					where: {
						id: project.id,
					},
					select: {
						id: true,
						name: true,
						description: true,
						status: true,
						assets: true,
						accessCategory: true,
						installationDate: true,
						serviceReport: true,
						isLocked: true,
						isDeleted: true,
						createdAt: true,
						updatedAt: true,
					},
				},
			});
		}
		// let updateMany = {
		// 	project: {
		// 		where: {
		// 			id: "2f5876d2-6106-4c85-a5e6-529ed8d7416b",
		// 		},
		// 		data: {
		// 			query: [
		// 				{
		// 					create: "All",
		// 					read: "All",
		// 					update: "All",
		// 					delete: "All",
		// 				},
		// 			],
		// 		},
		// 	},
		// };
		// let updateManyProjects = await services.updateManyProject(updateMany);
		// let updateManykeys = {
		// 	count: 1,
		// };
		// expect(updateManyProjects.toString() === updateManykeys.toString()).toBe(true);
		// let readMany = {
		// 	project: {},
		// };
		// projects = await services.readManyProject(readMany);

		// for (let project of projects) {
		// 	expect(Object.keys(project).toString() === keys.toString()).toBe(true);
		// }
		projects = await services.deleteManyProject(deleteMany);
		for (let project of projects) {
			expect(Object.keys(project).toString() === keys.toString()).toBe(true);
		}
	}, 60000);
});

describe("ProjectType", () => {
	test("CRUD ProjectType", async () => {
		let createProjectType = await services.createOneProjectType({
			projectType: {
				data: {
					name: "BakaProjectType",
					organizationId: "88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24",
				},
				select: {
					id: true,
					name: true,
					createdAt: true,
				},
			},
		});
		let keys = ["id", "name", "createdAt"];
		expect(Object.keys(createProjectType).toString() === keys.toString()).toBe(true);
		// let updateProjectType = await services.updateOneProjectType({
		// 	projectType: {
		// 		where: {
		// 			id: createProjectType.id,
		// 		},
		// 		data: {
		// 			methods: [{ method: "method field" }],
		// 		},
		// 	},
		// });
		// expect(Object.keys(updateProjectType).toString() === keys.toString()).toBe(true);
		// let readProjectType = await services.readOneProjectType({
		// 	projectType: {
		// 		where: {
		// 			id: createProjectType.id,
		// 		},
		// 	},
		// });
		// expect(Object.keys(createProjectType || {}).toString() === keys.toString()).toBe(true);
		let deleteProjectType = await services.deleteOneProjectType({
			projectType: {
				where: {
					id: createProjectType.id,
				},
				select: {
					id: true,
					name: true,
					createdAt: true,
				},
			},
		});
		expect(Object.keys(deleteProjectType).toString() === keys.toString()).toBe(true);
	}, 60000);
	test("CRUD Many ProjectType", async () => {
		let createMany = [
			{
				projectType: {
					data: {
						name: "BakaProjectType1",
						organizationId: "88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24",
					},
					select: {
						id: true,
						name: true,
						createdAt: true,
					},
				},
			},
			{
				projectType: {
					data: {
						name: "BakaProjectType2",
						organizationId: "88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24",
					},
					select: {
						id: true,
						name: true,
						createdAt: true,
					},
				},
			},
			{
				projectType: {
					data: {
						name: "BakaProjectType3",
						organizationId: "88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24",
					},
					select: {
						id: true,
						name: true,
						createdAt: true,
					},
				},
			},
		];
		let deleteMany: any = [];
		let projectTypes = await services.createManyProjectType(createMany);
		let keys = ["id", "name", "createdAt"];
		for (let projectType of projectTypes) {
			expect(Object.keys(projectType).toString() === keys.toString()).toBe(true);
			deleteMany.push({
				projectType: {
					where: {
						id: projectType.id,
					},
					select: {
						id: true,
						name: true,
						createdAt: true,
					},
				},
			});
		}
		// let updateMany = {
		// 	projectType: {
		// 		where: {
		// 			id: "2f5876d2-6106-4c85-a5e6-529ed8d7416b",
		// 		},
		// 		data: {
		// 			query: [
		// 				{
		// 					create: "All",
		// 					read: "All",
		// 					update: "All",
		// 					delete: "All",
		// 				},
		// 			],
		// 		},
		// 	},
		// };
		// let updateManyProjectTypes = await services.updateManyProjectType(updateMany);
		// let updateManykeys = {
		// 	count: 1,
		// };
		// expect(updateManyProjectTypes.toString() === updateManykeys.toString()).toBe(true);
		// let readMany = {
		// 	projectType: {},
		// };
		// projectTypes = await services.readManyProjectType(readMany);

		// for (let projectType of projectTypes) {
		// 	expect(Object.keys(projectType).toString() === keys.toString()).toBe(true);
		// }
		projectTypes = await services.deleteManyProjectType(deleteMany);
		for (let projectType of projectTypes) {
			expect(Object.keys(projectType).toString() === keys.toString()).toBe(true);
		}
	}, 60000);
});

describe("OperatingUnit", () => {
	test("CRUD OperatingUnit", async () => {
		let createOperatingUnit = await services.createOneOperatingUnit({
			operatingUnit: {
				data: {
					name: "BakaOperatingUnit",
					projectId: "bb48c787-f860-4d07-b9e3-394252cd0b7a",
				},
				select: {
					id: true,
					name: true,
					assets: true,
					isDeleted: true,
					createdAt: true,
				},
			},
		});
		let keys = ["operatingUnitId", "name", "assets", "isDeleted", "createdAt"];

		expect(Object.keys(createOperatingUnit).toString() === keys.toString()).toBe(true);
		// let updateOperatingUnit = await services.updateOneOperatingUnit({
		// 	operatingUnit: {
		// 		where: {
		// 			id: createOperatingUnit.id,
		// 		},
		// 		data: {
		// 			methods: [{ method: "method field" }],
		// 		},
		// 	},
		// });
		// expect(Object.keys(updateOperatingUnit).toString() === keys.toString()).toBe(true);
		// let readOperatingUnit = await services.readOneOperatingUnit({
		// 	operatingUnit: {
		// 		where: {
		// 			id: createOperatingUnit.id,
		// 		},
		// 	},
		// });
		// expect(Object.keys(createOperatingUnit || {}).toString() === keys.toString()).toBe(true);
		let deleteOperatingUnit = await services.deleteOneOperatingUnit({
			operatingUnit: {
				where: {
					name_projectId: {
						name: createOperatingUnit.name,
						projectId: createOperatingUnit.projectId,
					},
				},
				select: {
					id: true,
					name: true,
					assets: true,
					isDeleted: true,
					createdAt: true,
				},
			},
		});
		expect(Object.keys(deleteOperatingUnit).toString() === keys.toString()).toBe(true);
	}, 60000);
	test("CRUD Many OperatingUnit", async () => {
		let createMany = [
			{
				operatingUnit: {
					data: {
						name: "BakaOperatingUnit1",
						projectId: "bb48c787-f860-4d07-b9e3-394252cd0b7a",
					},
					select: {
						id: true,
						name: true,
						assets: true,
						isDeleted: true,
						createdAt: true,
					},
				},
			},
			{
				operatingUnit: {
					data: {
						name: "BakaOperatingUnit2",
						projectId: "bb48c787-f860-4d07-b9e3-394252cd0b7a",
					},
					select: {
						id: true,
						name: true,
						assets: true,
						isDeleted: true,
						createdAt: true,
					},
				},
			},
			{
				operatingUnit: {
					data: {
						name: "BakaOperatingUnit3",
						projectId: "bb48c787-f860-4d07-b9e3-394252cd0b7a",
					},
					select: {
						id: true,
						name: true,
						assets: true,
						isDeleted: true,
						createdAt: true,
					},
				},
			},
		];
		let deleteMany: any = [];
		let operatingUnits = await services.createManyOperatingUnit(createMany);
		let keys = ["operatingUnitId", "name", "assets", "isDeleted", "createdAt"];

		for (let operatingUnit of operatingUnits) {
			expect(Object.keys(operatingUnit).toString() === keys.toString()).toBe(true);
			deleteMany.push({
				operatingUnit: {
					where: {
						name_projectId: {
							name: operatingUnit.name,
							projectId: operatingUnit.projectId,
						},
					},
					select: {
						operatingUnitId: true,
						name: true,
						assets: true,
						isDeleted: true,
						createdAt: true,
					},
				},
			});
		}
		// let updateMany = {
		// 	operatingUnit: {
		// 		where: {
		// 			id: "2f5876d2-6106-4c85-a5e6-529ed8d7416b",
		// 		},
		// 		data: {
		// 			query: [
		// 				{
		// 					create: "All",
		// 					read: "All",
		// 					update: "All",
		// 					delete: "All",
		// 				},
		// 			],
		// 		},
		// 	},
		// };
		// let updateManyOperatingUnits = await services.updateManyOperatingUnit(updateMany);
		// let updateManykeys = {
		// 	count: 1,
		// };
		// expect(updateManyOperatingUnits.toString() === updateManykeys.toString()).toBe(true);
		// let readMany = {
		// 	operatingUnit: {},
		// };
		// operatingUnits = await services.readManyOperatingUnit(readMany);

		// for (let operatingUnit of operatingUnits) {
		// 	expect(Object.keys(operatingUnit).toString() === keys.toString()).toBe(true);
		// }
		operatingUnits = await services.deleteManyOperatingUnit(deleteMany);
		for (let operatingUnit of operatingUnits) {
			expect(Object.keys(operatingUnit).toString() === keys.toString()).toBe(true);
		}
	}, 60000);
});

describe("OperatingUnitType", () => {
	test("CRUD OperatingUnitType", async () => {
		let createOperatingUnitType = await services.createOneOperatingUnitType({
			operatingUnitType: {
				data: {
					name: "BakaOperatingUnit",
					projectId: "bb48c787-f860-4d07-b9e3-394252cd0b7a",
				},
				select: {
					id: true,
					name: true,
					createdAt: true,
				},
			},
		});
		let keys = ["id", "name", "createdAt"];
		expect(Object.keys(createOperatingUnitType).toString() === keys.toString()).toBe(true);
		// let updateOperatingUnitType = await services.updateOneOperatingUnitType({
		// 	operatingUnitType: {
		// 		where: {
		// 			id: createOperatingUnitType.id,
		// 		},
		// 		data: {
		// 			methods: [{ method: "method field" }],
		// 		},
		// 	},
		// });
		// expect(Object.keys(updateOperatingUnitType).toString() === keys.toString()).toBe(true);
		// let readOperatingUnitType = await services.readOneOperatingUnitType({
		// 	operatingUnitType: {
		// 		where: {
		// 			id: createOperatingUnitType.id,
		// 		},
		// 	},
		// });
		// expect(Object.keys(createOperatingUnitType || {}).toString() === keys.toString()).toBe(true);
		let deleteOperatingUnitType = await services.deleteOneOperatingUnitType({
			operatingUnitType: {
				where: {
					id: createOperatingUnitType.id,
				},
				select: {
					id: true,
					name: true,
					createdAt: true,
				},
			},
		});
		expect(Object.keys(deleteOperatingUnitType).toString() === keys.toString()).toBe(true);
	}, 60000);
	test("CRUD Many OperatingUnitType", async () => {
		let createMany = [
			{
				operatingUnitType: {
					data: {
						name: "BakaOperatingUnit1",
						projectId: "bb48c787-f860-4d07-b9e3-394252cd0b7a",
					},
					select: {
						id: true,
						name: true,
						createdAt: true,
					},
				},
			},
			{
				operatingUnitType: {
					data: {
						name: "BakaOperatingUnit2",
						projectId: "bb48c787-f860-4d07-b9e3-394252cd0b7a",
					},
					select: {
						id: true,
						name: true,
						createdAt: true,
					},
				},
			},
			{
				operatingUnitType: {
					data: {
						name: "BakaOperatingUnit3",
						projectId: "bb48c787-f860-4d07-b9e3-394252cd0b7a",
					},
					select: {
						id: true,
						name: true,
						createdAt: true,
					},
				},
			},
		];
		let deleteMany: any = [];
		let operatingUnitTypes = await services.createManyOperatingUnitType(createMany);
		let keys = ["id", "name", "createdAt"];
		for (let operatingUnitType of operatingUnitTypes) {
			expect(Object.keys(operatingUnitType).toString() === keys.toString()).toBe(true);
			deleteMany.push({
				operatingUnitType: {
					where: {
						id: operatingUnitType.id,
					},
					select: {
						id: true,
						name: true,
						createdAt: true,
					},
				},
			});
		}
		// let updateMany = {
		// 	operatingUnitType: {
		// 		where: {
		// 			id: "2f5876d2-6106-4c85-a5e6-529ed8d7416b",
		// 		},
		// 		data: {
		// 			query: [
		// 				{
		// 					create: "All",
		// 					read: "All",
		// 					update: "All",
		// 					delete: "All",
		// 				},
		// 			],
		// 		},
		// 	},
		// };
		// let updateManyOperatingUnitTypes = await services.updateManyOperatingUnitType(updateMany);
		// let updateManykeys = {
		// 	count: 1,
		// };
		// expect(updateManyOperatingUnitTypes.toString() === updateManykeys.toString()).toBe(true);
		// let readMany = {
		// 	operatingUnitType: {},
		// };
		// operatingUnitTypes = await services.readManyOperatingUnitType(readMany);

		// for (let operatingUnitType of operatingUnitTypes) {
		// 	expect(Object.keys(operatingUnitType).toString() === keys.toString()).toBe(true);
		// }
		operatingUnitTypes = await services.deleteManyOperatingUnitType(deleteMany);
		for (let operatingUnitType of operatingUnitTypes) {
			expect(Object.keys(operatingUnitType).toString() === keys.toString()).toBe(true);
		}
	}, 60000);
});

describe("Segment", () => {
	test("CRUD Segment", async () => {
		let createSegment = await services.createOneSegment({
			segment: {
				data: {
					name: "BakaSegment",
					operatingUnitId: "871cc820-6093-4959-868d-92903c465b93",
					projectId: "bb48c787-f860-4d07-b9e3-394252cd0b7a",
				},
			},
			select: {
				id: true,
				name: true,
				operatingUnitId: true,
				projectId: true,
				createdAt: true,
			},
		});
		let keys = ["segmentId", "name", "operatingUnitId", "projectId", "createdAt"];
		expect(Object.keys(createSegment).toString() === keys.toString()).toBe(true);
		// let updateSegment = await services.updateOneSegment({
		// 	segment: {
		// 		where: {
		// 			id: createSegment.id,
		// 		},
		// 		data: {
		// 			methods: [{ method: "method field" }],
		// 		},
		// 	},
		// });
		// expect(Object.keys(updateSegment).toString() === keys.toString()).toBe(true);
		// let readSegment = await services.readOneSegment({
		// 	segment: {
		// 		where: {
		// 			id: createSegment.id,
		// 		},
		// 	},
		// });
		// expect(Object.keys(createSegment || {}).toString() === keys.toString()).toBe(true);
		let deleteSegment = await services.deleteOneSegment({
			segment: {
				where: {
					id: createSegment.id,
				},
				select: {
					id: true,
					name: true,
					operatingUnitId: true,
					projectId: true,
					createdAt: true,
				},
			},
		});
		expect(Object.keys(deleteSegment).toString() === keys.toString()).toBe(true);
	}, 60000);
	test("CRUD Many Segment", async () => {
		let createMany = [
			{
				segment: {
					data: {
						name: "BakaSegment1",
						operatingUnitId: "871cc820-6093-4959-868d-92903c465b93",
						projectId: "bb48c787-f860-4d07-b9e3-394252cd0b7a",
					},
					select: {
						id: true,
						name: true,
						operatingUnitId: true,
						projectId: true,
						createdAt: true,
					},
				},
			},
			{
				segment: {
					data: {
						name: "BakaSegment2",
						operatingUnitId: "871cc820-6093-4959-868d-92903c465b93",
						projectId: "bb48c787-f860-4d07-b9e3-394252cd0b7a",
					},
					select: {
						id: true,
						name: true,
						operatingUnitId: true,
						projectId: true,
						createdAt: true,
					},
				},
			},
			{
				segment: {
					data: {
						name: "BakaSegment3",
						operatingUnitId: "871cc820-6093-4959-868d-92903c465b93",
						projectId: "bb48c787-f860-4d07-b9e3-394252cd0b7a",
					},
					select: {
						id: true,
						name: true,
						operatingUnitId: true,
						projectId: true,
						createdAt: true,
					},
				},
			},
		];
		let deleteMany: any = [];
		let segments = await services.createManySegment(createMany);
		let keys = ["segmentId", "name", "operatingUnitId", "projectId", "createdAt"];
		for (let segment of segments) {
			expect(Object.keys(segment).toString() === keys.toString()).toBe(true);
			deleteMany.push({
				segment: {
					where: {
						id: segment.id,
					},
					select: {
						id: true,
						name: true,
						operatingUnitId: true,
						projectId: true,
						createdAt: true,
					},
				},
			});
		}
		// let updateMany = {
		// 	segment: {
		// 		where: {
		// 			id: "2f5876d2-6106-4c85-a5e6-529ed8d7416b",
		// 		},
		// 		data: {
		// 			query: [
		// 				{
		// 					create: "All",
		// 					read: "All",
		// 					update: "All",
		// 					delete: "All",
		// 				},
		// 			],
		// 		},
		// 	},
		// };
		// let updateManySegments = await services.updateManySegment(updateMany);
		// let updateManykeys = {
		// 	count: 1,
		// };
		// expect(updateManySegments.toString() === updateManykeys.toString()).toBe(true);
		// let readMany = {
		// 	segment: {},
		// };
		// segments = await services.readManySegment(readMany);

		// for (let segment of segments) {
		// 	expect(Object.keys(segment).toString() === keys.toString()).toBe(true);
		// }
		segments = await services.deleteManySegment(deleteMany);
		for (let segment of segments) {
			expect(Object.keys(segment).toString() === keys.toString()).toBe(true);
		}
	}, 60000);
});

describe("Document", () => {
	test("CRUD Document", async () => {
		let createDocument = await services.createOneDocument({
			document: {
				data: {
					name: "BakaDocument",
					url: "https://bakayaro.wavefuel.com",
				},
				select: {
					id: true,
					name: true,
					type: true,
					url: true,
					createdAt: true,
				},
			},
		});
		let keys = ["id", "name", "type", "url", "createdAt"];
		expect(Object.keys(createDocument).toString() === keys.toString()).toBe(true);
		// let updateDocument = await services.updateOneDocument({
		// 	document: {
		// 		where: {
		// 			id: createDocument.id,
		// 		},
		// 		data: {
		// 			methods: [{ method: "method field" }],
		// 		},
		// 	},
		// });
		// expect(Object.keys(updateDocument).toString() === keys.toString()).toBe(true);
		// let readDocument = await services.readOneDocument({
		// 	document: {
		// 		where: {
		// 			id: createDocument.id,
		// 		},
		// 	},
		// });
		// expect(Object.keys(createDocument || {}).toString() === keys.toString()).toBe(true);
		let deleteDocument = await services.deleteOneDocument({
			document: {
				where: {
					id: createDocument.id,
				},
				select: {
					id: true,
					name: true,
					type: true,
					url: true,
					createdAt: true,
				},
			},
		});
		expect(Object.keys(deleteDocument).toString() === keys.toString()).toBe(true);
	}, 60000);
	test("CRUD Many Document", async () => {
		let createMany = [
			{
				document: {
					data: {
						name: "BakaDocument1",
						url: "https://bakayaro.wavefuel.com",
					},
					select: {
						id: true,
						name: true,
						type: true,
						url: true,
						createdAt: true,
					},
				},
			},
			{
				document: {
					data: {
						name: "BakaDocument2",
						url: "https://bakayaro.wavefuel.com",
					},
					select: {
						id: true,
						name: true,
						type: true,
						url: true,
						createdAt: true,
					},
				},
			},
			{
				document: {
					data: {
						name: "BakaDocument3",
						url: "https://bakayaro.wavefuel.com",
					},
					select: {
						id: true,
						name: true,
						type: true,
						url: true,
						createdAt: true,
					},
				},
			},
		];
		let deleteMany: any = [];
		let documents = await services.createManyDocument(createMany);
		let keys = ["id", "name", "type", "url", "createdAt"];
		for (let document of documents) {
			expect(Object.keys(document).toString() === keys.toString()).toBe(true);
			deleteMany.push({
				document: {
					where: {
						id: document.id,
					},
					select: {
						id: true,
						name: true,
						type: true,
						url: true,
						createdAt: true,
					},
				},
			});
		}
		// let updateMany = {
		// 	document: {
		// 		where: {
		// 			id: "2f5876d2-6106-4c85-a5e6-529ed8d7416b",
		// 		},
		// 		data: {
		// 			query: [
		// 				{
		// 					create: "All",
		// 					read: "All",
		// 					update: "All",
		// 					delete: "All",
		// 				},
		// 			],
		// 		},
		// 	},
		// };
		// let updateManyDocuments = await services.updateManyDocument(updateMany);
		// let updateManykeys = {
		// 	count: 1,
		// };
		// expect(updateManyDocuments.toString() === updateManykeys.toString()).toBe(true);
		// let readMany = {
		// 	document: {},
		// };
		// documents = await services.readManyDocument(readMany);

		// for (let document of documents) {
		// 	expect(Object.keys(document).toString() === keys.toString()).toBe(true);
		// }
		documents = await services.deleteManyDocument(deleteMany);
		for (let document of documents) {
			expect(Object.keys(document).toString() === keys.toString()).toBe(true);
		}
	}, 60000);
});

describe("Vendor", () => {
	test("CRUD Vendor", async () => {
		let createVendor = await services.createOneVendor({
			vendor: {
				data: {
					name: "BakaVendor",
					organizationId: "88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24",
				},
				select: {
					id: true,
					name: true,
					industry: true,
					createdAt: true,
				},
			},
		});
		let keys = ["id", "name", "industry", "createdAt"];
		expect(Object.keys(createVendor).toString() === keys.toString()).toBe(true);
		// let updateVendor = await services.updateOneVendor({
		// 	vendor: {
		// 		where: {
		// 			id: createVendor.id,
		// 		},
		// 		data: {
		// 			methods: [{ method: "method field" }],
		// 		},
		// 	},
		// });
		// expect(Object.keys(updateVendor).toString() === keys.toString()).toBe(true);
		// let readVendor = await services.readOneVendor({
		// 	vendor: {
		// 		where: {
		// 			id: createVendor.id,
		// 		},
		// 	},
		// });
		// expect(Object.keys(createVendor || {}).toString() === keys.toString()).toBe(true);
		let deleteVendor = await services.deleteOneVendor({
			vendor: {
				where: {
					id: createVendor.id,
				},
				select: {
					id: true,
					name: true,
					industry: true,
					createdAt: true,
				},
			},
		});
		expect(Object.keys(deleteVendor).toString() === keys.toString()).toBe(true);
	}, 60000);
	test("CRUD Many Vendor", async () => {
		let createMany = [
			{
				vendor: {
					data: {
						name: "BakaVendor1",
						organizationId: "88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24",
					},
					select: {
						id: true,
						name: true,
						industry: true,
						createdAt: true,
					},
				},
			},
			{
				vendor: {
					data: {
						name: "BakaVendor2",
						organizationId: "88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24",
					},
					select: {
						id: true,
						name: true,
						industry: true,
						createdAt: true,
					},
				},
			},
			{
				vendor: {
					data: {
						name: "BakaVendor3",
						organizationId: "88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24",
					},
					select: {
						id: true,
						name: true,
						industry: true,
						createdAt: true,
					},
				},
			},
		];
		let deleteMany: any = [];
		let vendors = await services.createManyVendor(createMany);
		let keys = ["id", "name", "industry", "createdAt"];
		for (let vendor of vendors) {
			expect(Object.keys(vendor).toString() === keys.toString()).toBe(true);
			deleteMany.push({
				vendor: {
					where: {
						id: vendor.id,
					},
					select: {
						id: true,
						name: true,
						industry: true,
						createdAt: true,
					},
				},
			});
		}
		// let updateMany = {
		// 	vendor: {
		// 		where: {
		// 			id: "2f5876d2-6106-4c85-a5e6-529ed8d7416b",
		// 		},
		// 		data: {
		// 			query: [
		// 				{
		// 					create: "All",
		// 					read: "All",
		// 					update: "All",
		// 					delete: "All",
		// 				},
		// 			],
		// 		},
		// 	},
		// };
		// let updateManyVendors = await services.updateManyVendor(updateMany);
		// let updateManykeys = {
		// 	count: 1,
		// };
		// expect(updateManyVendors.toString() === updateManykeys.toString()).toBe(true);
		// let readMany = {
		// 	vendor: {},
		// };
		// vendors = await services.readManyVendor(readMany);

		// for (let vendor of vendors) {
		// 	expect(Object.keys(vendor).toString() === keys.toString()).toBe(true);
		// }
		vendors = await services.deleteManyVendor(deleteMany);
		for (let vendor of vendors) {
			expect(Object.keys(vendor).toString() === keys.toString()).toBe(true);
		}
	}, 60000);
});

describe("VendorType", () => {
	test("CRUD VendorType", async () => {
		let createVendorType = await services.createOneVendorType({
			vendorType: {
				data: {
					name: "BakaVendorType",
					organizationId: "88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24",
				},
				select: {
					id: true,
					name: true,
					createdAt: true,
				},
			},
		});
		let keys = ["id", "name", "createdAt"];
		expect(Object.keys(createVendorType).toString() === keys.toString()).toBe(true);
		// let updateVendorType = await services.updateOneVendorType({
		// 	vendorType: {
		// 		where: {
		// 			id: createVendorType.id,
		// 		},
		// 		data: {
		// 			methods: [{ method: "method field" }],
		// 		},
		// 	},
		// });
		// expect(Object.keys(updateVendorType).toString() === keys.toString()).toBe(true);
		// let readVendorType = await services.readOneVendorType({
		// 	vendorType: {
		// 		where: {
		// 			id: createVendorType.id,
		// 		},
		// 	},
		// });
		// expect(Object.keys(createVendorType || {}).toString() === keys.toString()).toBe(true);
		let deleteVendorType = await services.deleteOneVendorType({
			vendorType: {
				where: {
					id: createVendorType.id,
				},
				select: {
					id: true,
					name: true,
					createdAt: true,
				},
			},
		});
		expect(Object.keys(deleteVendorType).toString() === keys.toString()).toBe(true);
	}, 60000);
	test("CRUD Many VendorType", async () => {
		let createMany = [
			{
				vendorType: {
					data: {
						name: "BakaVendorType1",
						organizationId: "88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24",
					},
					select: {
						id: true,
						name: true,
						createdAt: true,
					},
				},
			},
			{
				vendorType: {
					data: {
						name: "BakaVendorType2",
						organizationId: "88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24",
					},
					select: {
						id: true,
						name: true,
						createdAt: true,
					},
				},
			},
			{
				vendorType: {
					data: {
						name: "BakaVendorType3",
						organizationId: "88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24",
					},
					select: {
						id: true,
						name: true,
						createdAt: true,
					},
				},
			},
		];
		let deleteMany: any = [];
		let vendorTypes = await services.createManyVendorType(createMany);
		let keys = ["id", "name", "createdAt"];
		for (let vendorType of vendorTypes) {
			expect(Object.keys(vendorType).toString() === keys.toString()).toBe(true);
			deleteMany.push({
				vendorType: {
					where: {
						id: vendorType.id,
					},
					select: {
						id: true,
						name: true,
						createdAt: true,
					},
				},
			});
		}
		// let updateMany = {
		// 	vendorType: {
		// 		where: {
		// 			id: "2f5876d2-6106-4c85-a5e6-529ed8d7416b",
		// 		},
		// 		data: {
		// 			query: [
		// 				{
		// 					create: "All",
		// 					read: "All",
		// 					update: "All",
		// 					delete: "All",
		// 				},
		// 			],
		// 		},
		// 	},
		// };
		// let updateManyVendorTypes = await services.updateManyVendorType(updateMany);
		// let updateManykeys = {
		// 	count: 1,
		// };
		// expect(updateManyVendorTypes.toString() === updateManykeys.toString()).toBe(true);
		// let readMany = {
		// 	vendorType: {},
		// };
		// vendorTypes = await services.readManyVendorType(readMany);

		// for (let vendorType of vendorTypes) {
		// 	expect(Object.keys(vendorType).toString() === keys.toString()).toBe(true);
		// }
		vendorTypes = await services.deleteManyVendorType(deleteMany);
		for (let vendorType of vendorTypes) {
			expect(Object.keys(vendorType).toString() === keys.toString()).toBe(true);
		}
	}, 60000);
});

describe("Action", () => {
	test("CRUD Action", async () => {
		let createAction = await services.createOneAction({
			action: {
				data: {},
				select: {
					id: true,
					createdAt: true,
				},
			},
		});
		let keys = ["id", "createdAt"];
		expect(Object.keys(createAction).toString() === keys.toString()).toBe(true);
		// let updateAction = await services.updateOneAction({
		// 	action: {
		// 		where: {
		// 			id: createAction.id,
		// 		},
		// 		data: {
		// 			methods: [{ method: "method field" }],
		// 		},
		// 	},
		// });
		// expect(Object.keys(updateAction).toString() === keys.toString()).toBe(true);
		// let readAction = await services.readOneAction({
		// 	action: {
		// 		where: {
		// 			id: createAction.id,
		// 		},
		// 	},
		// });
		// expect(Object.keys(createAction || {}).toString() === keys.toString()).toBe(true);
		let deleteAction = await services.deleteOneAction({
			action: {
				where: {
					id: createAction.id,
				},
				select: {
					id: true,
					createdAt: true,
				},
			},
		});
		expect(Object.keys(deleteAction).toString() === keys.toString()).toBe(true);
	}, 60000);
	test("CRUD Many Action", async () => {
		let createMany = [
			{
				action: {
					data: {},
					select: {
						id: true,
						createdAt: true,
					},
				},
			},
			{
				action: {
					data: {},
					select: {
						id: true,
						createdAt: true,
					},
				},
			},
			{
				action: {
					data: {},
					select: {
						id: true,
						createdAt: true,
					},
				},
			},
		];
		let deleteMany: any = [];
		let actions = await services.createManyAction(createMany);
		let keys = ["id", "createdAt"];
		for (let action of actions) {
			expect(Object.keys(action).toString() === keys.toString()).toBe(true);
			deleteMany.push({
				action: {
					where: {
						id: action.id,
					},
					select: {
						id: true,
						createdAt: true,
					},
				},
			});
		}
		// let updateMany = {
		// 	action: {
		// 		where: {
		// 			id: "2f5876d2-6106-4c85-a5e6-529ed8d7416b",
		// 		},
		// 		data: {
		// 			query: [
		// 				{
		// 					create: "All",
		// 					read: "All",
		// 					update: "All",
		// 					delete: "All",
		// 				},
		// 			],
		// 		},
		// 	},
		// };
		// let updateManyActions = await services.updateManyAction(updateMany);
		// let updateManykeys = {
		// 	count: 1,
		// };
		// expect(updateManyActions.toString() === updateManykeys.toString()).toBe(true);
		// let readMany = {
		// 	action: {},
		// };
		// actions = await services.readManyAction(readMany);

		// for (let action of actions) {
		// 	expect(Object.keys(action).toString() === keys.toString()).toBe(true);
		// }
		actions = await services.deleteManyAction(deleteMany);
		for (let action of actions) {
			expect(Object.keys(action).toString() === keys.toString()).toBe(true);
		}
	}, 60000);
});

// describe("Transaction", () => {
// 	test("CRUD Transaction", async () => {
// 		let createTransaction = await services.createOneTransaction({
// 			transaction: {
// 				data: {
// 					topic: "",
// 					messagingPolicyId: "",
// 				},
// 			},
// 		});
// 		let keys = ["id", "topic", "QOS", "payload", "actionId", "createdAt"];
// 		expect(Object.keys(createTransaction).toString() === keys.toString()).toBe(true);
// 		// let updateTransaction = await services.updateOneTransaction({
// 		// 	transaction: {
// 		// 		where: {
// 		// 			id: createTransaction.id,
// 		// 		},
// 		// 		data: {
// 		// 			methods: [{ method: "method field" }],
// 		// 		},
// 		// 	},
// 		// });
// 		// expect(Object.keys(updateTransaction).toString() === keys.toString()).toBe(true);
// 		// let readTransaction = await services.readOneTransaction({
// 		// 	transaction: {
// 		// 		where: {
// 		// 			id: createTransaction.id,
// 		// 		},
// 		// 	},
// 		// });
// 		// expect(Object.keys(createTransaction || {}).toString() === keys.toString()).toBe(true);
// 		let deleteTransaction = await services.deleteOneTransaction({
// 			transaction: {
// 				where: {
// 					id: createTransaction.id,
// 				},
// 				select: {
// 					id: true,
// 					topic: true,
// 					QOS: true,
// 					payload: true,
// 					actionId: true,
// 					createdAt: true,
// 				},
// 			},
// 		});
// 		expect(Object.keys(deleteTransaction).toString() === keys.toString()).toBe(true);
// 	}, 60000);
// 	test("CRUD Many Transaction", async () => {
// 		let createMany = [
// 			{
// 				transaction: {
// 					data: {},
// 				},
// 			},
// 			{
// 				transaction: {
// 					data: {},
// 				},
// 			},
// 			{
// 				transaction: {
// 					data: {},
// 				},
// 			},
// 		];
// 		let deleteMany: any = [];
// 		let transactions = await services.createManyTransaction(createMany);
// 		let keys = ["id", "topic", "QOS", "payload", "actionId", "createdAt"];
// 		for (let transaction of transactions) {
// 			expect(Object.keys(transaction).toString() === keys.toString()).toBe(true);
// 			deleteMany.push({
// 				transaction: {
// 					where: {
// 						id: transaction.id,
// 					},
// 					select: {
// 						id: true,
// 						topic: true,
// 						QOS: true,
// 						payload: true,
// 						actionId: true,
// 						createdAt: true,
// 					},
// 				},
// 			});
// 		}
// 		// let updateMany = {
// 		// 	transaction: {
// 		// 		where: {
// 		// 			id: "2f5876d2-6106-4c85-a5e6-529ed8d7416b",
// 		// 		},
// 		// 		data: {
// 		// 			query: [
// 		// 				{
// 		// 					create: "All",
// 		// 					read: "All",
// 		// 					update: "All",
// 		// 					delete: "All",
// 		// 				},
// 		// 			],
// 		// 		},
// 		// 	},
// 		// };
// 		// let updateManyTransactions = await services.updateManyTransaction(updateMany);
// 		// let updateManykeys = {
// 		// 	count: 1,
// 		// };
// 		// expect(updateManyTransactions.toString() === updateManykeys.toString()).toBe(true);
// 		// let readMany = {
// 		// 	transaction: {},
// 		// };
// 		// transactions = await services.readManyTransaction(readMany);

// 		// for (let transaction of transactions) {
// 		// 	expect(Object.keys(transaction).toString() === keys.toString()).toBe(true);
// 		// }
// 		transactions = await services.deleteManyTransaction(deleteMany);
// 		for (let transaction of transactions) {
// 			expect(Object.keys(transaction).toString() === keys.toString()).toBe(true);
// 		}
// 	}, 60000);
// });

// describe("Dummy", () => {
// 	test("CRUD Dummy", async () => {
// 		let createDummy = await services.createOneDummy({
// 			dummy: {
// 				data: {},
// 			},
// 		});
// 		let keys = ["id", "routes", "methods", "actions", "params", "query", "expirationDate", "createdAt"];
// 		expect(Object.keys(createDummy).toString() === keys.toString()).toBe(true);
// 		let updateDummy = await services.updateOneDummy({
// 			dummy: {
// 				where: {
// 					id: createDummy.id,
// 				},
// 				data: {
// 					methods: [{ method: "method field" }],
// 				},
// 			},
// 		});
// 		expect(Object.keys(updateDummy).toString() === keys.toString()).toBe(true);
// 		let readDummy = await services.readOneDummy({
// 			dummy: {
// 				where: {
// 					id: createDummy.id,
// 				},
// 			},
// 		});
// 		expect(Object.keys(createDummy || {}).toString() === keys.toString()).toBe(true);
// 		let deleteDummy = await services.deleteOneDummy({
// 			dummy: {
// 				where: {
// 					id: createDummy.id,
// 				},
// 				select: {
// 					id: true,
// 					routes: true,
// 					methods: true,
// 					actions: true,
// 					params: true,
// 					query: true,
// 					expirationDate: true,
// 					createdAt: true,
// 					updatedAt: true,
// 				},
// 			},
// 		});
// 		expect(Object.keys(deleteDummy).toString() === keys.toString()).toBe(true);
// 	}, 60000);
// 	test("CRUD Many Dummy", async () => {
// 		let createMany = [
// 			{
// 				dummy: {
// 					data: {},
// 				},
// 			},
// 			{
// 				dummy: {
// 					data: {},
// 				},
// 			},
// 			{
// 				dummy: {
// 					data: {},
// 				},
// 			},
// 		];
// 		let deleteMany: any = [];
// 		let dummys = await services.createManyDummy(createMany);
// 		let keys = ["id", "routes", "methods", "actions", "params", "query", "expirationDate", "createdAt"];
// 		for (let dummy of dummys) {
// 			expect(Object.keys(dummy).toString() === keys.toString()).toBe(true);
// 			deleteMany.push({
// 				dummy: {
// 					where: {
// 						id: dummy.id,
// 					},
// 					select: {
// 						id: true,
// 						routes: true,
// 						methods: true,
// 						actions: true,
// 						params: true,
// 						query: true,
// 						expirationDate: true,
// 						createdAt: true,
// 						updatedAt: true,
// 					},
// 				},
// 			});
// 		}
// 		let updateMany = {
// 			dummy: {
// 				where: {
// 					id: "2f5876d2-6106-4c85-a5e6-529ed8d7416b",
// 				},
// 				data: {
// 					query: [
// 						{
// 							create: "All",
// 							read: "All",
// 							update: "All",
// 							delete: "All",
// 						},
// 					],
// 				},
// 			},
// 		};
// 		let updateManyDummys = await services.updateManyDummy(updateMany);
// 		let updateManykeys = {
// 			count: 1,
// 		};
// 		expect(updateManyDummys.toString() === updateManykeys.toString()).toBe(true);
// 		let readMany = {
// 			dummy: {},
// 		};
// 		dummys = await services.readManyDummy(readMany);

// 		for (let dummy of dummys) {
// 			expect(Object.keys(dummy).toString() === keys.toString()).toBe(true);
// 		}
// 		dummys = await services.deleteManyDummy(deleteMany);
// 		for (let dummy of dummys) {
// 			expect(Object.keys(dummy).toString() === keys.toString()).toBe(true);
// 		}
// 	}, 60000);
// });
