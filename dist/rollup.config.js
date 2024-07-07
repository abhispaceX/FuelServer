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
    input: 'dist/index.js',
    output: {
        file: 'bundle/fus.js',
        format: 'cjs',
        sourcemap: true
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
                { src: 'package.json', dest: 'bundle' },
                { src: 'package-lock.json', dest: 'bundle' },
                { src: 'README.md', dest: 'bundle' },
                { src: '.env.production', dest: 'bundle' },
                { src: 'LICENSE', dest: 'bundle' }
            ]
        }),
        (0, plugin_terser_1.default)({
            format: {
                comments: false // Remove all comments
            },
        }),
    ]
};
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoicm9sbHVwLmNvbmZpZy5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uL3JvbGx1cC5jb25maWcuanMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7Ozs7QUFBQSxzRkFBa0Q7QUFDbEQsOEVBQStDO0FBQy9DLHNFQUF1QztBQUN2QyxvRUFBcUM7QUFDckMsNEVBQXNDO0FBQ3RDLDRFQUFzQztBQUN0QywwRUFBMkM7QUFDM0MsbUNBQXdDO0FBQ3hDLGtFQUFpQztBQUVqQyxrQkFBZTtJQUNYLE9BQU8sRUFBRSxNQUFNLEVBQUUsZ0VBQWdFO0lBQ2pGLEtBQUssRUFBRSxlQUFlO0lBQ3RCLE1BQU0sRUFBRTtRQUNKLElBQUksRUFBRSxlQUFlO1FBQ3JCLE1BQU0sRUFBRSxLQUFLO1FBQ2IsU0FBUyxFQUFFLElBQUk7S0FDbEI7SUFDRCxRQUFRLEVBQUU7UUFDTixHQUFHLHVCQUFjO1FBQ2pCLEdBQUcsTUFBTSxDQUFDLElBQUksQ0FBQyxzQkFBRyxDQUFDLFlBQVksSUFBSSxFQUFFLENBQUM7S0FDekM7SUFDRCxPQUFPLEVBQUU7UUFDTCxJQUFBLDZCQUFPLEVBQUM7WUFDSixjQUFjLEVBQUUsSUFBSTtTQUN2QixDQUFDO1FBQ0YsSUFBQSx5QkFBUSxHQUFFO1FBQ1YsSUFBQSxxQkFBSSxHQUFFO1FBQ04sSUFBQSxvQkFBRyxFQUFDO1lBQ0EsNkNBQTZDO1lBQzdDLE9BQU8sRUFBRSxDQUFDLFVBQVUsRUFBRSxVQUFVLEVBQUUsVUFBVSxFQUFFLFVBQVUsRUFBRSxXQUFXLENBQUM7WUFDdEUsS0FBSyxFQUFFLElBQUksRUFBRSxnQ0FBZ0M7WUFDN0MsU0FBUyxFQUFFLElBQUksQ0FBQyw4Q0FBOEM7U0FDakUsQ0FBQztRQUNGLElBQUEsNEJBQUksRUFBQztZQUNELHFCQUFxQjtZQUNyQixPQUFPLEVBQUUsV0FBVztTQUN2QixDQUFDO1FBQ0YsSUFBQSw0QkFBSSxFQUFDO1lBQ0QsT0FBTyxFQUFFO2dCQUNMLEVBQUUsR0FBRyxFQUFFLGNBQWMsRUFBRSxJQUFJLEVBQUUsUUFBUSxFQUFFO2dCQUN2QyxFQUFFLEdBQUcsRUFBRSxtQkFBbUIsRUFBRSxJQUFJLEVBQUUsUUFBUSxFQUFFO2dCQUM1QyxFQUFFLEdBQUcsRUFBRSxXQUFXLEVBQUUsSUFBSSxFQUFFLFFBQVEsRUFBRTtnQkFDcEMsRUFBRSxHQUFHLEVBQUUsaUJBQWlCLEVBQUUsSUFBSSxFQUFFLFFBQVEsRUFBRTtnQkFDMUMsRUFBRSxHQUFHLEVBQUUsU0FBUyxFQUFFLElBQUksRUFBRSxRQUFRLEVBQUU7YUFDckM7U0FDSixDQUFDO1FBQ0YsSUFBQSx1QkFBTSxFQUFDO1lBQ0gsTUFBTSxFQUFFO2dCQUNKLFFBQVEsRUFBRSxLQUFLLENBQUMsc0JBQXNCO2FBQ3pDO1NBQ0osQ0FBQztLQUVMO0NBQ0osQ0FBQyJ9