import * as services from "../../../src/data/services/index"

import { Prisma } from "../../../src/data/prisma/generated/postgresClient"

describe("AccessContext", () => {
    test("CRUD AccessContext", async () => {
        let createAccessContext = await services.createOneAccessContext({
            accessContext: {
                data: {
                    methods: [{ method: "*" }],
                },
            },
        })
        expect(createAccessContext.methods).toStrictEqual([{ method: "*" }])
        let updateAccessContext = await services.updateOneAccessContext({
            accessContext: {
                where: {
                    id: createAccessContext.id,
                },
                data: {
                    methods: [{ method: "method field" }],
                },
            },
        })
        expect(updateAccessContext.methods).toStrictEqual([
            { method: "method field" },
        ])
        let readAccessContext = await services.readOneAccessContext({
            accessContext: {
                where: {
                    id: createAccessContext.id,
                },
            },
        })
        expect(readAccessContext?.methods).toStrictEqual([
            { method: "method field" },
        ])
        let deleteAccessContext = await services.deleteOneAccessContext({
            accessContext: {
                where: {
                    id: createAccessContext.id,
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
        })
        expect(deleteAccessContext.methods).toStrictEqual([
            { method: "method field" },
        ])
    }, 60000)
    test("CRUD Many AccessContext", async () => {
        let createMany = [
            {
                accessContext: {
                    data: {
                        methods: [{ method: "*" }],
                    },
                },
            },
            {
                accessContext: {
                    data: {
                        methods: [{ method: "*" }],
                    },
                },
            },
            {
                accessContext: {
                    data: {
                        methods: [{ method: "*" }],
                    },
                },
            },
        ]
        let deleteMany: any = []
        let accessContexts = await services.createManyAccessContext(createMany)
        expect(accessContexts.length > 0).toBe(true)
        for (let accessContext of accessContexts) {
            expect(accessContext.methods).toStrictEqual([{ method: "*" }])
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
            })
        }
        let updateMany = {
            accessContext: {
                where: {
                    id: deleteMany[0].id,
                },
                data: {
                    methods: [
                        {
                            method: "method field",
                        },
                    ],
                },
            },
        }
        let updateManyAccessContexts = await services.updateManyAccessContext(
            updateMany
        )
        let updateManykeys = {
            count: 1,
        }
        expect(
            updateManyAccessContexts.toString() === updateManykeys.toString()
        ).toBe(true)
        let readMany = {
            accessContext: {},
        }
        accessContexts = await services.readManyAccessContext(readMany)
        expect(accessContexts.length > 0).toBe(true)
        for (let accessContext of accessContexts) {
            expect(accessContext.methods).toStrictEqual([
                { method: "method field" },
            ])
        }
        accessContexts = await services.deleteManyAccessContext(deleteMany)
        expect(accessContexts.length > 0).toBe(true)
        for (let accessContext of accessContexts) {
            expect(accessContext.methods).toStrictEqual([
                { method: "method field" },
            ])
        }
    }, 60000)
})

describe("Role", () => {
    test("CRUD Role", async () => {
        let createRole = await services.createOneRole({
            role: {
                data: {
                    name: "Hello World",
                    organizationId: "88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24",
                    accessContextId: "",
                },
            },
            accessContext: {
                data: {},
            },
        })
        expect(createRole.name).toBe("Hello World")
        expect(createRole.organizationId).toBe(
            "88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24"
        )
        let updateRole = await services.updateOneRole({
            role: {
                where: {
                    id: createRole.id,
                },
                data: {
                    name: "Bye World",
                },
            },
        })
        expect(updateRole.name).toBe("Bye World")
        expect(updateRole.organizationId).toBe(
            "88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24"
        )
        let readRole = await services.readOneRole({
            role: {
                where: {
                    id: createRole.id,
                },
            },
        })
        expect(readRole?.name).toBe("Bye World")
        expect(readRole?.organizationId).toBe(
            "88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24"
        )
        let deleteRole = await services.deleteOneRole({
            role: {
                where: {
                    id: createRole.id,
                },
                select: {
                    id: true,
                    name: true,
                    createdAt: true,
                    updatedAt: true,
                    AccessContext: true,
                    PSMApplicationRoleContext: true,
                    LHTApplicationRoleContext: true,
                    HLOApplicationRoleContext: true,
                    FUSApplicationRoleContext: true,
                    Organization: true,
                },
            },
        })
        expect(deleteRole.name).toBe("Bye World")
    }, 60000)
    test("CRUD Many Role", async () => {
        let createMany = [
            {
                role: {
                    data: {
                        name: "Hello World 1",
                        organizationId: "88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24",
                        accessContextId: "",
                    },
                },
                accessContext: {
                    data: {},
                },
            },
            {
                role: {
                    data: {
                        name: "Hello World 2",
                        organizationId: "88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24",
                        accessContextId: "",
                    },
                },
                accessContext: {
                    data: {},
                },
            },
            {
                role: {
                    data: {
                        name: "Hello World 3",
                        organizationId: "88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24",
                        accessContextId: "",
                    },
                },
                accessContext: {
                    data: {},
                },
            },
        ]
        let deleteMany: any = []
        let roles = await services.createManyRole(createMany)
        expect(roles.length > 0).toBe(true)
        let i = 0
        for (let role of roles) {
            i += 1
            expect(role.name).toBe("Hello World " + i)
            expect(role.organizationId).toBe(
                "88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24"
            )
            deleteMany.push({
                role: {
                    where: {
                        id: role.id,
                    },
                    select: {
                        id: true,
                        name: true,
                        createdAt: true,
                        updatedAt: true,
                        AccessContext: true,
                        PSMApplicationRoleContext: true,
                        LHTApplicationRoleContext: true,
                        HLOApplicationRoleContext: true,
                        FUSApplicationRoleContext: true,
                        Organization: true,
                    },
                },
            })
        }
        let updateManyRoles = await services.updateManyRole({
            role: {
                where: {
                    name: "Hello World 1",
                },
                data: {
                    name: "Hello World 4",
                },
            },
        })
        let updateManykeys = {
            count: 1,
        }
        expect(updateManyRoles.toString() === updateManykeys.toString()).toBe(
            true
        )
        let readMany = {
            role: {
                where: {
                    name: "Hello World 4",
                },
            },
        }
        roles = await services.readManyRole(readMany)
        expect(roles.length > 0).toBe(true)
        for (let role of roles) {
            expect(role.name).toBe("Hello World 4")
            expect(role.organizationId).toBe(
                "88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24"
            )
        }
        roles = await services.deleteManyRole(deleteMany)
        expect(roles.length > 0).toBe(true)
        for (let role of roles) {
            expect(
                role.name === "Hello World 4" ||
                    role.name === "Hello World 2" ||
                    role.name === "Hello World 3"
            ).toBe(true)
        }
    }, 60000)
})

describe("Location", () => {
    test("CRUD Location", async () => {
        let createLocation = await services.createOneLocation({
            location: {
                data: {
                    lat: 99.123456,
                    lon: 99.123456,
                },
            },
        })
        expect(createLocation.lat).toBe(99.123456)
        expect(createLocation.lon).toBe(99.123456)
        let updateLocation = await services.updateOneLocation({
            location: {
                where: {
                    id: createLocation.id,
                },
                data: {
                    lat: 98.123456,
                    lon: 98.123456,
                },
            },
        })
        expect(updateLocation.lat).toBe(98.123456)
        expect(updateLocation.lon).toBe(98.123456)
        let readLocation = await services.readOneLocation({
            location: {
                where: {
                    id: createLocation.id,
                },
            },
        })
        expect(readLocation?.lat).toBe(98.123456)
        expect(readLocation?.lon).toBe(98.123456)
        let deleteLocation = await services.deleteOneLocation({
            location: {
                where: {
                    id: createLocation.id,
                },
                select: {
                    id: true,
                    lat: true,
                    lon: true,
                    isDeleted: true,
                    LocationType: true,
                    hierarcy: true,
                    createdAt: true,
                    updatedAt: true,
                    Address: true,
                },
            },
        })
        expect(deleteLocation?.lat).toBe(98.123456)
        expect(deleteLocation?.lon).toBe(98.123456)
    }, 60000)
    test("CRUD Many Location", async () => {
        let createMany = [
            {
                location: {
                    data: {
                        lat: 98.123456,
                        lon: 98.123456,
                    },
                },
            },
            {
                location: {
                    data: {
                        lat: 98.123456,
                        lon: 98.123456,
                    },
                },
            },
            {
                location: {
                    data: {
                        lat: 98.123456,
                        lon: 98.123456,
                    },
                },
            },
        ]
        let deleteMany: any = []
        let locations = await services.createManyLocation(createMany)
        expect(locations.length > 0).toBe(true)
        for (let location of locations) {
            expect(location?.lat).toBe(98.123456)
            expect(location?.lon).toBe(98.123456)
            deleteMany.push({
                location: {
                    where: {
                        id: location.id,
                    },
                    select: {
                        id: true,
                        lat: true,
                        lon: true,
                        isDeleted: true,
                        LocationType: true,
                        hierarcy: true,
                        createdAt: true,
                        updatedAt: true,
                        Address: true,
                    },
                },
            })
        }
        let updateMany = {
            location: {
                where: {
                    lat: 98.123456,
                    lon: 98.123456,
                },
                data: {
                    lat: 97.123456,
                    lon: 97.123456,
                },
            },
        }
        let updateManyLocations = await services.updateManyLocation(updateMany)
        let updateManykeys = {
            count: 1,
        }
        expect(
            updateManyLocations.toString() === updateManykeys.toString()
        ).toBe(true)
        let readMany = {
            location: {
                where: {
                    lat: 97.123456,
                    lon: 97.123456,
                },
            },
        }
        locations = await services.readManyLocation(readMany)
        expect(locations.length > 0).toBe(true)
        for (let location of locations) {
            expect(location?.lat).toBe(97.123456)
            expect(location?.lon).toBe(97.123456)
        }
        locations = await services.deleteManyLocation(deleteMany)
        expect(locations.length > 0).toBe(true)
        for (let location of locations) {
            expect(location?.lat).toBe(97.123456)
            expect(location?.lon).toBe(97.123456)
        }
    }, 60000)
})

describe("Address", () => {
    test("CRUD Address", async () => {
        let createAddress = await services.createOneAddress({
            address: {
                data: {
                    zip: 500045,
                },
            },
            location: {
                data: {},
            },
        })
        expect(createAddress.zip).toBe(500045)
        let updateAddress = await services.updateOneAddress({
            address: {
                where: {
                    id: createAddress.id,
                },
                data: {
                    state: "Telangana",
                },
            },
        })
        expect(updateAddress.zip).toBe(500045)
        expect(updateAddress.state).toBe("Telangana")
        let readAddress = await services.readOneAddress({
            address: {
                where: {
                    id: createAddress.id,
                },
            },
        })
        expect(readAddress?.zip).toBe(500045)
        expect(readAddress?.state).toBe("Telangana")
        let deleteAddress = await services.deleteOneAddress({
            address: {
                where: {
                    id: createAddress.id,
                },
                select: {
                    id: true,
                    house: true,
                    block: true,
                    street: true,
                    city: true,
                    state: true,
                    country: true,
                    zip: true,
                    isDeleted: true,
                    createdAt: true,
                    updatedAt: true,
                    User: true,
                    Project: true,
                    OperatingUnit: true,
                    Location: true,
                },
            },
        })
        expect(deleteAddress?.zip).toBe(500045)
        expect(deleteAddress?.state).toBe("Telangana")
    }, 60000)
    test("CRUD Many Address", async () => {
        let createMany = [
            {
                address: {
                    data: {
                        zip: 500045,
                    },
                },
                location: {
                    data: {},
                },
            },
            {
                address: {
                    data: {
                        zip: 500045,
                    },
                },
                location: {
                    data: {},
                },
            },
            {
                address: {
                    data: {
                        zip: 500045,
                    },
                },
                location: {
                    data: {},
                },
            },
        ]
        let deleteMany: any = []
        let addresss = await services.createManyAddress(createMany)
        expect(addresss.length > 0).toBe(true)
        for (let address of addresss) {
            expect(address?.zip).toBe(500045)
            deleteMany.push({
                address: {
                    where: {
                        id: address.id,
                    },
                    select: {
                        id: true,
                        house: true,
                        block: true,
                        street: true,
                        city: true,
                        state: true,
                        country: true,
                        zip: true,
                        isDeleted: true,
                        createdAt: true,
                        updatedAt: true,
                        User: true,
                        Project: true,
                        OperatingUnit: true,
                        Location: true,
                    },
                },
            })
        }
        let updateMany = {
            address: {
                where: {
                    zip: 500045,
                },
                data: {
                    state: "Telangana",
                },
            },
        }
        let updateManyAddresss = await services.updateManyAddress(updateMany)
        let updateManykeys = {
            count: 1,
        }
        expect(
            updateManyAddresss.toString() === updateManykeys.toString()
        ).toBe(true)
        let readMany = {
            address: {
                where: {
                    zip: 500045,
                    state: "Telangana",
                },
            },
        }
        addresss = await services.readManyAddress(readMany)
        expect(addresss.length > 0).toBe(true)
        for (let address of addresss) {
            expect(address?.zip).toBe(500045)
            expect(address?.state).toBe("Telangana")
        }
        addresss = await services.deleteManyAddress(deleteMany)
        expect(addresss.length > 0).toBe(true)
        for (let address of addresss) {
            expect(address?.zip).toBe(500045)
            expect(address?.state).toBe("Telangana")
        }
    }, 60000)
})

