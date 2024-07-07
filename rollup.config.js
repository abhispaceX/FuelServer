import resolve from '@rollup/plugin-node-resolve';
import commonjs from '@rollup/plugin-commonjs';
import json from '@rollup/plugin-json';
import url from '@rollup/plugin-url';
import html from 'rollup-plugin-html';
import copy from 'rollup-plugin-copy';
import terser from '@rollup/plugin-terser';
import { builtinModules } from 'module';
import pkg from './package.json';

export default {
    context: 'null', // Set the value of `this` at the top level of modules to `null`
    input: 'dist/index.js',
    output: {
        file: 'bundle/fus.js',
        format: 'cjs',
        sourcemap: true
    },
    external: [
        ...builtinModules,
        ...Object.keys(pkg.dependencies || {})
    ],
    plugins: [
        resolve({
            preferBuiltins: true,
        }),
        commonjs(),
        json(),
        url({
            // Handle static assets (images, fonts, etc.)
            include: ['**/*.svg', '**/*.png', '**/*.jpg', '**/*.gif', '**/*.wasm'],
            limit: 8192, // Inline files smaller than 8KB
            emitFiles: true // Emit files as separate assets in the output
        }),
        html({
            // Process HTML files
            include: '**/*.html'
        }),
        copy({
            targets: [
                { src: 'package.json', dest: 'bundle' },
                { src: 'package-lock.json', dest: 'bundle' },
                { src: 'README.md', dest: 'bundle' },
                { src: '.env.development', dest: 'bundle' },
                { src: '.env.keys', dest: 'bundle' },
                { src: 'LICENSE', dest: 'bundle' }
            ]
        }),
        terser({
            format: {
                comments: false // Remove all comments
            },
        }),

    ]
};
