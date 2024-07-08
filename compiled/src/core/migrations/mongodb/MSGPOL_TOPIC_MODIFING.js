// 29/04/2024
// Migration script for Messaging Policy to modify Topic fields
// Place this file in Services Folder in Halo project to ignore mongo import path errors

const { mongo } = require("../../prisma");



async function migrate() {

    let count = 0;

    try {
        // Fetch data from MongoDB
        let messagingPolicies = await mongo.messagingPolicy.findMany(
            {
                include: {
                    CommunicationPolicy: true
                }
            }
        );

        console.log("READ ALL Messaging Policies")
        // Migrate data to Prisma
        await Promise.all(
            messagingPolicies.map(async (e) => {
                let protocol = e.CommunicationPolicy.protocol.toLowerCase();
                let topic = e.topic.replace(`${protocol}/device/@{deviceId}/mqtt/device/@{operation.removeQuotes(@{deviceId})}/`, `${protocol}/device/@{operation.removeQuotes(@{deviceId})}/`);
                topic = topic.replace(`${protocol}/device/@{deviceId}/`, `${protocol}/device/@{operation.removeQuotes(@{deviceId})}/`);
                await mongo.messagingPolicy.update({
                    where: {
                        id: e.id,
                    },
                    data: {
                        topic: topic
                    },
                });
                count = count+1;
                console.log("Messaging Policy Id: ",e.id);
                console.log("Topic Id: ",topic);
                console.log("COUNT:", count);
            })
        );

        console.log('Migration successful');
    } catch (error) {
        console.error('Error during migration:', error);
    }
}

migrate();
