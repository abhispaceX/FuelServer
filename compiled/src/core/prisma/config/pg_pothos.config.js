module.exports = {
    inputs: {
        outputFilePath: `./src/core/graphql/postgres/inputs.ts`,
        prismaImporter: `import { postgres as Prisma } from "../../prisma/index"`,
    },
    crud: {
        outputDir: `./src/core/graphql/postgres/`,
        inputsImporter: `import * as Inputs from '../inputs';`,
        resolversImports: `import prisma from '@lib/prisma';`,
        prismaImporter: `import { postgres } from "../../prisma/index"`,
        prismaCaller: `postgres`,
    },
    global: {
    },
};