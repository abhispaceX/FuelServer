const express = require("express");
const fs = require("fs");
const path = require("path");
const { startServer } = require("../compiled/src/server");

function cleanRoutePath(path, layer) {
  const keyname = (layer && layer.keys && layer.keys.length > 0) ? `:${layer.keys[0].name}` : '';
  return path
    .replace(/^\/\^\\\/\^/, '') // Remove leading /^\/^
    .replace(/\\\/\?\(\?\=\\\/\|\$\)\/i$/, '') // Remove trailing \/?((?=\/|$))/i
    .replace(/\^\\\//g, '') // Remove ^\/
    .replace(/\\\//g, '/') // Replace \/ with /
    .replace(/\/\^/g, '/') // Replace /^ with /
    .replace(/\(\?:\(([^\)]+)\)\)/g, keyname) // Replace (?:(...)) with :...
    .replace(/\(([^\)]+)\)/g, keyname) // Replace (...) with :...
    .replace(/\/+/g, '/') // Replace multiple consecutive slashes with a single slash
    // .replace(/\/$/, '') // Remove trailing slash
    .replace(/\?/g, '') // Remove question marks
    .replace(/\+/g, '') // Remove plus signs
    .replace(/\*/g, '') // Remove asterisks
    .replace(/\[|\]/g, ''); // Remove square brackets
}

function getRoutes(app, basePath = '') {
  const routes = {};
  const params = {};
  function processLayer(layer, parentPath = '') {
    if (layer.route) {
      // This is a route
      const routePath = cleanRoutePath(parentPath + (layer.route.path || ''));
      const l = layer.route.stack;
      Object.keys(layer.route.methods).forEach((method) => {
        if (layer.route.methods[method]) {
          const paramMatches = routePath.match(/:\w+(\/|$)/g) || [];
          const internalRouteParams = {};
          paramMatches.forEach(param => {
            const paramName = param.replace(/^:/, '').replace(/\/$/, '');
            params[paramName] = ["*"];
            internalRouteParams[paramName] = ["*"];
          });
          routes[routePath] = {
            method: method.toUpperCase(),
            allow: true,
            params: internalRouteParams
          };
        }
      });
    } else if (layer.name === 'router') {
      // This is a nested router
      const routerPath = cleanRoutePath(parentPath + layer.regexp.toString(), layer);
      layer.handle.stack.forEach((stackItem) => processLayer(stackItem, routerPath));
    }
  }

  // Process the main app's stack
  if (app._router && app._router.stack) {
    app._router.stack.forEach((layer) => processLayer(layer, basePath));
  }

  return { routes, params };
}

function generateManifest(app, outputPath) {
  const manifest = getRoutes(app).routes;
  const params = getRoutes(app).params;
  // Ensure the directory exists
  const dir = path.dirname(outputPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  // Write the manifest to the specified file
  fs.writeFileSync(outputPath, JSON.stringify(manifest, null, 2));
  fs.writeFileSync(outputPath.replace(".json", "-params.json"), JSON.stringify(params));
}

const outputPath = path.resolve(__dirname, '../compiled/config', 'apiRouteManifest.json');

const server = startServer();
generateManifest(server, outputPath);
