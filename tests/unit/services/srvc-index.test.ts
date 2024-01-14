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
