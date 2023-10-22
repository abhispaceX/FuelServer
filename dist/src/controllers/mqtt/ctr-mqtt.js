const mqtt = require('mqtt')
const { RiodStationData } = require('../data/db/models/mdl-riodStationData')
const logger = require('../../utils/logger')
const serverLogger = logger();
const options = {
    // Clean session
    clean: true,
    // Auth
    clientId: 'wavefuel_mqtt_test_client',
    username: 'wavefuel_user',
    password: '2a501d29cacedfc92369b78263805fbbe880f976db0612f49abab7225c765f4b',
}
const client = mqtt.connect('mqtt://mqtt.wavefuel.in:8883', options)

client.on('connect', function (connack) {
    serverLogger.info('MQTT Server Connected')
    client.subscribe('IMEI/messages', function (err) {
        if(!err) serverLogger.info('IMEI/Message Topic Subscribed');
        else {
            serverLogger.error(err);
        }
    })
})

client.on('reconnect', function () {
    serverLogger.info('MQTT Server Reconnecting...')
})

client.on('close', function () {
    serverLogger.info('MQTT Server Disconnected')
})

client.on('message', function (topic, message) {
    if(topic === 'IMEI/messages') {
        RiodStationData.create(message).then(rstationdata => {
            rstationdata.save((err, saveStatus) => {
                serverLogger.error(err, saveStatus);
            })
        })
        .catch((err) => {
            serverLogger.error(err);
        })
    }
    if(topic === '') {}
})

function evseControl(imei, state, ealloc, cutoff, tid) {
    let topic = imei + '/control';
    let payload; 
    if(state === 'ON') payload = {IMEI: + imei, Func: state, Ealoc: ealloc, Cutoff: cutoff, TID: tid};
    else {
        payload = {MACID: + imei, Func: state, Ealoc: ealloc, Cutoff: cutoff, TID: tid}
    }
    client.publish(topic, JSON.stringify(payload), {qos: 1, retain: true}, function(err) {
        serverLogger.error(err);
    })
}

function evsePin(macid, state, index, tid) {
    let topic = imei + '/pin';
    let payload;
    if(state === 'REM') payload = {MACID: + macid, Func: state, index: index};
    else {
        payload = {MACID: + macid, Func: state, index: index, TID: tid}
    }
    client.publish(topic, JSON.stringify(payload), {qos: 1, retain: true}, function(err) {
        serverLogger.error(err);
    })
}

module.exports = {
    client,
    evsePin,
    evseControl,
};