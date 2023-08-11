const { IoTDataPlaneClient, PublishCommand } = require("@aws-sdk/client-iot-data-plane"); // CommonJS import
const {iot_data_plane} = require('./iot-config');
const logger = require("../../utils/logger")();
const client = new IoTDataPlaneClient(iot_data_plane);

exports.publishMessage = async (req, res, next) => {
  try {
    let payload = JSON.stringify(req.body.payload);
    const input = { // PublishRequest
      topic: req.body.topic, // required
      qos: req.body.qos,
      retain: req.body.retain,
      payload: payload,
    //   userProperties: "STRING_VALUE",
    //   payloadFormatIndicator: "UNSPECIFIED_BYTES" || "UTF8_DATA",
    //   contentType: "STRING_VALUE",
    //   responseTopic: "STRING_VALUE",
    //   correlationData: "STRING_VALUE",
    //   messageExpiry: Number("long"),
    };
    const command = new PublishCommand(input);
    const response = await client.send(command);
    res.send(response);
  }
  catch(err) {
    logger.error(err);
  }
}