describe("ApplicationAccessContext", () => {
    test("CRUD ApplicationAccessContext", async () => {
        let createApplicationAccessContext =
            await services.createOneApplicationAccessContext({
                applicationAccessContext: {
                    data: {
                        accessToken: "accessToken",
                    },
                },
            })
        expect(createApplicationAccessContext.accessToken).toBe("accessToken")
        let updateApplicationAccessContext =
            await services.updateOneApplicationAccessContext({
                applicationAccessContext: {
                    where: {
                        id: createApplicationAccessContext.id,
                    },
                    data: {
                        accessToken: "updatedAccessToken",
                    },
                },
            })
        expect(updateApplicationAccessContext.accessToken).toBe(
            "updatedAccessToken"
        )
        let readApplicationAccessContext =
            await services.readOneApplicationAccessContext({
                applicationAccessContext: {
                    where: {
                        id: createApplicationAccessContext.id,
                    },
                },
            })
        expect(readApplicationAccessContext?.accessToken).toBe(
            "updatedAccessToken"
        )
        let deleteApplicationAccessContext =
            await services.deleteOneApplicationAccessContext({
                applicationAccessContext: {
                    where: {
                        id: createApplicationAccessContext.id,
                    },
                    select: {
                        id: true,
                        accessToken: true,
                        createdAt: true,
                        updatedAt: true,
                        PSM: true,
                        LHT: true,
                        HLO: true,
                        FUS: true,
                        Account: true,
                    },
                },
            })
        expect(deleteApplicationAccessContext.accessToken).toBe(
            "updatedAccessToken"
        )
    }, 60000)
    test("CRUD Many ApplicationAccessContext", async () => {
        let createMany = [
            {
                applicationAccessContext: {
                    data: {
                        accessToken: "accessToken",
                    },
                },
            },
            {
                applicationAccessContext: {
                    data: {
                        accessToken: "accessToken",
                    },
                },
            },
            {
                applicationAccessContext: {
                    data: {
                        accessToken: "accessToken",
                    },
                },
            },
        ]
        let deleteMany: any = []
        let applicationAccessContexts =
            await services.createManyApplicationAccessContext(createMany)
        expect(applicationAccessContexts.length > 0).toBe(true)
        for (let applicationAccessContext of applicationAccessContexts) {
            expect(applicationAccessContext.accessToken).toBe("accessToken")
            deleteMany.push({
                applicationAccessContext: {
                    where: {
                        id: applicationAccessContext.id,
                    },
                    select: {
                        id: true,
                        accessToken: true,
                        createdAt: true,
                        updatedAt: true,
                        PSM: true,
                        LHT: true,
                        HLO: true,
                        FUS: true,
                        Account: true,
                    },
                },
            })
        }
        let updateMany = {
            applicationAccessContext: {
                where: {
                    accessToken: "accessToken",
                },
                data: {
                    accessToken: "updatedAccessToken",
                },
            },
        }
        let updateManyApplicationAccessContexts =
            await services.updateManyApplicationAccessContext(updateMany)
        let updateManykeys = {
            count: 1,
        }
        expect(
            updateManyApplicationAccessContexts.toString() ===
                updateManykeys.toString()
        ).toBe(true)
        let readMany = {
            applicationAccessContext: {
                where: {
                    accessToken: "updatedAccessToken",
                },
            },
        }
        applicationAccessContexts =
            await services.readManyApplicationAccessContext(readMany)
        expect(applicationAccessContexts.length > 0).toBe(true)
        for (let applicationAccessContext of applicationAccessContexts) {
            expect(applicationAccessContext.accessToken).toBe(
                "updatedAccessToken"
            )
        }
        applicationAccessContexts =
            await services.deleteManyApplicationAccessContext(deleteMany)
        expect(applicationAccessContexts.length > 0).toBe(true)
        for (let applicationAccessContext of applicationAccessContexts) {
            expect(applicationAccessContext.accessToken).toBe(
                "updatedAccessToken"
            )
        }
    }, 60000)
})

describe("ApplicationRoleContext", () => {
    test("CRUD ApplicationRoleContext", async () => {
        let createApplicationRoleContext =
            await services.createOneApplicationRoleContext({
                applicationRoleContext: {
                    data: {},
                },
            })
        expect(createApplicationRoleContext.psmRoleContextId).toBe(null)
        let updateApplicationRoleContext =
            await services.updateOneApplicationRoleContext({
                applicationRoleContext: {
                    where: {
                        id: createApplicationRoleContext.id,
                    },
                    data: {},
                },
            })
        expect(updateApplicationRoleContext.psmRoleContextId).toBe(null)
        let readApplicationRoleContext =
            await services.readOneApplicationRoleContext({
                applicationRoleContext: {
                    where: {
                        id: createApplicationRoleContext.id,
                    },
                },
            })
        expect(readApplicationRoleContext?.psmRoleContextId).toBe(null)
        let deleteApplicationRoleContext =
            await services.deleteOneApplicationRoleContext({
                applicationRoleContext: {
                    where: {
                        id: createApplicationRoleContext.id,
                    },
                    select: {
                        id: true,
                        PSM: true,
                        LHT: true,
                        HLO: true,
                        FUS: true,
                        psmRoleContextId: true,
                        lhtRoleContextId: true,
                        hloRoleContextId: true,
                        fusRoleContextId: true,
                        Account: true,
                        createdAt: true,
                        updatedAt: true,
                    },
                },
            })
        expect(deleteApplicationRoleContext.psmRoleContextId).toBe(null)
    }, 60000)
    test("CRUD Many ApplicationRoleContext", async () => {
        let createMany = [
            {
                applicationRoleContext: {
                    data: {},
                },
            },
            {
                applicationRoleContext: {
                    data: {},
                },
            },
            {
                applicationRoleContext: {
                    data: {},
                },
            },
        ]
        let deleteMany: any = []
        let applicationRoleContexts =
            await services.createManyApplicationRoleContext(createMany)
        expect(applicationRoleContexts.length > 0).toBe(true)
        for (let applicationRoleContext of applicationRoleContexts) {
            expect(applicationRoleContext.psmRoleContextId).toBe(null)
            deleteMany.push({
                applicationRoleContext: {
                    where: {
                        id: applicationRoleContext.id,
                    },
                    select: {
                        id: true,
                        PSM: true,
                        LHT: true,
                        HLO: true,
                        FUS: true,
                        psmRoleContextId: true,
                        lhtRoleContextId: true,
                        hloRoleContextId: true,
                        fusRoleContextId: true,
                        Account: true,
                        createdAt: true,
                        updatedAt: true,
                    },
                },
            })
        }
        let updateMany = {
            applicationRoleContext: {
                where: {
                    psmRoleContextId: null,
                },
                data: {},
            },
        }
        let updateManyApplicationRoleContexts =
            await services.updateManyApplicationRoleContext(updateMany)
        let updateManykeys = {
            count: 1,
        }
        expect(
            updateManyApplicationRoleContexts.toString() ===
                updateManykeys.toString()
        ).toBe(true)
        let readMany = {
            applicationRoleContext: {
                where: {
                    psmRoleContextId: null,
                },
            },
        }
        applicationRoleContexts = await services.readManyApplicationRoleContext(
            readMany
        )
        expect(applicationRoleContexts.length > 0).toBe(true)
        for (let applicationRoleContext of applicationRoleContexts) {
            expect(applicationRoleContext.psmRoleContextId).toBe(null)
        }
        applicationRoleContexts =
            await services.deleteManyApplicationRoleContext(deleteMany)
        expect(applicationRoleContexts.length > 0).toBe(true)
        for (let applicationRoleContext of applicationRoleContexts) {
            expect(applicationRoleContext.psmRoleContextId).toBe(null)
        }
    }, 60000)
})

describe("User", () => {
    test("CRUD User", async () => {
        let createUser = await services.createOneUser({
            user: {
                data: {
                    firstName: "Dummy",
                    lastName: "Baka",
                },
            },
            address: {
                data: {
                    zip: 500045,
                },
            },
            location: {
                data: {},
            },
        })
        expect(createUser.firstName).toBe("Dummy")
        expect(createUser.lastName).toBe("Baka")
        let updateUser = await services.updateOneUser({
            user: {
                where: {
                    id: createUser.id,
                },
                data: {
                    firstName: "Updated Dummy",
                },
            },
        })
        expect(updateUser.firstName).toBe("Updated Dummy")
        expect(updateUser.lastName).toBe("Baka")
        let readUser = await services.readOneUser({
            user: {
                where: {
                    id: createUser.id,
                },
            },
        })
        expect(readUser?.firstName).toBe("Updated Dummy")
        expect(readUser?.lastName).toBe("Baka")
        let deleteUser = await services.deleteOneUser({
            user: {
                where: {
                    id: createUser.id,
                },
                select: {
                    id: true,
                    silhouetteId: true,
                    firstName: true,
                    lastName: true,
                    dob: true,
                    occupation: true,
                    profileStatus: true,
                    addressId: true,
                    isDeleted: true,
                    createdAt: true,
                    Account: true,
                    Ticket: true,
                    ServiceReport: true,
                    ServiceLog: true,
                },
            },
        })
        expect(deleteUser?.firstName).toBe("Updated Dummy")
        expect(deleteUser?.lastName).toBe("Baka")
    }, 60000)
    test("CRUD Many User", async () => {
        let createMany = [
            {
                user: {
                    data: {
                        firstName: "Dummy",
                        lastName: "Baka",
                    },
                },
                address: {
                    data: {
                        zip: 500045,
                    },
                },
                location: {
                    data: {},
                },
            },
            {
                user: {
                    data: {
                        firstName: "Dummy",
                        lastName: "Baka",
                    },
                },
                address: {
                    data: {
                        zip: 500045,
                    },
                },
                location: {
                    data: {},
                },
            },
            {
                user: {
                    data: {
                        firstName: "Dummy",
                        lastName: "Baka",
                    },
                },
                address: {
                    data: {
                        zip: 500045,
                    },
                },
                location: {
                    data: {},
                },
            },
        ]
        let deleteMany: any = []
        let users = await services.createManyUser(createMany)
        expect(users.length > 0).toBe(true)
        for (let user of users) {
            expect(user?.firstName).toBe("Dummy")
            expect(user?.lastName).toBe("Baka")
            deleteMany.push({
                user: {
                    where: {
                        id: user.id,
                    },
                    select: {
                        id: true,
                        silhouetteId: true,
                        firstName: true,
                        lastName: true,
                        dob: true,
                        occupation: true,
                        profileStatus: true,
                        addressId: true,
                        isDeleted: true,
                        createdAt: true,
                        Account: true,
                        Ticket: true,
                        ServiceReport: true,
                        ServiceLog: true,
                    },
                },
            })
        }
        let updateMany = {
            user: {
                where: {
                    firstName: "Dummy",
                    lastName: "Baka",
                },
                data: {
                    firstName: "Updated Dummy",
                },
            },
        }
        let updateManyUsers = await services.updateManyUser(updateMany)
        let updateManykeys = {
            count: 1,
        }
        expect(updateManyUsers.toString() === updateManykeys.toString()).toBe(
            true
        )
        let readMany = {
            user: {
                where: {
                    firstName: "Updated Dummy",
                    lastName: "Baka",
                },
            },
        }
        users = await services.readManyUser(readMany)
        expect(users.length > 0).toBe(true)
        for (let user of users) {
            expect(user?.firstName).toBe("Updated Dummy")
            expect(user?.lastName).toBe("Baka")
        }
        users = await services.deleteManyUser(deleteMany)
        expect(users.length > 0).toBe(true)
        for (let user of users) {
            expect(user?.firstName).toBe("Updated Dummy")
            expect(user?.lastName).toBe("Baka")
        }
    }, 60000)
})

