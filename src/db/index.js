const mongoUser = process.env.MONGOUSER;
const mongoose = require('mongoose');
const checkInternetConnected = require('check-internet-connected');
let mongoURI;

function connectToDB(mongoURI) {
    mongoose.connect(
        process.env.MONGODB_URI,
        { useUnifiedTopology: true, useNewUrlParser: true }
    ).then(() => {
    }).catch(err => {
        setInterval(
            () => {
                mongoose.connect(
                    mongoURI,
                    { useUnifiedTopology: true, useNewUrlParser: true }
                ).then(() => {
                });
            }, 120000
        )
    })
}

checkInternetConnected()
    .then((result) => {
        mongoURI = process.env.MONGODB_URI;
        //mongoURI = process.env.MONGODB_LOCAL_URL
        connectToDB(mongoURI);
    })
    .catch((err) => {
        mongoURI = process.env.MONGODB_LOCAL_URL
        connectToDB(mongoURI);
    });

var db = mongoose.connection;
db.on('error', console.error.bind(console, 'DB connection error:'));

module.exports = db