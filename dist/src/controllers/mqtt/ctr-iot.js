"use strict";
// import { Request, Response } from 'express';
// import AWS from 'aws-sdk';
// import { device } from 'aws-iot-device-sdk';
// import { serverLogger } from '../../middleware/logger/serverLogger';
// AWS.config.update({
//   region: 'your-region',  // Replace with your AWS region
//   accessKeyId: 'your-access-key-id',  // Replace with your Access Key ID
//   secretAccessKey: 'your-secret-access-key'  // Replace with your Secret Access Key
// });
// const iot = new AWS.Iot();
// export const createThing = async (req: Request, res: Response) => {
//   const params = {
//     thingName: req.body.thingName
//   };
//   try {
//     const data = await iot.createThing(params).promise();
//     res.status(200).json(data);
//   } catch (error) {
//     res.status(500).json({ error: error.message });
//   }
// };
// // export const publishMessage = async (req, res, next) => {
// //   try {
// //     let payload = JSON.stringify(req.body.payload);
// //     const input = { // PublishRequest
// //       topic: req.body.topic, // required
// //       qos: req.body.qos,
// //       retain: req.body.retain,
// //       payload: payload,
// //     //   userProperties: "STRING_VALUE",
// //     //   payloadFormatIndicator: "UNSPECIFIED_BYTES" || "UTF8_DATA",
// //     //   contentType: "STRING_VALUE",
// //     //   responseTopic: "STRING_VALUE",
// //     //   correlationData: "STRING_VALUE",
// //     //   messageExpiry: Number("long"),
// //     };
// //     const command = new PublishCommand(input);
// //     const response = await client.send(command);
// //     res.send(response);
// //   }
// //   catch(err) {
// //     logger.error(err);
// //   }
// // }
// const myDevice = device({
//   keyPath: 'path/to/private-key.pem', // Replace with your private key path
//   certPath: 'path/to/certificate.pem', // Replace with your certificate path
//   caPath: 'path/to/ca-certificate.pem', // Replace with your CA certificate path
//   clientId: 'my-device', // Replace with your client ID
//   host: 'your-endpoint', // Replace with your IoT Core endpoint
// });
// export const publishMessage = (req: Request, res: Response) => {
//   const topic = req.body.topic;
//   const message = JSON.stringify(req.body.message);
//   myDevice.publish(topic, message);
//   res.status(200).json({ message: 'Message published successfully' });
// };
// export const subscribeToTopic = (req: Request, res: Response) => {
//   const topic = req.body.topic;
//   myDevice.subscribe(topic);
//   myDevice.on('message', (topic, payload) => {
//     serverLogger.info(`Received message from topic: ${topic}`);
//     serverLogger.info(`Message: ${payload}`);
//   });
//   res.status(200).json({ message: `Subscribed to topic ${topic} successfully` });
// };
// export const listThings = async (_req: Request, res: Response) => {
//   try {
//     const data = await iot.listThings().promise();
//     res.status(200).json(data);
//   } catch (error) {
//     res.status(500).json({ error: error.message });
//   }
// };
// export const updateThingShadow = async (req: Request, res: Response) => {
//   const iotData = new AWS.IotData({ endpoint: 'your-endpoint' });
//   const params = {
//     payload: JSON.stringify(req.body.state),
//     thingName: req.body.thingName
//   };
//   try {
//     const data = await iotData.updateThingShadow(params).promise();
//     res.status(200).json(data);
//   } catch (error) {
//     res.status(500).json({ error: error.message });
//   }
// };
// export const createPolicy = async (req: Request, res: Response) => {
//   const params = {
//     policyDocument: JSON.stringify(req.body.policyDocument), // Policy document in JSON format
//     policyName: req.body.policyName, // Policy name
//   };
//   try {
//     const data = await iot.createPolicy(params).promise();
//     res.status(200).json(data);
//   } catch (error) {
//     res.status(500).json({ error: error.message });
//   }
// };
// // Function to create or update a dynamic IoT policy
// export const createOrUpdateDynamicPolicy = async (req: Request, res: Response) => {
//   // Typically, dynamic policies may be stored in a database or external system.
//   // Here, we are treating them like static policies for the sake of example.
//   const params = {
//     policyDocument: JSON.stringify(req.body.policyDocument), // Dynamic policy document in JSON format
//     policyName: req.body.policyName, // Policy name
//   };
//   try {
//     // Attempt to create the policy
//     await iot.createPolicy(params).promise();
//     res.status(200).json({ message: 'Policy created or updated successfully' });
//   } catch (error) {
//     if (error.code === 'ResourceAlreadyExistsException') {
//       // If the policy already exists, update it
//       try {
//         await iot.createPolicyVersion({
//           policyName: req.body.policyName,
//           policyDocument: JSON.stringify(req.body.policyDocument),
//           setAsDefault: true, // Optional: Set the new version as the default
//         }).promise();
//         res.status(200).json({ message: 'Policy updated successfully' });
//       } catch (updateError) {
//         res.status(500).json({ error: updateError.message });
//       }
//     } else {
//       res.status(500).json({ error: error.message });
//     }
//   }
// };
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RyLWlvdC5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9jb250cm9sbGVycy9tcXR0L2N0ci1pb3QudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6IjtBQUFBLCtDQUErQztBQUUvQyw2QkFBNkI7QUFDN0IsK0NBQStDO0FBQy9DLHVFQUF1RTtBQUV2RSxzQkFBc0I7QUFDdEIsNERBQTREO0FBQzVELDJFQUEyRTtBQUMzRSxzRkFBc0Y7QUFDdEYsTUFBTTtBQUVOLDZCQUE2QjtBQUU3QixzRUFBc0U7QUFDdEUscUJBQXFCO0FBQ3JCLG9DQUFvQztBQUNwQyxPQUFPO0FBRVAsVUFBVTtBQUNWLDREQUE0RDtBQUM1RCxrQ0FBa0M7QUFDbEMsc0JBQXNCO0FBQ3RCLHNEQUFzRDtBQUN0RCxNQUFNO0FBQ04sS0FBSztBQUVMLCtEQUErRDtBQUMvRCxhQUFhO0FBQ2IseURBQXlEO0FBQ3pELDJDQUEyQztBQUMzQyw4Q0FBOEM7QUFDOUMsOEJBQThCO0FBQzlCLG9DQUFvQztBQUNwQyw2QkFBNkI7QUFDN0IsOENBQThDO0FBQzlDLDBFQUEwRTtBQUMxRSwyQ0FBMkM7QUFDM0MsNkNBQTZDO0FBQzdDLCtDQUErQztBQUMvQyw2Q0FBNkM7QUFDN0MsWUFBWTtBQUNaLG9EQUFvRDtBQUNwRCxzREFBc0Q7QUFDdEQsNkJBQTZCO0FBQzdCLFNBQVM7QUFDVCxvQkFBb0I7QUFDcEIsNEJBQTRCO0FBQzVCLFNBQVM7QUFDVCxPQUFPO0FBRVAsNEJBQTRCO0FBQzVCLDhFQUE4RTtBQUM5RSwrRUFBK0U7QUFDL0UsbUZBQW1GO0FBQ25GLDBEQUEwRDtBQUMxRCxrRUFBa0U7QUFDbEUsTUFBTTtBQUVOLG1FQUFtRTtBQUNuRSxrQ0FBa0M7QUFDbEMsc0RBQXNEO0FBRXRELHNDQUFzQztBQUN0Qyx5RUFBeUU7QUFDekUsS0FBSztBQUVMLHFFQUFxRTtBQUNyRSxrQ0FBa0M7QUFFbEMsK0JBQStCO0FBRS9CLGlEQUFpRDtBQUNqRCxrRUFBa0U7QUFDbEUsZ0RBQWdEO0FBQ2hELFFBQVE7QUFFUixvRkFBb0Y7QUFDcEYsS0FBSztBQUVMLHNFQUFzRTtBQUN0RSxVQUFVO0FBQ1YscURBQXFEO0FBQ3JELGtDQUFrQztBQUNsQyxzQkFBc0I7QUFDdEIsc0RBQXNEO0FBQ3RELE1BQU07QUFDTixLQUFLO0FBRUwsNEVBQTRFO0FBQzVFLG9FQUFvRTtBQUNwRSxxQkFBcUI7QUFDckIsK0NBQStDO0FBQy9DLG9DQUFvQztBQUNwQyxPQUFPO0FBRVAsVUFBVTtBQUNWLHNFQUFzRTtBQUN0RSxrQ0FBa0M7QUFDbEMsc0JBQXNCO0FBQ3RCLHNEQUFzRDtBQUN0RCxNQUFNO0FBQ04sS0FBSztBQUVMLHVFQUF1RTtBQUN2RSxxQkFBcUI7QUFDckIsaUdBQWlHO0FBQ2pHLHNEQUFzRDtBQUN0RCxPQUFPO0FBRVAsVUFBVTtBQUNWLDZEQUE2RDtBQUM3RCxrQ0FBa0M7QUFDbEMsc0JBQXNCO0FBQ3RCLHNEQUFzRDtBQUN0RCxNQUFNO0FBQ04sS0FBSztBQUVMLHVEQUF1RDtBQUN2RCxzRkFBc0Y7QUFDdEYsbUZBQW1GO0FBQ25GLGdGQUFnRjtBQUNoRixxQkFBcUI7QUFDckIseUdBQXlHO0FBQ3pHLHNEQUFzRDtBQUN0RCxPQUFPO0FBRVAsVUFBVTtBQUNWLHNDQUFzQztBQUN0QyxnREFBZ0Q7QUFDaEQsbUZBQW1GO0FBQ25GLHNCQUFzQjtBQUN0Qiw2REFBNkQ7QUFDN0QsbURBQW1EO0FBQ25ELGNBQWM7QUFDZCwwQ0FBMEM7QUFDMUMsNkNBQTZDO0FBQzdDLHFFQUFxRTtBQUNyRSxnRkFBZ0Y7QUFDaEYsd0JBQXdCO0FBQ3hCLDRFQUE0RTtBQUM1RSxnQ0FBZ0M7QUFDaEMsZ0VBQWdFO0FBQ2hFLFVBQVU7QUFDVixlQUFlO0FBQ2Ysd0RBQXdEO0FBQ3hELFFBQVE7QUFDUixNQUFNO0FBQ04sS0FBSyJ9