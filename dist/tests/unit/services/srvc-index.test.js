"use strict";
// import * as services from "../../../src/data/services/index"
// import { Prisma } from "../../../src/data/prisma/generated/postgresClient"
// describe("AccessContext", () => {
//     test("CRUD AccessContext", async () => {
//         let createAccessContext = await services.createOneAccessContext({
//             accessContext: {
//                 data: {
//                     methods: [{ method: "*" }],
//                 },
//             },
//         })
//         expect(createAccessContext.methods).toStrictEqual([{ method: "*" }])
//         let updateAccessContext = await services.updateOneAccessContext({
//             accessContext: {
//                 where: {
//                     id: createAccessContext.id,
//                 },
//                 data: {
//                     methods: [{ method: "method field" }],
//                 },
//             },
//         })
//         expect(updateAccessContext.methods).toStrictEqual([
//             { method: "method field" },
//         ])
//         let readAccessContext = await services.readOneAccessContext({
//             accessContext: {
//                 where: {
//                     id: createAccessContext.id,
//                 },
//             },
//         })
//         expect(readAccessContext?.methods).toStrictEqual([
//             { method: "method field" },
//         ])
//         let deleteAccessContext = await services.deleteOneAccessContext({
//             accessContext: {
//                 where: {
//                     id: createAccessContext.id,
//                 },
//                 select: {
//                     id: true,
//                     routes: true,
//                     methods: true,
//                     actions: true,
//                     params: true,
//                     query: true,
//                     expirationDate: true,
//                     createdAt: true,
//                     updatedAt: true,
//                 },
//             },
//         })
//         expect(deleteAccessContext.methods).toStrictEqual([
//             { method: "method field" },
//         ])
//     }, 60000)
//     test("CRUD Many AccessContext", async () => {
//         let createMany = [
//             {
//                 accessContext: {
//                     data: {
//                         methods: [{ method: "*" }],
//                     },
//                 },
//             },
//             {
//                 accessContext: {
//                     data: {
//                         methods: [{ method: "*" }],
//                     },
//                 },
//             },
//             {
//                 accessContext: {
//                     data: {
//                         methods: [{ method: "*" }],
//                     },
//                 },
//             },
//         ]
//         let deleteMany: any = []
//         let accessContexts = await services.createManyAccessContext(createMany)
//         expect(accessContexts.length > 0).toBe(true)
//         for (let accessContext of accessContexts) {
//             expect(accessContext.methods).toStrictEqual([{ method: "*" }])
//             deleteMany.push({
//                 accessContext: {
//                     where: {
//                         id: accessContext.id,
//                     },
//                     select: {
//                         id: true,
//                         routes: true,
//                         methods: true,
//                         actions: true,
//                         params: true,
//                         query: true,
//                         expirationDate: true,
//                         createdAt: true,
//                         updatedAt: true,
//                     },
//                 },
//             })
//         }
//         let updateMany = {
//             accessContext: {
//                 where: {
//                     id: deleteMany[0].id,
//                 },
//                 data: {
//                     methods: [
//                         {
//                             method: "method field",
//                         },
//                     ],
//                 },
//             },
//         }
//         let updateManyAccessContexts = await services.updateManyAccessContext(
//             updateMany
//         )
//         let updateManykeys = {
//             count: 1,
//         }
//         expect(
//             updateManyAccessContexts.toString() === updateManykeys.toString()
//         ).toBe(true)
//         let readMany = {
//             accessContext: {},
//         }
//         accessContexts = await services.readManyAccessContext(readMany)
//         expect(accessContexts.length > 0).toBe(true)
//         for (let accessContext of accessContexts) {
//             expect(accessContext.methods).toStrictEqual([
//                 { method: "method field" },
//             ])
//         }
//         accessContexts = await services.deleteManyAccessContext(deleteMany)
//         expect(accessContexts.length > 0).toBe(true)
//         for (let accessContext of accessContexts) {
//             expect(accessContext.methods).toStrictEqual([
//                 { method: "method field" },
//             ])
//         }
//     }, 60000)
// })
// describe("Role", () => {
//     test("CRUD Role", async () => {
// 		let organization = await services.readManyOrganization({organization:{}})
//         let createRole = await services.createOneRole({
//             role: {
//                 data: {
//                     name: "Hello World",
//                     organizationId: organization[0].id,
//                     accessContextId: "",
//                 },
//             },
//             accessContext: {
//                 data: {},
//             },
//         })
//         expect(createRole.name).toBe("Hello World")
//         expect(createRole.organizationId).toBe(
//             organization[0].id
//         )
//         let updateRole = await services.updateOneRole({
//             role: {
//                 where: {
//                     id: createRole.id,
//                 },
//                 data: {
//                     name: "Bye World",
//                 },
//             },
//         })
//         expect(updateRole.name).toBe("Bye World")
//         expect(updateRole.organizationId).toBe(
//             organization[0].id
//         )
//         let readRole = await services.readOneRole({
//             role: {
//                 where: {
//                     id: createRole.id,
//                 },
//             },
//         })
//         expect(readRole?.name).toBe("Bye World")
//         expect(readRole?.organizationId).toBe(
//             organization[0].id
//         )
//         let deleteRole = await services.deleteOneRole({
//             role: {
//                 where: {
//                     id: createRole.id,
//                 },
//                 select: {
//                     id: true,
//                     name: true,
//                     createdAt: true,
//                     updatedAt: true,
//                     AccessContext: true,
//                     PSMApplicationRoleContexts: true,
//                     LHTApplicationRoleContexts: true,
//                     HLOApplicationRoleContexts: true,
//                     FUSApplicationRoleContexts: true,
//                     Organization: true,
//                 },
//             },
//         })
//         expect(deleteRole.name).toBe("Bye World")
//     }, 60000)
//     test("CRUD Many Role", async () => {
// 		let organization = await services.readManyOrganization({organization:{}})
//         let createMany = [
//             {
//                 role: {
//                     data: {
//                         name: "Hello World 1",
//                         organizationId: organization[0].id,
//                         accessContextId: "",
//                     },
//                 },
//                 accessContext: {
//                     data: {},
//                 },
//             },
//             {
//                 role: {
//                     data: {
//                         name: "Hello World 2",
//                         organizationId: organization[0].id,
//                         accessContextId: "",
//                     },
//                 },
//                 accessContext: {
//                     data: {},
//                 },
//             },
//             {
//                 role: {
//                     data: {
//                         name: "Hello World 3",
//                         organizationId: organization[0].id,
//                         accessContextId: "",
//                     },
//                 },
//                 accessContext: {
//                     data: {},
//                 },
//             },
//         ]
//         let deleteMany: any = []
//         let roles = await services.createManyRole(createMany)
//         expect(roles.length > 0).toBe(true)
//         let i = 0
//         for (let role of roles) {
//             i += 1
//             expect(role.name).toBe("Hello World " + i)
//             expect(role.organizationId).toBe(
//                 organization[0].id
//             )
//             deleteMany.push({
//                 role: {
//                     where: {
//                         id: role.id,
//                     },
//                     select: {
//                         id: true,
//                         name: true,
//                         createdAt: true,
//                         updatedAt: true,
//                         AccessContext: true,
//                         PSMApplicationRoleContext: true,
//                         LHTApplicationRoleContext: true,
//                         HLOApplicationRoleContext: true,
//                         FUSApplicationRoleContext: true,
//                         Organization: true,
//                     },
//                 },
//             })
//         }
//         let updateManyRoles = await services.updateManyRole({
//             role: {
//                 where: {
//                     name: "Hello World 1",
//                 },
//                 data: {
//                     name: "Hello World 4",
//                 },
//             },
//         })
//         let updateManykeys = {
//             count: 1,
//         }
//         expect(updateManyRoles.toString() === updateManykeys.toString()).toBe(
//             true
//         )
//         let readMany = {
//             role: {
//                 where: {
//                     name: "Hello World 4",
//                 },
//             },
//         }
//         roles = await services.readManyRole(readMany)
//         expect(roles.length > 0).toBe(true)
//         for (let role of roles) {
//             expect(role.name).toBe("Hello World 4")
//             expect(role.organizationId).toBe(
//                 organization[0].id
//             )
//         }
//         roles = await services.deleteManyRole(deleteMany)
//         expect(roles.length > 0).toBe(true)
//         for (let role of roles) {
//             expect(
//                 role.name === "Hello World 4" ||
//                     role.name === "Hello World 2" ||
//                     role.name === "Hello World 3"
//             ).toBe(true)
//         }
//     }, 60000)
// })
// describe("Location", () => {
//     test("CRUD Location", async () => {
//         let createLocation = await services.createOneLocation({
//             location: {
//                 data: {
//                     lat: 99.123456,
//                     lon: 99.123456,
//                 },
//             },
//         })
//         expect(createLocation.lat).toBe(99.123456)
//         expect(createLocation.lon).toBe(99.123456)
//         let updateLocation = await services.updateOneLocation({
//             location: {
//                 where: {
//                     id: createLocation.id,
//                 },
//                 data: {
//                     lat: 98.123456,
//                     lon: 98.123456,
//                 },
//             },
//         })
//         expect(updateLocation.lat).toBe(98.123456)
//         expect(updateLocation.lon).toBe(98.123456)
//         let readLocation = await services.readOneLocation({
//             location: {
//                 where: {
//                     id: createLocation.id,
//                 },
//             },
//         })
//         expect(readLocation?.lat).toBe(98.123456)
//         expect(readLocation?.lon).toBe(98.123456)
//         let deleteLocation = await services.deleteOneLocation({
//             location: {
//                 where: {
//                     id: createLocation.id,
//                 },
//                 select: {
//                     id: true,
//                     lat: true,
//                     lon: true,
//                     isDeleted: true,
//                     LocationType: true,
//                     hierarcy: true,
//                     createdAt: true,
//                     updatedAt: true,
//                     Address: true,
//                 },
//             },
//         })
//         expect(deleteLocation?.lat).toBe(98.123456)
//         expect(deleteLocation?.lon).toBe(98.123456)
//     }, 60000)
//     test("CRUD Many Location", async () => {
//         let createMany = [
//             {
//                 location: {
//                     data: {
//                         lat: 98.123456,
//                         lon: 98.123456,
//                     },
//                 },
//             },
//             {
//                 location: {
//                     data: {
//                         lat: 98.123456,
//                         lon: 98.123456,
//                     },
//                 },
//             },
//             {
//                 location: {
//                     data: {
//                         lat: 98.123456,
//                         lon: 98.123456,
//                     },
//                 },
//             },
//         ]
//         let deleteMany: any = []
//         let locations = await services.createManyLocation(createMany)
//         expect(locations.length > 0).toBe(true)
//         for (let location of locations) {
//             expect(location?.lat).toBe(98.123456)
//             expect(location?.lon).toBe(98.123456)
//             deleteMany.push({
//                 location: {
//                     where: {
//                         id: location.id,
//                     },
//                     select: {
//                         id: true,
//                         lat: true,
//                         lon: true,
//                         isDeleted: true,
//                         LocationType: true,
//                         hierarcy: true,
//                         createdAt: true,
//                         updatedAt: true,
//                         Address: true,
//                     },
//                 },
//             })
//         }
//         let updateMany = {
//             location: {
//                 where: {
//                     lat: 98.123456,
//                     lon: 98.123456,
//                 },
//                 data: {
//                     lat: 97.123456,
//                     lon: 97.123456,
//                 },
//             },
//         }
//         let updateManyLocations = await services.updateManyLocation(updateMany)
//         let updateManykeys = {
//             count: 1,
//         }
//         expect(
//             updateManyLocations.toString() === updateManykeys.toString()
//         ).toBe(true)
//         let readMany = {
//             location: {
//                 where: {
//                     lat: 97.123456,
//                     lon: 97.123456,
//                 },
//             },
//         }
//         locations = await services.readManyLocation(readMany)
//         expect(locations.length > 0).toBe(true)
//         for (let location of locations) {
//             expect(location?.lat).toBe(97.123456)
//             expect(location?.lon).toBe(97.123456)
//         }
//         locations = await services.deleteManyLocation(deleteMany)
//         expect(locations.length > 0).toBe(true)
//         for (let location of locations) {
//             expect(location?.lat).toBe(97.123456)
//             expect(location?.lon).toBe(97.123456)
//         }
//     }, 60000)
// })
// describe("Address", () => {
//     test("CRUD Address", async () => {
//         let createAddress = await services.createOneAddress({
//             address: {
//                 data: {
//                     zip: 500045,
//                 },
//             },
//             location: {
//                 data: {},
//             },
//         })
//         expect(createAddress.zip).toBe(500045)
//         let updateAddress = await services.updateOneAddress({
//             address: {
//                 where: {
//                     id: createAddress.id,
//                 },
//                 data: {
//                     state: "Telangana",
//                 },
//             },
//         })
//         expect(updateAddress.zip).toBe(500045)
//         expect(updateAddress.state).toBe("Telangana")
//         let readAddress = await services.readOneAddress({
//             address: {
//                 where: {
//                     id: createAddress.id,
//                 },
//             },
//         })
//         expect(readAddress?.zip).toBe(500045)
//         expect(readAddress?.state).toBe("Telangana")
//         let deleteAddress = await services.deleteOneAddress({
//             address: {
//                 where: {
//                     id: createAddress.id,
//                 },
//                 select: {
//                     id: true,
//                     house: true,
//                     block: true,
//                     street: true,
//                     city: true,
//                     state: true,
//                     country: true,
//                     zip: true,
//                     isDeleted: true,
//                     createdAt: true,
//                     updatedAt: true,
//                     Users: true,
//                     Projects: true,
//                     OperatingUnits: true,
//                     Locations: true,
//                 },
//             },
//         })
//         expect(deleteAddress?.zip).toBe(500045)
//         expect(deleteAddress?.state).toBe("Telangana")
//     }, 60000)
//     test("CRUD Many Address", async () => {
//         let createMany = [
//             {
//                 address: {
//                     data: {
//                         zip: 500045,
//                     },
//                 },
//                 location: {
//                     data: {},
//                 },
//             },
//             {
//                 address: {
//                     data: {
//                         zip: 500045,
//                     },
//                 },
//                 location: {
//                     data: {},
//                 },
//             },
//             {
//                 address: {
//                     data: {
//                         zip: 500045,
//                     },
//                 },
//                 location: {
//                     data: {},
//                 },
//             },
//         ]
//         let deleteMany: any = []
//         let addresss = await services.createManyAddress(createMany)
//         expect(addresss.length > 0).toBe(true)
//         for (let address of addresss) {
//             expect(address?.zip).toBe(500045)
//             deleteMany.push({
//                 address: {
//                     where: {
//                         id: address.id,
//                     },
//                     select: {
//                         id: true,
//                         house: true,
//                         block: true,
//                         street: true,
//                         city: true,
//                         state: true,
//                         country: true,
//                         zip: true,
//                         isDeleted: true,
//                         createdAt: true,
//                         updatedAt: true,
//                         User: true,
//                         Project: true,
//                         OperatingUnit: true,
//                         Location: true,
//                     },
//                 },
//             })
//         }
//         let updateMany = {
//             address: {
//                 where: {
//                     zip: 500045,
//                 },
//                 data: {
//                     state: "Telangana",
//                 },
//             },
//         }
//         let updateManyAddresss = await services.updateManyAddress(updateMany)
//         let updateManykeys = {
//             count: 1,
//         }
//         expect(
//             updateManyAddresss.toString() === updateManykeys.toString()
//         ).toBe(true)
//         let readMany = {
//             address: {
//                 where: {
//                     zip: 500045,
//                     state: "Telangana",
//                 },
//             },
//         }
//         addresss = await services.readManyAddress(readMany)
//         expect(addresss.length > 0).toBe(true)
//         for (let address of addresss) {
//             expect(address?.zip).toBe(500045)
//             expect(address?.state).toBe("Telangana")
//         }
//         addresss = await services.deleteManyAddress(deleteMany)
//         expect(addresss.length > 0).toBe(true)
//         for (let address of addresss) {
//             expect(address?.zip).toBe(500045)
//             expect(address?.state).toBe("Telangana")
//         }
//     }, 60000)
// })
// describe("ApplicationAccessContext", () => {
//     test("CRUD ApplicationAccessContext", async () => {
//         let createApplicationAccessContext =
//             await services.createOneApplicationAccessContext({
//                 applicationAccessContext: {
//                     data: {
//                         accessToken: "accessToken",
//                     },
//                 },
//                 accessContext: {
//                     data: {}
//                 }
//             })
//         expect(createApplicationAccessContext.accessToken).toBe("accessToken")
//         let updateApplicationAccessContext =
//             await services.updateOneApplicationAccessContext({
//                 applicationAccessContext: {
//                     where: {
//                         id: createApplicationAccessContext.id,
//                     },
//                     data: {
//                         accessToken: "updatedAccessToken",
//                     },
//                 },
//             })
//         expect(updateApplicationAccessContext.accessToken).toBe(
//             "updatedAccessToken"
//         )
//         let readApplicationAccessContext =
//             await services.readOneApplicationAccessContext({
//                 applicationAccessContext: {
//                     where: {
//                         id: createApplicationAccessContext.id,
//                     },
//                 },
//             })
//         expect(readApplicationAccessContext?.accessToken).toBe(
//             "updatedAccessToken"
//         )
//         let deleteApplicationAccessContext =
//             await services.deleteOneApplicationAccessContext({
//                 applicationAccessContext: {
//                     where: {
//                         id: createApplicationAccessContext.id,
//                     },
//                     select: {
//                         id: true,
//                         accessToken: true,
//                         createdAt: true,
//                         updatedAt: true,
//                         PSM: true,
//                         LHT: true,
//                         HLO: true,
//                         FUS: true,
//                         Account: true,
//                     },
//                 },
//             })
//         expect(deleteApplicationAccessContext.accessToken).toBe(
//             "updatedAccessToken"
//         )
//     }, 60000)
//     test("CRUD Many ApplicationAccessContext", async () => {
//         let createMany = [
//             {
//                 applicationAccessContext: {
//                     data: {
//                         accessToken: "accessToken",
//                     },
//                 },
//             },
//             {
//                 applicationAccessContext: {
//                     data: {
//                         accessToken: "accessToken",
//                     },
//                 },
//             },
//             {
//                 applicationAccessContext: {
//                     data: {
//                         accessToken: "accessToken",
//                     },
//                 },
//             },
//         ]
//         let deleteMany: any = []
//         let applicationAccessContexts =
//             await services.createManyApplicationAccessContext(createMany)
//         expect(applicationAccessContexts.length > 0).toBe(true)
//         for (let applicationAccessContext of applicationAccessContexts) {
//             expect(applicationAccessContext.accessToken).toBe("accessToken")
//             deleteMany.push({
//                 applicationAccessContext: {
//                     where: {
//                         id: applicationAccessContext.id,
//                     },
//                     select: {
//                         id: true,
//                         accessToken: true,
//                         createdAt: true,
//                         updatedAt: true,
//                         PSM: true,
//                         LHT: true,
//                         HLO: true,
//                         FUS: true,
//                         Account: true,
//                     },
//                 },
//             })
//         }
//         let updateMany = {
//             applicationAccessContext: {
//                 where: {
//                     accessToken: "accessToken",
//                 },
//                 data: {
//                     accessToken: "updatedAccessToken",
//                 },
//             },
//         }
//         let updateManyApplicationAccessContexts =
//             await services.updateManyApplicationAccessContext(updateMany)
//         let updateManykeys = {
//             count: 1,
//         }
//         expect(
//             updateManyApplicationAccessContexts.toString() ===
//                 updateManykeys.toString()
//         ).toBe(true)
//         let readMany = {
//             applicationAccessContext: {
//                 where: {
//                     accessToken: "updatedAccessToken",
//                 },
//             },
//         }
//         applicationAccessContexts =
//             await services.readManyApplicationAccessContext(readMany)
//         expect(applicationAccessContexts.length > 0).toBe(true)
//         for (let applicationAccessContext of applicationAccessContexts) {
//             expect(applicationAccessContext.accessToken).toBe(
//                 "updatedAccessToken"
//             )
//         }
//         applicationAccessContexts =
//             await services.deleteManyApplicationAccessContext(deleteMany)
//         expect(applicationAccessContexts.length > 0).toBe(true)
//         for (let applicationAccessContext of applicationAccessContexts) {
//             expect(applicationAccessContext.accessToken).toBe(
//                 "updatedAccessToken"
//             )
//         }
//     }, 60000)
// })
// describe("ApplicationRoleContext", () => {
//     test("CRUD ApplicationRoleContext", async () => {
//         let createApplicationRoleContext =
//             await services.createOneApplicationRoleContext({
//                 applicationRoleContext: {
//                     data: {},
//                 },
//             })
//         expect(createApplicationRoleContext.psmRoleContextId).toBe(null)
//         let updateApplicationRoleContext =
//             await services.updateOneApplicationRoleContext({
//                 applicationRoleContext: {
//                     where: {
//                         id: createApplicationRoleContext.id,
//                     },
//                     data: {},
//                 },
//             })
//         expect(updateApplicationRoleContext.psmRoleContextId).toBe(null)
//         let readApplicationRoleContext =
//             await services.readOneApplicationRoleContext({
//                 applicationRoleContext: {
//                     where: {
//                         id: createApplicationRoleContext.id,
//                     },
//                 },
//             })
//         expect(readApplicationRoleContext?.psmRoleContextId).toBe(null)
//         let deleteApplicationRoleContext =
//             await services.deleteOneApplicationRoleContext({
//                 applicationRoleContext: {
//                     where: {
//                         id: createApplicationRoleContext.id,
//                     },
//                     select: {
//                         id: true,
//                         PSM: true,
//                         LHT: true,
//                         HLO: true,
//                         FUS: true,
//                         psmRoleContextId: true,
//                         lhtRoleContextId: true,
//                         hloRoleContextId: true,
//                         fusRoleContextId: true,
//                         Accounts: true,
//                         createdAt: true,
//                         updatedAt: true,
//                     },
//                 },
//             })
//         expect(deleteApplicationRoleContext.psmRoleContextId).toBe(null)
//     }, 60000)
//     test("CRUD Many ApplicationRoleContext", async () => {
//         let createMany = [
//             {
//                 applicationRoleContext: {
//                     data: {},
//                 },
//             },
//             {
//                 applicationRoleContext: {
//                     data: {},
//                 },
//             },
//             {
//                 applicationRoleContext: {
//                     data: {},
//                 },
//             },
//         ]
//         let deleteMany: any = []
//         let applicationRoleContexts =
//             await services.createManyApplicationRoleContext(createMany)
//         expect(applicationRoleContexts.length > 0).toBe(true)
//         for (let applicationRoleContext of applicationRoleContexts) {
//             expect(applicationRoleContext.psmRoleContextId).toBe(null)
//             deleteMany.push({
//                 applicationRoleContext: {
//                     where: {
//                         id: applicationRoleContext.id,
//                     },
//                     select: {
//                         id: true,
//                         PSM: true,
//                         LHT: true,
//                         HLO: true,
//                         FUS: true,
//                         psmRoleContextId: true,
//                         lhtRoleContextId: true,
//                         hloRoleContextId: true,
//                         fusRoleContextId: true,
//                         Account: true,
//                         createdAt: true,
//                         updatedAt: true,
//                     },
//                 },
//             })
//         }
//         let updateMany = {
//             applicationRoleContext: {
//                 where: {
//                     psmRoleContextId: null,
//                 },
//                 data: {},
//             },
//         }
//         let updateManyApplicationRoleContexts =
//             await services.updateManyApplicationRoleContext(updateMany)
//         let updateManykeys = {
//             count: 1,
//         }
//         expect(
//             updateManyApplicationRoleContexts.toString() ===
//                 updateManykeys.toString()
//         ).toBe(true)
//         let readMany = {
//             applicationRoleContext: {
//                 where: {
//                     psmRoleContextId: null,
//                 },
//             },
//         }
//         applicationRoleContexts = await services.readManyApplicationRoleContext(
//             readMany
//         )
//         expect(applicationRoleContexts.length > 0).toBe(true)
//         for (let applicationRoleContext of applicationRoleContexts) {
//             expect(applicationRoleContext.psmRoleContextId).toBe(null)
//         }
//         applicationRoleContexts =
//             await services.deleteManyApplicationRoleContext(deleteMany)
//         expect(applicationRoleContexts.length > 0).toBe(true)
//         for (let applicationRoleContext of applicationRoleContexts) {
//             expect(applicationRoleContext.psmRoleContextId).toBe(null)
//         }
//     }, 60000)
// })
// describe("User", () => {
//     test("CRUD User", async () => {
//         let createUser = await services.createOneUser({
//             user: {
//                 data: {
//                     firstName: "Dummy",
//                     lastName: "Baka",
//                 },
//             },
//             address: {
//                 data: {
//                     zip: 500045,
//                 },
//             },
//             location: {
//                 data: {},
//             },
//         })
//         expect(createUser.firstName).toBe("Dummy")
//         expect(createUser.lastName).toBe("Baka")
//         let updateUser = await services.updateOneUser({
//             user: {
//                 where: {
//                     id: createUser.id,
//                 },
//                 data: {
//                     firstName: "Updated Dummy",
//                 },
//             },
//         })
//         expect(updateUser.firstName).toBe("Updated Dummy")
//         expect(updateUser.lastName).toBe("Baka")
//         let readUser = await services.readOneUser({
//             user: {
//                 where: {
//                     id: createUser.id,
//                 },
//             },
//         })
//         expect(readUser?.firstName).toBe("Updated Dummy")
//         expect(readUser?.lastName).toBe("Baka")
//         let deleteUser = await services.deleteOneUser({
//             user: {
//                 where: {
//                     id: createUser.id,
//                 },
//                 select: {
//                     id: true,
//                     Silhouette: true,
//                     firstName: true,
//                     lastName: true,
//                     dob: true,
//                     occupation: true,
//                     profileStatus: true,
//                     addressId: true,
//                     isDeleted: true,
//                     createdAt: true,
//                     Account: true,
//                     Tickets: true,
//                     ServiceReports: true,
//                     ServiceLogs: true,
//                 },
//             },
//         })
//         expect(deleteUser?.firstName).toBe("Updated Dummy")
//         expect(deleteUser?.lastName).toBe("Baka")
//     }, 60000)
//     test("CRUD Many User", async () => {
//         let createMany = [
//             {
//                 user: {
//                     data: {
//                         firstName: "Dummy",
//                         lastName: "Baka",
//                     },
//                 },
//                 address: {
//                     data: {
//                         zip: 500045,
//                     },
//                 },
//                 location: {
//                     data: {},
//                 },
//             },
//             {
//                 user: {
//                     data: {
//                         firstName: "Dummy",
//                         lastName: "Baka",
//                     },
//                 },
//                 address: {
//                     data: {
//                         zip: 500045,
//                     },
//                 },
//                 location: {
//                     data: {},
//                 },
//             },
//             {
//                 user: {
//                     data: {
//                         firstName: "Dummy",
//                         lastName: "Baka",
//                     },
//                 },
//                 address: {
//                     data: {
//                         zip: 500045,
//                     },
//                 },
//                 location: {
//                     data: {},
//                 },
//             },
//         ]
//         let deleteMany: any = []
//         let users = await services.createManyUser(createMany)
//         expect(users.length > 0).toBe(true)
//         for (let user of users) {
//             expect(user?.firstName).toBe("Dummy")
//             expect(user?.lastName).toBe("Baka")
//             deleteMany.push({
//                 user: {
//                     where: {
//                         id: user.id,
//                     },
//                     select: {
//                         id: true,
//                         silhouetteId: true,
//                         firstName: true,
//                         lastName: true,
//                         dob: true,
//                         occupation: true,
//                         profileStatus: true,
//                         addressId: true,
//                         isDeleted: true,
//                         createdAt: true,
//                         Account: true,
//                         Ticket: true,
//                         ServiceReport: true,
//                         ServiceLog: true,
//                     },
//                 },
//             })
//         }
//         let updateMany = {
//             user: {
//                 where: {
//                     firstName: "Dummy",
//                     lastName: "Baka",
//                 },
//                 data: {
//                     firstName: "Updated Dummy",
//                 },
//             },
//         }
//         let updateManyUsers = await services.updateManyUser(updateMany)
//         let updateManykeys = {
//             count: 1,
//         }
//         expect(updateManyUsers.toString() === updateManykeys.toString()).toBe(
//             true
//         )
//         let readMany = {
//             user: {
//                 where: {
//                     firstName: "Updated Dummy",
//                     lastName: "Baka",
//                 },
//             },
//         }
//         users = await services.readManyUser(readMany)
//         expect(users.length > 0).toBe(true)
//         for (let user of users) {
//             expect(user?.firstName).toBe("Updated Dummy")
//             expect(user?.lastName).toBe("Baka")
//         }
//         users = await services.deleteManyUser(deleteMany)
//         expect(users.length > 0).toBe(true)
//         for (let user of users) {
//             expect(user?.firstName).toBe("Updated Dummy")
//             expect(user?.lastName).toBe("Baka")
//         }
//     }, 60000)
// })
// describe("Account", () => {
//     test("CRUD Account", async () => {
// 		let organization = await services.readManyOrganization({organization:{}})
//         let createAccount = await services.createOneAccount({
//             account: {
//                 data: {
//                     email: "dummy@bakayaro.in",
//                     phoneNumber: "1231231231",
//                     organizationId: organization[0].id,
//                     userId: "",
//                     accessContextId: "",
//                     roleId: "",
// 					provider: "Provider Name test1",
// 					providerAccountId: "Provider Account Id test1"
//                 },
//             },
//             accessContext: {
//                 data: {},
//             },
//             address: {
//                 data: {
//                     zip: 123123,
//                 },
//             },
//             applicationAccessContext: {
//                 data: {},
//             },
//             applicationRoleContext: {
//                 data: {},
//             },
//             location: {
//                 data: {},
//             },
//             role: {
//                 where: {},
//             },
//             user: {
//                 data: {
//                     firstName: "Dummy",
//                     lastName: "Baka",
//                 },
//             },
//         })
//         expect(createAccount.email).toBe("dummy@bakayaro.in")
//         expect(createAccount.phoneNumber).toBe("1231231231")
//         expect(createAccount.organizationId).toBe(
//             organization[0].id
//         )
//         let updateAccount = await services.updateOneAccount({
//             account: {
//                 where: {
//                     id: createAccount.id,
//                 },
//                 data: {
//                     email: "updatedDummy@baka.com",
//                 },
//             },
//         })
//         expect(updateAccount.email).toBe("updatedDummy@baka.com")
//         expect(updateAccount.phoneNumber).toBe("1231231231")
//         expect(updateAccount.organizationId).toBe(
//             organization[0].id
//         )
//         let readAccount = await services.readOneAccount({
//             account: {
//                 where: {
//                     id: createAccount.id,
//                 },
//             },
//         })
//         expect(readAccount?.email).toBe("updatedDummy@baka.com")
//         expect(readAccount?.phoneNumber).toBe("1231231231")
//         expect(readAccount?.organizationId).toBe(
//             organization[0].id
//         )
//         let deleteAccount = await services.deleteOneAccount({
//             account: {
//                 where: {
//                     id: createAccount.id,
//                 },
//                 select: {
//                     id: true,
//                     email: true,
//                     passwordHash: true,
//                     salt: true,
//                     phoneNumber: true,
//                     Devices: true,
// 					organizationId: true,
//                     isDeleted: true,
//                     createdAt: true,
//                     Organization: true,
//                     User: true,
//                     AccessContext: true,
//                     Role: true,
//                     Projects: true,
//                 },
//             },
//         })
//         expect(deleteAccount.email).toBe("updatedDummy@baka.com")
//         expect(deleteAccount.phoneNumber).toBe("1231231231")
//         expect(deleteAccount.organizationId).toBe(
//             organization[0].id
//         )
//     }, 60000)
//     test("CRUD Many Account", async () => {
// 		let organization = await services.readManyOrganization({organization:{}})
//         let createMany = [
//             {
//                 account: {
//                     data: {
//                         email: "dummy@bakayaro.in",
//                         phoneNumber: "1231231231",
//                         organizationId: organization[0].id,
//                         userId: "",
//                         accessContextId: "",
//                         roleId: "",
// 						provider: "Provider Name test1",
// 					providerAccountId: "Provider Account Id test1"
//                     },
//                 },
//                 accessContext: {
//                     data: {},
//                 },
//                 address: {
//                     data: {
//                         zip: 123123,
//                     },
//                 },
//                 applicationAccessContext: {
//                     data: {},
//                 },
//                 applicationRoleContext: {
//                     data: {},
//                 },
//                 location: {
//                     data: {},
//                 },
//                 role: {
//                     where: {},
//                 },
//                 user: {
//                     data: {
//                         firstName: "Dummy",
//                         lastName: "Baka",
//                     },
//                 },
//             },
//             {
//                 account: {
//                     data: {
//                         email: "dummy@bakayaro.in",
//                         phoneNumber: "1231231232",
//                         organizationId: organization[0].id,
//                         userId: "",
//                         accessContextId: "",
//                         roleId: "",
// 						provider: "Provider Name test2",
// 					providerAccountId: "Provider Account Id test2"
//                     },
//                 },
//                 accessContext: {
//                     data: {},
//                 },
//                 address: {
//                     data: {
//                         zip: 123123,
//                     },
//                 },
//                 applicationAccessContext: {
//                     data: {},
//                 },
//                 applicationRoleContext: {
//                     data: {},
//                 },
//                 location: {
//                     data: {},
//                 },
//                 role: {
//                     where: {},
//                 },
//                 user: {
//                     data: {
//                         firstName: "Dummy",
//                         lastName: "Baka",
//                     },
//                 },
//             },
//             {
//                 account: {
//                     data: {
//                         email: "dummy@bakayaro.in",
//                         phoneNumber: "1231231233",
//                         organizationId: organization[0].id,
//                         userId: "",
//                         accessContextId: "",
//                         roleId: "",
// 						provider: "Provider Name test3",
// 					providerAccountId: "Provider Account Id test3"
//                     },
//                 },
//                 accessContext: {
//                     data: {},
//                 },
//                 address: {
//                     data: {
//                         zip: 123123,
//                     },
//                 },
//                 applicationAccessContext: {
//                     data: {},
//                 },
//                 applicationRoleContext: {
//                     data: {},
//                 },
//                 location: {
//                     data: {},
//                 },
//                 role: {
//                     where: {},
//                 },
//                 user: {
//                     data: {
//                         firstName: "Dummy",
//                         lastName: "Baka",
//                     },
//                 },
//             },
//         ]
//         let deleteMany: any = []
//         let accounts = await services.createManyAccount(createMany)
//         expect(accounts.length > 0).toBe(true)
//         for (let account of accounts) {
//             expect(account.email).toBe("dummy@bakayaro.in")
//             expect(account.organizationId).toBe(
//                 organization[0].id
//             )
//             deleteMany.push({
//                 account: {
//                     where: {
//                         id: account.id,
//                     },
//                     select: {
//                         id: true,
//                         email: true,
//                         passwordHash: true,
//                         salt: true,
//                         phoneNumber: true,
//                         device: true,
// 						organizationId: true,
//                         isDeleted: true,
//                         createdAt: true,
//                         Organization: true,
//                         User: true,
//                         AccessContext: true,
//                         Role: true,
//                         Project: true,
//                     },
//                 },
//             })
//         }
//         let updateMany = {
//             account: {
//                 where: {
//                     email: "dummy@bakayaro.in",
//                 },
//                 data: {
//                     email: "updatedDummy@baka.com",
//                 },
//             },
//         }
//         let updateManyAccounts = await services.updateManyAccount(updateMany)
//         let updateManykeys = {
//             count: 1,
//         }
//         expect(
//             updateManyAccounts.toString() === updateManykeys.toString()
//         ).toBe(true)
//         let readMany = {
//             account: {
//                 where: {
//                     email: "updatedDummy@baka.com",
//                 },
//             },
//         }
//         accounts = await services.readManyAccount(readMany)
//         expect(accounts.length > 0).toBe(true)
//         for (let account of accounts) {
//             expect(account.email).toBe("updatedDummy@baka.com")
//             expect(account.organizationId).toBe(
//                 organization[0].id
//             )
//         }
//         accounts = await services.deleteManyAccount(deleteMany)
//         expect(accounts.length > 0).toBe(true)
//         for (let index in accounts) {
//             expect(accounts[index].email).toBe("updatedDummy@baka.com")
//             expect(accounts[index].phoneNumber).toBe(createMany[index].account.data.phoneNumber)
//             expect(accounts[index].organizationId).toBe(
//                 organization[0].id
//             )
//         }
//     }, 60000)
// })
// describe("Organization", () => {
//     test("CRUD Organization", async () => {
// 		let organization = await services.readManyOrganization({organization:{}})
//         let createOrganization = await services.createOneOrganization({
//             organization: {
//                 data: {
//                     name: "Bakayaro12789",
//                 },
//                 select: {
//                     id: true,
//                     name: true,
//                     serviceType: true,
//                     Devices: true,
//                     Items: true,
//                     isDeleted: true,
//                     createdAt: true,
//                 },
//             },
//             account: {
//                 data: {
//                     email: "dummy@bakayaro.in",
//                     phoneNumber: "1231231231",
//                     organizationId: organization[0].id,
//                     userId: "",
//                     accessContextId: "",
//                     roleId: "",
// 					provider: "Provider Name test1",
// 					providerAccountId: "Provider Account Id test1"
//                 },
//             },
//             user: {
//                 data: {
//                     firstName: "Dummy",
//                     lastName: "Baka",
//                 },
//             },
//         })
//         expect(createOrganization.name).toBe("Bakayaro12789")
//         let updateOrganization = await services.updateOneOrganization({
//             organization: {
//                 where: {
//                     id: createOrganization.id,
//                 },
//                 data: {
//                     name: "UpdatedBaka123",
//                 },
//                 select: {
//                     id: true,
//                     name: true,
//                     serviceType: true,
//                     Devices: true,
//                     Items: true,
//                     isDeleted: true,
//                     createdAt: true,
//                 },
//             },
//         })
//         expect(updateOrganization.name).toBe("UpdatedBaka123")
//         let readOrganization = await services.readOneOrganization({
//             organization: {
//                 where: {
//                     id: createOrganization.id,
//                 },
//                 select: {
//                     id: true,
//                     name: true,
//                     serviceType: true,
//                     Devices: true,
//                     Items: true,
//                     isDeleted: true,
//                     createdAt: true,
//                 },
//             },
//         })
//         expect(readOrganization?.name).toBe("UpdatedBaka123")
//         let deleteOrganization = await services.deleteOneOrganization({
//             organization: {
//                 where: {
//                     id: createOrganization.id,
//                 },
//                 select: {
//                     id: true,
//                     name: true,
//                     serviceType: true,
//                     Devices: true,
//                     Items: true,
//                     isDeleted: true,
//                     createdAt: true,
//                 },
//             },
//         })
//         expect(deleteOrganization.name).toBe("UpdatedBaka123")
//     }, 60000)
//     test("CRUD Many Organization", async () => {
// 		let organization = await services.readManyOrganization({organization:{}})
//         let createMany = [
//             {
//                 organization: {
//                     data: {
//                         name: "Bakayaro" + Math.random() * 1000000,
//                     },
//                     select: {
//                         id: true,
//                         name: true,
//                         serviceType: true,
//                         component: true,
//                         item: true,
//                         isDeleted: true,
//                         createdAt: true,
//                     },
//                 },
//                 account: {
//                     data: {
//                         email: "dummy@bakayaro.in",
//                         phoneNumber: "1231231231",
//                         organizationId: organization[0].id,
//                         userId: "",
//                         accessContextId: "",
//                         roleId: "",
// 						provider: "Provider Name test1",
// 					providerAccountId: "Provider Account Id test1"
//                     },
//                 },
//                 accessContext: {
//                     data: {},
//                 },
//                 address: {
//                     data: {
//                         zip: 123123,
//                     },
//                 },
//                 applicationAccessContext: {
//                     data: {},
//                 },
//                 applicationRoleContext: {
//                     data: {},
//                 },
//                 location: {
//                     data: {},
//                 },
//                 user: {
//                     data: {
//                         firstName: "Dummy",
//                         lastName: "Baka",
//                     },
//                 },
//             },
//             {
//                 organization: {
//                     data: {
//                         name: "Bakayaro" + Math.random() * 1000000,
//                     },
//                     select: {
//                         id: true,
//                         name: true,
//                         serviceType: true,
//                         component: true,
//                         item: true,
//                         isDeleted: true,
//                         createdAt: true,
//                     },
//                 },
//                 account: {
//                     data: {
//                         email: "dummy@bakayaro.in",
//                         phoneNumber: "1231231231",
//                         organizationId: organization[0].id,
//                         userId: "",
//                         accessContextId: "",
//                         roleId: "",
// 						provider: "Provider Name test3",
// 					providerAccountId: "Provider Account Id test2"
//                     },
//                 },
//                 accessContext: {
//                     data: {},
//                 },
//                 address: {
//                     data: {
//                         zip: 123123,
//                     },
//                 },
//                 applicationAccessContext: {
//                     data: {},
//                 },
//                 applicationRoleContext: {
//                     data: {},
//                 },
//                 location: {
//                     data: {},
//                 },
//                 user: {
//                     data: {
//                         firstName: "Dummy",
//                         lastName: "Baka",
//                     },
//                 },
//             },
//             {
//                 organization: {
//                     data: {
//                         name: "Bakayaro" + Math.random() * 1000000,
//                     },
//                     select: {
//                         id: true,
//                         name: true,
//                         serviceType: true,
//                         component: true,
//                         item: true,
//                         isDeleted: true,
//                         createdAt: true,
//                     },
//                 },
//                 account: {
//                     data: {
//                         email: "dummy@bakayaro.in",
//                         phoneNumber: "1231231231",
//                         organizationId: organization[0].id,
//                         userId: "",
//                         accessContextId: "",
//                         roleId: "",
// 						provider: "Provider Name test3",
// 					providerAccountId: "Provider Account Id test3"
//                     },
//                 },
//                 accessContext: {
//                     data: {},
//                 },
//                 address: {
//                     data: {
//                         zip: 123123,
//                     },
//                 },
//                 applicationAccessContext: {
//                     data: {},
//                 },
//                 applicationRoleContext: {
//                     data: {},
//                 },
//                 location: {
//                     data: {},
//                 },
//                 user: {
//                     data: {
//                         firstName: "Dummy",
//                         lastName: "Baka",
//                     },
//                 },
//             },
//             {
//                 organization: {
//                     data: {
//                         name: "Bakayaro" + Math.random() * 1000000,
//                     },
//                     select: {
//                         id: true,
//                         name: true,
//                         serviceType: true,
//                         component: true,
//                         item: true,
//                         isDeleted: true,
//                         createdAt: true,
//                     },
//                 },
//                 account: {
//                     data: {
//                         email: "dummy@bakayaro.in",
//                         phoneNumber: "1231231231",
//                         organizationId: organization[0].id,
//                         userId: "",
//                         accessContextId: "",
//                         roleId: "",
// 						provider: "Provider Name test4",
// 					providerAccountId: "Provider Account Id test4"
//                     },
//                 },
//                 accessContext: {
//                     data: {},
//                 },
//                 address: {
//                     data: {
//                         zip: 123123,
//                     },
//                 },
//                 applicationAccessContext: {
//                     data: {},
//                 },
//                 applicationRoleContext: {
//                     data: {},
//                 },
//                 location: {
//                     data: {},
//                 },
//                 user: {
//                     data: {
//                         firstName: "Dummy",
//                         lastName: "Baka",
//                     },
//                 },
//             },
//             {
//                 organization: {
//                     data: {
//                         name: "Bakayaro" + Math.random() * 1000000,
//                     },
//                     select: {
//                         id: true,
//                         name: true,
//                         serviceType: true,
//                         component: true,
//                         item: true,
//                         isDeleted: true,
//                         createdAt: true,
//                     },
//                 },
//                 account: {
//                     data: {
//                         email: "dummy@bakayaro.in",
//                         phoneNumber: "1231231231",
//                         organizationId: organization[0].id,
//                         userId: "",
//                         accessContextId: "",
//                         roleId: "",
// 						provider: "Provider Name test5",
// 					providerAccountId: "Provider Account Id test5"
//                     },
//                 },
//                 accessContext: {
//                     data: {},
//                 },
//                 address: {
//                     data: {
//                         zip: 123123,
//                     },
//                 },
//                 applicationAccessContext: {
//                     data: {},
//                 },
//                 applicationRoleContext: {
//                     data: {},
//                 },
//                 location: {
//                     data: {},
//                 },
//                 user: {
//                     data: {
//                         firstName: "Dummy",
//                         lastName: "Baka",
//                     },
//                 },
//             },
//         ]
//         let deleteMany: any = []
//         let organizations = await services.createManyOrganization(createMany)
//         let i = 0
//         expect(organizations.length > 0).toBe(true)
//         for (let organization of organizations) {
//             expect(organization.name).toBe(createMany[i].organization.data.name)
//             i += 1
//             deleteMany.push({
//                 organization: {
//                     where: {
//                         id: organization.id,
//                     },
//                     select: {
//                         id: true,
//                         name: true,
//                         serviceType: true,
//                         component: true,
//                         item: true,
//                         isDeleted: true,
//                         createdAt: true,
//                     },
//                 },
//             })
//         }
//         let updateManyOrganizations = await services.updateManyOrganization({
//             organization: {
//                 where: {
//                     id: organizations[0].id,
//                 },
//                 data: {
//                     name: "UpdatedBaka123",
//                 },
//             },
//         })
//         let updateManykeys = {
//             count: 1,
//         }
//         expect(
//             updateManyOrganizations.toString() === updateManykeys.toString()
//         ).toBe(true)
//         let readMany = {
//             organization: {
//                 where: {
//                     name: "UpdatedBaka123",
//                 },
//             },
//         }
//         organizations = await services.readManyOrganization(readMany)
//         expect(organizations.length > 0).toBe(true)
//         for (let organization of organizations) {
//             expect(organization.name).toBe("UpdatedBaka123")
//         }
//         organizations = await services.deleteManyOrganization(deleteMany)
//         expect(organizations.length > 0).toBe(true)
//         for (let organization of organizations) {
//             expect(organization !== null).toBe(true)
//         }
//     }, 60000)
// })
// describe("Scene", () => {
//     test("CRUD Scene", async () => {
// 		let operatingUnit = await services.readManyOperatingUnit({operatingUnit:{}})
// 		let project = await services.readManyProject({project:{}})
// 		let segment = await services.readManySegment({segment:{}})
//         let createScene = await services.createOneScene({
//             scene: {
//                 data: {
//                     name: "BakaScene",
//                     segmentId: segment[0].id,
//                     operatingUnitId: operatingUnit[0].id,
//                     projectId: project[0].id,
//                 },
//             },
//         })
//         expect(
//             createScene.name === "BakaScene" &&
//                 createScene.segmentId ===
//                     segment[0].id &&
//                 createScene.operatingUnitId ===
//                     operatingUnit[0].id &&
//                 createScene.projectId === project[0].id
//         ).toBe(true)
//         let updateScene = await services.updateOneScene({
//             scene: {
//                 where: {
//                     id: createScene.id,
//                 },
//                 data: {
//                     name: "Scene Name",
//                 },
//             },
//         })
//         expect(updateScene.name).toBe("Scene Name")
//         let readScene = await services.readOneScene({
//             scene: {
//                 where: {
//                     id: createScene.id,
//                 },
//             },
//         })
//         expect(readScene?.name).toBe("Scene Name")
//         expect(readScene?.segmentId).toBe(
//             segment[0].id
//         )
//         expect(readScene?.operatingUnitId).toBe(
//             operatingUnit[0].id
//         )
//         expect(readScene?.projectId).toBe(
//             project[0].id
//         )
//         let deleteScene = await services.deleteOneScene({
//             scene: {
//                 where: {
//                     id: createScene.id,
//                 },
//             },
//         })
//         expect(deleteScene?.name).toBe("Scene Name")
//         expect(deleteScene?.segmentId).toBe(
//             segment[0].id
//         )
//         expect(deleteScene?.operatingUnitId).toBe(
//             operatingUnit[0].id
//         )
//         expect(deleteScene?.projectId).toBe(
//             project[0].id
//         )
//     }, 60000)
//     test("CRUD Many Scene", async () => {
// 		let project = await services.readManyProject({project:{}})
// 		let operatingUnit = await services.readManyOperatingUnit({operatingUnit:{}})
// 		let segment = await services.readManySegment({segment:{}})
//         let createMany = [
//             {
//                 scene: {
//                     data: {
//                         name: "BakaScene1",
//                         segmentId: segment[0].id,
//                         operatingUnitId: operatingUnit[0].id,
//                         projectId: project[0].id,
//                     },
//                 },
//             },
//             {
//                 scene: {
//                     data: {
//                         name: "BakaScene2",
//                         segmentId: segment[0].id,
//                         operatingUnitId: operatingUnit[0].id,
//                         projectId: project[0].id,
//                     },
//                 },
//             },
//             {
//                 scene: {
//                     data: {
//                         name: "BakaScene3",
//                         segmentId: segment[0].id,
//                         operatingUnitId: operatingUnit[0].id,
//                         projectId: project[0].id,
//                     },
//                 },
//             },
//         ]
//         let deleteMany: any = []
//         let scenes = await services.createManyScene(createMany)
//         expect(scenes.length > 0).toBe(true)
//         for (let index in scenes) {
//             expect(
//                 scenes[index].name === createMany[index].scene.data.name &&
//                     scenes[index].segmentId ===
//                         createMany[index].scene.data.segmentId &&
//                     scenes[index].operatingUnitId ===
//                         createMany[index].scene.data.operatingUnitId &&
//                     scenes[index].projectId ===
//                         createMany[index].scene.data.projectId
//             ).toBe(true)
//             deleteMany.push({
//                 scene: {
//                     where: {
//                         id: scenes[index].id,
//                     },
//                 },
//             })
//         }
//         let updateMany = {
//             scene: {
//                 where: {},
//                 data: {
//                     name: "Updated Many Scene Name",
//                 },
//             },
//         }
//         let updateManyScenes = await services.updateManyScene(updateMany)
//         let updateManykeys = {
//             count: 1,
//         }
//         expect(updateManyScenes.toString() === updateManykeys.toString()).toBe(
//             true
//         )
//         let readMany = {
//             scene: {
//                 where: {
//                     name: "Updated Many Scene Name",
//                 },
//             },
//         }
//         scenes = await services.readManyScene(readMany)
//         expect(scenes.length > 0).toBe(true)
//         for (let scene of scenes) {
//             expect(scene.name).toBe("Updated Many Scene Name")
//         }
//         scenes = await services.deleteManyScene(deleteMany)
//         expect(scenes.length > 0).toBe(true)
//         for (let scene of scenes) {
//             expect(scene.name).toBe("Updated Many Scene Name")
//         }
//     }, 60000)
// })
// describe("Routine", () => {
//     test("CRUD Routine", async () => {
// 		let scene = await services.readManyScene({scene:{}})
// 		let schedule = await services.readManySchedule({schedule:{}})
//         let createRoutine = await services.createOneRoutine({
//             routine: {
//                 data: {
//                     name: "BakaRoutine",
//                     sceneId: scene[0].id,
//                     scheduleId: schedule[0].id,
//                 },
//             },
//         })
//         expect(
//             createRoutine.name === "BakaRoutine" &&
//                 createRoutine.sceneId ===
//                     scene[0].id &&
//                 createRoutine.scheduleId ===
//                     schedule[0].id
//         ).toBe(true)
//         let updateRoutine = await services.updateOneRoutine({
//             routine: {
//                 where: {
//                     id: createRoutine.id,
//                 },
//                 data: {
//                     name: "Name Updated",
//                 },
//             },
//         })
//         expect(updateRoutine.name).toBe("Name Updated")
//         let readRoutine = await services.readOneRoutine({
//             routine: {
//                 where: {
//                     id: createRoutine.id,
//                 },
//             },
//         })
//         expect(readRoutine?.name).toBe("Name Updated")
//         console.log("createRoutine.id " + createRoutine.id)
//         let deleteRoutine = await services.deleteOneRoutine({
//             routine: {
//                 where: {
//                     id: createRoutine.id,
//                 },
//             },
//         })
//         expect(
//             deleteRoutine.name === "Name Updated" &&
//                 deleteRoutine.sceneId ===
//                     scene[0].id &&
//                 deleteRoutine.scheduleId ===
//                     schedule[0].id &&
//                 deleteRoutine !== null
//         ).toBe(true)
//     }, 60000)
//     test("CRUD Many Routine", async () => {
// 		let scene = await services.readManyScene({scene:{}})
// 		let schedule = await services.readManySchedule({schedule:{}})
//         let createMany = [
//             {
//                 routine: {
//                     data: {
//                         name: "BakaRoutine1",
//                         sceneId: scene[0].id,
//                         scheduleId: schedule[0].id,
//                     },
//                 },
//             },
//             {
//                 routine: {
//                     data: {
//                         name: "BakaRoutine2",
//                         sceneId: scene[0].id,
//                         scheduleId: schedule[0].id,
//                     },
//                 },
//             },
//             {
//                 routine: {
//                     data: {
//                         name: "BakaRoutine3",
//                         sceneId: scene[0].id,
//                         scheduleId: schedule[0].id,
//                     },
//                 },
//             },
//         ]
//         let deleteMany: any = []
//         let routines = await services.createManyRoutine(createMany)
//         expect(routines.length > 0).toBe(true)
//         for (let index in routines) {
//             expect(
//                 routines[index].name === createMany[index].routine.data.name &&
//                     routines[index].sceneId ===
//                         createMany[index].routine.data.sceneId &&
//                     routines[index].scheduleId ===
//                         createMany[index].routine.data.scheduleId
//             ).toBe(true)
//             deleteMany.push({
//                 routine: {
//                     where: {
//                         id: routines[index].id,
//                     },
//                 },
//             })
//         }
//         let updateMany = {
//             routine: {
//                 where: {},
//                 data: {
//                     name: "nameUpdated",
//                 },
//             },
//         }
//         let updateManyRoutines = await services.updateManyRoutine(updateMany)
//         let updateManykeys = {
//             count: 1,
//         }
//         expect(
//             updateManyRoutines.toString() === updateManykeys.toString()
//         ).toBe(true)
//         let readMany = {
//             routine: {
//                 where: {
//                     name: "nameUpdated",
//                 },
//             },
//         }
//         routines = await services.readManyRoutine(readMany)
//         expect(routines.length > 0).toBe(true)
//         for (let routine of routines) {
//             expect(routine.name).toBe("nameUpdated")
//         }
//         routines = await services.deleteManyRoutine(deleteMany)
//         expect(routines.length > 0).toBe(true)
//         for (let routine of routines) {
//             expect(routine.name).toBe("nameUpdated")
//         }
//     }, 60000)
// })
// describe("Trigger", () => {
//     test("CRUD Trigger", async () => {
// 		let event = await services.readManyEvent({event:{}})
//         let createTrigger = await services.createOneTrigger({
//             trigger: {
//                 data: {
//                     name: "BakaTrigger",
//                     eventId: event[0].id,
//                 },
//             },
//         })
//         expect(
//             createTrigger.name === "BakaTrigger" &&
//                 createTrigger.eventId === event[0].id
//         ).toBe(true)
//         let updateTrigger = await services.updateOneTrigger({
//             trigger: {
//                 where: {
//                     id: createTrigger.id,
//                 },
//                 data: {
//                     name: "BakaTriggerUpdated",
//                 },
//             },
//         })
//         expect(
//             updateTrigger.name === "BakaTriggerUpdated" &&
//                 updateTrigger.eventId === event[0].id
//         ).toBe(true)
//         let readTrigger = await services.readOneTrigger({
//             trigger: {
//                 where: {
//                     id: createTrigger.id,
//                 },
//             },
//         })
//         expect(
//             readTrigger?.name === "BakaTriggerUpdated" &&
//                 readTrigger.eventId === event[0].id
//         ).toBe(true)
//         let deleteTrigger = await services.deleteOneTrigger({
//             trigger: {
//                 where: {
//                     id: createTrigger.id,
//                 },
//             },
//         })
//         expect(
//             deleteTrigger.name === "BakaTriggerUpdated" &&
//                 deleteTrigger.eventId ===
//                     event[0].id &&
//                 deleteTrigger !== null
//         ).toBe(true)
//     }, 60000)
//     test("CRUD Many Trigger", async () => {
// 		let event = await services.readManyEvent({event:{}})
//         let createMany = [
//             {
//                 trigger: {
//                     data: {
//                         name: "BakaTrigger",
//                         eventId: event[0].id,
//                     },
//                 },
//             },
//             {
//                 trigger: {
//                     data: {
//                         name: "BakaTrigger",
//                         eventId: event[0].id,
//                     },
//                 },
//             },
//             {
//                 trigger: {
//                     data: {
//                         name: "BakaTrigger",
//                         eventId: event[0].id,
//                     },
//                 },
//             },
//         ]
//         let deleteMany: any = []
//         let triggers = await services.createManyTrigger(createMany)
//         expect(triggers.length > 0).toBe(true)
//         for (let index in triggers) {
//             expect(
//                 triggers[index].name === createMany[index].trigger.data.name &&
//                     triggers[index].eventId ===
//                         createMany[index].trigger.data.eventId
//             ).toBe(true)
//             deleteMany.push({
//                 trigger: {
//                     where: {
//                         id: triggers[index].id,
//                     },
//                 },
//             })
//         }
//         let updateMany = {
//             trigger: {
//                 where: {
//                     name: "BakaTrigger",
//                 },
//                 data: {
//                     name: "BakaTriggerUpdated",
//                 },
//             },
//         }
//         let updateManyTriggers = await services.updateManyTrigger(updateMany)
//         let updateManykeys = {
//             count: 1,
//         }
//         expect(
//             updateManyTriggers.toString() === updateManykeys.toString()
//         ).toBe(true)
//         let readMany = {
//             trigger: {
//                 where: {
//                     name: "BakaTriggerUpdated",
//                 },
//             },
//         }
//         triggers = await services.readManyTrigger(readMany)
//         expect(triggers.length > 0).toBe(true)
//         for (let trigger of triggers) {
//             expect(
//                 trigger?.name === "BakaTriggerUpdated" &&
//                     trigger.eventId === event[0].id
//             ).toBe(true)
//         }
//         triggers = await services.deleteManyTrigger(deleteMany)
//         expect(triggers.length > 0).toBe(true)
//         for (let trigger of triggers) {
//             expect(
//                 trigger.name === "BakaTriggerUpdated" &&
//                     trigger.eventId ===
//                         event[0].id &&
//                     trigger !== null
//             ).toBe(true)
//         }
//     }, 60000)
// })
// describe("ActionSequence", () => {
//     test("CRUD ActionSequence", async () => {
//         let createActionSequence = await services.createOneActionSequence({
//             actionSequence: {
//                 data: {
//                     Action: "BakaAction",
//                     order: 12,
//                     time: new Date(),
//                 },
//             },
//         })
//         expect(
//             createActionSequence.Action === "BakaAction" &&
//                 createActionSequence.order === 12
//         ).toBe(true)
//         let updateActionSequence = await services.updateOneActionSequence({
//             actionSequence: {
//                 where: {
//                     id: createActionSequence.id,
//                 },
//                 data: {
//                     order: 11,
//                 },
//             },
//         })
//         expect(
//             updateActionSequence.Action === "BakaAction" &&
//                 updateActionSequence.order === 11
//         ).toBe(true)
//         let readActionSequence = await services.readOneActionSequence({
//             actionSequence: {
//                 where: {
//                     id: createActionSequence.id,
//                 },
//             },
//         })
//         expect(
//             readActionSequence?.Action === "BakaAction" &&
//                 readActionSequence?.order === 11
//         ).toBe(true)
//         let deleteActionSequence = await services.deleteOneActionSequence({
//             actionSequence: {
//                 where: {
//                     id: createActionSequence.id,
//                 },
//             },
//         })
//         expect(
//             deleteActionSequence.Action === "BakaAction" &&
//                 deleteActionSequence.order === 11 &&
//                 deleteActionSequence !== null
//         ).toBe(true)
//     }, 60000)
//     test("CRUD Many ActionSequence", async () => {
//         let createMany = [
//             {
//                 actionSequence: {
//                     data: {
//                         Action: "BakaAction1",
//                         order: 12,
//                         time: new Date(),
//                     },
//                 },
//                 select: {
//                     id: true,
//                     Action: true,
//                     time: true,
//                     order: true,
//                     createdAt: true,
//                 },
//             },
//             {
//                 actionSequence: {
//                     data: {
//                         Action: "BakaAction2",
//                         order: 12,
//                         time: new Date(),
//                     },
//                 },
//                 select: {
//                     id: true,
//                     Action: true,
//                     time: true,
//                     order: true,
//                     createdAt: true,
//                 },
//             },
//             {
//                 actionSequence: {
//                     data: {
//                         Action: "BakaAction3",
//                         order: 12,
//                         time: new Date(),
//                     },
//                 },
//                 select: {
//                     id: true,
//                     Action: true,
//                     time: true,
//                     order: true,
//                     createdAt: true,
//                 },
//             },
//         ]
//         let deleteMany: any = []
//         let actionSequences = await services.createManyActionSequence(
//             createMany
//         )
//         expect(actionSequences.length > 0).toBe(true)
//         for (let index in actionSequences) {
//             expect(
//                 actionSequences[index].action ===
//                     createMany[index].actionSequence.data.Action &&
//                     actionSequences[index].order ===
//                         createMany[index].actionSequence.data.order &&
//                     actionSequences[index].time.getTime() ===
//                         createMany[index].actionSequence.data.time.getTime()
//             ).toBe(true)
//             deleteMany.push({
//                 actionSequence: {
//                     where: {
//                         id: actionSequences[index].id,
//                     },
//                 },
//             })
//         }
//         let updateMany = {
//             actionSequence: {
//                 where: {
//                     order: 12,
//                 },
//                 data: {
//                     order: 11,
//                 },
//             },
//         }
//         let updateManyActionSequences = await services.updateManyActionSequence(
//             updateMany
//         )
//         expect(updateManyActionSequences.count > 0).toBe(true)
//         let readMany = {
//             actionSequence: {
//                 where: {
//                     order: 11,
//                 },
//             },
//         }
//         actionSequences = await services.readManyActionSequence(readMany)
//         expect(actionSequences.length > 0).toBe(true)
//         for (let actionSequence of actionSequences) {
//             expect(actionSequence?.order).toBe(11)
//         }
//         actionSequences = await services.deleteManyActionSequence(deleteMany)
//         expect(actionSequences.length > 0).toBe(true)
//         for (let actionSequence of actionSequences) {
//             expect(actionSequence.order === 11 && actionSequence !== null).toBe(
//                 true
//             )
//         }
//     }, 60000)
// })
// describe("Schedule", () => {
//     test("CRUD Schedule", async () => {
// 		let cycle = await services.readManyCycle({cycle:{}})
//         let createSchedule = await services.createOneSchedule({
//             schedule: {
//                 data: {
//                     cycleId: cycle[0].id,
//                 },
//             },
//         })
//         expect(
//             createSchedule.cycleId === cycle[0].id
//         ).toBe(true)
//         let updateSchedule = await services.updateOneSchedule({
//             schedule: {
//                 where: {
//                     id: createSchedule.id,
//                 },
//                 data: {},
//             },
//         })
//         expect(
//             updateSchedule.cycleId === cycle[0].id
//         ).toBe(true)
//         let readSchedule = await services.readOneSchedule({
//             schedule: {
//                 where: {
//                     id: createSchedule.id,
//                 },
//             },
//         })
//         expect(
//             readSchedule?.cycleId === cycle[0].id
//         ).toBe(true)
//         let deleteSchedule = await services.deleteOneSchedule({
//             schedule: {
//                 where: {
//                     id: createSchedule.id,
//                 },
//             },
//         })
//         expect(
//             deleteSchedule.cycleId === cycle[0].id &&
//                 deleteSchedule !== null
//         ).toBe(true)
//     }, 60000)
//     test("CRUD Many Schedule", async () => {
// 		let cycle = await services.readManyCycle({cycle:{}})
//         let createMany = [
//             {
//                 schedule: {
//                     data: {
//                         cycleId: cycle[0].id,
//                     },
//                 },
//             },
//             {
//                 schedule: {
//                     data: {
//                         cycleId: cycle[0].id,
//                     },
//                 },
//             },
//             {
//                 schedule: {
//                     data: {
//                         cycleId: cycle[0].id,
//                     },
//                 },
//             },
//         ]
//         let deleteMany: any = []
//         let schedules = await services.createManySchedule(createMany)
//         expect(schedules.length > 0).toBe(true)
//         for (let index in schedules) {
//             expect(
//                 schedules[index].cycleId ===
//                     createMany[index].schedule.data.cycleId
//             ).toBe(true)
//             deleteMany.push({
//                 schedule: {
//                     where: {
//                         id: schedules[index].id,
//                     },
//                 },
//             })
//         }
//         let updateMany = {
//             schedule: {
//                 where: {
//                     cycleId: cycle[0].id,
//                 },
//                 data: {},
//             },
//         }
//         let updateManySchedules = await services.updateManySchedule(updateMany)
//         let updateManykeys = {
//             count: 1,
//         }
//         expect(
//             updateManySchedules.toString() === updateManykeys.toString()
//         ).toBe(true)
//         let readMany = {
//             schedule: {
//                 where: {
//                     cycleId: cycle[0].id,
//                 },
//             },
//         }
//         schedules = await services.readManySchedule(readMany)
//         expect(schedules.length > 0).toBe(true)
//         for (let schedule of schedules) {
//             expect(
//                 schedule?.cycleId === cycle[0].id
//             ).toBe(true)
//         }
//         schedules = await services.deleteManySchedule(deleteMany)
//         expect(schedules.length > 0).toBe(true)
//         for (let schedule of schedules) {
//             expect(
//                 schedule.cycleId === cycle[0].id &&
//                     schedule !== null
//             ).toBe(true)
//         }
//     }, 60000)
// })
// describe("AutomationLog", () => {
//     test("CRUD AutomationLog", async () => {
// 		let trigger = await services.readManyTrigger({trigger:{}})
//         let createAutomationLog = await services.createOneAutomationLog({
//             automationLog: {
//                 data: {
//                     fromDate: new Date(),
//                 },
//             },
//         })
//         expect(
//             Object.prototype.toString.call(createAutomationLog.fromDate) ===
//                 "[object Date]"
//         ).toBe(true)
//         let updateAutomationLog = await services.updateOneAutomationLog({
//             automationLog: {
//                 where: {
//                     id: createAutomationLog.id,
//                 },
//                 data: {
//                     triggerId: trigger[0].id,
//                 },
//             },
//         })
//         expect(updateAutomationLog.triggerId).toBe(
//             trigger[0].id
//         )
//         let readAutomationLog = await services.readOneAutomationLog({
//             automationLog: {
//                 where: {
//                     id: createAutomationLog.id,
//                 },
//             },
//         })
//         expect(readAutomationLog?.triggerId).toBe(
//             trigger[0].id
//         )
//         let deleteAutomationLog = await services.deleteOneAutomationLog({
//             automationLog: {
//                 where: {
//                     id: createAutomationLog.id,
//                 },
//             },
//         })
//         expect(
//             Object.prototype.toString.call(deleteAutomationLog.fromDate) ===
//                 "[object Date]"
//         ).toBe(true)
//         expect(deleteAutomationLog.triggerId).toBe(
//             trigger[0].id
//         )
//     }, 60000)
//     test("CRUD Many AutomationLog", async () => {
// 		let trigger = await services.readManyTrigger({trigger:{}})
//         let createMany = [
//             {
//                 automationLog: {
//                     data: {
//                         fromDate: new Date(),
//                     },
//                 },
//             },
//             {
//                 automationLog: {
//                     data: {
//                         fromDate: new Date(),
//                     },
//                 },
//             },
//             {
//                 automationLog: {
//                     data: {
//                         fromDate: new Date(),
//                     },
//                 },
//             },
//         ]
//         let deleteMany: any = []
//         let automationLogs = await services.createManyAutomationLog(createMany)
//         expect(automationLogs.length > 0).toBe(true)
//         for (let index in automationLogs) {
//             expect(
//                 Object.prototype.toString.call(
//                     automationLogs[index].fromDate
//                 ) === "[object Date]"
//             ).toBe(true)
//             deleteMany.push({
//                 automationLog: {
//                     where: {
//                         id: automationLogs[index].id,
//                     },
//                 },
//             })
//         }
//         let updateMany = {
//             automationLog: {
//                 where: {},
//                 data: {
//                     triggerId: trigger[0].id,
//                 },
//             },
//         }
//         let updateManyAutomationLogs = await services.updateManyAutomationLog(
//             updateMany
//         )
//         let updateManykeys = {
//             count: 1,
//         }
//         expect(
//             updateManyAutomationLogs.toString() === updateManykeys.toString()
//         ).toBe(true)
//         let readMany = {
//             automationLog: {
//                 where: { triggerId: trigger[0].id },
//             },
//         }
//         automationLogs = await services.readManyAutomationLog(readMany)
//         expect(automationLogs.length > 0).toBe(true)
//         for (let automationLog of automationLogs) {
//             expect(automationLog.triggerId).toBe(
//                 trigger[0].id
//             )
//         }
//         automationLogs = await services.deleteManyAutomationLog(deleteMany)
//         expect(automationLogs.length > 0).toBe(true)
//         for (let automationLog of automationLogs) {
//             expect(automationLog.triggerId).toBe(
//                 trigger[0].id
//             )
//         }
//     }, 60000)
// })
// describe("Event", () => {
//     test("CRUD Event", async () => {
// 		let eventType = await services.readManyEventType({eventType:{}})
// 		let actionSequence = await services.readManyActionSequence({actionSequence:{}})
//         let createEvent = await services.createOneEvent({
//             event: {
//                 data: {
//                     eventTypeId: eventType[0].id,
//                     actionSequenceId: actionSequence[0].id,
//                     Device: "BakaDevice",
//                 },
//             },
//             condition: {
//                 data: {
//                     Parameter: "BakaParameter",
//                 },
//             },
//         })
//         expect(
//             createEvent.Device === "BakaDevice" &&
//                 createEvent.eventTypeId ===
//                     eventType[0].id &&
//                 createEvent.actionSequenceId ===
//                     actionSequence[0].id
//         ).toBe(true)
//         let updateEvent = await services.updateOneEvent({
//             event: {
//                 where: {
//                     id: createEvent.id,
//                 },
//                 data: {
//                     Device: "BakaDeviceUpdated",
//                 },
//             },
//         })
//         expect(
//             updateEvent.Device === "BakaDeviceUpdated" &&
//                 createEvent.eventTypeId ===
//                     eventType[0].id &&
//                 createEvent.actionSequenceId ===
//                     actionSequence[0].id
//         ).toBe(true)
//         let readEvent = await services.readOneEvent({
//             event: {
//                 where: {
//                     id: createEvent.id,
//                 },
//             },
//         })
//         expect(
//             readEvent?.Device === "BakaDeviceUpdated" &&
//                 createEvent.eventTypeId ===
//                     eventType[0].id &&
//                 createEvent.actionSequenceId ===
//                     actionSequence[0].id
//         ).toBe(true)
//         let deleteEvent = await services.deleteOneEvent({
//             event: {
//                 where: {
//                     id: createEvent.id,
//                 },
//             },
//         })
//         expect(
//             deleteEvent.Device === "BakaDeviceUpdated" &&
//                 createEvent.eventTypeId ===
//                     eventType[0].id &&
//                 createEvent.actionSequenceId ===
//                     actionSequence[0].id
//         ).toBe(true)
//         expect(deleteEvent !== null).toBe(true)
//     }, 60000)
//     test("CRUD Many Event", async () => {
// 		let eventType = await services.readManyEventType({eventType:{}})
// 		let actionSequence = await services.readManyActionSequence({actionSequence:{}})
//         let createMany = [
//             {
//                 event: {
//                     data: {
//                         eventTypeId: eventType[0].id,
//                         actionSequenceId:
//                             actionSequence[0].id,
//                             Device: "BakaDevice",
//                     },
//                 },
//                 condition: {
//                     data: {
//                         Parameter: "BakaParameter",
//                     },
//                 },
//             },
//             {
//                 event: {
//                     data: {
//                         eventTypeId: eventType[0].id,
//                         actionSequenceId:
//                             actionSequence[0].id,
//                             Device: "BakaDevice",
//                     },
//                 },
//                 condition: {
//                     data: {
//                         Parameter: "BakaParameter",
//                     },
//                 },
//             },
//             {
//                 event: {
//                     data: {
//                         eventTypeId: eventType[0].id,
//                         actionSequenceId:
//                             actionSequence[0].id,
//                             Device: "BakaDevice",
//                     },
//                 },
//                 condition: {
//                     data: {
//                         Parameter: "BakaParameter",
//                     },
//                 },
//             },
//         ]
//         let deleteMany: any = []
//         let events = await services.createManyEvent(createMany)
//         expect(events.length > 0).toBe(true)
//         for (let index in events) {
//             expect(
//                 events[index].eventTypeId ===
//                     createMany[index].event.data.eventTypeId &&
//                     events[index].actionSequenceId ===
//                         createMany[index].event.data.actionSequenceId &&
//                     events[index].device === createMany[index].event.data.Device
//             ).toBe(true)
//             deleteMany.push({
//                 event: {
//                     where: {
//                         id: events[index].id,
//                     },
//                 },
//             })
//         }
//         let updateMany = {
//             event: {
//                 where: {
//                     Device: "BakaDevice",
//                 },
//                 data: {
//                     Device: "BakaDeviceUpdated",
//                 },
//             },
//         }
//         let updateManyEvents = await services.updateManyEvent(updateMany)
//         let updateManykeys = {
//             count: 1,
//         }
//         expect(updateManyEvents.toString() === updateManykeys.toString()).toBe(
//             true
//         )
//         let readMany = {
//             event: {
//                 where: {
//                     Device: "BakaDeviceUpdated",
//                 },
//             },
//         }
//         events = await services.readManyEvent(readMany)
//         expect(events.length > 0).toBe(true)
//         for (let event of events) {
//             expect(event.device).toBe("BakaDeviceUpdated")
//             expect(event.eventTypeId).toBe(
//                 eventType[0].id
//             )
//             expect(event.actionSequenceId).toBe(
//                 actionSequence[0].id
//             )
//         }
//         events = await services.deleteManyEvent(deleteMany)
//         expect(events.length > 0).toBe(true)
//         for (let event of events) {
//             expect(
//                 event.device === "BakaDeviceUpdated" &&
//                     event.eventTypeId ===
//                         eventType[0].id &&
//                     event.actionSequenceId ===
//                         actionSequence[0].id
//             ).toBe(true)
//             expect(event !== null).toBe(true)
//         }
//     }, 60000)
// })
// describe("Condition", () => {
//     test("CRUD Condition", async () => {
//         let createCondition = await services.createOneCondition({
//             condition: {
//                 data: {
//                     Parameter: "BakaParameter",
//                 },
//             },
//         })
//         expect(createCondition.Parameter === "BakaParameter").toBe(true)
//         let updateCondition = await services.updateOneCondition({
//             condition: {
//                 where: {
//                     id: createCondition.id,
//                 },
//                 data: {
//                     rangeMax: 60.5,
//                     rangeMin: 0,
//                 },
//             },
//         })
//         expect(updateCondition.Parameter).toBe("BakaParameter")
//         expect(updateCondition.rangeMax).toBe(60.5)
//         expect(updateCondition.rangeMin).toBe(0)
//         let readCondition = await services.readOneCondition({
//             condition: {
//                 where: {
//                     id: createCondition.id,
//                 },
//             },
//         })
//         expect(readCondition?.Parameter).toBe("BakaParameter")
//         expect(readCondition?.rangeMax).toBe(60.5)
//         expect(readCondition?.rangeMin).toBe(0)
//         let deleteCondition = await services.deleteOneCondition({
//             condition: {
//                 where: {
//                     id: createCondition.id,
//                 },
//             },
//         })
//         expect(deleteCondition.Parameter).toBe("BakaParameter")
//         expect(deleteCondition.rangeMax).toBe(60.5)
//         expect(deleteCondition.rangeMin).toBe(0)
//         expect(deleteCondition !== null).toBe(true)
//     }, 60000)
//     test("CRUD Many Condition", async () => {
//         let createMany = [
//             {
//                 condition: {
//                     data: {
//                         Parameter: "BakaParameter",
//                     },
//                 },
//             },
//             {
//                 condition: {
//                     data: {
//                         Parameter: "BakaParameter",
//                     },
//                 },
//             },
//             {
//                 condition: {
//                     data: {
//                         Parameter: "BakaParameter",
//                     },
//                 },
//             },
//         ]
//         let deleteMany: any = []
//         let conditions = await services.createManyCondition(createMany)
//         expect(conditions.length > 0).toBe(true)
//         for (let index in conditions) {
//             expect(
//                 conditions[index].parameter ===
//                     createMany[index].condition.data.Parameter
//             ).toBe(true)
//             deleteMany.push({
//                 condition: {
//                     where: {
//                         id: conditions[index].id,
//                     },
//                 },
//             })
//         }
//         let updateMany = {
//             condition: {
//                 where: {
//                     Parameter: "BakaParameter",
//                 },
//                 data: {
//                     rangeMax: 60.5,
//                     rangeMin: 0,
//                 },
//             },
//         }
//         let updateManyConditions = await services.updateManyCondition(
//             updateMany
//         )
//         let updateManykeys = {
//             count: 1,
//         }
//         expect(
//             updateManyConditions.toString() === updateManykeys.toString()
//         ).toBe(true)
//         let readMany = {
//             condition: {
//                 where: {
//                     Parameter: "BakaParameter",
//                 },
//             },
//         }
//         conditions = await services.readManyCondition(readMany)
//         expect(conditions.length > 0).toBe(true)
//         for (let condition of conditions) {
//             expect(condition.parameter).toBe("BakaParameter")
//             expect(condition.rangeMax).toBe(60.5)
//             expect(condition.rangeMin).toBe(0)
//         }
//         conditions = await services.deleteManyCondition(deleteMany)
//         expect(conditions.length > 0).toBe(true)
//         for (let condition of conditions) {
//             expect(condition.parameter).toBe("BakaParameter")
//             expect(condition.rangeMax).toBe(60.5)
//             expect(condition.rangeMin).toBe(0)
//             expect(condition !== null).toBe(true)
//         }
//     }, 60000)
// })
// describe("Project", () => {
//     test("CRUD Project", async () => {
// 		let organization = await services.readManyOrganization({organization:{}})
//         let createProject = await services.createOneProject({
//             project: {
//                 data: {
//                     name: "BakaProject",
//                     organizationId: organization[0].id,
//                 },
//             },
//         })
//         expect(
//             createProject.name === "BakaProject" &&
//                 createProject.organizationId ===
//                     organization[0].id
//         ).toBe(true)
//         let updateProject = await services.updateOneProject({
//             project: {
//                 where: {
//                     id: createProject.id,
//                 },
//                 data: {
//                     name: "BakaProjectUpdated",
//                 },
//             },
//         })
//         expect(
//             updateProject.name === "BakaProjectUpdated" &&
//                 updateProject.organizationId ===
//                     organization[0].id
//         ).toBe(true)
//         let readProject = await services.readOneProject({
//             project: {
//                 where: {
//                     id: createProject.id,
//                 },
//             },
//         })
//         expect(
//             readProject?.name === "BakaProjectUpdated" &&
//                 readProject?.organizationId ===
//                     organization[0].id
//         ).toBe(true)
//         let deleteProject = await services.deleteOneProject({
//             project: {
//                 where: {
//                     id: createProject.id,
//                 },
//                 select: {
//                     id: true,
//                     name: true,
//                     description: true,
//                     status: true,
//                     Devices: true,
//                     accessCategory: true,
//                     installationDate: true,
//                     serviceReport: true,
//                     isLocked: true,
//                     isDeleted: true,
//                     createdAt: true,
//                     updatedAt: true,
// 					organizationId: true,
//                 },
//             },
//         })
//         expect(deleteProject.organizationId).toBe(organization[0].id)
//         expect(deleteProject !== null).toBe(true)
//     }, 60000)
//     test("CRUD Many Project", async () => {
// 		let organization = await services.readManyOrganization({organization:{}})
//         let createMany = [
//             {
//                 project: {
//                     data: {
//                         name: "BakaProject1",
//                         organizationId: organization[0].id,
//                     },
//                 },
//             },
//             {
//                 project: {
//                     data: {
//                         name: "BakaProject2",
//                         organizationId: organization[0].id,
//                     },
//                 },
//             },
//             {
//                 project: {
//                     data: {
//                         name: "BakaProject3",
//                         organizationId: organization[0].id,
//                     },
//                 },
//             },
//         ]
//         let deleteMany: any = []
//         let projects = await services.createManyProject(createMany)
//         expect(projects.length > 0).toBe(true)
//         for (let index in projects) {
//             expect(
//                 projects[index].name === createMany[index].project.data.name &&
//                     projects[index].organizationId ===
//                         createMany[index].project.data.organizationId
//             ).toBe(true)
//             deleteMany.push({
//                 project: {
//                     where: {
//                         id: projects[index].id,
//                     },
//                 },
//             })
//         }
//         let updateMany = {
//             project: {
//                 where: {
//                     name: "BakaProject3",
//                 },
//                 data: {
//                     name: "BakaProjectUpdated",
//                 },
//             },
//         }
//         let updateManyProjects = await services.updateManyProject(updateMany)
//         let updateManykeys = {
//             count: 1,
//         }
//         expect(
//             updateManyProjects.toString() === updateManykeys.toString()
//         ).toBe(true)
//         let readMany = {
//             project: {
//                 where: {
//                     name: "BakaProjectUpdated",
//                 },
//             },
//         }
//         projects = await services.readManyProject(readMany)
//         expect(projects.length > 0).toBe(true)
//         for (let project of projects) {
//             expect(
//                 project.name === "BakaProjectUpdated" &&
//                     project.organizationId ===
//                         organization[0].id
//             ).toBe(true)
//         }
//         projects = await services.deleteManyProject(deleteMany)
//         expect(projects.length > 0).toBe(true)
//         for (let project of projects) {
//             expect(
//                 project.organizationId ===
//                     organization[0].id
//             ).toBe(true)
//         }
//     }, 60000)
// })
// describe("ProjectType", () => {
//     test("CRUD ProjectType", async () => {
// 		let organization = await services.readManyOrganization({organization:{}})
//         let createProjectType = await services.createOneProjectType({
//             projectType: {
//                 data: {
//                     name: "BakaProjectType",
//                     organizationId: organization[0].id,
//                 },
//             },
//         })
//         expect(
//             createProjectType.name === "BakaProjectType" &&
//                 createProjectType.organizationId ===
//                     organization[0].id
//         ).toBe(true)
//         let updateProjectType = await services.updateOneProjectType({
//             projectType: {
//                 where: {
//                     id: createProjectType.id,
//                 },
//                 data: {
//                     name: "BakaProjectTypeUpdated",
//                 },
//             },
//         })
//         expect(
//             updateProjectType.name === "BakaProjectTypeUpdated" &&
//                 updateProjectType.organizationId ===
//                     organization[0].id
//         ).toBe(true)
//         let readProjectType = await services.readOneProjectType({
//             projectType: {
//                 where: {
//                     id: createProjectType.id,
//                 },
//             },
//         })
//         expect(
//             readProjectType?.name === "BakaProjectTypeUpdated" &&
//                 readProjectType?.organizationId ===
//                     organization[0].id
//         ).toBe(true)
//         let deleteProjectType = await services.deleteOneProjectType({
//             projectType: {
//                 where: {
//                     id: createProjectType.id,
//                 },
//                 select: {
//                     id: true,
//                     name: true,
//                     createdAt: true,
// 					organizationId: true,
//                 },
//             },
//         })
//         expect(deleteProjectType.name).toBe("BakaProjectTypeUpdated")
// 		expect(deleteProjectType.organizationId).toBe(organization[0].id)
//         expect(deleteProjectType !== null).toBe(true)
//     }, 60000)
//     test("CRUD Many ProjectType", async () => {
// 		let organization = await services.readManyOrganization({organization:{}})
//         let createMany = [
//             {
//                 projectType: {
//                     data: {
//                         name: "BakaProjectType1",
//                         organizationId: organization[0].id,
//                     },
//                 },
//             },
//             {
//                 projectType: {
//                     data: {
//                         name: "BakaProjectType2",
//                         organizationId: organization[0].id,
//                     },
//                 },
//             },
//             {
//                 projectType: {
//                     data: {
//                         name: "BakaProjectType3",
//                         organizationId: organization[0].id,
//                     },
//                 },
//             },
//         ]
//         let deleteMany: any = []
//         let projectTypes = await services.createManyProjectType(createMany)
//         expect(projectTypes.length > 0).toBe(true)
//         for (let index in projectTypes) {
//             expect(
//                 projectTypes[index].name ===
//                     createMany[index].projectType.data.name &&
//                     projectTypes[index].organizationId ===
//                         createMany[index].projectType.data.organizationId
//             ).toBe(true)
//             deleteMany.push({
//                 projectType: {
//                     where: {
//                         id: projectTypes[index].id,
//                     },
//                 },
//             })
//         }
//         let updateMany = {
//             projectType: {
//                 where: {
//                     name: "BakaProjectType3",
//                 },
//                 data: {
//                     name: "BakaProjectTypeUpdated",
//                 },
//             },
//         }
//         let updateManyProjectTypes = await services.updateManyProjectType(
//             updateMany
//         )
//         let updateManykeys = {
//             count: 1,
//         }
//         expect(
//             updateManyProjectTypes.toString() === updateManykeys.toString()
//         ).toBe(true)
//         let readMany = {
//             projectType: {
//                 where: {
//                     name: "BakaProjectTypeUpdated",
//                 },
//             },
//         }
//         projectTypes = await services.readManyProjectType(readMany)
//         expect(projectTypes.length > 0).toBe(true)
//         for (let projectType of projectTypes) {
//             expect(
//                 projectType.name === "BakaProjectTypeUpdated" &&
//                     projectType.organizationId ===
//                         organization[0].id
//             ).toBe(true)
//         }
//         projectTypes = await services.deleteManyProjectType(deleteMany)
//         expect(projectTypes.length > 0).toBe(true)
//         for (let projectType of projectTypes) {
// 			expect(projectType.organizationId).toBe(organization[0].id)
//             expect(projectType !== null).toBe(true)
//         }
//     }, 60000)
// })
// describe("OperatingUnit", () => {
//     test("CRUD OperatingUnit", async () => {
// 		let project = await services.readManyProject({project:{}})
//         let createOperatingUnit = await services.createOneOperatingUnit({
//             operatingUnit: {
//                 data: {
//                     name: "BakaOperatingUnit",
//                     projectId: project[0].id,
//                 },
//             },
//         })
//         expect(
//             createOperatingUnit.name === "BakaOperatingUnit" &&
//                 createOperatingUnit.projectId ===
//                     project[0].id
//         ).toBe(true)
//         let updateOperatingUnit = await services.updateOneOperatingUnit({
//             operatingUnit: {
//                 where: {
//                     id: createOperatingUnit.id,
//                 },
//                 data: {
//                     name: "BakaOperatingUnitUpdated",
//                 },
//             },
//         })
//         expect(
//             updateOperatingUnit.name === "BakaOperatingUnitUpdated" &&
//                 updateOperatingUnit.projectId ===
//                     project[0].id
//         ).toBe(true)
//         let readOperatingUnit = await services.readOneOperatingUnit({
//             operatingUnit: {
//                 where: {
//                     id: createOperatingUnit.id,
//                 },
//             },
//         })
//         expect(
//             readOperatingUnit?.name === "BakaOperatingUnitUpdated" &&
//                 readOperatingUnit?.projectId ===
//                     project[0].id
//         ).toBe(true)
//         let deleteOperatingUnit = await services.deleteOneOperatingUnit({
//             operatingUnit: {
//                 where: {
//                     name_projectId: {
//                         name: updateOperatingUnit.name,
//                         projectId: createOperatingUnit.projectId,
//                     },
//                 },
//                 select: {
//                     id: true,
//                     name: true,
//                     Devices: true,
//                     isDeleted: true,
//                     createdAt: true,
//                 },
//             },
//         })
//         expect(deleteOperatingUnit.name).toBe("BakaOperatingUnitUpdated")
//         expect(deleteOperatingUnit !== null).toBe(true)
//     }, 60000)
//     test("CRUD Many OperatingUnit", async () => {
// 		let project = await services.readManyProject({project:{}})
//         let createMany = [
//             {
//                 operatingUnit: {
//                     data: {
//                         name: "BakaOperatingUnit1",
//                         projectId: project[0].id,
//                     },
//                 },
//             },
//             {
//                 operatingUnit: {
//                     data: {
//                         name: "BakaOperatingUnit2",
//                         projectId: project[0].id,
//                     },
//                 },
//             },
//             {
//                 operatingUnit: {
//                     data: {
//                         name: "BakaOperatingUnit3",
//                         projectId: project[0].id,
//                     },
//                 },
//             },
//         ]
//         let deleteMany: any = []
//         let operatingUnits = await services.createManyOperatingUnit(createMany)
//         expect(operatingUnits.length > 0).toBe(true)
//         for (let index in operatingUnits) {
//             expect(
//                 operatingUnits[index].name ===
//                     createMany[index].operatingUnit.data.name &&
//                     operatingUnits[index].projectId ===
//                         createMany[index].operatingUnit.data.projectId
//             ).toBe(true)
//             deleteMany.push({
//                 operatingUnit: {
//                     where: {
//                         id: operatingUnits[index].id,
//                     },
//                 },
//             })
//         }
//         let updateMany = {
//             operatingUnit: {
//                 where: {
//                     name: "BakaOperatingUnit3",
//                 },
//                 data: {
//                     name: "BakaOperatingUnitUpdatedMany",
//                 },
//             },
//         }
//         let updateManyOperatingUnits = await services.updateManyOperatingUnit(
//             updateMany
//         )
//         let updateManykeys = {
//             count: 1,
//         }
//         expect(
//             updateManyOperatingUnits.toString() === updateManykeys.toString()
//         ).toBe(true)
//         let readMany = {
//             operatingUnit: {
//                 where: {
//                     name: "BakaOperatingUnitUpdatedMany",
//                 },
//             },
//         }
//         operatingUnits = await services.readManyOperatingUnit(readMany)
//         expect(operatingUnits.length > 0).toBe(true)
//         for (let operatingUnit of operatingUnits) {
//             expect(
//                 operatingUnit.name === "BakaOperatingUnitUpdatedMany" &&
//                     operatingUnit.projectId ===
//                         project[0].id
//             ).toBe(true)
//         }
//         operatingUnits = await services.deleteManyOperatingUnit(deleteMany)
//         expect(operatingUnits.length > 0).toBe(true)
//         for (let operatingUnit of operatingUnits) {
//             expect(operatingUnit.projectId).toBe(
//                 project[0].id
//             )
//             expect(operatingUnit !== null).toBe(true)
//         }
//     }, 60000)
// })
// describe("OperatingUnitType", () => {
//     test("CRUD OperatingUnitType", async () => {
// 		let project = await services.readManyProject({project:{}})
//         let createOperatingUnitType = await services.createOneOperatingUnitType(
//             {
//                 operatingUnitType: {
//                     data: {
//                         name: "BakaOperatingUnit",
//                         projectId: project[0].id,
//                     },
//                 },
//             }
//         )
//         expect(
//             createOperatingUnitType.name === "BakaOperatingUnit" &&
//                 createOperatingUnitType.projectId ===
//                     project[0].id
//         ).toBe(true)
//         let updateOperatingUnitType = await services.updateOneOperatingUnitType(
//             {
//                 operatingUnitType: {
//                     where: {
//                         id: createOperatingUnitType.id,
//                     },
//                     data: {
//                         name: "BakaOperatingUnitUpdated",
//                     },
//                 },
//             }
//         )
//         expect(
//             updateOperatingUnitType.name === "BakaOperatingUnitUpdated" &&
//                 updateOperatingUnitType.projectId ===
//                     project[0].id
//         ).toBe(true)
//         let readOperatingUnitType = await services.readOneOperatingUnitType({
//             operatingUnitType: {
//                 where: {
//                     id: createOperatingUnitType.id,
//                 },
//             },
//         })
//         expect(
//             readOperatingUnitType?.name === "BakaOperatingUnitUpdated" &&
//                 readOperatingUnitType?.projectId ===
//                     project[0].id
//         ).toBe(true)
//         let deleteOperatingUnitType = await services.deleteOneOperatingUnitType(
//             {
//                 operatingUnitType: {
//                     where: {
//                         id: updateOperatingUnitType.id,
//                     },
//                     select: {
//                         id: true,
//                         name: true,
//                         createdAt: true,
//                     },
//                 },
//             }
//         )
//         expect(
//             deleteOperatingUnitType.name === "BakaOperatingUnitUpdated"
//         ).toBe(true)
//         expect(deleteOperatingUnitType !== null).toBe(true)
//     }, 60000)
//     test("CRUD Many OperatingUnitType", async () => {
// 		let project = await services.readManyProject({project:{}})
//         let createMany = [
//             {
//                 operatingUnitType: {
//                     data: {
//                         name: "BakaOperatingUnit1",
//                         projectId: project[0].id,
//                     },
//                 },
//             },
//             {
//                 operatingUnitType: {
//                     data: {
//                         name: "BakaOperatingUnit2",
//                         projectId: project[0].id,
//                     },
//                 },
//             },
//             {
//                 operatingUnitType: {
//                     data: {
//                         name: "BakaOperatingUnit3",
//                         projectId: project[0].id,
//                     },
//                 },
//             },
//         ]
//         let deleteMany: any = []
//         let operatingUnitTypes = await services.createManyOperatingUnitType(
//             createMany
//         )
//         expect(operatingUnitTypes.length > 0).toBe(true)
//         for (let index in operatingUnitTypes) {
//             expect(
//                 operatingUnitTypes[index].name ===
//                     createMany[index].operatingUnitType.data.name &&
//                     operatingUnitTypes[index].projectId ===
//                         createMany[index].operatingUnitType.data.projectId
//             ).toBe(true)
//             deleteMany.push({
//                 operatingUnitType: {
//                     where: {
//                         id: operatingUnitTypes[index].id,
//                     },
//                 },
//             })
//         }
//         let updateMany = {
//             operatingUnitType: {
//                 where: {
//                     name: "BakaOperatingUnit3",
//                 },
//                 data: {
//                     name: "BakaOperatingUnitUpdated",
//                 },
//             },
//         }
//         let updateManyOperatingUnitTypes =
//             await services.updateManyOperatingUnitType(updateMany)
//         let updateManykeys = {
//             count: 1,
//         }
//         expect(
//             updateManyOperatingUnitTypes.toString() ===
//                 updateManykeys.toString()
//         ).toBe(true)
//         let readMany = {
//             operatingUnitType: {
//                 where: {
//                     name: "BakaOperatingUnitUpdated",
//                 },
//             },
//         }
//         operatingUnitTypes = await services.readManyOperatingUnitType(readMany)
//         expect(operatingUnitTypes.length > 0).toBe(true)
//         for (let operatingUnitType of operatingUnitTypes) {
//             expect(
//                 operatingUnitType.name === "BakaOperatingUnitUpdated" &&
//                     operatingUnitType.projectId ===
//                         project[0].id
//             ).toBe(true)
//         }
//         operatingUnitTypes = await services.deleteManyOperatingUnitType(
//             deleteMany
//         )
//         expect(operatingUnitTypes.length > 0).toBe(true)
//         for (let operatingUnitType of operatingUnitTypes) {
//             expect(operatingUnitType.projectId).toBe(
//                 project[0].id
//             )
//         }
//     }, 60000)
// })
// describe("Segment", () => {
//     test("CRUD Segment", async () => {
// 		let operatingUnit = await services.readManyOperatingUnit({operatingUnit:{}})
// 		let project = await services.readManyProject({project:{}})
//         let createSegment = await services.createOneSegment({
//             segment: {
//                 data: {
//                     name: "BakaSegment",
//                     operatingUnitId: operatingUnit[0].id,
//                     projectId: project[0].id,
//                 },
//             },
//         })
//         expect(
//             createSegment.name === "BakaSegment" &&
//                 createSegment.operatingUnitId ===
//                     operatingUnit[0].id &&
//                 createSegment.projectId ===
//                     project[0].id
//         ).toBe(true)
//         let updateSegment = await services.updateOneSegment({
//             segment: {
//                 where: {
//                     id: createSegment.id,
//                 },
//                 data: {
//                     name: "BakaSegmentUpdated",
//                 },
//             },
//         })
//         expect(
//             updateSegment.name === "BakaSegmentUpdated" &&
//                 updateSegment.operatingUnitId ===
//                     operatingUnit[0].id &&
//                 updateSegment.projectId ===
//                     project[0].id
//         ).toBe(true)
//         let readSegment = await services.readOneSegment({
//             segment: {
//                 where: {
//                     id: createSegment.id,
//                 },
//             },
//         })
//         expect(
//             readSegment?.name === "BakaSegmentUpdated" &&
//                 readSegment?.operatingUnitId ===
//                     operatingUnit[0].id &&
//                 readSegment?.projectId ===
//                     project[0].id
//         ).toBe(true)
//         let deleteSegment = await services.deleteOneSegment({
//             segment: {
//                 where: {
//                     id: createSegment.id,
//                 },
//                 select: {
//                     id: true,
//                     name: true,
//                     operatingUnitId: true,
//                     projectId: true,
//                     createdAt: true,
//                 },
//             },
//         })
//         expect(
//             deleteSegment.name === "BakaSegmentUpdated" &&
//                 deleteSegment.operatingUnitId ===
//                     operatingUnit[0].id &&
//                 deleteSegment.projectId ===
//                     project[0].id
//         ).toBe(true)
//         expect(deleteSegment !== null).toBe(true)
//     }, 60000)
//     test("CRUD Many Segment", async () => {
// 		let project = await services.readManyProject({project:{}})
// 		let operatingUnit = await services.readManyOperatingUnit({operatingUnit:{}})
//         let createMany = [
//             {
//                 segment: {
//                     data: {
//                         name: "BakaSegment0",
//                         operatingUnitId: operatingUnit[0].id,
//                         projectId: project[0].id,
//                     },
//                 },
//             },
//             {
//                 segment: {
//                     data: {
//                         name: "BakaSegment2",
//                         operatingUnitId: operatingUnit[0].id,
//                         projectId: project[0].id,
//                     },
//                 },
//             },
//             {
//                 segment: {
//                     data: {
//                         name: "BakaSegment3",
//                         operatingUnitId: operatingUnit[0].id,
//                         projectId: project[0].id,
//                     },
//                 },
//             },
//         ]
//         let deleteMany: any = []
//         let segments = await services.createManySegment(createMany)
//         expect(segments.length > 0).toBe(true)
//         for (let index in segments) {
//             expect(
//                 segments[index].name === createMany[index].segment.data.name &&
//                     segments[index].operatingUnitId ===
//                         createMany[index].segment.data.operatingUnitId &&
//                     segments[index].projectId ===
//                         createMany[index].segment.data.projectId
//             ).toBe(true)
//             deleteMany.push({
//                 segment: {
//                     where: {
//                         id: segments[index].id,
//                     },
//                 },
//             })
//         }
//         let updateMany = {
//             segment: {
//                 where: {
//                     name: "BakaSegment0",
//                 },
//                 data: {
//                     name: "BakaSegment1",
//                 },
//             },
//         }
//         let updateManySegments = await services.updateManySegment(updateMany)
//         let updateManykeys = {
//             count: 1,
//         }
//         expect(
//             updateManySegments.toString() === updateManykeys.toString()
//         ).toBe(true)
//         let readMany = {
//             segment: {
//                 where: {
//                     name: "BakaSegment1",
//                 },
//             },
//         }
//         segments = await services.readManySegment(readMany)
//         expect(segments.length > 0).toBe(true)
//         for (let segment of segments) {
//             expect(
//                 segment.name === "BakaSegment1" &&
//                     segment.operatingUnitId ===
//                         operatingUnit[0].id &&
//                     segment.projectId === project[0].id
//             ).toBe(true)
//         }
//         segments = await services.deleteManySegment(deleteMany)
//         let i = 0
//         expect(segments.length > 0).toBe(true)
//         for (let segment of segments) {
//             i += 1
//             expect(
//                 segment.name === "BakaSegment" + i &&
//                     segment.operatingUnitId ===
//                         operatingUnit[0].id &&
//                     segment.projectId === project[0].id
//             ).toBe(true)
//             expect(segment !== null).toBe(true)
//         }
//     }, 60000)
// })
// describe("Document", () => {
//     test("CRUD Document", async () => {
//         let createDocument = await services.createOneDocument({
//             document: {
//                 data: {
//                     name: "BakaDocument",
//                     url: "https://bakayaro.wavefuel.com",
//                 },
//                 select: {
//                     id: true,
//                     name: true,
//                     type: true,
//                     url: true,
//                     createdAt: true,
//                 },
//             },
//         })
//         expect(
//             createDocument.name === "BakaDocument" &&
//                 createDocument.url === "https://bakayaro.wavefuel.com"
//         ).toBe(true)
//         let updateDocument = await services.updateOneDocument({
//             document: {
//                 where: {
//                     id: createDocument.id,
//                 },
//                 data: {
//                     name: "BakaDocumentUpdated",
//                 },
//             },
//         })
//         expect(
//             updateDocument.name === "BakaDocumentUpdated" &&
//                 updateDocument.url === "https://bakayaro.wavefuel.com"
//         ).toBe(true)
//         let readDocument = await services.readOneDocument({
//             document: {
//                 where: {
//                     id: createDocument.id,
//                 },
//             },
//         })
//         expect(
//             readDocument?.name === "BakaDocumentUpdated" &&
//                 readDocument?.url === "https://bakayaro.wavefuel.com"
//         ).toBe(true)
//         let deleteDocument = await services.deleteOneDocument({
//             document: {
//                 where: {
//                     id: createDocument.id,
//                 },
//                 select: {
//                     id: true,
//                     name: true,
//                     type: true,
//                     url: true,
//                     createdAt: true,
//                 },
//             },
//         })
//         expect(
//             deleteDocument.name === "BakaDocumentUpdated" &&
//                 deleteDocument.url === "https://bakayaro.wavefuel.com"
//         ).toBe(true)
//         expect(deleteDocument !== null).toBe(true)
//     }, 60000)
//     test("CRUD Many Document", async () => {
//         let createMany = [
//             {
//                 document: {
//                     data: {
//                         name: "BakaDocument1",
//                         url: "https://bakayaro.wavefuel.com",
//                     },
//                 },
//             },
//             {
//                 document: {
//                     data: {
//                         name: "BakaDocument2",
//                         url: "https://bakayaro.wavefuel.com",
//                     },
//                 },
//             },
//             {
//                 document: {
//                     data: {
//                         name: "BakaDocument3",
//                         url: "https://bakayaro.wavefuel.com",
//                     },
//                 },
//             },
//         ]
//         let deleteMany: any = []
//         let documents = await services.createManyDocument(createMany)
//         expect(documents.length > 0).toBe(true)
//         for (let index in documents) {
//             expect(
//                 documents[index].name ===
//                     createMany[index].document.data.name &&
//                     documents[index].url === createMany[index].document.data.url
//             ).toBe(true)
//             deleteMany.push({
//                 document: {
//                     where: {
//                         id: documents[index].id,
//                     },
//                 },
//             })
//         }
//         let updateMany = {
//             document: {
//                 where: {
//                     name: "BakaDocument1",
//                 },
//                 data: {
//                     name: "BakaDocumentUpdated",
//                 },
//             },
//         }
//         let updateManyDocuments = await services.updateManyDocument(updateMany)
//         let updateManykeys = {
//             count: 1,
//         }
//         expect(
//             updateManyDocuments.toString() === updateManykeys.toString()
//         ).toBe(true)
//         let readMany = {
//             document: {
//                 where: {
//                     name: "BakaDocumentUpdated",
//                 },
//             },
//         }
//         documents = await services.readManyDocument(readMany)
//         expect(documents.length > 0).toBe(true)
//         for (let document of documents) {
//             expect(
//                 document.name === "BakaDocumentUpdated" &&
//                     document.url === "https://bakayaro.wavefuel.com"
//             ).toBe(true)
//         }
//         documents = await services.deleteManyDocument(deleteMany)
//         expect(documents.length > 0).toBe(true)
//         for (let document of documents) {
//             expect(document.url === "https://bakayaro.wavefuel.com").toBe(true)
//         }
//     }, 60000)
// })
// describe("Vendor", () => {
//     test("CRUD Vendor", async () => {
// 		let organization = await services.readManyOrganization({organization:{}})
//         let createVendor = await services.createOneVendor({
//             vendor: {
//                 data: {
//                     name: "BakaVendor",
//                     organizationId: organization[0].id,
//                 },
//             },
//         })
//         expect(
//             createVendor.name === "BakaVendor" &&
//                 createVendor.organizationId ===
//                     organization[0].id
//         ).toBe(true)
//         let updateVendor = await services.updateOneVendor({
//             vendor: {
//                 where: {
//                     id: createVendor.id,
//                 },
//                 data: {
//                     name: "BakaVendorUpdated",
//                 },
//             },
//         })
//         expect(
//             updateVendor.name === "BakaVendorUpdated" &&
//                 updateVendor.organizationId ===
//                     organization[0].id
//         ).toBe(true)
//         let readVendor = await services.readOneVendor({
//             vendor: {
//                 where: {
//                     id: createVendor.id,
//                 },
//             },
//         })
//         expect(
//             readVendor?.name === "BakaVendorUpdated" &&
//                 readVendor?.organizationId ===
//                     organization[0].id
//         ).toBe(true)
//         let deleteVendor = await services.deleteOneVendor({
//             vendor: {
//                 where: {
//                     id: createVendor.id,
//                 },
//                 select: {
//                     id: true,
//                     name: true,
//                     industry: true,
//                     createdAt: true,
//                 },
//             },
//         })
//         expect(deleteVendor.name === "BakaVendorUpdated").toBe(true)
//         expect(deleteVendor !== null).toBe(true)
//     }, 60000)
//     test("CRUD Many Vendor", async () => {
// 		let organization = await services.readManyOrganization({organization:{}})
//         let createMany = [
//             {
//                 vendor: {
//                     data: {
//                         name: "BakaVendor1",
//                         organizationId: organization[0].id,
//                     },
//                 },
//             },
//             {
//                 vendor: {
//                     data: {
//                         name: "BakaVendor2",
//                         organizationId: organization[0].id,
//                     },
//                 },
//             },
//             {
//                 vendor: {
//                     data: {
//                         name: "BakaVendor3",
//                         organizationId: organization[0].id,
//                     },
//                 },
//             },
//         ]
//         let deleteMany: any = []
//         let vendors = await services.createManyVendor(createMany)
//         expect(vendors.length > 0).toBe(true)
//         for (let index in vendors) {
//             expect(
//                 vendors[index].name === createMany[index].vendor.data.name &&
//                     vendors[index].organizationId ===
//                         createMany[index].vendor.data.organizationId
//             ).toBe(true)
//             deleteMany.push({
//                 vendor: {
//                     where: {
//                         id: vendors[index].id,
//                     },
//                 },
//             })
//         }
//         let updateMany = {
//             vendor: {
//                 where: {
//                     name: "BakaVendor1",
//                 },
//                 data: {
//                     name: "BakaVendorUpdated",
//                 },
//             },
//         }
//         let updateManyVendors = await services.updateManyVendor(updateMany)
//         let updateManykeys = {
//             count: 1,
//         }
//         expect(updateManyVendors.toString() === updateManykeys.toString()).toBe(
//             true
//         )
//         let readMany = {
//             vendor: {
//                 where: {
//                     name: "BakaVendorUpdated",
//                 },
//             },
//         }
//         vendors = await services.readManyVendor(readMany)
//         expect(vendors.length > 0).toBe(true)
//         for (let vendor of vendors) {
//             expect(
//                 vendor.name === "BakaVendorUpdated" &&
//                     vendor.organizationId ===
//                         organization[0].id
//             ).toBe(true)
//         }
//         vendors = await services.deleteManyVendor(deleteMany)
//         expect(vendors.length > 0).toBe(true)
//         for (let vendor of vendors) {
//             expect(
//                 vendor.organizationId === organization[0].id
//             ).toBe(true)
//         }
//     }, 60000)
// })
// describe("VendorType", () => {
//     test("CRUD VendorType", async () => {
// 		let organization = await services.readManyOrganization({organization:{}})
//         let createVendorType = await services.createOneVendorType({
//             vendorType: {
//                 data: {
//                     name: "BakaVendorType",
//                     organizationId: organization[0].id,
//                 },
//             },
//         })
//         expect(
//             createVendorType.name === "BakaVendorType" &&
//                 createVendorType.organizationId ===
//                     organization[0].id
//         ).toBe(true)
//         let updateVendorType = await services.updateOneVendorType({
//             vendorType: {
//                 where: {
//                     id: createVendorType.id,
//                 },
//                 data: {
//                     name: "BakaVendorTypeUpdated",
//                 },
//             },
//         })
//         expect(
//             updateVendorType.name === "BakaVendorTypeUpdated" &&
//                 updateVendorType.organizationId ===
//                     organization[0].id
//         ).toBe(true)
//         let readVendorType = await services.readOneVendorType({
//             vendorType: {
//                 where: {
//                     id: createVendorType.id,
//                 },
//             },
//         })
//         expect(
//             readVendorType?.name === "BakaVendorTypeUpdated" &&
//                 readVendorType?.organizationId ===
//                     organization[0].id
//         ).toBe(true)
//         let deleteVendorType = await services.deleteOneVendorType({
//             vendorType: {
//                 where: {
//                     id: createVendorType.id,
//                 },
//                 select: {
//                     id: true,
//                     name: true,
//                     createdAt: true,
//                 },
//             },
//         })
//         expect(deleteVendorType.name).toBe("BakaVendorTypeUpdated")
//         expect(deleteVendorType !== null).toBe(true)
//     }, 60000)
//     test("CRUD Many VendorType", async () => {
// 		let organization = await services.readManyOrganization({organization:{}})
//         let createMany = [
//             {
//                 vendorType: {
//                     data: {
//                         name: "BakaVendorType1",
//                         organizationId: organization[0].id,
//                     },
//                 },
//             },
//             {
//                 vendorType: {
//                     data: {
//                         name: "BakaVendorType2",
//                         organizationId: organization[0].id,
//                     },
//                 },
//             },
//             {
//                 vendorType: {
//                     data: {
//                         name: "BakaVendorType3",
//                         organizationId: organization[0].id,
//                     },
//                 },
//             },
//         ]
//         let deleteMany: any = []
//         let vendorTypes = await services.createManyVendorType(createMany)
//         expect(vendorTypes.length > 0).toBe(true)
//         for (let index in vendorTypes) {
//             expect(
//                 vendorTypes[index].name ===
//                     createMany[index].vendorType.data.name &&
//                     vendorTypes[index].organizationId ===
//                         createMany[index].vendorType.data.organizationId
//             ).toBe(true)
//             deleteMany.push({
//                 vendorType: {
//                     where: {
//                         id: vendorTypes[index].id,
//                     },
//                 },
//             })
//         }
//         let updateMany = {
//             vendorType: {
//                 where: {
//                     name: "BakaVendorType3",
//                 },
//                 data: {
//                     name: "BakaVendorTypeUpdated",
//                 },
//             },
//         }
//         let updateManyVendorTypes = await services.updateManyVendorType(
//             updateMany
//         )
//         let updateManykeys = {
//             count: 1,
//         }
//         expect(
//             updateManyVendorTypes.toString() === updateManykeys.toString()
//         ).toBe(true)
//         let readMany = {
//             vendorType: {
//                 where: {
//                     name: "BakaVendorTypeUpdated",
//                 },
//             },
//         }
//         vendorTypes = await services.readManyVendorType(readMany)
//         expect(vendorTypes.length > 0).toBe(true)
//         for (let vendorType of vendorTypes) {
//             expect(
//                 vendorType.name === "BakaVendorTypeUpdated" &&
//                     vendorType.organizationId ===
//                         organization[0].id
//             ).toBe(true)
//         }
//         vendorTypes = await services.deleteManyVendorType(deleteMany)
//         expect(vendorTypes.length > 0).toBe(true)
//         for (let vendorType of vendorTypes) {
//             expect(vendorType.organizationId).toBe(
//                 organization[0].id
//             )
//         }
//     }, 60000)
// })
// describe("Action", () => {
//     test("CRUD Action", async () => {
//         let createAction = await services.createOneAction({
//             action: {
//                 data: {
//                     isautomated: false,
//                 },
//             },
//         })
//         expect(createAction.isautomated === false).toBe(true)
//         let updateAction = await services.updateOneAction({
//             action: {
//                 where: {
//                     id: createAction.id,
//                 },
//                 data: {
//                     isautomated: true,
//                 },
//             },
//         })
//         expect(updateAction.isautomated).toBe(true)
//         let readAction = await services.readOneAction({
//             action: {
//                 where: {
//                     id: createAction.id,
//                 },
//             },
//         })
//         expect(readAction?.isautomated).toBe(true)
//         let deleteAction = await services.deleteOneAction({
//             action: {
//                 where: {
//                     id: createAction.id,
//                 },
//                 select: {
//                     id: true,
//                     createdAt: true,
// 					isautomated: true,
//                 },
//             },
//         })
//         expect(deleteAction.isautomated).toBe(true)
//         expect(deleteAction !== null).toBe(true)
//     }, 60000)
//     test("CRUD Many Action", async () => {
//         let createMany = [
//             {
//                 action: {
//                     data: {
//                         isautomated: false,
//                     },
//                 },
//             },
//             {
//                 action: {
//                     data: {
//                         isautomated: false,
//                     },
//                 },
//             },
//             {
//                 action: {
//                     data: {
//                         isautomated: false,
//                     },
//                 },
//             },
//         ]
//         let deleteMany: any = []
//         let actions = await services.createManyAction(createMany)
//         expect(actions.length > 0).toBe(true)
//         for (let index in actions) {
//             expect(
//                 actions[index].isautomated ===
//                     createMany[index].action.data.isautomated
//             ).toBe(true)
//             deleteMany.push({
//                 action: {
//                     where: {
//                         id: actions[index].id,
//                     },
//                 },
//             })
//         }
//         let updateMany = {
//             action: {
//                 where: {
//                     isautomated: false,
//                 },
//                 data: {
//                     isautomated: true,
//                 },
//             },
//         }
//         let updateManyActions = await services.updateManyAction(updateMany)
//         let updateManykeys = {
//             count: 1,
//         }
//         expect(updateManyActions.toString() === updateManykeys.toString()).toBe(
//             true
//         )
//         let readMany = {
//             action: {
//                 where: {
//                     isautomated: true,
//                 },
//             },
//         }
//         actions = await services.readManyAction(readMany)
//         expect(actions.length > 0).toBe(true)
//         for (let action of actions) {
//             expect(action.isautomated).toBe(true)
//         }
//         actions = await services.deleteManyAction(deleteMany)
//         expect(actions.length > 0).toBe(true)
//         for (let action of actions) {
//             expect(action.isautomated).toBe(true)
//         }
//     }, 60000)
// })
// describe("Transaction", () => {
//     test("CRUD Transaction", async () => {
//         let createTransaction = await services.createOneTransaction({
//             transaction: {
//                 data: {
//                     topic: "topic",
//                     messagingPolicyId: "653b51985d92086d8e72ec74",
//                 },
//             },
//         })
//         expect(createTransaction.topic).toBe("topic")
//         let updateTransaction = await services.updateOneTransaction({
//             transaction: {
//                 where: {
//                     id: createTransaction.id,
//                 },
//                 data: {
//                     topic: "updatedTopic",
//                 },
//             },
//         })
//         expect(updateTransaction.topic).toBe("updatedTopic")
//         let readTransaction = await services.readOneTransaction({
//             transaction: {
//                 where: {
//                     id: createTransaction.id,
//                 },
//             },
//         })
//         expect(readTransaction?.topic).toBe("updatedTopic")
//         let deleteTransaction = await services.deleteOneTransaction({
//             transaction: {
//                 where: {
//                     id: createTransaction.id,
//                 },
//                 select: {
//                     id: true,
//                     topic: true,
//                     QOS: true,
//                     payload: true,
//                     actionId: true,
//                     createdAt: true,
//                 },
//             },
//         })
//         expect(deleteTransaction.topic).toBe("updatedTopic")
//     }, 60000)
//     test("CRUD Many Transaction", async () => {
//         let createMany = [
//             {
//                 transaction: {
//                     data: {
//                         topic: "topic",
//                         messagingPolicyId: "653b51985d92086d8e72ec74",
//                     },
//                 },
//             },
//             {
//                 transaction: {
//                     data: {
//                         topic: "topic",
//                         messagingPolicyId: "653b51985d92086d8e72ec74",
//                     },
//                 },
//             },
//             {
//                 transaction: {
//                     data: {
//                         topic: "topic",
//                         messagingPolicyId: "653b51985d92086d8e72ec74",
//                     },
//                 },
//             },
//         ]
//         let deleteMany: any = []
//         let transactions = await services.createManyTransaction(createMany)
//         expect(transactions.length > 0).toBe(true)
//         for (let transaction of transactions) {
//             expect(transaction.topic).toBe("topic")
//             deleteMany.push({
//                 transaction: {
//                     where: {
//                         id: transaction.id,
//                     },
//                     select: {
//                         id: true,
//                         topic: true,
//                         QOS: true,
//                         payload: true,
//                         actionId: true,
//                         createdAt: true,
//                     },
//                 },
//             })
//         }
//         let updateMany = {
//             transaction: {
//                 where: {
//                     topic: "topic",
//                 },
//                 data: {
//                     topic: "updatedTopic",
//                 },
//             },
//         }
//         let updateManyTransactions = await services.updateManyTransaction(
//             updateMany
//         )
//         let updateManykeys = {
//             count: 1,
//         }
//         expect(
//             updateManyTransactions.toString() === updateManykeys.toString()
//         ).toBe(true)
//         let readMany = {
//             transaction: {
//                 where: {
//                     topic: "updatedTopic",
//                 },
//             },
//         }
//         transactions = await services.readManyTransaction(readMany)
//         expect(transactions.length > 0).toBe(true)
//         for (let transaction of transactions) {
//             expect(transaction.topic).toBe("updatedTopic")
//         }
//         transactions = await services.deleteManyTransaction(deleteMany)
//         expect(transactions.length > 0).toBe(true)
//         for (let transaction of transactions) {
//             expect(transaction.topic).toBe("updatedTopic")
//         }
//     }, 60000)
// })
// // describe("Dummy", () => {
// // 	test("CRUD Dummy", async () => {
// // 		let createDummy = await services.createOneDummy({
// // 			dummy: {
// // 				data: {},
// // 			},
// // 		});
// // 		let keys = ["id", "routes", "methods", "actions", "params", "query", "expirationDate", "createdAt"];
// // 		expect(Object.keys(createDummy).toString() === keys.toString()).toBe(true);
// // 		let updateDummy = await services.updateOneDummy({
// // 			dummy: {
// // 				where: {
// // 					id: createDummy.id,
// // 				},
// // 				data: {
// // 					methods: [{ method: "method field" }],
// // 				},
// // 			},
// // 		});
// // 		expect(Object.keys(updateDummy).toString() === keys.toString()).toBe(true);
// // 		let readDummy = await services.readOneDummy({
// // 			dummy: {
// // 				where: {
// // 					id: createDummy.id,
// // 				},
// // 			},
// // 		});
// // 		expect(Object.keys(createDummy || {}).toString() === keys.toString()).toBe(true);
// // 		let deleteDummy = await services.deleteOneDummy({
// // 			dummy: {
// // 				where: {
// // 					id: createDummy.id,
// // 				},
// // 				select: {
// // 					id: true,
// // 					routes: true,
// // 					methods: true,
// // 					actions: true,
// // 					params: true,
// // 					query: true,
// // 					expirationDate: true,
// // 					createdAt: true,
// // 					updatedAt: true,
// // 				},
// // 			},
// // 		});
// // 		expect(Object.keys(deleteDummy).toString() === keys.toString()).toBe(true);
// // 	}, 60000);
// // 	test("CRUD Many Dummy", async () => {
// // 		let createMany = [
// // 			{
// // 				dummy: {
// // 					data: {},
// // 				},
// // 			},
// // 			{
// // 				dummy: {
// // 					data: {},
// // 				},
// // 			},
// // 			{
// // 				dummy: {
// // 					data: {},
// // 				},
// // 			},
// // 		];
// // 		let deleteMany: any = [];
// // 		let dummys = await services.createManyDummy(createMany);
// // 		let keys = ["id", "routes", "methods", "actions", "params", "query", "expirationDate", "createdAt"];
// // 		for (let dummy of dummys) {
// // 			expect(Object.keys(dummy).toString() === keys.toString()).toBe(true);
// // 			deleteMany.push({
// // 				dummy: {
// // 					where: {
// // 						id: dummy.id,
// // 					},
// // 					select: {
// // 						id: true,
// // 						routes: true,
// // 						methods: true,
// // 						actions: true,
// // 						params: true,
// // 						query: true,
// // 						expirationDate: true,
// // 						createdAt: true,
// // 						updatedAt: true,
// // 					},
// // 				},
// // 			});
// // 		}
// // 		let updateMany = {
// // 			dummy: {
// // 				where: {
// // 					id: "2f5876d2-6106-4c85-a5e6-529ed8d7416b",
// // 				},
// // 				data: {
// // 					query: [
// // 						{
// // 							create: "All",
// // 							read: "All",
// // 							update: "All",
// // 							delete: "All",
// // 						},
// // 					],
// // 				},
// // 			},
// // 		};
// // 		let updateManyDummys = await services.updateManyDummy(updateMany);
// // 		let updateManykeys = {
// // 			count: 1,
// // 		};
// // 		expect(updateManyDummys.toString() === updateManykeys.toString()).toBe(true);
// // 		let readMany = {
// // 			dummy: {},
// // 		};
// // 		dummys = await services.readManyDummy(readMany);
// // 		for (let dummy of dummys) {
// // 			expect(Object.keys(dummy).toString() === keys.toString()).toBe(true);
// // 		}
// // 		dummys = await services.deleteManyDummy(deleteMany);
// // 		for (let dummy of dummys) {
// // 			expect(Object.keys(dummy).toString() === keys.toString()).toBe(true);
// // 		}
// // 	}, 60000);
// // });
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1pbmRleC50ZXN0LmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vdGVzdHMvdW5pdC9zZXJ2aWNlcy9zcnZjLWluZGV4LnRlc3QudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6IjtBQUFBLCtEQUErRDtBQUUvRCw2RUFBNkU7QUFFN0Usb0NBQW9DO0FBQ3BDLCtDQUErQztBQUMvQyw0RUFBNEU7QUFDNUUsK0JBQStCO0FBQy9CLDBCQUEwQjtBQUMxQixrREFBa0Q7QUFDbEQscUJBQXFCO0FBQ3JCLGlCQUFpQjtBQUNqQixhQUFhO0FBQ2IsK0VBQStFO0FBQy9FLDRFQUE0RTtBQUM1RSwrQkFBK0I7QUFDL0IsMkJBQTJCO0FBQzNCLGtEQUFrRDtBQUNsRCxxQkFBcUI7QUFDckIsMEJBQTBCO0FBQzFCLDZEQUE2RDtBQUM3RCxxQkFBcUI7QUFDckIsaUJBQWlCO0FBQ2pCLGFBQWE7QUFDYiw4REFBOEQ7QUFDOUQsMENBQTBDO0FBQzFDLGFBQWE7QUFDYix3RUFBd0U7QUFDeEUsK0JBQStCO0FBQy9CLDJCQUEyQjtBQUMzQixrREFBa0Q7QUFDbEQscUJBQXFCO0FBQ3JCLGlCQUFpQjtBQUNqQixhQUFhO0FBQ2IsNkRBQTZEO0FBQzdELDBDQUEwQztBQUMxQyxhQUFhO0FBQ2IsNEVBQTRFO0FBQzVFLCtCQUErQjtBQUMvQiwyQkFBMkI7QUFDM0Isa0RBQWtEO0FBQ2xELHFCQUFxQjtBQUNyQiw0QkFBNEI7QUFDNUIsZ0NBQWdDO0FBQ2hDLG9DQUFvQztBQUNwQyxxQ0FBcUM7QUFDckMscUNBQXFDO0FBQ3JDLG9DQUFvQztBQUNwQyxtQ0FBbUM7QUFDbkMsNENBQTRDO0FBQzVDLHVDQUF1QztBQUN2Qyx1Q0FBdUM7QUFDdkMscUJBQXFCO0FBQ3JCLGlCQUFpQjtBQUNqQixhQUFhO0FBQ2IsOERBQThEO0FBQzlELDBDQUEwQztBQUMxQyxhQUFhO0FBQ2IsZ0JBQWdCO0FBQ2hCLG9EQUFvRDtBQUNwRCw2QkFBNkI7QUFDN0IsZ0JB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