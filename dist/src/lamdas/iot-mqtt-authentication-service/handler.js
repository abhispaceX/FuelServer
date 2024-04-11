'use strict'

const { MongoClient } = require('mongodb');
const dotenv = require("dotenv");
const jwt = require("jsonwebtoken");

dotenv.config();
exports.authorize = async (event, context) => {
  /**
   * event = {
      "token": "aToken",
      "signatureVerified": Boolean, // Indicates whether the device gateway has validated the signature.
      "protocols": ["tls", "http", "mqtt"], // Indicates which protocols to expect for the request.
      "protocolData": {
        "tls": {
          "serverName": "serverName" // The server name indication (SNI) host_name string.
        },
        "http": {
          "headers": {
            "#{name}": "#{value}"
          },
          "queryString": "?#{name}=#{value}"
        },
        "mqtt": {
          "username": "myUserName",
          "password": "myPassword", // A base64-encoded string.
          "clientId": "myClientId" // Included in the event only when the device sends the value.
        }
      },
      "connectionMetadata": {
        "id": UUID // The connection ID. You can use this for logging.
      },
    }
   * 
   */

  // Extract the token passed by the device. This could be in the form of a username:password
  // The specific method of extraction depends on how the device sends these credentials
  let username, password, clientId;
  if (event.protocolData !== undefined && event.protocolData.mqtt !== undefined) {
    username = event.protocolData.mqtt.username.split('?')[0];
    const pwd = event.protocolData.mqtt.password;

    const buff = new Buffer.from(pwd, 'base64');
    password = buff.toString('ascii');
    clientId = event.protocolData.mqtt.clientId
    console.debug(`Authorizer Recieved credentials: {username: [${username}], password: [${password}], clientId: [${clientId}]}`)
  }

  const isAuthenticated = (!username || !password || !clientId) ? false : await authenticateDevice(username, password, clientId);
  if (isAuthenticated) {
    console.debug('Device Credentials Successfully authenticated.')
    // Generate policy document to allow connection
    return generatePolicy('third_party_device', 'Allow', 'arn:aws:iot:ap-south-1:*');
  } else {
    console.error('Invalid Authentication or missing Username/Password')
    // Generate policy document to deny connection
    return generatePolicy('third_party_device', 'Deny', 'arn:aws:iot:ap-south-1:*');
  }
};

async function authenticateDevice(username, password, clientId) {
  const client = new MongoClient(process.env.MONGODB_URI, { useNewUrlParser: true, useUnifiedTopology: true });

  try {
    const jwtPayload = jwt.verify(password, process.env.AUTH_SECRET);
    if(!jwtPayload.deviceId || !jwtPayload.connectionPolicyId ) {
      console.error('Invalid JWT Payload, incorrect field variables');
      return false
    }
    await client.connect();
    const database = client.db("stg");
    const device = await database.collection("Device").findOne({ _id: jwtPayload.deviceId, deviceName: clientId, serialNumber: username });
    console.info(`Database Connected to:${process.env.MONGODB_URI}`);

    if (!device || jwtPayload.connectionPolicyId !== device.connectionPolicyId) {
      console.error('Invalid Credentials, no Device Found.')
      return false
    }

    const connectionPolicy = await database.collection('ConnectionPolicy').findOne({ id: device.connectionPolicyId, deviceId: device._id });
    if (!connectionPolicy) {
      console.error('Invalid Device, No Connection Policy found, or data mismatch.')
      return false
    }

    const certificate = await database.collection('Certificate').findOne({ connectionPolicyId: connectionPolicy._id, accessToken: password });
    if (!certificate) {
      console.error('Invalid Connection Policy, No Certificate found')
      return false;
    }
    return true;
  }
  catch (err) {
    console.error("Failed to connect to MongoDB", err);
    return false;
  }
  finally {
    await client.close();
  }
}

// Generate an IAM policy document for the IoT Core custom authorizer
function generatePolicy(principalId, effect, resource) {
  let authResponse = {};
  if (effect === 'Allow') {
    if (effect && resource) {
      const policyDocument = {
        Version: '2012-10-17',
        Statement: [{
          Action: [
            "iot:Connect",
            "iot:Subscribe",
            "iot:Receive",
            "iot:Publish"
          ],
          Effect: effect,
          Resource: resource
        }]
      };
      authResponse.policyDocuments = [policyDocument];
    }
    authResponse.principalId = principalId;
    authResponse.isAuthenticated = true
    authResponse.disconnectAfterInSeconds = 3600;
    authResponse.refreshAfterInSeconds = 300;
  }
  else {
    authResponse = {
      isAuthenticated: false,
      principalId: principalId,
      disconnectAfterInSeconds: 0,
      refreshAfterInSeconds: 0,
      context: {},
      policyDocuments: []
    }
  }
  console.info(`Authentication: ${JSON.stringify(authResponse)}`);
  return authResponse;
}