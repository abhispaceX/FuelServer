// 13/04/2024
// Migration script for Connection Policy to modify authorize fields
// Place this file in Services Folder in Halo project to ignore mongo import path errors

const { mongo } = require("../../prisma");
const crypto = require('crypto');


function sha256(data) {
    const hash = crypto.createHash('sha256');
    hash.update(data);
    return hash.digest('hex');
}

async function migrate() {

     //!Dev environment Auth Secret and Aws Iot Auth Url replace if you are using it for Stg environment
    let AUTH_SECRET = "khye6+65XMk8pxgReZAqayPF+f4eFXLVjvSElTx8sRY=";
    let AWS_IOT_AUTH_URL = "ssl://a12345abcdefg.iot.region.amazonaws.com:8883";
    let count = 0;

    try {
        // Fetch data from MongoDB
        let connectionPolicies = await mongo.connectionPolicy.findMany(
            {
                include: {
                    Certificate: true,
                    Device: true
                }
            }
        );

        console.log("READ ALL CONNECTION POLICIES")
        // Migrate data to Prisma
        await Promise.all(
            connectionPolicies.map(async (e) => {
                let passwordHash = sha256(e.Device.id+AUTH_SECRET);
                await mongo.connectionPolicy.update({
                    where: {
                        id: e.id,
                    },
                    data: {
                        authorizerUrl: AWS_IOT_AUTH_URL,
                        authorizerClientId: e.Device.deviceName,
                        authorizerUsername: e.Device.serialNumber + "?x-amz-customauthorizer-name=iot_authorizer",
                        authorizerPassword: passwordHash,
                        apiKey: e.Certificate?.accessToken
                    },
                });
                count = count+1;
                console.log("ConnectionPolicy Id: ",e.id);
                console.log("COUNT:", count);
            })
        );

        console.log('Migration successful');
    } catch (error) {
        console.error('Error during migration:', error);
    }
}

migrate();