describe("Account", () => {
    test("CRUD Account", async () => {
        let createAccount = await services.createOneAccount({
            account: {
                data: {
                    email: "dummy@bakayaro.in",
                    phoneNumber: "1231231231",
                    organizationId: "88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24",
                    userId: "",
                    accessContextId: "",
                    roleId: "",
                },
            },
            accessContext: {
                data: {},
            },
            address: {
                data: {
                    zip: 123123,
                },
            },
            applicationAccessContext: {
                data: {},
            },
            applicationRoleContext: {
                data: {},
            },
            location: {
                data: {},
            },
            role: {
                where: {},
            },
            user: {
                data: {
                    firstName: "Dummy",
                    lastName: "Baka",
                },
            },
        })
        expect(createAccount.email).toBe("dummy@bakayaro.in")
        expect(createAccount.phoneNumber).toBe("1231231231")
        expect(createAccount.organizationId).toBe(
            "88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24"
        )
        let updateAccount = await services.updateOneAccount({
            account: {
                where: {
                    id: createAccount.id,
                },
                data: {
                    email: "updatedDummy@baka.com",
                },
            },
        })
        expect(updateAccount.email).toBe("updatedDummy@baka.com")
        expect(updateAccount.phoneNumber).toBe("1231231231")
        expect(updateAccount.organizationId).toBe(
            "88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24"
        )
        let readAccount = await services.readOneAccount({
            account: {
                where: {
                    id: createAccount.id,
                },
            },
        })
        expect(readAccount?.email).toBe("updatedDummy@baka.com")
        expect(readAccount?.phoneNumber).toBe("1231231231")
        expect(readAccount?.organizationId).toBe(
            "88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24"
        )
        let deleteAccount = await services.deleteOneAccount({
            account: {
                where: {
                    id: createAccount.id,
                },
                select: {
                    id: true,
                    email: true,
                    passwordHash: true,
                    salt: true,
                    phoneNumber: true,
                    device: true,
					organizationId: true,
                    isDeleted: true,
                    createdAt: true,
                    Organization: true,
                    User: true,
                    AccessContext: true,
                    Role: true,
                    Project: true,
                },
            },
        })
        expect(deleteAccount.email).toBe("updatedDummy@baka.com")
        expect(deleteAccount.phoneNumber).toBe("1231231231")
        expect(deleteAccount.organizationId).toBe(
            "88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24"
        )
    }, 60000)
    test("CRUD Many Account", async () => {
        let createMany = [
            {
                account: {
                    data: {
                        email: "dummy@bakayaro.in",
                        phoneNumber: "1231231231",
                        organizationId: "88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24",
                        userId: "",
                        accessContextId: "",
                        roleId: "",
                    },
                },
                accessContext: {
                    data: {},
                },
                address: {
                    data: {
                        zip: 123123,
                    },
                },
                applicationAccessContext: {
                    data: {},
                },
                applicationRoleContext: {
                    data: {},
                },
                location: {
                    data: {},
                },
                role: {
                    where: {},
                },
                user: {
                    data: {
                        firstName: "Dummy",
                        lastName: "Baka",
                    },
                },
            },
            {
                account: {
                    data: {
                        email: "dummy@bakayaro.in",
                        phoneNumber: "1231231232",
                        organizationId: "88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24",
                        userId: "",
                        accessContextId: "",
                        roleId: "",
                    },
                },
                accessContext: {
                    data: {},
                },
                address: {
                    data: {
                        zip: 123123,
                    },
                },
                applicationAccessContext: {
                    data: {},
                },
                applicationRoleContext: {
                    data: {},
                },
                location: {
                    data: {},
                },
                role: {
                    where: {},
                },
                user: {
                    data: {
                        firstName: "Dummy",
                        lastName: "Baka",
                    },
                },
            },
            {
                account: {
                    data: {
                        email: "dummy@bakayaro.in",
                        phoneNumber: "1231231233",
                        organizationId: "88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24",
                        userId: "",
                        accessContextId: "",
                        roleId: "",
                    },
                },
                accessContext: {
                    data: {},
                },
                address: {
                    data: {
                        zip: 123123,
                    },
                },
                applicationAccessContext: {
                    data: {},
                },
                applicationRoleContext: {
                    data: {},
                },
                location: {
                    data: {},
                },
                role: {
                    where: {},
                },
                user: {
                    data: {
                        firstName: "Dummy",
                        lastName: "Baka",
                    },
                },
            },
        ]
        let deleteMany: any = []
        let accounts = await services.createManyAccount(createMany)
        expect(accounts.length > 0).toBe(true)
        for (let account of accounts) {
            expect(account.email).toBe("dummy@bakayaro.in")
            expect(account.organizationId).toBe(
                "88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24"
            )
            deleteMany.push({
                account: {
                    where: {
                        id: account.id,
                    },
                    select: {
                        id: true,
                        email: true,
                        passwordHash: true,
                        salt: true,
                        phoneNumber: true,
                        device: true,
						organizationId: true,
                        isDeleted: true,
                        createdAt: true,
                        Organization: true,
                        User: true,
                        AccessContext: true,
                        Role: true,
                        Project: true,
                    },
                },
            })
        }
        let updateMany = {
            account: {
                where: {
                    email: "dummy@bakayaro.in",
                },
                data: {
                    email: "updatedDummy@baka.com",
                },
            },
        }
        let updateManyAccounts = await services.updateManyAccount(updateMany)
        let updateManykeys = {
            count: 1,
        }
        expect(
            updateManyAccounts.toString() === updateManykeys.toString()
        ).toBe(true)
        let readMany = {
            account: {
                where: {
                    email: "updatedDummy@baka.com",
                },
            },
        }
        accounts = await services.readManyAccount(readMany)
        expect(accounts.length > 0).toBe(true)
        for (let account of accounts) {
            expect(account.email).toBe("updatedDummy@baka.com")
            expect(account.organizationId).toBe(
                "88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24"
            )
        }
        accounts = await services.deleteManyAccount(deleteMany)
        expect(accounts.length > 0).toBe(true)
        for (let index in accounts) {
            expect(accounts[index].email).toBe("updatedDummy@baka.com")
            expect(accounts[index].phoneNumber).toBe(createMany[index].account.data.phoneNumber)
            expect(accounts[index].organizationId).toBe(
                "88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24"
            )
        }
    }, 60000)
})

describe("Organization", () => {
    test("CRUD Organization", async () => {
        let createOrganization = await services.createOneOrganization({
            organization: {
                data: {
                    name: "Bakayaro12789",
                },
                select: {
                    id: true,
                    name: true,
                    serviceType: true,
                    asset: true,
                    item: true,
                    isDeleted: true,
                    createdAt: true,
                },
            },
            account: {
                data: {
                    email: "dummy@bakayaro.in",
                    phoneNumber: "1231231231",
                    organizationId: "88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24",
                    userId: "",
                    accessContextId: "",
                    roleId: "",
                },
            },
            accessContext: {
                data: {},
            },
            address: {
                data: {
                    zip: 123123,
                },
            },
            applicationAccessContext: {
                data: {},
            },
            applicationRoleContext: {
                data: {},
            },
            location: {
                data: {},
            },
            role: {
                where: {},
            },
            user: {
                data: {
                    firstName: "Dummy",
                    lastName: "Baka",
                },
            },
        })
        expect(createOrganization.name).toBe("Bakayaro12789")
        let updateOrganization = await services.updateOneOrganization({
            organization: {
                where: {
                    id: createOrganization.id,
                },
                data: {
                    name: "UpdatedBaka123",
                },
                select: {
                    id: true,
                    name: true,
                    serviceType: true,
                    asset: true,
                    item: true,
                    isDeleted: true,
                    createdAt: true,
                },
            },
        })
        expect(updateOrganization.name).toBe("UpdatedBaka123")
        let readOrganization = await services.readOneOrganization({
            organization: {
                where: {
                    id: createOrganization.id,
                },
                select: {
                    id: true,
                    name: true,
                    serviceType: true,
                    asset: true,
                    item: true,
                    isDeleted: true,
                    createdAt: true,
                },
            },
        })
        expect(readOrganization?.name).toBe("UpdatedBaka123")
        let deleteOrganization = await services.deleteOneOrganization({
            organization: {
                where: {
                    id: createOrganization.id,
                },
                select: {
                    id: true,
                    name: true,
                    serviceType: true,
                    asset: true,
                    item: true,
                    isDeleted: true,
                    createdAt: true,
                },
            },
        })
        expect(deleteOrganization.name).toBe("UpdatedBaka123")
    }, 60000)
    test("CRUD Many Organization", async () => {
        let createMany = [
            {
                organization: {
                    data: {
                        name: "Bakayaro" + Math.random() * 1000000,
                    },
                    select: {
                        id: true,
                        name: true,
                        serviceType: true,
                        asset: true,
                        item: true,
                        isDeleted: true,
                        createdAt: true,
                    },
                },
                account: {
                    data: {
                        email: "dummy@bakayaro.in",
                        phoneNumber: "1231231231",
                        organizationId: "88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24",
                        userId: "",
                        accessContextId: "",
                        roleId: "",
                    },
                },
                accessContext: {
                    data: {},
                },
                address: {
                    data: {
                        zip: 123123,
                    },
                },
                applicationAccessContext: {
                    data: {},
                },
                applicationRoleContext: {
                    data: {},
                },
                location: {
                    data: {},
                },
                role: {
                    where: {},
                },
                user: {
                    data: {
                        firstName: "Dummy",
                        lastName: "Baka",
                    },
                },
            },
            {
                organization: {
                    data: {
                        name: "Bakayaro" + Math.random() * 1000000,
                    },
                    select: {
                        id: true,
                        name: true,
                        serviceType: true,
                        asset: true,
                        item: true,
                        isDeleted: true,
                        createdAt: true,
                    },
                },
                account: {
                    data: {
                        email: "dummy@bakayaro.in",
                        phoneNumber: "1231231231",
                        organizationId: "88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24",
                        userId: "",
                        accessContextId: "",
                        roleId: "",
                    },
                },
                accessContext: {
                    data: {},
                },
                address: {
                    data: {
                        zip: 123123,
                    },
                },
                applicationAccessContext: {
                    data: {},
                },
                applicationRoleContext: {
                    data: {},
                },
                location: {
                    data: {},
                },
                role: {
                    where: {},
                },
                user: {
                    data: {
                        firstName: "Dummy",
                        lastName: "Baka",
                    },
                },
            },
            {
                organization: {
                    data: {
                        name: "Bakayaro" + Math.random() * 1000000,
                    },
                    select: {
                        id: true,
                        name: true,
                        serviceType: true,
                        asset: true,
                        item: true,
                        isDeleted: true,
                        createdAt: true,
                    },
                },
                account: {
                    data: {
                        email: "dummy@bakayaro.in",
                        phoneNumber: "1231231231",
                        organizationId: "88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24",
                        userId: "",
                        accessContextId: "",
                        roleId: "",
                    },
                },
                accessContext: {
                    data: {},
                },
                address: {
                    data: {
                        zip: 123123,
                    },
                },
                applicationAccessContext: {
                    data: {},
                },
                applicationRoleContext: {
                    data: {},
                },
                location: {
                    data: {},
                },
                role: {
                    where: {},
                },
                user: {
                    data: {
                        firstName: "Dummy",
                        lastName: "Baka",
                    },
                },
            },
            {
                organization: {
                    data: {
                        name: "Bakayaro" + Math.random() * 1000000,
                    },
                    select: {
                        id: true,
                        name: true,
                        serviceType: true,
                        asset: true,
                        item: true,
                        isDeleted: true,
                        createdAt: true,
                    },
                },
                account: {
                    data: {
                        email: "dummy@bakayaro.in",
                        phoneNumber: "1231231231",
                        organizationId: "88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24",
                        userId: "",
                        accessContextId: "",
                        roleId: "",
                    },
                },
                accessContext: {
                    data: {},
                },
                address: {
                    data: {
                        zip: 123123,
                    },
                },
                applicationAccessContext: {
                    data: {},
                },
                applicationRoleContext: {
                    data: {},
                },
                location: {
                    data: {},
                },
                role: {
                    where: {},
                },
                user: {
                    data: {
                        firstName: "Dummy",
                        lastName: "Baka",
                    },
                },
            },
            {
                organization: {
                    data: {
                        name: "Bakayaro" + Math.random() * 1000000,
                    },
                    select: {
                        id: true,
                        name: true,
                        serviceType: true,
                        asset: true,
                        item: true,
                        isDeleted: true,
                        createdAt: true,
                    },
                },
                account: {
                    data: {
                        email: "dummy@bakayaro.in",
                        phoneNumber: "1231231231",
                        organizationId: "88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24",
                        userId: "",
                        accessContextId: "",
                        roleId: "",
                    },
                },
                accessContext: {
                    data: {},
                },
                address: {
                    data: {
                        zip: 123123,
                    },
                },
                applicationAccessContext: {
                    data: {},
                },
                applicationRoleContext: {
                    data: {},
                },
                location: {
                    data: {},
                },
                role: {
                    where: {},
                },
                user: {
                    data: {
                        firstName: "Dummy",
                        lastName: "Baka",
                    },
                },
            },
        ]
        let deleteMany: any = []
        let organizations = await services.createManyOrganization(createMany)
        let i = 0
        expect(organizations.length > 0).toBe(true)
        for (let organization of organizations) {
            expect(organization.name).toBe(createMany[i].organization.data.name)
            i += 1
            deleteMany.push({
                organization: {
                    where: {
                        id: organization.id,
                    },
                    select: {
                        id: true,
                        name: true,
                        serviceType: true,
                        asset: true,
                        item: true,
                        isDeleted: true,
                        createdAt: true,
                    },
                },
            })
        }
        let updateManyOrganizations = await services.updateManyOrganization({
            organization: {
                where: {
                    id: organizations[0].id,
                },
                data: {
                    name: "UpdatedBaka123",
                },
            },
        })
        let updateManykeys = {
            count: 1,
        }
        expect(
            updateManyOrganizations.toString() === updateManykeys.toString()
        ).toBe(true)
        let readMany = {
            organization: {
                where: {
                    name: "UpdatedBaka123",
                },
            },
        }
        organizations = await services.readManyOrganization(readMany)
        expect(organizations.length > 0).toBe(true)
        for (let organization of organizations) {
            expect(organization.name).toBe("UpdatedBaka123")
        }
        organizations = await services.deleteManyOrganization(deleteMany)
        expect(organizations.length > 0).toBe(true)
        for (let organization of organizations) {
            expect(organization !== null).toBe(true)
        }
    }, 60000)
})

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
            },
        })

        expect(
            createScene.name === "BakaScene" &&
                createScene.segmentId ===
                    "3c0146d0-4468-4503-9d28-4043d9b10307" &&
                createScene.operatingUnitId ===
                    "871cc820-6093-4959-868d-92903c465b93" &&
                createScene.projectId === "bb48c787-f860-4d07-b9e3-394252cd0b7a"
        ).toBe(true)
        let updateScene = await services.updateOneScene({
            scene: {
                where: {
                    id: createScene.id,
                },
                data: {
                    name: "Scene Name",
                },
            },
        })
        expect(updateScene.name).toBe("Scene Name")
        let readScene = await services.readOneScene({
            scene: {
                where: {
                    id: createScene.id,
                },
            },
        })
        expect(readScene?.name).toBe("Scene Name")
        expect(readScene?.segmentId).toBe(
            "3c0146d0-4468-4503-9d28-4043d9b10307"
        )
        expect(readScene?.operatingUnitId).toBe(
            "871cc820-6093-4959-868d-92903c465b93"
        )
        expect(readScene?.projectId).toBe(
            "bb48c787-f860-4d07-b9e3-394252cd0b7a"
        )
        let deleteScene = await services.deleteOneScene({
            scene: {
                where: {
                    id: createScene.id,
                },
            },
        })
        expect(deleteScene?.name).toBe("Scene Name")
        expect(deleteScene?.segmentId).toBe(
            "3c0146d0-4468-4503-9d28-4043d9b10307"
        )
        expect(deleteScene?.operatingUnitId).toBe(
            "871cc820-6093-4959-868d-92903c465b93"
        )
        expect(deleteScene?.projectId).toBe(
            "bb48c787-f860-4d07-b9e3-394252cd0b7a"
        )
    }, 60000)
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
                },
            },
        ]
        let deleteMany: any = []
        let scenes = await services.createManyScene(createMany)
        expect(scenes.length > 0).toBe(true)
        for (let index in scenes) {
            expect(
                scenes[index].name === createMany[index].scene.data.name &&
                    scenes[index].segmentId ===
                        createMany[index].scene.data.segmentId &&
                    scenes[index].operatingUnitId ===
                        createMany[index].scene.data.operatingUnitId &&
                    scenes[index].projectId ===
                        createMany[index].scene.data.projectId
            ).toBe(true)
            deleteMany.push({
                scene: {
                    where: {
                        id: scenes[index].id,
                    },
                },
            })
        }
        let updateMany = {
            scene: {
                where: {},
                data: {
                    name: "Updated Many Scene Name",
                },
            },
        }
        let updateManyScenes = await services.updateManyScene(updateMany)
        let updateManykeys = {
            count: 1,
        }
        expect(updateManyScenes.toString() === updateManykeys.toString()).toBe(
            true
        )
        let readMany = {
            scene: {
                where: {
                    name: "Updated Many Scene Name",
                },
            },
        }
        scenes = await services.readManyScene(readMany)
        expect(scenes.length > 0).toBe(true)
        for (let scene of scenes) {
            expect(scene.name).toBe("Updated Many Scene Name")
        }
        scenes = await services.deleteManyScene(deleteMany)
        expect(scenes.length > 0).toBe(true)
        for (let scene of scenes) {
            expect(scene.name).toBe("Updated Many Scene Name")
        }
    }, 60000)
})

