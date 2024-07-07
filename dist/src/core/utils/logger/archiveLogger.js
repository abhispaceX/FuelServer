"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.uploadFilesRecursivelyToS3 = void 0;
const path_1 = __importDefault(require("path"));
const serverLogger_1 = require("./serverLogger");
const { S3 } = require("aws-sdk");
const fs = require("fs");
const s3 = new S3({ region: "ap-south-1" });
const projectRoot = path_1.default.join(__dirname, `../../../logs`);
const uploadFilesRecursivelyToS3 = (directoryPath, s3BucketName) => {
    try {
        const files = fs.readdirSync(directoryPath);
        for (const file of files) {
            const filePath = path_1.default.join(directoryPath, file);
            const fileStat = fs.statSync(filePath);
            const currentDate = new Date();
            const year = currentDate.getFullYear();
            const month = String(currentDate.getMonth() + 1).padStart(2, "0"); // Months are zero-indexed
            const day = String(currentDate.getDate()).padStart(2, "0");
            // Format the date as "yyyy-mm-dd"
            const formattedDate = `${year}-${month}-${day}`;
            if (fileStat.isFile()) {
                // It's a file, so upload it to S3 with a key (path) based on the filename
                const fileData = fs.readFileSync(filePath);
                const s3Key = path_1.default.relative(projectRoot, filePath);
                if (!filePath.includes("%DATE%") && filePath.includes(formattedDate)) {
                    s3.upload({
                        Bucket: s3BucketName,
                        Key: s3Key, // Use the relative path as the S3 key
                        Body: fileData,
                    })
                        .promise()
                        .then(() => {
                        serverLogger_1.serverLogger.info(`File "${s3Key}" uploaded to S3 successfully.`);
                        fs.unlinkSync(filePath); // Delete the local file after uploading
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiYXJjaGl2ZUxvZ2dlci5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9jb3JlL3V0aWxzL2xvZ2dlci9hcmNoaXZlTG9nZ2VyLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7Ozs7OztBQUFBLGdEQUF3QjtBQUN4QixpREFBOEM7QUFFOUMsTUFBTSxFQUFFLEVBQUUsRUFBRSxHQUFHLE9BQU8sQ0FBQyxTQUFTLENBQUMsQ0FBQztBQUNsQyxNQUFNLEVBQUUsR0FBRyxPQUFPLENBQUMsSUFBSSxDQUFDLENBQUM7QUFFekIsTUFBTSxFQUFFLEdBQUcsSUFBSSxFQUFFLENBQUMsRUFBRSxNQUFNLEVBQUUsWUFBWSxFQUFFLENBQUMsQ0FBQztBQUM1QyxNQUFNLFdBQVcsR0FBRyxjQUFJLENBQUMsSUFBSSxDQUFDLFNBQVMsRUFBRSxlQUFlLENBQUMsQ0FBQztBQUVuRCxNQUFNLDBCQUEwQixHQUFHLENBQUMsYUFBcUIsRUFBRSxZQUFvQixFQUFFLEVBQUU7SUFDekYsSUFBSSxDQUFDO1FBQ0osTUFBTSxLQUFLLEdBQUcsRUFBRSxDQUFDLFdBQVcsQ0FBQyxhQUFhLENBQUMsQ0FBQztRQUU1QyxLQUFLLE1BQU0sSUFBSSxJQUFJLEtBQUssRUFBRSxDQUFDO1lBQzFCLE1BQU0sUUFBUSxHQUFHLGNBQUksQ0FBQyxJQUFJLENBQUMsYUFBYSxFQUFFLElBQUksQ0FBQyxDQUFDO1lBQ2hELE1BQU0sUUFBUSxHQUFHLEVBQUUsQ0FBQyxRQUFRLENBQUMsUUFBUSxDQUFDLENBQUM7WUFDdkMsTUFBTSxXQUFXLEdBQUcsSUFBSSxJQUFJLEVBQUUsQ0FBQztZQUMvQixNQUFNLElBQUksR0FBRyxXQUFXLENBQUMsV0FBVyxFQUFFLENBQUM7WUFDdkMsTUFBTSxLQUFLLEdBQUcsTUFBTSxDQUFDLFdBQVcsQ0FBQyxRQUFRLEVBQUUsR0FBRyxDQUFDLENBQUMsQ0FBQyxRQUFRLENBQUMsQ0FBQyxFQUFFLEdBQUcsQ0FBQyxDQUFDLENBQUMsMEJBQTBCO1lBQzdGLE1BQU0sR0FBRyxHQUFHLE1BQU0sQ0FBQyxXQUFXLENBQUMsT0FBTyxFQUFFLENBQUMsQ0FBQyxRQUFRLENBQUMsQ0FBQyxFQUFFLEdBQUcsQ0FBQyxDQUFDO1lBRTNELGtDQUFrQztZQUNsQyxNQUFNLGFBQWEsR0FBRyxHQUFHLElBQUksSUFBSSxLQUFLLElBQUksR0FBRyxFQUFFLENBQUM7WUFDaEQsSUFBSSxRQUFRLENBQUMsTUFBTSxFQUFFLEVBQUUsQ0FBQztnQkFDdkIsMEVBQTBFO2dCQUMxRSxNQUFNLFFBQVEsR0FBRyxFQUFFLENBQUMsWUFBWSxDQUFDLFFBQVEsQ0FBQyxDQUFDO2dCQUMzQyxNQUFNLEtBQUssR0FBRyxjQUFJLENBQUMsUUFBUSxDQUFDLFdBQVcsRUFBRSxRQUFRLENBQUMsQ0FBQztnQkFDbkQsSUFBSSxDQUFDLFFBQVEsQ0FBQyxRQUFRLENBQUMsUUFBUSxDQUFDLElBQUksUUFBUSxDQUFDLFFBQVEsQ0FBQyxhQUFhLENBQUMsRUFBRSxDQUFDO29CQUN0RSxFQUFFLENBQUMsTUFBTSxDQUFDO3dCQUNULE1BQU0sRUFBRSxZQUFZO3dCQUNwQixHQUFHLEVBQUUsS0FBSyxFQUFFLHNDQUFzQzt3QkFDbEQsSUFBSSxFQUFFLFFBQVE7cUJBQ2QsQ0FBQzt5QkFDQSxPQUFPLEVBQUU7eUJBQ1QsSUFBSSxDQUFDLEdBQUcsRUFBRTt3QkFDViwyQkFBWSxDQUFDLElBQUksQ0FBQyxTQUFTLEtBQUssZ0NBQWdDLENBQUMsQ0FBQzt3QkFDbEUsRUFBRSxDQUFDLFVBQVUsQ0FBQyxRQUFRLENBQUMsQ0FBQyxDQUFDLHdDQUF3QztvQkFDbEUsQ0FBQyxDQUFDO3lCQUNELEtBQUssQ0FBQyxDQUFDLEtBQVUsRUFBRSxFQUFFO3dCQUNyQiwyQkFBWSxDQUFDLEtBQUssQ0FBQyxvQkFBb0IsS0FBSyxZQUFZLEtBQUssRUFBRSxDQUFDLENBQUM7b0JBQ2xFLENBQUMsQ0FBQyxDQUFDO2dCQUNMLENBQUM7WUFDRixDQUFDO2lCQUFNLElBQUksUUFBUSxDQUFDLFdBQVcsRUFBRSxFQUFFLENBQUM7Z0JBQ25DLDRFQUE0RTtnQkFDNUUsSUFBQSxrQ0FBMEIsRUFBQyxRQUFRLEVBQUUsWUFBWSxDQUFDLENBQUM7WUFDcEQsQ0FBQztRQUNGLENBQUM7SUFDRixDQUFDO0lBQUMsT0FBTyxHQUFHLEVBQUUsQ0FBQztRQUNkLDJCQUFZLENBQUMsS0FBSyxDQUFDLDRDQUE0QyxHQUFHLEdBQUcsQ0FBQyxDQUFDO0lBQ3hFLENBQUM7QUFDRixDQUFDLENBQUE7QUF6Q1ksUUFBQSwwQkFBMEIsOEJBeUN0QyJ9