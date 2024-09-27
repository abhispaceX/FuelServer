const fs = require('fs');
const path = require('path');

function getRoutes(app, basePath = '') {
  const routes = [];

  function processLayer(layer, parentPath = '') {
    if (layer.route) {
      // This is a route
      const path = parentPath + (layer.route.path || '');
      Object.keys(layer.route.methods).forEach((method) => {
        if (layer.route.methods[method]) {
          routes.push({
            path,
            method: method.toUpperCase(),
            middleware: layer.route.stack.map((handler) => handler.name || 'anonymous'),
          });
        }
      });
    } else if (layer.name === 'router') {
      // This is a nested router
      const routerPath = parentPath + (layer.regexp.toString() === '/^\\/?(?=\\/|$)/i' ? '' : layer.regexp.toString().replace(/^\\\/\^/, '').replace(/\\\/\?\(\?\=\\\/\|\$\)\/i$/, '').replace(/\\\//g, '/'));
      layer.handle.stack.forEach((stackItem) => processLayer(stackItem, routerPath));
    } else if (layer.name !== 'bound dispatch') {
      // This is middleware
      routes.push({
        path: parentPath + (layer.regexp.toString() === '/^\\/?(?=\\/|$)/i' ? '*' : layer.regexp.toString().replace(/^\\\/\^/, '').replace(/\\\/\?\(\?\=\\\/\|\$\)\/i$/, '').replace(/\\\//g, '/')),
        method: 'MIDDLEWARE',
        middleware: [layer.name || 'anonymous'],
      });
    }
  }

  // Process the main app's stack
  app._router.stack.forEach((layer) => processLayer(layer, basePath));

  return routes;
}

function generateManifest(serverFilePath, outputPath) {
  // Dynamically import the server file
  const serverModule = require(serverFilePath);

  // Check if startServer function exists
  if (typeof serverModule.startServer !== 'function') {
    throw new Error('startServer function not found in the server file');
  }

  // Call startServer to get the Express application instance
  const app = serverModule.startServer();

  // Generate the routes manifest
  const manifest = getRoutes(app);

  // Ensure the directory exists
  const dir = path.dirname(outputPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  // Write the manifest to the specified file
  fs.writeFileSync(outputPath, JSON.stringify(manifest, null, 2));
  console.log(`Route manifest has been written to ${outputPath}`);

  // Cleanup: Close server and database connections
  if (app.listen && typeof app.listen === 'function') {
    const server = app.listen();
    server.close();
  }

  // You might need to add more cleanup steps here, like closing database connections
  // This depends on how your application is structured
}

// Usage
const serverFilePath = path.resolve(__dirname, '../src/server.ts'); // Adjust this path to where your server.js file is located
const outputPath = path.resolve(__dirname, 'apiRouteManifest.json');
generateManifest(serverFilePath, outputPath);

module.exports = { generateManifest };