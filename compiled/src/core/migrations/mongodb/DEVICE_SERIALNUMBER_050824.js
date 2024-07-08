// 29/04/2024
// Migration script for Messaging Policy to modify Topic fields
// Place this file in Services Folder in Halo project to ignore mongo import path errors

const { mongo } = require("../../prisma");



async function migrate() {

    let count = 0;

    try {
        // Fetch data from MongoDB
        let devices = await mongo.device.findMany(
            {
                include: {
                    Item: true,
                    Components: true,
                }
            }
        );

        console.log("READ ALL DEVICES")
        // Migrate data to Prisma
        await Promise.all(
            devices.map(async (e) => {
                if(e.Item.gatewayId) {
                    await mongo.device.update({
                        where: {
                            id: e.id,
    
                        },
                        data: {
                            gatewayForeignId: "56C5098F9E7F",
                            foreignId: e.serialNumber
                        },
                    });
                    count = count+1;
                    console.log("Device Id: ",e.id);
                    console.log("Device Name: ",e.deviceName);
                    console.log("COUNT:", count);

                    if(!e.Item.isGateway){
                        e.Components.map(async (i) => {
                            await mongo.component.update({
                                where: {
                                    id: i.id
                                },
                                data: {
                                    foreignId: e.foreignId+"-"+i.componentNumber
                                }
                            })
                        })
                    }
                }
            })
        );

        console.log('Migration successful');
    } catch (error) {
        console.error('Error during migration:', error);
    }
}

migrate();
