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
    input: 'compiled/index.js',
    output: {
        file: 'dist/index.js',
        format: 'cjs',
        sourcemap: true,
        exports: 'named'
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
                { src: 'package.json', dest: 'dist' },
                { src: 'package-lock.json', dest: 'dist' },
                { src: 'README.md', dest: 'dist' },
                { src: '.env.production', dest: 'dist' },
                { src: '.env.keys', dest: 'dist' },
                { src: 'LICENSE', dest: 'dist' }
            ]
        }),
        terser({
            format: {
                comments: false,
            },
            keep_fnames: false,
        }),

    ]
};
