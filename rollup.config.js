import commonjs from '@rollup/plugin-commonjs';
import json from '@rollup/plugin-json';
import url from '@rollup/plugin-url';
import copy from 'rollup-plugin-copy';
import terser from '@rollup/plugin-terser';
import { builtinModules } from 'module';
import pkg from './package.json';
import { nodeResolve } from '@rollup/plugin-node-resolve';
import nodePolyfills from 'rollup-plugin-node-polyfills';

const esModuleFlagPlugin = {
    name: 'esModuleFlag',
    renderChunk(code, chunk) {
        if (chunk.isEntry) {
            return `
          if (typeof exports === 'object' && typeof module !== 'undefined') {
            Object.defineProperty(exports, '__esModule', { value: true });
          }
          ${code}
        `;
        }
        return code;
    }
};

export default {
    context: 'null', // Set the value of `this` at the top level of modules to `null`
    input: 'compiled/index.js',
    output: [{
        dir: './dist',
        format: 'cjs',
        sourcemap: true,
        exports: 'named',  // Add this line
    }],
    external: [
        ...builtinModules,
        ...Object.keys(pkg.dependencies || {})
    ],
    plugins: [
        esModuleFlagPlugin,
        nodeResolve({
            preferBuiltins: true,
        }),
        commonjs({
            transformMixedEsModules: true,
            ignoreDynamicRequires: true,
            // Add these options:
            strictRequires: true,
            esmExternals: true,
        }),
        url({
            // Handle static assets (images, fonts, etc.)
            include: ['**/*.svg', '**/*.png', '**/*.jpg', '**/*.gif', '**/*.wasm'],
            limit: 8192, // Inline files smaller than 8KB
            emitFiles: true // Emit files as separate assets in the output
        }),
        copy({
            targets: [
                // { src: 'package.json', dest: 'dist' },
                // { src: 'package-lock.json', dest: 'dist' },
                { src: 'README.md', dest: 'dist' },
                { src: '.env.production', dest: 'dist' },
                { src: '.env.keys', dest: 'dist' },
                { src: 'LICENSE', dest: 'dist' },
                { src: 'docker-compose.yaml', dest: 'dist' },
                { src: 'DOCKERFILE-FUS', dest: 'dist' },
                { src: 'DOCKERFILE-GRF', dest: 'dist' },
                { src: '.dockerignore', dest: 'dist' },
            ]
        }),
        terser({
            format: {
                comments: false,
            },
            compress: {
                dead_code: true,
                drop_debugger: true,
                conditionals: true,
                evaluate: true,
                booleans: true,
                loops: true,
                unused: true,
                hoist_funs: true,
                keep_fargs: true,
                hoist_vars: true,
                if_return: true,
                join_vars: true,
                side_effects: true,
                warnings: false,
            },
            mangle: true,
        }),
        json(),
        // nodePolyfills()
        // obfuscator({
        //     compact: true,
        //     controlFlowFlattening: false,
        //     deadCodeInjection: false,
        //     debugProtection: false,
        //     disableConsoleOutput: true,
        //     identifierNamesGenerator: 'hexadecimal',
        //     renameGlobals: false,
        //     rotateStringArray: true,
        //     selfDefending: true,
        //     shuffleStringArray: true,
        //     splitStrings: false,
        //     stringArray: true,
        //     stringArrayEncoding: false,
        //     stringArrayThreshold: 0.75,
        //     unicodeEscapeSequence: false
        // })
    ],
    onwarn: (warning, warn) => {
        // Suppress specific warnings
        if (warning.code === 'CIRCULAR_DEPENDENCY') {
            return;
        }
        if (warning.code === 'EVAL') {
            return;
        }
        // Use default for everything else
        warn(warning);
    },
    treeshake: {
        moduleSideEffects: false,
        propertyReadSideEffects: false,
        tryCatchDeoptimization: false
    },

    strictDeprecations: true,
    preserveEntrySignatures: 'strict'
};