describe("Routine", () => {
    test("CRUD Routine", async () => {
        let createRoutine = await services.createOneRoutine({
            routine: {
                data: {
                    name: "BakaRoutine",
                    sceneId: "9bec1c82-1c09-4c4b-acba-7cdff1a1a220",
                    scheduleId: "1010e051-fa74-40e9-99fd-89753a5fb5b6",
                },
            },
        })

        expect(
            createRoutine.name === "BakaRoutine" &&
                createRoutine.sceneId ===
                    "9bec1c82-1c09-4c4b-acba-7cdff1a1a220" &&
                createRoutine.scheduleId ===
                    "1010e051-fa74-40e9-99fd-89753a5fb5b6"
        ).toBe(true)
        let updateRoutine = await services.updateOneRoutine({
            routine: {
                where: {
                    id: createRoutine.id,
                },
                data: {
                    name: "Name Updated",
                },
            },
        })
        expect(updateRoutine.name).toBe("Name Updated")
        let readRoutine = await services.readOneRoutine({
            routine: {
                where: {
                    id: createRoutine.id,
                },
            },
        })
        expect(readRoutine?.name).toBe("Name Updated")
        console.log("createRoutine.id " + createRoutine.id)
        let deleteRoutine = await services.deleteOneRoutine({
            routine: {
                where: {
                    id: createRoutine.id,
                },
            },
        })
        expect(
            deleteRoutine.name === "Name Updated" &&
                deleteRoutine.sceneId ===
                    "9bec1c82-1c09-4c4b-acba-7cdff1a1a220" &&
                deleteRoutine.scheduleId ===
                    "1010e051-fa74-40e9-99fd-89753a5fb5b6" &&
                deleteRoutine !== null
        ).toBe(true)
    }, 60000)
    test("CRUD Many Routine", async () => {
        let createMany = [
            {
                routine: {
                    data: {
                        name: "BakaRoutine1",
                        sceneId: "9bec1c82-1c09-4c4b-acba-7cdff1a1a220",
                        scheduleId: "1010e051-fa74-40e9-99fd-89753a5fb5b6",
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
                },
            },
            {
                routine: {
                    data: {
                        name: "BakaRoutine3",
                        sceneId: "9bec1c82-1c09-4c4b-acba-7cdff1a1a220",
                        scheduleId: "1010e051-fa74-40e9-99fd-89753a5fb5b6",
                    },
                },
            },
        ]
        let deleteMany: any = []
        let routines = await services.createManyRoutine(createMany)
        expect(routines.length > 0).toBe(true)
        for (let index in routines) {
            expect(
                routines[index].name === createMany[index].routine.data.name &&
                    routines[index].sceneId ===
                        createMany[index].routine.data.sceneId &&
                    routines[index].scheduleId ===
                        createMany[index].routine.data.scheduleId
            ).toBe(true)

            deleteMany.push({
                routine: {
                    where: {
                        id: routines[index].id,
                    },
                },
            })
        }
        let updateMany = {
            routine: {
                where: {},
                data: {
                    name: "nameUpdated",
                },
            },
        }
        let updateManyRoutines = await services.updateManyRoutine(updateMany)
        let updateManykeys = {
            count: 1,
        }
        expect(
            updateManyRoutines.toString() === updateManykeys.toString()
        ).toBe(true)
        let readMany = {
            routine: {
                where: {
                    name: "nameUpdated",
                },
            },
        }
        routines = await services.readManyRoutine(readMany)
        expect(routines.length > 0).toBe(true)
        for (let routine of routines) {
            expect(routine.name).toBe("nameUpdated")
        }
        routines = await services.deleteManyRoutine(deleteMany)
        expect(routines.length > 0).toBe(true)
        for (let routine of routines) {
            expect(routine.name).toBe("nameUpdated")
        }
    }, 60000)
})

describe("Trigger", () => {
    test("CRUD Trigger", async () => {
        let createTrigger = await services.createOneTrigger({
            trigger: {
                data: {
                    name: "BakaTrigger",
                    eventId: "62c53807-b13b-4051-ae21-0f9033bb8d24",
                },
            },
        })
        expect(
            createTrigger.name === "BakaTrigger" &&
                createTrigger.eventId === "62c53807-b13b-4051-ae21-0f9033bb8d24"
        ).toBe(true)
        let updateTrigger = await services.updateOneTrigger({
            trigger: {
                where: {
                    id: createTrigger.id,
                },
                data: {
                    name: "BakaTriggerUpdated",
                },
            },
        })
        expect(
            updateTrigger.name === "BakaTriggerUpdated" &&
                updateTrigger.eventId === "62c53807-b13b-4051-ae21-0f9033bb8d24"
        ).toBe(true)
        let readTrigger = await services.readOneTrigger({
            trigger: {
                where: {
                    id: createTrigger.id,
                },
            },
        })
        expect(
            readTrigger?.name === "BakaTriggerUpdated" &&
                readTrigger.eventId === "62c53807-b13b-4051-ae21-0f9033bb8d24"
        ).toBe(true)
        let deleteTrigger = await services.deleteOneTrigger({
            trigger: {
                where: {
                    id: createTrigger.id,
                },
            },
        })
        expect(
            deleteTrigger.name === "BakaTriggerUpdated" &&
                deleteTrigger.eventId ===
                    "62c53807-b13b-4051-ae21-0f9033bb8d24" &&
                deleteTrigger !== null
        ).toBe(true)
    }, 60000)
    test("CRUD Many Trigger", async () => {
        let createMany = [
            {
                trigger: {
                    data: {
                        name: "BakaTrigger",
                        eventId: "62c53807-b13b-4051-ae21-0f9033bb8d24",
                    },
                },
            },
            {
                trigger: {
                    data: {
                        name: "BakaTrigger",
                        eventId: "62c53807-b13b-4051-ae21-0f9033bb8d24",
                    },
                },
            },
            {
                trigger: {
                    data: {
                        name: "BakaTrigger",
                        eventId: "62c53807-b13b-4051-ae21-0f9033bb8d24",
                    },
                },
            },
        ]
        let deleteMany: any = []
        let triggers = await services.createManyTrigger(createMany)
        expect(triggers.length > 0).toBe(true)
        for (let index in triggers) {
            expect(
                triggers[index].name === createMany[index].trigger.data.name &&
                    triggers[index].eventId ===
                        createMany[index].trigger.data.eventId
            ).toBe(true)
            deleteMany.push({
                trigger: {
                    where: {
                        id: triggers[index].id,
                    },
                },
            })
        }
        let updateMany = {
            trigger: {
                where: {
                    name: "BakaTrigger",
                },
                data: {
                    name: "BakaTriggerUpdated",
                },
            },
        }
        let updateManyTriggers = await services.updateManyTrigger(updateMany)
        let updateManykeys = {
            count: 1,
        }
        expect(
            updateManyTriggers.toString() === updateManykeys.toString()
        ).toBe(true)
        let readMany = {
            trigger: {
                where: {
                    name: "BakaTriggerUpdated",
                },
            },
        }
        triggers = await services.readManyTrigger(readMany)
        expect(triggers.length > 0).toBe(true)
        for (let trigger of triggers) {
            expect(
                trigger?.name === "BakaTriggerUpdated" &&
                    trigger.eventId === "62c53807-b13b-4051-ae21-0f9033bb8d24"
            ).toBe(true)
        }
        triggers = await services.deleteManyTrigger(deleteMany)
        expect(triggers.length > 0).toBe(true)
        for (let trigger of triggers) {
            expect(
                trigger.name === "BakaTriggerUpdated" &&
                    trigger.eventId ===
                        "62c53807-b13b-4051-ae21-0f9033bb8d24" &&
                    trigger !== null
            ).toBe(true)
        }
    }, 60000)
})

describe("ActionSequence", () => {
    test("CRUD ActionSequence", async () => {
        let createActionSequence = await services.createOneActionSequence({
            actionSequence: {
                data: {
                    action: "BakaAction",
                    order: 12,
                    time: new Date(),
                },
            },
        })
        expect(
            createActionSequence.action === "BakaAction" &&
                createActionSequence.order === 12
        ).toBe(true)
        let updateActionSequence = await services.updateOneActionSequence({
            actionSequence: {
                where: {
                    id: createActionSequence.id,
                },
                data: {
                    order: 11,
                },
            },
        })
        expect(
            updateActionSequence.action === "BakaAction" &&
                updateActionSequence.order === 11
        ).toBe(true)
        let readActionSequence = await services.readOneActionSequence({
            actionSequence: {
                where: {
                    id: createActionSequence.id,
                },
            },
        })
        expect(
            readActionSequence?.action === "BakaAction" &&
                readActionSequence?.order === 11
        ).toBe(true)
        let deleteActionSequence = await services.deleteOneActionSequence({
            actionSequence: {
                where: {
                    id: createActionSequence.id,
                },
            },
        })
        expect(
            deleteActionSequence.action === "BakaAction" &&
                deleteActionSequence.order === 11 &&
                deleteActionSequence !== null
        ).toBe(true)
    }, 60000)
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
        ]
        let deleteMany: any = []
        let actionSequences = await services.createManyActionSequence(
            createMany
        )
        expect(actionSequences.length > 0).toBe(true)
        for (let index in actionSequences) {
            expect(
                actionSequences[index].action ===
                    createMany[index].actionSequence.data.action &&
                    actionSequences[index].order ===
                        createMany[index].actionSequence.data.order &&
                    actionSequences[index].time.getTime() ===
                        createMany[index].actionSequence.data.time.getTime()
            ).toBe(true)

            deleteMany.push({
                actionSequence: {
                    where: {
                        id: actionSequences[index].id,
                    },
                },
            })
        }
        let updateMany = {
            actionSequence: {
                where: {
                    order: 12,
                },
                data: {
                    order: 11,
                },
            },
        }
        let updateManyActionSequences = await services.updateManyActionSequence(
            updateMany
        )
        expect(updateManyActionSequences.count > 0).toBe(true)
        let readMany = {
            actionSequence: {
                where: {
                    order: 11,
                },
            },
        }
        actionSequences = await services.readManyActionSequence(readMany)
        expect(actionSequences.length > 0).toBe(true)
        for (let actionSequence of actionSequences) {
            expect(actionSequence?.order).toBe(11)
        }
        actionSequences = await services.deleteManyActionSequence(deleteMany)
        expect(actionSequences.length > 0).toBe(true)
        for (let actionSequence of actionSequences) {
            expect(actionSequence.order === 11 && actionSequence !== null).toBe(
                true
            )
        }
    }, 60000)
})

