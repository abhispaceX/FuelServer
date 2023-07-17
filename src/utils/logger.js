'use strict'

const path = require('path');
const winston = require('winston');
require('winston-mongodb');
const { combine, timestamp, printf, metadata } = winston.format;

const myFormat = printf(({ level, timestamp, message }) => {
    return `[${level}] - ${timestamp}: ${message}`;
});

// var getLabel = function (callingModule) {
//     var parts = callingModule.filename.split('/');
//     return parts[parts.length - 2] + '/' + parts.pop();
// };

function logger(filename) {
    let fs;
    if (filename) fs = 'device/' + filename;
    else { fs = 'server'; }
    const logger = winston.createLogger({
        level: 'verbose',
        defaultMeta: { default: null },
        format: combine(
            //winston.format.colorize(),
            timestamp(),
            myFormat,
            metadata({ fillExcept: ['message', 'level', 'timestamp'] })
        ),
        transports: [
            new winston.transports.File({
                filename: path.join(__dirname, '../../logs/' + fs + '/error.log'),
                level: 'error',
            }),
            new winston.transports.File({
                filename: path.join(__dirname, '../../logs/' + fs + '/combined.log')
            }),
            new winston.transports.File({
                filename: path.join(__dirname, '../../logs/server/memory.log'),
                level: 'debug',
                metadata: { fillExcept: ['message', 'level', 'timestamp'] },
                json: true,
                format: combine(
                    timestamp(),
                    metadata({ fillExcept: ['message', 'level', 'timestamp'] }),
                    myFormat,
                    printf(i => i.level === 'debug' ? `${i.level.toUpperCase()}: ${i.timestamp} ${i.message}` : '-')
                )
            }),
        ],
        exceptionHandlers: [
            new winston.transports.File({ filename: path.join(__dirname, '../../logs/' + fs + '/exceptions.log') })
        ],
        rejectionHandlers: [
            new winston.transports.File({ filename: path.join(__dirname, '../../logs/' + fs + '/rejections.log') })
        ]
    });
    if (process.env.NODE_ENV === 'development') {
        logger.add(new winston.transports.Console({
            format: combine(
                winston.format.colorize(),
                timestamp(),
                myFormat
            ),
        }));
    }
    // if (process.env.NODE_ENV === 'production') {
    //     logger.add(
    //         new winston.transports.MongoDB(
    //             {
    //                 db: process.env.MONGODB_URI,
    //                 options: { useUnifiedTopology: true, useNewUrlParser: true },
    //                 collection: 'fuel-logs',
    //                 level: 'info'
    //             }
    //         )
    //     )
    // }

    //
    // If we're not in production then log to the `console` with the format:
    // `${info.level}: ${info.message} JSON.stringify({ ...rest }) `
    //
    // if (process.env.NODE_ENV === 'production') {
    //     logger.add(
    //         new winston.transports.MongoDB(
    //             {
    //                 db: process.env.MONGODB_URI,
    //                 options: { useUnifiedTopology: true, useNewUrlParser: true },
    //                 collection: 'fuel-logs',
    //                 level: 'info'
    //             }
    //         )
    //     )
    // }
    return logger;
}

module.exports = logger;