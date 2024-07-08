module.exports = {
    inputs: {
        outputFilePath: `./src/core/graphql/mongo/inputs.ts`,
        prismaImporter: `import { mongo as Prisma } from "../../prisma/index"`,
    },
    crud: {
        outputDir: `./src/core/graphql/mongo/`,
        inputsImporter: `import * as Inputs from '../inputs';`,
        resolversImports: `import prisma from '@lib/prisma';`,
        prismaImporter: `import { mongo } from "../../prisma/index"`,
        prismaCaller: `mongo`,
    },
    global: {
    },
};