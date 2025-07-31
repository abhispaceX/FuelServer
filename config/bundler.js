const { exec } = require('child_process');
const fs = require('fs');
const crypto = require('crypto');
const path = require('path');
const figlet = require('figlet');
const pkg = require('../package.json');
const os = require('os')

// Function for styled echo

const styledEcho = (color, message) => {
    console.log(color(message));
};

// Function to run an npm script
const runNpmScript = (script) => {
    return new Promise((resolve, reject) => {
        exec(`npm run ${script}`, { stdio: 'ignore' }, (error, stdout, stderr) => {
            if (error) {
                return reject(error);
            }
            resolve(stdout);
        });
    });
};

// Function to run rollup
const runRollup = () => {
    return new Promise((resolve, reject) => {
        try {
            exec('rollup -c', { stdio: 'inherit' }, (error, stdout, stderr) => {
                if (error) {
                    return reject(error);
                }
                resolve(stdout);
            });
        }
        catch (err) {
            reject(err);
        }

    });
};

// Function to create minimal package.json
const createPackageJson = async () => {
    return new Promise((resolve, reject) => {
        const packageJsonContent = {
            name: 'wavefuel-fuel-server',
            version: '0.1.0',
            description: 'Wavefuel IOT Network Management Server, Fuel Server is the primary service to connect, translate, and monitor IOT devices.',
            author: 'Wavefuel',
            license: 'ISC',
            type: 'commonjs',
            scripts: {
                compose: 'docker-compose up --force-recreate --build -d',
                prune: 'docker image prune -f',
                profile: 'node --inspect index.js',
                siege: 'siege -c 100 -r 1000 http://localhost:3000/',
                start: 'dotenvx run -f .env.production -- node --max_old_space_size=4096 index.js',
            },
            dependencies: {
                ...pkg.dependencies || {},
            }
        };

        fs.writeFile(path.join('dist', 'package.json'), JSON.stringify(packageJsonContent, null, 2), (err) => {
            if (err) {
                return reject(err);
            }
            resolve();
        });
    });
};

// Function to install production dependencies
const installDependencies = async () => {
    return new Promise((resolve, reject) => {
        exec('npm i --production', { stdio: 'ignore', cwd: 'dist' }, (error, stdout, stderr) => {
            if (error) {
                return reject(error);
            }
            resolve(stdout);
        });

    });

};

// Function to add license comment
// Function to add license comment
const addLicenseComment = async () => {
    return new Promise((resolve, reject) => {
        const timestamp = Date.now().toString();
        const hash = crypto.createHash('sha256').update(timestamp).digest('hex');
        const licenseSignature = hash;

        const licenseComment = `
  /**
   * 
   * Enterprise Application License Agreement
   * 
   * Copyright (c) 2024 Wavefuel Solutions LLP
   * All rights reserved.
   * 
   * Permission is granted solely to licensed users to use this software and associated documentation files (the "Software") 
   * for internal business purposes. Redistribution, sublicensing, or any other external use of the Software is strictly prohibited 
   * without prior written permission from Wavefuel Solutions LLP.
   * 
   * The following conditions apply:
   * 
   * 1. The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.
   * 
   * 2. The Software must not be modified, altered, or tampered with in any way. Any unauthorized changes to the Software are strictly prohibited.
   * 
   * 3. The Software is provided "as is", without warranty of any kind, express or implied, including but not limited to the warranties 
   *    of merchantability, fitness for a particular purpose, and non-infringement. In no event shall the authors or copyright holders be 
   *    liable for any claim, damages, or other liability, whether in an action of contract, tort, or otherwise, arising from, out of, or 
   *    in connection with the Software or the use or other dealings in the Software.
   * 
   * 4. This License Agreement shall be governed by and construed in accordance with the laws of the jurisdiction in which Wavefuel Solutions LLP 
   *    is headquartered, without regard to its conflict of law provisions.
   * 
   * 5. By using the Software, you agree to comply with all applicable laws and regulations and acknowledge that any violation of this agreement 
   *    may result in legal action.
   * 
   * For more information or to request permission for uses not covered by this license, please contact Wavefuel Solutions LLP.
   *
   * License Signature: ${licenseSignature}  
   * 
   * Amongst binary phantoms, MrPurple's signature is a silent exploit, a riddle etched in hexadecimal whispers. -- 0x1431E0FAE6D89C106B6344001
   * 
   */
  `;
        fs.appendFile('dist/index.js', licenseComment, (err) => {
            if (err) {
                return reject(err);
            }
            resolve(licenseSignature);
        });
    });
};