describe("Schedule", () => {
    test("CRUD Schedule", async () => {
        let createSchedule = await services.createOneSchedule({
            schedule: {
                data: {
                    cycleId: "f0afeece-d95e-4a1e-8089-947239ddca42",
                },
            },
        })
        expect(
            createSchedule.cycleId === "f0afeece-d95e-4a1e-8089-947239ddca42"
        ).toBe(true)
        let updateSchedule = await services.updateOneSchedule({
            schedule: {
                where: {
                    id: createSchedule.id,
                },
                data: {},
            },
        })
        expect(
            updateSchedule.cycleId === "f0afeece-d95e-4a1e-8089-947239ddca42"
        ).toBe(true)
        let readSchedule = await services.readOneSchedule({
            schedule: {
                where: {
                    id: createSchedule.id,
                },
            },
        })
        expect(
            readSchedule?.cycleId === "f0afeece-d95e-4a1e-8089-947239ddca42"
        ).toBe(true)
        let deleteSchedule = await services.deleteOneSchedule({
            schedule: {
                where: {
                    id: createSchedule.id,
                },
            },
        })
        expect(
            deleteSchedule.cycleId === "f0afeece-d95e-4a1e-8089-947239ddca42" &&
                deleteSchedule !== null
        ).toBe(true)
    }, 60000)
    test("CRUD Many Schedule", async () => {
        let createMany = [
            {
                schedule: {
                    data: {
                        cycleId: "f0afeece-d95e-4a1e-8089-947239ddca42",
                    },
                },
            },
            {
                schedule: {
                    data: {
                        cycleId: "f0afeece-d95e-4a1e-8089-947239ddca42",
                    },
                },
            },
            {
                schedule: {
                    data: {
                        cycleId: "f0afeece-d95e-4a1e-8089-947239ddca42",
                    },
                },
            },
        ]
        let deleteMany: any = []
        let schedules = await services.createManySchedule(createMany)
        expect(schedules.length > 0).toBe(true)
        for (let index in schedules) {
            expect(
                schedules[index].cycleId ===
                    createMany[index].schedule.data.cycleId
            ).toBe(true)
            deleteMany.push({
                schedule: {
                    where: {
                        id: schedules[index].id,
                    },
                },
            })
        }
        let updateMany = {
            schedule: {
                where: {
                    cycleId: "f0afeece-d95e-4a1e-8089-947239ddca42",
                },
                data: {},
            },
        }
        let updateManySchedules = await services.updateManySchedule(updateMany)
        let updateManykeys = {
            count: 1,
        }
        expect(
            updateManySchedules.toString() === updateManykeys.toString()
        ).toBe(true)
        let readMany = {
            schedule: {
                where: {
                    cycleId: "f0afeece-d95e-4a1e-8089-947239ddca42",
                },
            },
        }
        schedules = await services.readManySchedule(readMany)
        expect(schedules.length > 0).toBe(true)
        for (let schedule of schedules) {
            expect(
                schedule?.cycleId === "f0afeece-d95e-4a1e-8089-947239ddca42"
            ).toBe(true)
        }
        schedules = await services.deleteManySchedule(deleteMany)
        expect(schedules.length > 0).toBe(true)
        for (let schedule of schedules) {
            expect(
                schedule.cycleId === "f0afeece-d95e-4a1e-8089-947239ddca42" &&
                    schedule !== null
            ).toBe(true)
        }
    }, 60000)
})

describe("AutomationLog", () => {
    test("CRUD AutomationLog", async () => {
        let createAutomationLog = await services.createOneAutomationLog({
            automationLog: {
                data: {
                    fromDate: new Date(),
                },
            },
        })
        expect(
            Object.prototype.toString.call(createAutomationLog.fromDate) ===
                "[object Date]"
        ).toBe(true)
        let updateAutomationLog = await services.updateOneAutomationLog({
            automationLog: {
                where: {
                    id: createAutomationLog.id,
                },
                data: {
                    triggerId: "eda8098c-e0b3-408c-82e1-86ba06a64232",
                },
            },
        })
        expect(updateAutomationLog.triggerId).toBe(
            "eda8098c-e0b3-408c-82e1-86ba06a64232"
        )
        let readAutomationLog = await services.readOneAutomationLog({
            automationLog: {
                where: {
                    id: createAutomationLog.id,
                },
            },
        })
        expect(readAutomationLog?.triggerId).toBe(
            "eda8098c-e0b3-408c-82e1-86ba06a64232"
        )
        let deleteAutomationLog = await services.deleteOneAutomationLog({
            automationLog: {
                where: {
                    id: createAutomationLog.id,
                },
            },
        })
        expect(
            Object.prototype.toString.call(deleteAutomationLog.fromDate) ===
                "[object Date]"
        ).toBe(true)
        expect(deleteAutomationLog.triggerId).toBe(
            "eda8098c-e0b3-408c-82e1-86ba06a64232"
        )
    }, 60000)
    test("CRUD Many AutomationLog", async () => {
        let createMany = [
            {
                automationLog: {
                    data: {
                        fromDate: new Date(),
                    },
                },
            },
            {
                automationLog: {
                    data: {
                        fromDate: new Date(),
                    },
                },
            },
            {
                automationLog: {
                    data: {
                        fromDate: new Date(),
                    },
                },
            },
        ]
        let deleteMany: any = []
        let automationLogs = await services.createManyAutomationLog(createMany)
        expect(automationLogs.length > 0).toBe(true)
        for (let index in automationLogs) {
            expect(
                Object.prototype.toString.call(
                    automationLogs[index].fromDate
                ) === "[object Date]"
            ).toBe(true)
            deleteMany.push({
                automationLog: {
                    where: {
                        id: automationLogs[index].id,
                    },
                },
            })
        }
        let updateMany = {
            automationLog: {
                where: {},
                data: {
                    triggerId: "eda8098c-e0b3-408c-82e1-86ba06a64232",
                },
            },
        }
        let updateManyAutomationLogs = await services.updateManyAutomationLog(
            updateMany
        )
        let updateManykeys = {
            count: 1,
        }
        expect(
            updateManyAutomationLogs.toString() === updateManykeys.toString()
        ).toBe(true)
        let readMany = {
            automationLog: {
                where: { triggerId: "eda8098c-e0b3-408c-82e1-86ba06a64232" },
            },
        }
        automationLogs = await services.readManyAutomationLog(readMany)
        expect(automationLogs.length > 0).toBe(true)
        for (let automationLog of automationLogs) {
            expect(automationLog.triggerId).toBe(
                "eda8098c-e0b3-408c-82e1-86ba06a64232"
            )
        }
        automationLogs = await services.deleteManyAutomationLog(deleteMany)
        expect(automationLogs.length > 0).toBe(true)
        for (let automationLog of automationLogs) {
            expect(automationLog.triggerId).toBe(
                "eda8098c-e0b3-408c-82e1-86ba06a64232"
            )
        }
    }, 60000)
})

describe("Event", () => {
    test("CRUD Event", async () => {
        let createEvent = await services.createOneEvent({
            event: {
                data: {
                    eventTypeId: "cbcf16a2-2867-4f18-a83e-5f19aa5e4c80",
                    actionSequenceId: "94cee3f9-3599-41c9-b792-68adf2956532",
                    device: "BakaDevice",
                },
            },
            condition: {
                data: {
                    parameter: "BakaParameter",
                },
            },
        })
        expect(
            createEvent.device === "BakaDevice" &&
                createEvent.eventTypeId ===
                    "cbcf16a2-2867-4f18-a83e-5f19aa5e4c80" &&
                createEvent.actionSequenceId ===
                    "94cee3f9-3599-41c9-b792-68adf2956532"
        ).toBe(true)
        let updateEvent = await services.updateOneEvent({
            event: {
                where: {
                    id: createEvent.id,
                },
                data: {
                    device: "BakaDeviceUpdated",
                },
            },
        })
        expect(
            updateEvent.device === "BakaDeviceUpdated" &&
                createEvent.eventTypeId ===
                    "cbcf16a2-2867-4f18-a83e-5f19aa5e4c80" &&
                createEvent.actionSequenceId ===
                    "94cee3f9-3599-41c9-b792-68adf2956532"
        ).toBe(true)
        let readEvent = await services.readOneEvent({
            event: {
                where: {
                    id: createEvent.id,
                },
            },
        })
        expect(
            readEvent?.device === "BakaDeviceUpdated" &&
                createEvent.eventTypeId ===
                    "cbcf16a2-2867-4f18-a83e-5f19aa5e4c80" &&
                createEvent.actionSequenceId ===
                    "94cee3f9-3599-41c9-b792-68adf2956532"
        ).toBe(true)
        let deleteEvent = await services.deleteOneEvent({
            event: {
                where: {
                    id: createEvent.id,
                },
            },
        })
        expect(
            deleteEvent.device === "BakaDeviceUpdated" &&
                createEvent.eventTypeId ===
                    "cbcf16a2-2867-4f18-a83e-5f19aa5e4c80" &&
                createEvent.actionSequenceId ===
                    "94cee3f9-3599-41c9-b792-68adf2956532"
        ).toBe(true)
        expect(deleteEvent !== null).toBe(true)
    }, 60000)
    test("CRUD Many Event", async () => {
        let createMany = [
            {
                event: {
                    data: {
                        eventTypeId: "cbcf16a2-2867-4f18-a83e-5f19aa5e4c80",
                        actionSequenceId:
                            "94cee3f9-3599-41c9-b792-68adf2956532",
                        device: "BakaDevice",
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
                        actionSequenceId:
                            "94cee3f9-3599-41c9-b792-68adf2956532",
                        device: "BakaDevice",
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
                        actionSequenceId:
                            "94cee3f9-3599-41c9-b792-68adf2956532",
                        device: "BakaDevice",
                    },
                },
                condition: {
                    data: {
                        parameter: "BakaParameter",
                    },
                },
            },
        ]
        let deleteMany: any = []
        let events = await services.createManyEvent(createMany)
        expect(events.length > 0).toBe(true)
        for (let index in events) {
            expect(
                events[index].eventTypeId ===
                    createMany[index].event.data.eventTypeId &&
                    events[index].actionSequenceId ===
                        createMany[index].event.data.actionSequenceId &&
                    events[index].device === createMany[index].event.data.device
            ).toBe(true)

            deleteMany.push({
                event: {
                    where: {
                        id: events[index].id,
                    },
                },
            })
        }
        let updateMany = {
            event: {
                where: {
                    device: "BakaDevice",
                },
                data: {
                    device: "BakaDeviceUpdated",
                },
            },
        }
        let updateManyEvents = await services.updateManyEvent(updateMany)
        let updateManykeys = {
            count: 1,
        }
        expect(updateManyEvents.toString() === updateManykeys.toString()).toBe(
            true
        )
        let readMany = {
            event: {
                where: {
                    device: "BakaDeviceUpdated",
                },
            },
        }
        events = await services.readManyEvent(readMany)
        expect(events.length > 0).toBe(true)
        for (let event of events) {
            expect(event.device).toBe("BakaDeviceUpdated")
            expect(event.eventTypeId).toBe(
                "cbcf16a2-2867-4f18-a83e-5f19aa5e4c80"
            )
            expect(event.actionSequenceId).toBe(
                "94cee3f9-3599-41c9-b792-68adf2956532"
            )
        }
        events = await services.deleteManyEvent(deleteMany)
        expect(events.length > 0).toBe(true)
        for (let event of events) {
            expect(
                event.device === "BakaDeviceUpdated" &&
                    event.eventTypeId ===
                        "cbcf16a2-2867-4f18-a83e-5f19aa5e4c80" &&
                    event.actionSequenceId ===
                        "94cee3f9-3599-41c9-b792-68adf2956532"
            ).toBe(true)
            expect(event !== null).toBe(true)
        }
    }, 60000)
})

