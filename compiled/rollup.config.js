"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const plugin_node_resolve_1 = __importDefault(require("@rollup/plugin-node-resolve"));
const plugin_commonjs_1 = __importDefault(require("@rollup/plugin-commonjs"));
const plugin_json_1 = __importDefault(require("@rollup/plugin-json"));
const plugin_url_1 = __importDefault(require("@rollup/plugin-url"));
const rollup_plugin_html_1 = __importDefault(require("rollup-plugin-html"));
const rollup_plugin_copy_1 = __importDefault(require("rollup-plugin-copy"));
const plugin_terser_1 = __importDefault(require("@rollup/plugin-terser"));
const module_1 = require("module");
const package_json_1 = __importDefault(require("./package.json"));
exports.default = {
    context: 'null', // Set the value of `this` at the top level of modules to `null`
    input: 'compiled/index.js',
    output: {
        file: 'dist/index.js',
        format: 'cjs',
        sourcemap: true,
        exports: 'named'
    },
    external: [
        ...module_1.builtinModules,
        ...Object.keys(package_json_1.default.dependencies || {})
    ],
    plugins: [
        (0, plugin_node_resolve_1.default)({
            preferBuiltins: true,
        }),
        (0, plugin_commonjs_1.default)(),
        (0, plugin_json_1.default)(),
        (0, plugin_url_1.default)({
            // Handle static assets (images, fonts, etc.)
            include: ['**/*.svg', '**/*.png', '**/*.jpg', '**/*.gif', '**/*.wasm'],
            limit: 8192, // Inline files smaller than 8KB
            emitFiles: true // Emit files as separate assets in the output
        }),
        (0, rollup_plugin_html_1.default)({
            // Process HTML files
            include: '**/*.html'
        }),
        (0, rollup_plugin_copy_1.default)({
            targets: [
                { src: 'package.json', dest: 'dist' },
                { src: 'package-lock.json', dest: 'dist' },
                { src: 'README.md', dest: 'dist' },
                { src: '.env.production', dest: 'dist' },
                { src: '.env.keys', dest: 'dist' },
                { src: 'LICENSE', dest: 'dist' }
            ]
        }),
        (0, plugin_terser_1.default)({
            format: {
                comments: false,
            },
            keep_fnames: false,
        }),
    ]
};
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoicm9sbHVwLmNvbmZpZy5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uL3JvbGx1cC5jb25maWcuanMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7Ozs7QUFBQSxzRkFBa0Q7QUFDbEQsOEVBQStDO0FBQy9DLHNFQUF1QztBQUN2QyxvRUFBcUM7QUFDckMsNEVBQXNDO0FBQ3RDLDRFQUFzQztBQUN0QywwRUFBMkM7QUFDM0MsbUNBQXdDO0FBQ3hDLGtFQUFpQztBQUVqQyxrQkFBZTtJQUNYLE9BQU8sRUFBRSxNQUFNLEVBQUUsZ0VBQWdFO0lBQ2pGLEtBQUssRUFBRSxtQkFBbUI7SUFDMUIsTUFBTSxFQUFFO1FBQ0osSUFBSSxFQUFFLGVBQWU7UUFDckIsTUFBTSxFQUFFLEtBQUs7UUFDYixTQUFTLEVBQUUsSUFBSTtRQUNmLE9BQU8sRUFBRSxPQUFPO0tBQ25CO0lBQ0QsUUFBUSxFQUFFO1FBQ04sR0FBRyx1QkFBYztRQUNqQixHQUFHLE1BQU0sQ0FBQyxJQUFJLENBQUMsc0JBQUcsQ0FBQyxZQUFZLElBQUksRUFBRSxDQUFDO0tBQ3pDO0lBQ0QsT0FBTyxFQUFFO1FBQ0wsSUFBQSw2QkFBTyxFQUFDO1lBQ0osY0FBYyxFQUFFLElBQUk7U0FDdkIsQ0FBQztRQUNGLElBQUEseUJBQVEsR0FBRTtRQUNWLElBQUEscUJBQUksR0FBRTtRQUNOLElBQUEsb0JBQUcsRUFBQztZQUNBLDZDQUE2QztZQUM3QyxPQUFPLEVBQUUsQ0FBQyxVQUFVLEVBQUUsVUFBVSxFQUFFLFVBQVUsRUFBRSxVQUFVLEVBQUUsV0FBVyxDQUFDO1lBQ3RFLEtBQUssRUFBRSxJQUFJLEVBQUUsZ0NBQWdDO1lBQzdDLFNBQVMsRUFBRSxJQUFJLENBQUMsOENBQThDO1NBQ2pFLENBQUM7UUFDRixJQUFBLDRCQUFJLEVBQUM7WUFDRCxxQkFBcUI7WUFDckIsT0FBTyxFQUFFLFdBQVc7U0FDdkIsQ0FBQztRQUNGLElBQUEsNEJBQUksRUFBQztZQUNELE9BQU8sRUFBRTtnQkFDTCxFQUFFLEdBQUcsRUFBRSxjQUFjLEVBQUUsSUFBSSxFQUFFLE1BQU0sRUFBRTtnQkFDckMsRUFBRSxHQUFHLEVBQUUsbUJBQW1CLEVBQUUsSUFBSSxFQUFFLE1BQU0sRUFBRTtnQkFDMUMsRUFBRSxHQUFHLEVBQUUsV0FBVyxFQUFFLElBQUksRUFBRSxNQUFNLEVBQUU7Z0JBQ2xDLEVBQUUsR0FBRyxFQUFFLGlCQUFpQixFQUFFLElBQUksRUFBRSxNQUFNLEVBQUU7Z0JBQ3hDLEVBQUUsR0FBRyxFQUFFLFdBQVcsRUFBRSxJQUFJLEVBQUUsTUFBTSxFQUFFO2dCQUNsQyxFQUFFLEdBQUcsRUFBRSxTQUFTLEVBQUUsSUFBSSxFQUFFLE1BQU0sRUFBRTthQUNuQztTQUNKLENBQUM7UUFDRixJQUFBLHVCQUFNLEVBQUM7WUFDSCxNQUFNLEVBQUU7Z0JBQ0osUUFBUSxFQUFFLEtBQUs7YUFDbEI7WUFDRCxXQUFXLEVBQUUsS0FBSztTQUNyQixDQUFDO0tBRUw7Q0FDSixDQUFDIn0=