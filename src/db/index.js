const mongoUser = process.env.MONGOUSER;
const mongoose = require('mongoose');
const checkInternetConnected = require('check-internet-connected');
let mongoURI;

function connectToDB(mongoURI) {
    mongoose.connect(
        process.env.MONGODB_URI,
        { useUnifiedTopology: true, useNewUrlParser: true }
    ).then(() => {
        console.log('Mongo Database Connected by: ' + mongoUser);
    }).catch(err => {
        console.log('DB Connection Error: ' + err.message);
        setInterval(
            () => {
                mongoose.connect(
                    mongoURI,
                    { useUnifiedTopology: true, useCreateIndex: true, useNewUrlParser: true }
                ).then(() => {
                    console.log('Mongo Database Connected by: ' + mongoUser)
                });
            }, 120000
        )
    })
}

checkInternetConnected()
    .then((result) => {
        //mongoURI = process.env.MONGODB_URI;
        mongoURI = process.env.MONGODB_LOCAL_URL
        console.log('Connecting to Local MongoDB');
        connectToDB(mongoURI);
    })
    .catch((err) => {
        mongoURI = process.env.MONGODB_LOCAL_URL
        console.log('No Internet Connection, connecting to Local MongoDB');
        connectToDB(mongoURI);
    });

var db = mongoose.connection;
db.on('error', console.error.bind(console, 'DB connection error:'));

module.exports = db