describe("Condition", () => {
    test("CRUD Condition", async () => {
        let createCondition = await services.createOneCondition({
            condition: {
                data: {
                    parameter: "BakaParameter",
                },
            },
        })
        expect(createCondition.parameter === "BakaParameter").toBe(true)
        let updateCondition = await services.updateOneCondition({
            condition: {
                where: {
                    id: createCondition.id,
                },
                data: {
                    rangeMax: 60.5,
                    rangeMin: 0,
                },
            },
        })
        expect(updateCondition.parameter).toBe("BakaParameter")
        expect(updateCondition.rangeMax).toBe(60.5)
        expect(updateCondition.rangeMin).toBe(0)
        let readCondition = await services.readOneCondition({
            condition: {
                where: {
                    id: createCondition.id,
                },
            },
        })
        expect(readCondition?.parameter).toBe("BakaParameter")
        expect(readCondition?.rangeMax).toBe(60.5)
        expect(readCondition?.rangeMin).toBe(0)
        let deleteCondition = await services.deleteOneCondition({
            condition: {
                where: {
                    id: createCondition.id,
                },
            },
        })
        expect(deleteCondition.parameter).toBe("BakaParameter")
        expect(deleteCondition.rangeMax).toBe(60.5)
        expect(deleteCondition.rangeMin).toBe(0)
        expect(deleteCondition !== null).toBe(true)
    }, 60000)
    test("CRUD Many Condition", async () => {
        let createMany = [
            {
                condition: {
                    data: {
                        parameter: "BakaParameter",
                    },
                },
            },
            {
                condition: {
                    data: {
                        parameter: "BakaParameter",
                    },
                },
            },
            {
                condition: {
                    data: {
                        parameter: "BakaParameter",
                    },
                },
            },
        ]
        let deleteMany: any = []
        let conditions = await services.createManyCondition(createMany)
        expect(conditions.length > 0).toBe(true)
        for (let index in conditions) {
            expect(
                conditions[index].parameter ===
                    createMany[index].condition.data.parameter
            ).toBe(true)

            deleteMany.push({
                condition: {
                    where: {
                        id: conditions[index].id,
                    },
                },
            })
        }
        let updateMany = {
            condition: {
                where: {
                    parameter: "BakaParameter",
                },
                data: {
                    rangeMax: 60.5,
                    rangeMin: 0,
                },
            },
        }
        let updateManyConditions = await services.updateManyCondition(
            updateMany
        )
        let updateManykeys = {
            count: 1,
        }
        expect(
            updateManyConditions.toString() === updateManykeys.toString()
        ).toBe(true)
        let readMany = {
            condition: {
                where: {
                    parameter: "BakaParameter",
                },
            },
        }
        conditions = await services.readManyCondition(readMany)
        expect(conditions.length > 0).toBe(true)
        for (let condition of conditions) {
            expect(condition.parameter).toBe("BakaParameter")
            expect(condition.rangeMax).toBe(60.5)
            expect(condition.rangeMin).toBe(0)
        }
        conditions = await services.deleteManyCondition(deleteMany)
        expect(conditions.length > 0).toBe(true)
        for (let condition of conditions) {
            expect(condition.parameter).toBe("BakaParameter")
            expect(condition.rangeMax).toBe(60.5)
            expect(condition.rangeMin).toBe(0)
            expect(condition !== null).toBe(true)
        }
    }, 60000)
})

describe("Project", () => {
    test("CRUD Project", async () => {
        let createProject = await services.createOneProject({
            project: {
                data: {
                    name: "BakaProject",
                    organizationId: "88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24",
                },
            },
        })

        expect(
            createProject.name === "BakaProject" &&
                createProject.organizationId ===
                    "88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24"
        ).toBe(true)
        let updateProject = await services.updateOneProject({
            project: {
                where: {
                    id: createProject.id,
                },
                data: {
                    name: "BakaProjectUpdated",
                },
            },
        })
        expect(
            updateProject.name === "BakaProjectUpdated" &&
                updateProject.organizationId ===
                    "88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24"
        ).toBe(true)
        let readProject = await services.readOneProject({
            project: {
                where: {
                    id: createProject.id,
                },
            },
        })
        expect(
            readProject?.name === "BakaProjectUpdated" &&
                readProject?.organizationId ===
                    "88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24"
        ).toBe(true)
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
					organizationId: true,
                },
            },
        })
        expect(deleteProject.organizationId).toBe("88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24")
        expect(deleteProject !== null).toBe(true)
    }, 60000)
    test("CRUD Many Project", async () => {
        let createMany = [
            {
                project: {
                    data: {
                        name: "BakaProject1",
                        organizationId: "88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24",
                    },
                },
            },
            {
                project: {
                    data: {
                        name: "BakaProject2",
                        organizationId: "88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24",
                    },
                },
            },
            {
                project: {
                    data: {
                        name: "BakaProject3",
                        organizationId: "88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24",
                    },
                },
            },
        ]
        let deleteMany: any = []
        let projects = await services.createManyProject(createMany)
        expect(projects.length > 0).toBe(true)
        for (let index in projects) {
            expect(
                projects[index].name === createMany[index].project.data.name &&
                    projects[index].organizationId ===
                        createMany[index].project.data.organizationId
            ).toBe(true)

            deleteMany.push({
                project: {
                    where: {
                        id: projects[index].id,
                    },
                },
            })
        }
        let updateMany = {
            project: {
                where: {
                    name: "BakaProject3",
                },
                data: {
                    name: "BakaProjectUpdated",
                },
            },
        }
        let updateManyProjects = await services.updateManyProject(updateMany)
        let updateManykeys = {
            count: 1,
        }
        expect(
            updateManyProjects.toString() === updateManykeys.toString()
        ).toBe(true)
        let readMany = {
            project: {
                where: {
                    name: "BakaProjectUpdated",
                },
            },
        }
        projects = await services.readManyProject(readMany)
        expect(projects.length > 0).toBe(true)
        for (let project of projects) {
            expect(
                project.name === "BakaProjectUpdated" &&
                    project.organizationId ===
                        "88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24"
            ).toBe(true)
        }
        projects = await services.deleteManyProject(deleteMany)
        expect(projects.length > 0).toBe(true)
        for (let project of projects) {
            expect(
                project.organizationId ===
                    "88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24"
            ).toBe(true)
        }
    }, 60000)
})

describe("ProjectType", () => {
    test("CRUD ProjectType", async () => {
        let createProjectType = await services.createOneProjectType({
            projectType: {
                data: {
                    name: "BakaProjectType",
                    organizationId: "88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24",
                },
            },
        })
        expect(
            createProjectType.name === "BakaProjectType" &&
                createProjectType.organizationId ===
                    "88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24"
        ).toBe(true)
        let updateProjectType = await services.updateOneProjectType({
            projectType: {
                where: {
                    id: createProjectType.id,
                },
                data: {
                    name: "BakaProjectTypeUpdated",
                },
            },
        })
        expect(
            updateProjectType.name === "BakaProjectTypeUpdated" &&
                updateProjectType.organizationId ===
                    "88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24"
        ).toBe(true)
        let readProjectType = await services.readOneProjectType({
            projectType: {
                where: {
                    id: createProjectType.id,
                },
            },
        })
        expect(
            readProjectType?.name === "BakaProjectTypeUpdated" &&
                readProjectType?.organizationId ===
                    "88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24"
        ).toBe(true)
        let deleteProjectType = await services.deleteOneProjectType({
            projectType: {
                where: {
                    id: createProjectType.id,
                },
                select: {
                    id: true,
                    name: true,
                    createdAt: true,
					organizationId: true,
                },
            },
        })
        expect(deleteProjectType.name).toBe("BakaProjectTypeUpdated")
		expect(deleteProjectType.organizationId).toBe("88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24")
        expect(deleteProjectType !== null).toBe(true)
    }, 60000)
    test("CRUD Many ProjectType", async () => {
        let createMany = [
            {
                projectType: {
                    data: {
                        name: "BakaProjectType1",
                        organizationId: "88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24",
                    },
                },
            },
            {
                projectType: {
                    data: {
                        name: "BakaProjectType2",
                        organizationId: "88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24",
                    },
                },
            },
            {
                projectType: {
                    data: {
                        name: "BakaProjectType3",
                        organizationId: "88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24",
                    },
                },
            },
        ]
        let deleteMany: any = []
        let projectTypes = await services.createManyProjectType(createMany)
        expect(projectTypes.length > 0).toBe(true)
        for (let index in projectTypes) {
            expect(
                projectTypes[index].name ===
                    createMany[index].projectType.data.name &&
                    projectTypes[index].organizationId ===
                        createMany[index].projectType.data.organizationId
            ).toBe(true)

            deleteMany.push({
                projectType: {
                    where: {
                        id: projectTypes[index].id,
                    },
                },
            })
        }
        let updateMany = {
            projectType: {
                where: {
                    name: "BakaProjectType3",
                },
                data: {
                    name: "BakaProjectTypeUpdated",
                },
            },
        }
        let updateManyProjectTypes = await services.updateManyProjectType(
            updateMany
        )
        let updateManykeys = {
            count: 1,
        }
        expect(
            updateManyProjectTypes.toString() === updateManykeys.toString()
        ).toBe(true)
        let readMany = {
            projectType: {
                where: {
                    name: "BakaProjectTypeUpdated",
                },
            },
        }
        projectTypes = await services.readManyProjectType(readMany)
        expect(projectTypes.length > 0).toBe(true)
        for (let projectType of projectTypes) {
            expect(
                projectType.name === "BakaProjectTypeUpdated" &&
                    projectType.organizationId ===
                        "88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24"
            ).toBe(true)
        }
        projectTypes = await services.deleteManyProjectType(deleteMany)
        expect(projectTypes.length > 0).toBe(true)
        for (let projectType of projectTypes) {
			expect(projectType.organizationId).toBe("88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24")
            expect(projectType !== null).toBe(true)
        }
    }, 60000)
})

