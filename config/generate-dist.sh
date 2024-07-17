#!/bin/bash

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
MAGENTA='\033[0;35m'
CYAN='\033[0;36m'
RESET='\033[0m'

# Function for styled echo
styled_echo() {
    local color=$1
    local message=$2
    echo -e "${color}${message}${RESET}"
}

# Function for progress bar
progress_bar() {
    local duration=$1
    local steps=40
    local sleep_time=$(bc <<< "scale=4; $duration / $steps")
    echo
    for ((i=0; i<=steps; i++)); do
        printf "["
        for ((j=0; j<steps; j++)); do
            if [ $j -lt $i ]; then
                printf "="
            else
                printf " "
            fi
        done
        printf "] $((i*100/steps))%%\r"
        sleep $sleep_time
    done
    printf "[========================================] 100%%\n"
    echo
}

# Exit on any error
set -e

# Function to run rollup
run_rollup() {
    styled_echo $BLUE "Running rollup..."
    rollup -c
    if [ $? -ne 0 ]; then
        styled_echo $RED "Error: Rollup build failed!"
        exit 1
    fi
    progress_bar 3
}

# Function to add license comment
add_license_comment() {
    styled_echo $MAGENTA "Adding license signature to index.js..."
    # Generate a random license signature
    LICENSE_SIGNATURE=$(node -e "
    const timestamp = Date.now().toString();
    const hash = crypto.createHash('sha256').update(timestamp).digest('hex');
    console.log(hash);
    ")
    echo -e "\n/* This file is proprietary and confidential. Unauthorized distribution is strictly prohibited.*/" >> index.js
    echo -e "\n/* License Signature: $LICENSE_SIGNATURE  */" >> index.js
    echo -e "\n/* Amongst binary phantoms, MrPurple's signature is a silent exploit, a riddle etched in hexadecimal whispers. -- 0xC9F2C9CD04761C0D4F4BA4001 */" >> index.js
    if [ $? -ne 0 ]; then
        styled_echo $RED "Error: Adding license comment failed!"
        exit 1
    fi
    progress_bar 1
}

# Function to create minimal package.json
create_package_json() {
    styled_echo $CYAN "Creating minimal package.json..."
    cat > package.json << EOF
{
  "name": "wavefuel-fuel-server",
  "version": "0.1.0",
  "description": "Wavefuel IOT Network Management Server, for collecting and processing information.",
  "author": "Wavefuel",
  "license": "ISC",
  "module": "./compiled/mjs/index.mjs",
  "types": "./compiled/mjs/types",
  "type": "commonjs",
  "scripts": {
    "compose": "docker-compose up --force-recreate --build -d",
    "prune": "docker image prune -f",
    "profile": "node --inspect index.js",
    "siege": "siege -c 100 -r 1000 http://localhost:3000/",
    "prod": "dotenvx run -f .env.production -- node --max_old_space_size=1500 dist/index.js"
  },
  "dependencies": {
    "@aws-sdk/client-iot": "^3.435.0",
    "@aws-sdk/client-iot-data-plane": "^3.436.0",
    "@aws-sdk/client-s3": "^3.609.0",
    "@aws-sdk/lib-storage": "^3.609.0",
    "@dotenvx/dotenvx": "^0.44.5",
    "@elastic/elasticsearch": "^8.13.1",
    "@panva/hkdf": "^1.1.1",
    "@prisma/client": "^5.15.0",
    "@prisma/extension-accelerate": "^1.1.0",
    "@prisma/extension-optimize": "^0.8.0",
    "ask-sdk": "^2.14.0",
    "ask-sdk-core": "^2.14.0",
    "ask-sdk-express-adapter": "^2.14.0",
    "ask-sdk-model": "^1.86.0",
    "ask-smapi-sdk": "^1.3.0",
    "colors": "^1.4.0",
    "compression": "^1.7.4",
    "cookie-parser": "^1.4.6",
    "cors": "^2.8.5",
    "dotenv": "^16.0.1",
    "elastic-apm-node": "^4.5.4",
    "express": "^4.18.1",
    "express-http-proxy": "^2.0.0",
    "express-prom-bundle": "^6.6.0",
    "express-rate-limit": "^7.2.0",
    "express-validator": "^7.0.1",
    "fs": "^0.0.1-security",
    "generate-password": "^1.7.1",
    "generic-pool": "^3.9.0",
    "handlebars": "^4.7.8",
    "helmet": "^7.1.0",
    "jose": "^5.2.0",
    "jsonwebtoken": "^9.0.2",
    "kill-port": "^2.0.1",
    "lodash": "^4.17.21",
    "moment": "^2.30.1",
    "node-cache": "^5.1.2",
    "node-cron": "^3.0.3",
    "node-forge": "^1.3.0",
    "node-schedule": "^2.1.0",
    "path": "^0.12.7",
    "prom-client": "^15.0.0",
    "redis": "^4.6.11",
    "toobusy-js": "^0.5.1",
    "util": "^0.12.4",
    "uuid": "^9.0.1",
    "wavefuel-utils": "^1.1.8",
    "winston": "^3.8.1",
    "winston-mongodb": "^5.0.7",
    "ws": "^8.8.0"
  },
  "devDependencies": {
    "@rollup/plugin-commonjs": "^26.0.1",
    "@rollup/plugin-json": "^6.1.0",
    "@rollup/plugin-node-resolve": "^15.2.3",
    "@rollup/plugin-terser": "^0.4.4",
    "@rollup/plugin-typescript": "^11.1.6",
    "@rollup/plugin-url": "^8.0.2",
    "@types/compression": "^1.7.3",
    "@types/cookie-parser": "^1.4.4",
    "@types/cors": "^2.8.14",
    "@types/express": "^4.17.19",
    "@types/express-http-proxy": "^1.6.4",
    "@types/jest": "^29.5.7",
    "@types/jsonwebtoken": "^9.0.5",
    "@types/kill-port": "^2.0.3",
    "@types/node": "^20.12.12",
    "@types/node-cron": "^3.0.11",
    "@types/node-forge": "^1.3.11",
    "@types/semver": "^7.5.8",
    "@types/toobusy-js": "^0.5.4",
    "@types/uuid": "^9.0.8",
    "@types/ws": "^8.5.10",
    "@typescript-eslint/eslint-plugin": "^7.3.1",
    "@typescript-eslint/parser": "^7.3.1",
    "copyfiles": "^2.4.1",
    "eslint": "^8.57.0",
    "fs-extra": "^11.1.1",
    "jest": "^29.7.0",
    "nodemon": "^3.1.0",
    "prisma": "^5.15.0",
    "rimraf": "^5.0.8",
    "rollup": "^2.79.1",
    "rollup-plugin-copy": "^3.5.0",
    "rollup-plugin-html": "^0.2.1",
    "rollup-plugin-obfuscator": "^1.1.0",
    "rollup-pluginutils": "^2.8.2",
    "ts-jest": "^29.1.1",
    "ts-node": "^10.9.2",
    "typescript": "^5.4.5"
  }
}
EOF
    if [ $? -ne 0 ]; then
        styled_echo $RED "Error: Creating package.json failed!"
        exit 1
    fi
    progress_bar 1
}

# Function to install production dependencies
install_dependencies() {
    styled_echo $YELLOW "Installing production dependencies..."
    npm ci --only=production
    if [ $? -ne 0 ]; then
        styled_echo $RED "Error: Installing production dependencies failed!"
        exit 1
    fi
    progress_bar 3
}

# Function to calculate integrity key
calculate_integrity_key() {
    styled_echo $BLUE "Calculating integrity key..."
    INTEGRITY_KEY=$(node -e "
    const fs = require('fs');
    const crypto = require('crypto');
    const fileBuffer = fs.readFileSync('index.js');
    const hashSum = crypto.createHash('sha256');
    hashSum.update(fileBuffer);
    const integrityKey = hashSum.digest('hex');
    console.log(integrityKey);
    ")
    if [ $? -ne 0 ]; then
        styled_echo $RED "Error: Calculating integrity key failed!"
        exit 1
    fi
    progress_bar 2
}

# Main build process
main() {
    styled_echo $YELLOW "Starting build process..."
    progress_bar 2

    run_rollup

    styled_echo $GREEN "Build complete! Moving to dist folder..."
    cd dist
    progress_bar 1

    add_license_comment
    create_package_json
    install_dependencies
    calculate_integrity_key

    styled_echo $GREEN "Build process completed successfully!"
    echo
    styled_echo $RED "================================================================================"
    styled_echo $YELLOW "                                INTEGRITY KEY                                "
    styled_echo $RED "================================================================================"
    styled_echo $MAGENTA $INTEGRITY_KEY
    styled_echo $RED "================================================================================"
    styled_echo $RED "================================================================================"
    styled_echo $YELLOW "                              LICENSE SIGNATURE                              "
    styled_echo $RED "================================================================================"
    styled_echo $MAGENTA $LICENSE_SIGNATURE
    styled_echo $RED "================================================================================"
    echo
}

main
