'use strict'

const { MongoClient } = require('mongodb');
const dotenv = require("dotenv");
const crypto = require("crypto");

dotenv.config();
exports.authorize = async (event, context, callback) => {
  try {
    console.log(event, context);
    // Extract the token passed by the device. This could be in the form of a username:password
    // The specific method of extraction depends on how the device sends these credentials
    let username, password, clientId;
    if (event.protocolData !== undefined) {
      if (event.protocolData.mqtt !== undefined) {
        username = event.protocolData.mqtt.username.split('?')[0];
        const pwd = event.protocolData.mqtt.password;

        const buff = new Buffer.from(pwd, 'base64');
        password = buff.toString('ascii');
        clientId = event.protocolData.mqtt.clientId
        console.log(`Authorizer Recieved credentials: {username: [${username}], password: [${password}], clientId: [${clientId}]}`)
      }
      else if (event.protocolData.http !== undefined) {
        const queryString = event.protocolData.http.queryString;
        const headers = event.protocolData.http.headers;
        console.log('HTTP: QueryString -- ' + queryString);
        console.log('HTTP: Headers -- ' + JSON.stringify(headers));
        const params = new URLSearchParams(queryString);
        username = headers.username ? headers.username : params.get("username");
        const pwd = headers.password ? headers.password : params.get("password");
        const buff = new Buffer.from(pwd, 'base64');
        password = buff.toString('ascii');
        clientId = headers.clientId ? headers.clientId : params.get("clientId");
        console.log(`Authorizer Recieved credentials: {username: [${username}], password: [${password}], clientId: [${clientId}]}`)
      }
      else {
        throw new ServerError('Invalid Protocol Data, could not locate authentication details.')
      }
    }
    else {
      throw new ServerError('Invalid Protocol Data, could not locate authentication details.')
    }

    const isAuthenticated = (!username || !password || !clientId) ? false : await authenticateDevice(username, password, clientId);
    if (isAuthenticated) {
      console.debug('Device Credentials Successfully authenticated.')
      // Generate policy document to allow connection
      callback(null, generatePolicy('thirdPartyDevice', 'Allow'));
    } else {
      console.error('Invalid Authentication or missing Username/Password')
      // Generate policy document to deny connection
      callback(null, generatePolicy('thirdPartyDevice', 'Deny'));
    }
  }
  catch (err) {
    console.error(err)
    callback(null, generatePolicy('thirdPartyDevice', 'Deny'))
  }
};

async function authenticateDevice(username, password, clientId) {
  const client = new MongoClient(process.env.MONGODB_URI, { useNewUrlParser: true, useUnifiedTopology: true });
  try {
    await client.connect();
    const database = client.db("stg");
    const device = await database.collection("Device").findOne({ deviceName: clientId, serialNumber: username });
    if (!device) {
      console.error('Invalid Device, No Device found with Client Id and Username.')
      return false
    }
    let genPassword = crypto.createHash("sha256").update(device._id + process.env.MONGODB_URI).digest('hex');
    const connectionPolicy = await database.collection('ConnectionPolicy').findOne({ authorizerPassword: password, authorizerUsername: username, authorizerClientId: clientId });
    if (!connectionPolicy && genPassword === password) {
      console.error('Invalid Device, No Connection Policy found, or data mismatch.')
      return false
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
function generatePolicy(principalId, effect) {
  const resource = `arn:aws:iot:${process.env.REGION}:${process.env.ACCOUNT_ID}:*`
  let authResponse = {};
  const policyDocument = {
    Version: '2012-10-17',
    "Statement": [
      {
        "Effect": effect ? effect : 'Deny',
        "Action": [
          "iot:Connect",
          "iot:Subscribe",
          "iot:Receive",
          "iot:Publish"
        ],
        "Resource": "*"
      }
    ]
  };
  if (effect === 'Allow') {
    authResponse.principalId = principalId;
    authResponse.policyDocuments = [policyDocument];
    authResponse.isAuthenticated = true
    authResponse.disconnectAfterInSeconds = 3600;
    authResponse.refreshAfterInSeconds = 600;
  }
  else {
    authResponse = {
      isAuthenticated: false,
      principalId: principalId,
      disconnectAfterInSeconds: 310,
      refreshAfterInSeconds: 310,
      context: {},
      policyDocuments: [policyDocument]
    }
  }
  console.info(`Authentication: ${JSON.stringify(authResponse)}`);
  return authResponse;
}