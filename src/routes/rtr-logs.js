const router = require('express').Router();
const path = require('path');
const logger = require('../utils/loggingHelper');
const fs = require('fs');


router.get('/combined', (req, res, next) => {
    var fileName = '../../logs/combined.log';
    fs.readFile(path.join(__dirname, fileName), 'utf8', function (err, data) {
        if (err) res.status(500).send(err);
        res.status(200).send(data);
    });
})

router.get('/error', (req, res, next) => {
    var fileName = '../../logs/error.log';
    fs.readFile(path.join(__dirname, fileName), 'utf8', function (err, data) {
        if (err) res.status(500).send(err);
        res.status(200).send(data);
    });
})


router.get('/rejections', (req, res, next) => {
    var fileName = '../../logs/rejections.log';
    fs.readFile(path.join(__dirname, fileName), 'utf8', function (err, data) {
        if (err) res.status(500).send(err);
        res.status(200).send(data);
    });
})


router.get('/exceptions', (req, res, next) => {
    var fileName = '../../logs/exceptions.log';
    fs.readFile(path.join(__dirname, fileName), 'utf8', function (err, data) {
        if (err) res.status(500).send(err);
        res.status(200).send(data);
    });
})


module.exports = router