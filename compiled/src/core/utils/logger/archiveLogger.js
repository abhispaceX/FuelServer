"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.uploadFilesRecursivelyToS3 = void 0;
const path_1 = __importDefault(require("path"));
const serverLogger_1 = require("./serverLogger");
const lib_storage_1 = require("@aws-sdk/lib-storage");
const client_s3_1 = require("@aws-sdk/client-s3");
const fs_1 = __importDefault(require("fs"));
let credentials;
if (process.env.NODE_ENV === 'production') {
    credentials = {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
    };
}
const s3 = new client_s3_1.S3({
    region: process.env.AWS_DEFAULT_REGION,
    credentials: credentials
});
const projectRoot = path_1.default.join(__dirname, `../../../logs`);
const uploadFilesRecursivelyToS3 = (directoryPath, s3BucketName) => {
    try {
        const files = fs_1.default.readdirSync(directoryPath);
        for (const file of files) {
            const filePath = path_1.default.join(directoryPath, file);
            const fileStat = fs_1.default.statSync(filePath);
            const currentDate = new Date();
            const year = currentDate.getFullYear();
            const month = String(currentDate.getMonth() + 1).padStart(2, "0"); // Months are zero-indexed
            const day = String(currentDate.getDate()).padStart(2, "0");
            // Format the date as "yyyy-mm-dd"
            const formattedDate = `${year}-${month}-${day}`;
            if (fileStat.isFile()) {
                // It's a file, so upload it to S3 with a key (path) based on the filename
                const fileData = fs_1.default.readFileSync(filePath);
                const s3Key = path_1.default.relative(projectRoot, filePath);
                if (!filePath.includes("%DATE%") && filePath.includes(formattedDate)) {
                    new lib_storage_1.Upload({
                        client: s3,
                        params: {
                            Bucket: s3BucketName,
                            Key: s3Key, // Use the relative path as the S3 key
                            Body: fileData,
                        },
                    })
                        .done()
                        .then(() => {
                        serverLogger_1.serverLogger.info(`File "${s3Key}" uploaded to S3 successfully.`);
                        fs_1.default.unlinkSync(filePath); // Delete the local file after uploading
                    })
                        .catch((error) => {
                        serverLogger_1.serverLogger.error(`Error uploading "${s3Key}" to S3: ${error}`);
                    });
                }
            }
            else if (fileStat.isDirectory()) {
                // It's a directory, so recursively call the function for nested directories
                (0, exports.uploadFilesRecursivelyToS3)(filePath, s3BucketName);
            }
        }
    }
    catch (err) {
        serverLogger_1.serverLogger.error("Something went wrong when uploading logs: " + err);
    }
};
exports.uploadFilesRecursivelyToS3 = uploadFilesRecursivelyToS3;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiYXJjaGl2ZUxvZ2dlci5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9jb3JlL3V0aWxzL2xvZ2dlci9hcmNoaXZlTG9nZ2VyLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7Ozs7OztBQUFBLGdEQUF3QjtBQUN4QixpREFBOEM7QUFFOUMsc0RBQThDO0FBQzlDLGtEQUF3QztBQUV4Qyw0Q0FBb0I7QUFHcEIsSUFBSSxXQUE4QyxDQUFDO0FBRW5ELElBQUksT0FBTyxDQUFDLEdBQUcsQ0FBQyxRQUFRLEtBQUssWUFBWSxFQUFFLENBQUM7SUFDM0MsV0FBVyxHQUFHO1FBQ2IsV0FBVyxFQUFFLE9BQU8sQ0FBQyxHQUFHLENBQUMsaUJBQWlCLElBQUksRUFBRTtRQUNoRCxlQUFlLEVBQUUsT0FBTyxDQUFDLEdBQUcsQ0FBQyxxQkFBcUIsSUFBSSxFQUFFO0tBQ3hELENBQUM7QUFDSCxDQUFDO0FBRUQsTUFBTSxFQUFFLEdBQUcsSUFBSSxjQUFFLENBQUM7SUFDakIsTUFBTSxFQUFFLE9BQU8sQ0FBQyxHQUFHLENBQUMsa0JBQWtCO0lBQ3RDLFdBQVcsRUFBRSxXQUFXO0NBQ3hCLENBQUMsQ0FBQztBQUVILE1BQU0sV0FBVyxHQUFHLGNBQUksQ0FBQyxJQUFJLENBQUMsU0FBUyxFQUFFLGVBQWUsQ0FBQyxDQUFDO0FBRW5ELE1BQU0sMEJBQTBCLEdBQUcsQ0FBQyxhQUFxQixFQUFFLFlBQW9CLEVBQUUsRUFBRTtJQUN6RixJQUFJLENBQUM7UUFDSixNQUFNLEtBQUssR0FBRyxZQUFFLENBQUMsV0FBVyxDQUFDLGFBQWEsQ0FBQyxDQUFDO1FBRTVDLEtBQUssTUFBTSxJQUFJLElBQUksS0FBSyxFQUFFLENBQUM7WUFDMUIsTUFBTSxRQUFRLEdBQUcsY0FBSSxDQUFDLElBQUksQ0FBQyxhQUFhLEVBQUUsSUFBSSxDQUFDLENBQUM7WUFDaEQsTUFBTSxRQUFRLEdBQUcsWUFBRSxDQUFDLFFBQVEsQ0FBQyxRQUFRLENBQUMsQ0FBQztZQUN2QyxNQUFNLFdBQVcsR0FBRyxJQUFJLElBQUksRUFBRSxDQUFDO1lBQy9CLE1BQU0sSUFBSSxHQUFHLFdBQVcsQ0FBQyxXQUFXLEVBQUUsQ0FBQztZQUN2QyxNQUFNLEtBQUssR0FBRyxNQUFNLENBQUMsV0FBVyxDQUFDLFFBQVEsRUFBRSxHQUFHLENBQUMsQ0FBQyxDQUFDLFFBQVEsQ0FBQyxDQUFDLEVBQUUsR0FBRyxDQUFDLENBQUMsQ0FBQywwQkFBMEI7WUFDN0YsTUFBTSxHQUFHLEdBQUcsTUFBTSxDQUFDLFdBQVcsQ0FBQyxPQUFPLEVBQUUsQ0FBQyxDQUFDLFFBQVEsQ0FBQyxDQUFDLEVBQUUsR0FBRyxDQUFDLENBQUM7WUFFM0Qsa0NBQWtDO1lBQ2xDLE1BQU0sYUFBYSxHQUFHLEdBQUcsSUFBSSxJQUFJLEtBQUssSUFBSSxHQUFHLEVBQUUsQ0FBQztZQUNoRCxJQUFJLFFBQVEsQ0FBQyxNQUFNLEVBQUUsRUFBRSxDQUFDO2dCQUN2QiwwRUFBMEU7Z0JBQzFFLE1BQU0sUUFBUSxHQUFHLFlBQUUsQ0FBQyxZQUFZLENBQUMsUUFBUSxDQUFDLENBQUM7Z0JBQzNDLE1BQU0sS0FBSyxHQUFHLGNBQUksQ0FBQyxRQUFRLENBQUMsV0FBVyxFQUFFLFFBQVEsQ0FBQyxDQUFDO2dCQUNuRCxJQUFJLENBQUMsUUFBUSxDQUFDLFFBQVEsQ0FBQyxRQUFRLENBQUMsSUFBSSxRQUFRLENBQUMsUUFBUSxDQUFDLGFBQWEsQ0FBQyxFQUFFLENBQUM7b0JBQ3RFLElBQUksb0JBQU0sQ0FBQzt3QkFDVixNQUFNLEVBQUUsRUFBRTt3QkFFVixNQUFNLEVBQUU7NEJBQ1AsTUFBTSxFQUFFLFlBQVk7NEJBQ3BCLEdBQUcsRUFBRSxLQUFLLEVBQUUsc0NBQXNDOzRCQUNsRCxJQUFJLEVBQUUsUUFBUTt5QkFDZDtxQkFDRCxDQUFDO3lCQUNBLElBQUksRUFBRTt5QkFDTixJQUFJLENBQUMsR0FBRyxFQUFFO3dCQUNWLDJCQUFZLENBQUMsSUFBSSxDQUFDLFNBQVMsS0FBSyxnQ0FBZ0MsQ0FBQyxDQUFDO3dCQUNsRSxZQUFFLENBQUMsVUFBVSxDQUFDLFFBQVEsQ0FBQyxDQUFDLENBQUMsd0NBQXdDO29CQUNsRSxDQUFDLENBQUM7eUJBQ0QsS0FBSyxDQUFDLENBQUMsS0FBVSxFQUFFLEVBQUU7d0JBQ3JCLDJCQUFZLENBQUMsS0FBSyxDQUFDLG9CQUFvQixLQUFLLFlBQVksS0FBSyxFQUFFLENBQUMsQ0FBQztvQkFDbEUsQ0FBQyxDQUFDLENBQUM7Z0JBQ0wsQ0FBQztZQUNGLENBQUM7aUJBQU0sSUFBSSxRQUFRLENBQUMsV0FBVyxFQUFFLEVBQUUsQ0FBQztnQkFDbkMsNEVBQTRFO2dCQUM1RSxJQUFBLGtDQUEwQixFQUFDLFFBQVEsRUFBRSxZQUFZLENBQUMsQ0FBQztZQUNwRCxDQUFDO1FBQ0YsQ0FBQztJQUNGLENBQUM7SUFBQyxPQUFPLEdBQUcsRUFBRSxDQUFDO1FBQ2QsMkJBQVksQ0FBQyxLQUFLLENBQUMsNENBQTRDLEdBQUcsR0FBRyxDQUFDLENBQUM7SUFDeEUsQ0FBQztBQUNGLENBQUMsQ0FBQTtBQTdDWSxRQUFBLDBCQUEwQiw4QkE2Q3RDIn0=