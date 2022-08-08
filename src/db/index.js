const mongoUser = process.env.MONGOUSER;
const mongoose = require('mongoose');
const checkInternetConnected = require('check-internet-connected');
const logger = require('../utils/loggingHelper');
let mongoURI;

function connectToDB(mongoURI) {
    mongoose.connect(
        process.env.MONGODB_URI,
        { useUnifiedTopology: true, useNewUrlParser: true }
    ).then(() => {
        logger.info('Mongo Database Connected by: ' + mongoUser);
    }).catch(err => {
        logger.info('DB Connection Error: ' + err.message);
        setInterval(
            () => {
                mongoose.connect(
                    mongoURI,
                    { useUnifiedTopology: true, useCreateIndex: true, useNewUrlParser: true }
                ).then(() => {
                    logger.info('Mongo Database Connected by: ' + mongoUser)
                });
            }, 120000
        )
    })
}

checkInternetConnected()
    .then((result) => {
        mongoURI = process.env.MONGODB_URI;
        //mongoURI = process.env.MONGODB_LOCAL_URL
        logger.info('Connecting to MongoDB');
        connectToDB(mongoURI);
    })
    .catch((err) => {
        mongoURI = process.env.MONGODB_LOCAL_URL
        logger.info('No Internet Connection, connecting to Local MongoDB');
        connectToDB(mongoURI);
    });

var db = mongoose.connection;
db.on('error', console.error.bind(console, 'DB connection error:'));

module.exports = db