// Function to calculate integrity key
const calculateIntegrityKey = async () => {
    return new Promise((resolve, reject) => {
        fs.readFile(path.join('dist', 'index.js'), (err, fileBuffer) => {
            if (err) {
                return reject(err);
            }
            const hashSum = crypto.createHash('sha256');
            hashSum.update(fileBuffer);
            const hex = hashSum.digest('hex');
            resolve(hex);
        });
    });
};

// Rollback function
const rollback = async () => {
    const chalk = await import('chalk');
    styledEcho(chalk.default.redBright, `Distribution Build Failed...`);
    if (fs.existsSync(path.join(__dirname, '../dist')) && fs.existsSync(path.join(__dirname, '../compiled'))) {
        fs.rmSync(path.join(__dirname, '../dist'), { recursive: true, force: true });
        fs.rmSync(path.join(__dirname, '../compiled'), { recursive: true, force: true });
        styledEcho(chalk.default.redBright, `Rollback successful...`);
    } else {
        console.log(`Distribution output files does not exist...`);
    }
};

async function wavefuelBootConsole() {
    const figlet = await import('figlet')
    const chalk = await import('chalk');

    const styledEcho = (color, message) => {
        console.log(color(message));
    };

    // Define a function to colorize the Figlet text
    function colorizeFiglet(text, colors) {
        const lines = text.split('\n');
        let coloredText = '';

        lines.forEach((line) => {
            const midpoint = Math.floor(line.length / 2) + 4;
            let coloredLine = '';

            for (let i = 0; i < line.length; i++) {
                const color = i < midpoint ? colors[0] : colors[1];
                coloredLine += chalk.default[color](line[i]);
            }

            coloredText += coloredLine + '\n';
        });

        return coloredText;
    }

    return new Promise((resolve, reject) => {
        styledEcho(chalk.default.gray, `\n--------------------------------------------------------------------------------------\n`)

        // styledEcho(chalk.default.magentaBright, figlet.default.textSync('Wavefuel', { horizontalLayout: 'full', font: 'Larry 3D 2' }));

        // Generate Figlet text
        figlet.default('Wavefuel', { horizontalLayout: 'full', font: 'Larry 3D 2' }, function (err, data) {
            if (err) {
                reject(err);
            }

            // Define the colors you want to use
            const colors = ['magenta', 'blue'];

            // Colorize and print the Figlet text
            const coloredFigletText = colorizeFiglet(data, colors);
            console.log(coloredFigletText);

            styledEcho(chalk.default.gray, `\n--------------------------------------------------------------------------------------\n`)

            // Get Node environment
            const nodeEnv = process.env.NODE_ENV || 'development';

            // Get Node version
            const nodeVersion = process.version;

            // Get platform information
            const platform = os.platform();

            // Get architecture information
            const architecture = os.arch();

            // Get CPU information
            const cpus = os.cpus().map(cpu => cpu.model);

            // Get total memory
            const totalMemory = os.totalmem();

            // Get free memory
            const freeMemory = os.freemem();
            styledEcho(chalk.default.gray, `Node Environment : ${chalk.default.italic.bold.gray(nodeEnv)}`);
            styledEcho(chalk.default.gray, `Node Version     : ${chalk.default.italic.bold.gray(nodeVersion)}`);
            styledEcho(chalk.default.gray, `Platform         : ${chalk.default.italic.bold.gray(platform)}`);
            styledEcho(chalk.default.gray, `Architecture     : ${chalk.default.italic.bold.gray(architecture)}`);
            styledEcho(chalk.default.gray, `CPUs             : ${chalk.default.italic.bold.gray(cpus[0])}`);
            styledEcho(chalk.default.gray, `Total Memory     : ${chalk.default.italic.bold.gray(formatBytes(totalMemory))}`);
            styledEcho(chalk.default.gray, `Free Memory      : ${chalk.default.italic.bold.gray(formatBytes(freeMemory))}`);

            styledEcho(chalk.default.gray, `\n--------------------------------------------------------------------------------------\n`)
            resolve(data)
        });
    })
}