describe("OperatingUnit", () => {
    test("CRUD OperatingUnit", async () => {
        let createOperatingUnit = await services.createOneOperatingUnit({
            operatingUnit: {
                data: {
                    name: "BakaOperatingUnit",
                    projectId: "bb48c787-f860-4d07-b9e3-394252cd0b7a",
                },
            },
        })

        expect(
            createOperatingUnit.name === "BakaOperatingUnit" &&
                createOperatingUnit.projectId ===
                    "bb48c787-f860-4d07-b9e3-394252cd0b7a"
        ).toBe(true)
        let updateOperatingUnit = await services.updateOneOperatingUnit({
            operatingUnit: {
                where: {
                    id: createOperatingUnit.id,
                },
                data: {
                    name: "BakaOperatingUnitUpdated",
                },
            },
        })
        expect(
            updateOperatingUnit.name === "BakaOperatingUnitUpdated" &&
                updateOperatingUnit.projectId ===
                    "bb48c787-f860-4d07-b9e3-394252cd0b7a"
        ).toBe(true)
        let readOperatingUnit = await services.readOneOperatingUnit({
            operatingUnit: {
                where: {
                    id: createOperatingUnit.id,
                },
            },
        })
        expect(
            readOperatingUnit?.name === "BakaOperatingUnitUpdated" &&
                readOperatingUnit?.projectId ===
                    "bb48c787-f860-4d07-b9e3-394252cd0b7a"
        ).toBe(true)
        let deleteOperatingUnit = await services.deleteOneOperatingUnit({
            operatingUnit: {
                where: {
                    name_projectId: {
                        name: updateOperatingUnit.name,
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
        })
        expect(deleteOperatingUnit.name).toBe("BakaOperatingUnitUpdated")
        expect(deleteOperatingUnit !== null).toBe(true)
    }, 60000)
    test("CRUD Many OperatingUnit", async () => {
        let createMany = [
            {
                operatingUnit: {
                    data: {
                        name: "BakaOperatingUnit1",
                        projectId: "bb48c787-f860-4d07-b9e3-394252cd0b7a",
                    },
                },
            },
            {
                operatingUnit: {
                    data: {
                        name: "BakaOperatingUnit2",
                        projectId: "bb48c787-f860-4d07-b9e3-394252cd0b7a",
                    },
                },
            },
            {
                operatingUnit: {
                    data: {
                        name: "BakaOperatingUnit3",
                        projectId: "bb48c787-f860-4d07-b9e3-394252cd0b7a",
                    },
                },
            },
        ]
        let deleteMany: any = []
        let operatingUnits = await services.createManyOperatingUnit(createMany)
        expect(operatingUnits.length > 0).toBe(true)
        for (let index in operatingUnits) {
            expect(
                operatingUnits[index].name ===
                    createMany[index].operatingUnit.data.name &&
                    operatingUnits[index].projectId ===
                        createMany[index].operatingUnit.data.projectId
            ).toBe(true)

            deleteMany.push({
                operatingUnit: {
                    where: {
                        id: operatingUnits[index].id,
                    },
                },
            })
        }
        let updateMany = {
            operatingUnit: {
                where: {
                    name: "BakaOperatingUnit3",
                },
                data: {
                    name: "BakaOperatingUnitUpdatedMany",
                },
            },
        }
        let updateManyOperatingUnits = await services.updateManyOperatingUnit(
            updateMany
        )
        let updateManykeys = {
            count: 1,
        }
        expect(
            updateManyOperatingUnits.toString() === updateManykeys.toString()
        ).toBe(true)
        let readMany = {
            operatingUnit: {
                where: {
                    name: "BakaOperatingUnitUpdatedMany",
                },
            },
        }
        operatingUnits = await services.readManyOperatingUnit(readMany)
        expect(operatingUnits.length > 0).toBe(true)
        for (let operatingUnit of operatingUnits) {
            expect(
                operatingUnit.name === "BakaOperatingUnitUpdatedMany" &&
                    operatingUnit.projectId ===
                        "bb48c787-f860-4d07-b9e3-394252cd0b7a"
            ).toBe(true)
        }
        operatingUnits = await services.deleteManyOperatingUnit(deleteMany)
        expect(operatingUnits.length > 0).toBe(true)
        for (let operatingUnit of operatingUnits) {
            expect(operatingUnit.projectId).toBe(
                "bb48c787-f860-4d07-b9e3-394252cd0b7a"
            )
            expect(operatingUnit !== null).toBe(true)
        }
    }, 60000)
})

describe("OperatingUnitType", () => {
    test("CRUD OperatingUnitType", async () => {
        let createOperatingUnitType = await services.createOneOperatingUnitType(
            {
                operatingUnitType: {
                    data: {
                        name: "BakaOperatingUnit",
                        projectId: "bb48c787-f860-4d07-b9e3-394252cd0b7a",
                    },
                },
            }
        )
        expect(
            createOperatingUnitType.name === "BakaOperatingUnit" &&
                createOperatingUnitType.projectId ===
                    "bb48c787-f860-4d07-b9e3-394252cd0b7a"
        ).toBe(true)
        let updateOperatingUnitType = await services.updateOneOperatingUnitType(
            {
                operatingUnitType: {
                    where: {
                        id: createOperatingUnitType.id,
                    },
                    data: {
                        name: "BakaOperatingUnitUpdated",
                    },
                },
            }
        )
        expect(
            updateOperatingUnitType.name === "BakaOperatingUnitUpdated" &&
                updateOperatingUnitType.projectId ===
                    "bb48c787-f860-4d07-b9e3-394252cd0b7a"
        ).toBe(true)
        let readOperatingUnitType = await services.readOneOperatingUnitType({
            operatingUnitType: {
                where: {
                    id: createOperatingUnitType.id,
                },
            },
        })
        expect(
            readOperatingUnitType?.name === "BakaOperatingUnitUpdated" &&
                readOperatingUnitType?.projectId ===
                    "bb48c787-f860-4d07-b9e3-394252cd0b7a"
        ).toBe(true)
        let deleteOperatingUnitType = await services.deleteOneOperatingUnitType(
            {
                operatingUnitType: {
                    where: {
                        id: updateOperatingUnitType.id,
                    },
                    select: {
                        id: true,
                        name: true,
                        createdAt: true,
                    },
                },
            }
        )
        expect(
            deleteOperatingUnitType.name === "BakaOperatingUnitUpdated"
        ).toBe(true)
        expect(deleteOperatingUnitType !== null).toBe(true)
    }, 60000)
    test("CRUD Many OperatingUnitType", async () => {
        let createMany = [
            {
                operatingUnitType: {
                    data: {
                        name: "BakaOperatingUnit1",
                        projectId: "bb48c787-f860-4d07-b9e3-394252cd0b7a",
                    },
                },
            },
            {
                operatingUnitType: {
                    data: {
                        name: "BakaOperatingUnit2",
                        projectId: "bb48c787-f860-4d07-b9e3-394252cd0b7a",
                    },
                },
            },
            {
                operatingUnitType: {
                    data: {
                        name: "BakaOperatingUnit3",
                        projectId: "bb48c787-f860-4d07-b9e3-394252cd0b7a",
                    },
                },
            },
        ]
        let deleteMany: any = []
        let operatingUnitTypes = await services.createManyOperatingUnitType(
            createMany
        )
        expect(operatingUnitTypes.length > 0).toBe(true)
        for (let index in operatingUnitTypes) {
            expect(
                operatingUnitTypes[index].name ===
                    createMany[index].operatingUnitType.data.name &&
                    operatingUnitTypes[index].projectId ===
                        createMany[index].operatingUnitType.data.projectId
            ).toBe(true)

            deleteMany.push({
                operatingUnitType: {
                    where: {
                        id: operatingUnitTypes[index].id,
                    },
                },
            })
        }
        let updateMany = {
            operatingUnitType: {
                where: {
                    name: "BakaOperatingUnit3",
                },
                data: {
                    name: "BakaOperatingUnitUpdated",
                },
            },
        }
        let updateManyOperatingUnitTypes =
            await services.updateManyOperatingUnitType(updateMany)
        let updateManykeys = {
            count: 1,
        }
        expect(
            updateManyOperatingUnitTypes.toString() ===
                updateManykeys.toString()
        ).toBe(true)
        let readMany = {
            operatingUnitType: {
                where: {
                    name: "BakaOperatingUnitUpdated",
                },
            },
        }
        operatingUnitTypes = await services.readManyOperatingUnitType(readMany)
        expect(operatingUnitTypes.length > 0).toBe(true)
        for (let operatingUnitType of operatingUnitTypes) {
            expect(
                operatingUnitType.name === "BakaOperatingUnitUpdated" &&
                    operatingUnitType.projectId ===
                        "bb48c787-f860-4d07-b9e3-394252cd0b7a"
            ).toBe(true)
        }
        operatingUnitTypes = await services.deleteManyOperatingUnitType(
            deleteMany
        )
        expect(operatingUnitTypes.length > 0).toBe(true)
        for (let operatingUnitType of operatingUnitTypes) {
            expect(operatingUnitType.projectId).toBe(
                "bb48c787-f860-4d07-b9e3-394252cd0b7a"
            )
        }
    }, 60000)
})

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
        })
        expect(
            createSegment.name === "BakaSegment" &&
                createSegment.operatingUnitId ===
                    "871cc820-6093-4959-868d-92903c465b93" &&
                createSegment.projectId ===
                    "bb48c787-f860-4d07-b9e3-394252cd0b7a"
        ).toBe(true)
        let updateSegment = await services.updateOneSegment({
            segment: {
                where: {
                    id: createSegment.id,
                },
                data: {
                    name: "BakaSegmentUpdated",
                },
            },
        })
        expect(
            updateSegment.name === "BakaSegmentUpdated" &&
                updateSegment.operatingUnitId ===
                    "871cc820-6093-4959-868d-92903c465b93" &&
                updateSegment.projectId ===
                    "bb48c787-f860-4d07-b9e3-394252cd0b7a"
        ).toBe(true)
        let readSegment = await services.readOneSegment({
            segment: {
                where: {
                    id: createSegment.id,
                },
            },
        })
        expect(
            readSegment?.name === "BakaSegmentUpdated" &&
                readSegment?.operatingUnitId ===
                    "871cc820-6093-4959-868d-92903c465b93" &&
                readSegment?.projectId ===
                    "bb48c787-f860-4d07-b9e3-394252cd0b7a"
        ).toBe(true)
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
        })
        expect(
            deleteSegment.name === "BakaSegmentUpdated" &&
                deleteSegment.operatingUnitId ===
                    "871cc820-6093-4959-868d-92903c465b93" &&
                deleteSegment.projectId ===
                    "bb48c787-f860-4d07-b9e3-394252cd0b7a"
        ).toBe(true)
        expect(deleteSegment !== null).toBe(true)
    }, 60000)
    test("CRUD Many Segment", async () => {
        let createMany = [
            {
                segment: {
                    data: {
                        name: "BakaSegment0",
                        operatingUnitId: "871cc820-6093-4959-868d-92903c465b93",
                        projectId: "bb48c787-f860-4d07-b9e3-394252cd0b7a",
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
                },
            },
            {
                segment: {
                    data: {
                        name: "BakaSegment3",
                        operatingUnitId: "871cc820-6093-4959-868d-92903c465b93",
                        projectId: "bb48c787-f860-4d07-b9e3-394252cd0b7a",
                    },
                },
            },
        ]
        let deleteMany: any = []
        let segments = await services.createManySegment(createMany)
        expect(segments.length > 0).toBe(true)
        for (let index in segments) {
            expect(
                segments[index].name === createMany[index].segment.data.name &&
                    segments[index].operatingUnitId ===
                        createMany[index].segment.data.operatingUnitId &&
                    segments[index].projectId ===
                        createMany[index].segment.data.projectId
            ).toBe(true)
            deleteMany.push({
                segment: {
                    where: {
                        id: segments[index].id,
                    },
                },
            })
        }
        let updateMany = {
            segment: {
                where: {
                    name: "BakaSegment0",
                },
                data: {
                    name: "BakaSegment1",
                },
            },
        }
        let updateManySegments = await services.updateManySegment(updateMany)
        let updateManykeys = {
            count: 1,
        }
        expect(
            updateManySegments.toString() === updateManykeys.toString()
        ).toBe(true)
        let readMany = {
            segment: {
                where: {
                    name: "BakaSegment1",
                },
            },
        }
        segments = await services.readManySegment(readMany)
        expect(segments.length > 0).toBe(true)
        for (let segment of segments) {
            expect(
                segment.name === "BakaSegment1" &&
                    segment.operatingUnitId ===
                        "871cc820-6093-4959-868d-92903c465b93" &&
                    segment.projectId === "bb48c787-f860-4d07-b9e3-394252cd0b7a"
            ).toBe(true)
        }
        segments = await services.deleteManySegment(deleteMany)
        let i = 0
        expect(segments.length > 0).toBe(true)
        for (let segment of segments) {
            i += 1
            expect(
                segment.name === "BakaSegment" + i &&
                    segment.operatingUnitId ===
                        "871cc820-6093-4959-868d-92903c465b93" &&
                    segment.projectId === "bb48c787-f860-4d07-b9e3-394252cd0b7a"
            ).toBe(true)
            expect(segment !== null).toBe(true)
        }
    }, 60000)
})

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
        })
        expect(
            createDocument.name === "BakaDocument" &&
                createDocument.url === "https://bakayaro.wavefuel.com"
        ).toBe(true)
        let updateDocument = await services.updateOneDocument({
            document: {
                where: {
                    id: createDocument.id,
                },
                data: {
                    name: "BakaDocumentUpdated",
                },
            },
        })
        expect(
            updateDocument.name === "BakaDocumentUpdated" &&
                updateDocument.url === "https://bakayaro.wavefuel.com"
        ).toBe(true)
        let readDocument = await services.readOneDocument({
            document: {
                where: {
                    id: createDocument.id,
                },
            },
        })
        expect(
            readDocument?.name === "BakaDocumentUpdated" &&
                readDocument?.url === "https://bakayaro.wavefuel.com"
        ).toBe(true)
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
        })
        expect(
            deleteDocument.name === "BakaDocumentUpdated" &&
                deleteDocument.url === "https://bakayaro.wavefuel.com"
        ).toBe(true)
        expect(deleteDocument !== null).toBe(true)
    }, 60000)
    test("CRUD Many Document", async () => {
        let createMany = [
            {
                document: {
                    data: {
                        name: "BakaDocument1",
                        url: "https://bakayaro.wavefuel.com",
                    },
                },
            },
            {
                document: {
                    data: {
                        name: "BakaDocument2",
                        url: "https://bakayaro.wavefuel.com",
                    },
                },
            },
            {
                document: {
                    data: {
                        name: "BakaDocument3",
                        url: "https://bakayaro.wavefuel.com",
                    },
                },
            },
        ]
        let deleteMany: any = []
        let documents = await services.createManyDocument(createMany)
        expect(documents.length > 0).toBe(true)
        for (let index in documents) {
            expect(
                documents[index].name ===
                    createMany[index].document.data.name &&
                    documents[index].url === createMany[index].document.data.url
            ).toBe(true)

            deleteMany.push({
                document: {
                    where: {
                        id: documents[index].id,
                    },
                },
            })
        }
        let updateMany = {
            document: {
                where: {
                    name: "BakaDocument1",
                },
                data: {
                    name: "BakaDocumentUpdated",
                },
            },
        }
        let updateManyDocuments = await services.updateManyDocument(updateMany)
        let updateManykeys = {
            count: 1,
        }
        expect(
            updateManyDocuments.toString() === updateManykeys.toString()
        ).toBe(true)
        let readMany = {
            document: {
                where: {
                    name: "BakaDocumentUpdated",
                },
            },
        }
        documents = await services.readManyDocument(readMany)
        expect(documents.length > 0).toBe(true)
        for (let document of documents) {
            expect(
                document.name === "BakaDocumentUpdated" &&
                    document.url === "https://bakayaro.wavefuel.com"
            ).toBe(true)
        }
        documents = await services.deleteManyDocument(deleteMany)
        expect(documents.length > 0).toBe(true)
        for (let document of documents) {
            expect(document.url === "https://bakayaro.wavefuel.com").toBe(true)
        }
    }, 60000)
})

describe("Vendor", () => {
    test("CRUD Vendor", async () => {
        let createVendor = await services.createOneVendor({
            vendor: {
                data: {
                    name: "BakaVendor",
                    organizationId: "88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24",
                },
            },
        })
        expect(
            createVendor.name === "BakaVendor" &&
                createVendor.organizationId ===
                    "88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24"
        ).toBe(true)
        let updateVendor = await services.updateOneVendor({
            vendor: {
                where: {
                    id: createVendor.id,
                },
                data: {
                    name: "BakaVendorUpdated",
                },
            },
        })
        expect(
            updateVendor.name === "BakaVendorUpdated" &&
                updateVendor.organizationId ===
                    "88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24"
        ).toBe(true)
        let readVendor = await services.readOneVendor({
            vendor: {
                where: {
                    id: createVendor.id,
                },
            },
        })
        expect(
            readVendor?.name === "BakaVendorUpdated" &&
                readVendor?.organizationId ===
                    "88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24"
        ).toBe(true)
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
        })
        expect(deleteVendor.name === "BakaVendorUpdated").toBe(true)
        expect(deleteVendor !== null).toBe(true)
    }, 60000)
    test("CRUD Many Vendor", async () => {
        let createMany = [
            {
                vendor: {
                    data: {
                        name: "BakaVendor1",
                        organizationId: "88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24",
                    },
                },
            },
            {
                vendor: {
                    data: {
                        name: "BakaVendor2",
                        organizationId: "88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24",
                    },
                },
            },
            {
                vendor: {
                    data: {
                        name: "BakaVendor3",
                        organizationId: "88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24",
                    },
                },
            },
        ]
        let deleteMany: any = []
        let vendors = await services.createManyVendor(createMany)
        expect(vendors.length > 0).toBe(true)
        for (let index in vendors) {
            expect(
                vendors[index].name === createMany[index].vendor.data.name &&
                    vendors[index].organizationId ===
                        createMany[index].vendor.data.organizationId
            ).toBe(true)

            deleteMany.push({
                vendor: {
                    where: {
                        id: vendors[index].id,
                    },
                },
            })
        }
        let updateMany = {
            vendor: {
                where: {
                    name: "BakaVendor1",
                },
                data: {
                    name: "BakaVendorUpdated",
                },
            },
        }
        let updateManyVendors = await services.updateManyVendor(updateMany)
        let updateManykeys = {
            count: 1,
        }
        expect(updateManyVendors.toString() === updateManykeys.toString()).toBe(
            true
        )
        let readMany = {
            vendor: {
                where: {
                    name: "BakaVendorUpdated",
                },
            },
        }
        vendors = await services.readManyVendor(readMany)
        expect(vendors.length > 0).toBe(true)
        for (let vendor of vendors) {
            expect(
                vendor.name === "BakaVendorUpdated" &&
                    vendor.organizationId ===
                        "88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24"
            ).toBe(true)
        }
        vendors = await services.deleteManyVendor(deleteMany)
        expect(vendors.length > 0).toBe(true)
        for (let vendor of vendors) {
            expect(
                vendor.organizationId === "88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24"
            ).toBe(true)
        }
    }, 60000)
})

describe("VendorType", () => {
    test("CRUD VendorType", async () => {
        let createVendorType = await services.createOneVendorType({
            vendorType: {
                data: {
                    name: "BakaVendorType",
                    organizationId: "88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24",
                },
            },
        })
        expect(
            createVendorType.name === "BakaVendorType" &&
                createVendorType.organizationId ===
                    "88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24"
        ).toBe(true)
        let updateVendorType = await services.updateOneVendorType({
            vendorType: {
                where: {
                    id: createVendorType.id,
                },
                data: {
                    name: "BakaVendorTypeUpdated",
                },
            },
        })
        expect(
            updateVendorType.name === "BakaVendorTypeUpdated" &&
                updateVendorType.organizationId ===
                    "88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24"
        ).toBe(true)
        let readVendorType = await services.readOneVendorType({
            vendorType: {
                where: {
                    id: createVendorType.id,
                },
            },
        })
        expect(
            readVendorType?.name === "BakaVendorTypeUpdated" &&
                readVendorType?.organizationId ===
                    "88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24"
        ).toBe(true)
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
        })
        expect(deleteVendorType.name).toBe("BakaVendorTypeUpdated")
        expect(deleteVendorType !== null).toBe(true)
    }, 60000)
    test("CRUD Many VendorType", async () => {
        let createMany = [
            {
                vendorType: {
                    data: {
                        name: "BakaVendorType1",
                        organizationId: "88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24",
                    },
                },
            },
            {
                vendorType: {
                    data: {
                        name: "BakaVendorType2",
                        organizationId: "88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24",
                    },
                },
            },
            {
                vendorType: {
                    data: {
                        name: "BakaVendorType3",
                        organizationId: "88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24",
                    },
                },
            },
        ]
        let deleteMany: any = []
        let vendorTypes = await services.createManyVendorType(createMany)
        expect(vendorTypes.length > 0).toBe(true)
        for (let index in vendorTypes) {
            expect(
                vendorTypes[index].name ===
                    createMany[index].vendorType.data.name &&
                    vendorTypes[index].organizationId ===
                        createMany[index].vendorType.data.organizationId
            ).toBe(true)

            deleteMany.push({
                vendorType: {
                    where: {
                        id: vendorTypes[index].id,
                    },
                },
            })
        }
        let updateMany = {
            vendorType: {
                where: {
                    name: "BakaVendorType3",
                },
                data: {
                    name: "BakaVendorTypeUpdated",
                },
            },
        }
        let updateManyVendorTypes = await services.updateManyVendorType(
            updateMany
        )
        let updateManykeys = {
            count: 1,
        }
        expect(
            updateManyVendorTypes.toString() === updateManykeys.toString()
        ).toBe(true)
        let readMany = {
            vendorType: {
                where: {
                    name: "BakaVendorTypeUpdated",
                },
            },
        }
        vendorTypes = await services.readManyVendorType(readMany)
        expect(vendorTypes.length > 0).toBe(true)
        for (let vendorType of vendorTypes) {
            expect(
                vendorType.name === "BakaVendorTypeUpdated" &&
                    vendorType.organizationId ===
                        "88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24"
            ).toBe(true)
        }
        vendorTypes = await services.deleteManyVendorType(deleteMany)
        expect(vendorTypes.length > 0).toBe(true)
        for (let vendorType of vendorTypes) {
            expect(vendorType.organizationId).toBe(
                "88071a9c-1e90-48d8-b3bd-bcf7bd7f2e24"
            )
        }
    }, 60000)
})

describe("Action", () => {
    test("CRUD Action", async () => {
        let createAction = await services.createOneAction({
            action: {
                data: {
                    isautomated: false,
                },
            },
        })
        expect(createAction.isautomated === false).toBe(true)
        let updateAction = await services.updateOneAction({
            action: {
                where: {
                    id: createAction.id,
                },
                data: {
                    isautomated: true,
                },
            },
        })
        expect(updateAction.isautomated).toBe(true)
        let readAction = await services.readOneAction({
            action: {
                where: {
                    id: createAction.id,
                },
            },
        })
        expect(readAction?.isautomated).toBe(true)
        let deleteAction = await services.deleteOneAction({
            action: {
                where: {
                    id: createAction.id,
                },
                select: {
                    id: true,
                    createdAt: true,
					isautomated: true,
                },
            },
        })
        expect(deleteAction.isautomated).toBe(true)
        expect(deleteAction !== null).toBe(true)
    }, 60000)
    test("CRUD Many Action", async () => {
        let createMany = [
            {
                action: {
                    data: {
                        isautomated: false,
                    },
                },
            },
            {
                action: {
                    data: {
                        isautomated: false,
                    },
                },
            },
            {
                action: {
                    data: {
                        isautomated: false,
                    },
                },
            },
        ]
        let deleteMany: any = []
        let actions = await services.createManyAction(createMany)
        expect(actions.length > 0).toBe(true)
        for (let index in actions) {
            expect(
                actions[index].isautomated ===
                    createMany[index].action.data.isautomated
            ).toBe(true)
            deleteMany.push({
                action: {
                    where: {
                        id: actions[index].id,
                    },
                },
            })
        }
        let updateMany = {
            action: {
                where: {
                    isautomated: false,
                },
                data: {
                    isautomated: true,
                },
            },
        }
        let updateManyActions = await services.updateManyAction(updateMany)
        let updateManykeys = {
            count: 1,
        }
        expect(updateManyActions.toString() === updateManykeys.toString()).toBe(
            true
        )
        let readMany = {
            action: {
                where: {
                    isautomated: true,
                },
            },
        }
        actions = await services.readManyAction(readMany)
        expect(actions.length > 0).toBe(true)
        for (let action of actions) {
            expect(action.isautomated).toBe(true)
        }
        actions = await services.deleteManyAction(deleteMany)
        expect(actions.length > 0).toBe(true)
        for (let action of actions) {
            expect(action.isautomated).toBe(true)
        }
    }, 60000)
})

describe("Transaction", () => {
    test("CRUD Transaction", async () => {
        let createTransaction = await services.createOneTransaction({
            transaction: {
                data: {
                    topic: "topic",
                    messagingPolicyId: "653b51985d92086d8e72ec74",
                },
            },
        })
        expect(createTransaction.topic).toBe("topic")
        let updateTransaction = await services.updateOneTransaction({
            transaction: {
                where: {
                    id: createTransaction.id,
                },
                data: {
                    topic: "updatedTopic",
                },
            },
        })
        expect(updateTransaction.topic).toBe("updatedTopic")
        let readTransaction = await services.readOneTransaction({
            transaction: {
                where: {
                    id: createTransaction.id,
                },
            },
        })
        expect(readTransaction?.topic).toBe("updatedTopic")
        let deleteTransaction = await services.deleteOneTransaction({
            transaction: {
                where: {
                    id: createTransaction.id,
                },
                select: {
                    id: true,
                    topic: true,
                    QOS: true,
                    payload: true,
                    actionId: true,
                    createdAt: true,
                },
            },
        })
        expect(deleteTransaction.topic).toBe("updatedTopic")
    }, 60000)
    test("CRUD Many Transaction", async () => {
        let createMany = [
            {
                transaction: {
                    data: {
                        topic: "topic",
                        messagingPolicyId: "653b51985d92086d8e72ec74",
                    },
                },
            },
            {
                transaction: {
                    data: {
                        topic: "topic",
                        messagingPolicyId: "653b51985d92086d8e72ec74",
                    },
                },
            },
            {
                transaction: {
                    data: {
                        topic: "topic",
                        messagingPolicyId: "653b51985d92086d8e72ec74",
                    },
                },
            },
        ]
        let deleteMany: any = []
        let transactions = await services.createManyTransaction(createMany)
        expect(transactions.length > 0).toBe(true)
        for (let transaction of transactions) {
            expect(transaction.topic).toBe("topic")
            deleteMany.push({
                transaction: {
                    where: {
                        id: transaction.id,
                    },
                    select: {
                        id: true,
                        topic: true,
                        QOS: true,
                        payload: true,
                        actionId: true,
                        createdAt: true,
                    },
                },
            })
        }
        let updateMany = {
            transaction: {
                where: {
                    topic: "topic",
                },
                data: {
                    topic: "updatedTopic",
                },
            },
        }
        let updateManyTransactions = await services.updateManyTransaction(
            updateMany
        )
        let updateManykeys = {
            count: 1,
        }
        expect(
            updateManyTransactions.toString() === updateManykeys.toString()
        ).toBe(true)
        let readMany = {
            transaction: {
                where: {
                    topic: "updatedTopic",
                },
            },
        }
        transactions = await services.readManyTransaction(readMany)
        expect(transactions.length > 0).toBe(true)
        for (let transaction of transactions) {
            expect(transaction.topic).toBe("updatedTopic")
        }
        transactions = await services.deleteManyTransaction(deleteMany)
        expect(transactions.length > 0).toBe(true)
        for (let transaction of transactions) {
            expect(transaction.topic).toBe("updatedTopic")
        }
    }, 60000)
})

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