// Helper function to format bytes into a more readable format
function formatBytes(bytes) {
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    if (bytes === 0) return '0 Byte';
    const i = parseInt(`${Math.floor(Math.log(bytes) / Math.log(1024))}`, 10);
    return `${(bytes / Math.pow(1024, i)).toFixed(2)} ${sizes[i]}`;
}


// Main build process
const main = async () => {
    const chalk = await import('chalk');
    const boxen = await import('boxen');
    const ora = await import('ora');

    await wavefuelBootConsole()
    styledEcho(chalk.default.green, 'Starting build process... \n');
    let licenseSignature;
    let integrityKey;
    const tasks = [
        {
            title: 'Compile Typescript...',
            successMessage: 'Typescript compiled successfully.',
            task: async () => await runNpmScript('compile'),
        },
        {
            title: 'Bundle for Distribution...',
            successMessage: 'Bundled for Distribution successfully.',
            task: async () => await runRollup(),
        },
        {
            title: 'Creating minimal package.json...',
            successMessage: 'Package.json created successfully.',
            task: async () => await createPackageJson(),
        },
        // {
        //     title: 'Installing production dependencies...',
        //     successMessage: 'Production dependencies installed successfully.',
        //     task: async () => await installDependencies(),
        // },
        {
            title: 'Adding license signature to index.js...',
            successMessage: 'License signature added successfully.',
            task: async (ctx) => ctx.licenseSignature = await addLicenseComment(),
        },
        {
            title: 'Calculating integrity key...',
            successMessage: 'Integrity key calculated successfully.',
            task: async (ctx) => ctx.integrityKey = await calculateIntegrityKey(),
        },
    ];

    const totalTasks = tasks.length;
    let completedTasks = 0;
    const ctx = {};

    for (let i = 0; i < totalTasks; i++) {
        const task = tasks[i];
        const spinner = ora.default(chalk.default.blue(`${task.title} [${completedTasks}/${totalTasks}]`)).start();
        const startTime = Date.now();
        try {
            const output = await task.task(ctx);
            completedTasks++;
            const duration = ((Date.now() - startTime) / 1000).toFixed(2);
            spinner.succeed(chalk.default.blueBright(`${task.successMessage} (${duration}s) [${completedTasks}/${totalTasks}]`));
        } catch (error) {
            completedTasks++;
            spinner.fail(chalk.default.red(`${task.title} failed: ${error.stderr} [${completedTasks}/${totalTasks}]`));
            console.log(error);
            process.exit(1);
        }
    }

    styledEcho(chalk.default.green, '\nBuild process completed successfully!');
    console.log();
    const licenseSignatureBox = boxen.default(chalk.default.magenta(ctx.licenseSignature), {
        title: chalk.default.yellow('LICENSE SIGNATURE'),
        titleAlignment: 'left',
        padding: 1,
        borderColor: 'green',
        borderStyle: 'round'
    });
    const integrityKeyBox = boxen.default(chalk.default.magenta(ctx.integrityKey), {
        title: chalk.default.yellow('INTEGRITY KEY'),
        titleAlignment: 'left',
        padding: 1,
        borderColor: 'green',
        borderStyle: 'round'
    });
    console.log(licenseSignatureBox);
    console.log(integrityKeyBox);
    console.log()

};

main();
