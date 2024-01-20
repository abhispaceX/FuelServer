"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.handleLogArchival = void 0;
const path_1 = __importDefault(require("path"));
const serverLogger_1 = require("./serverLogger");
const cron = require("node-cron");
const { S3 } = require("aws-sdk");
const fs = require("fs");
const s3 = new S3({ region: "ap-south-1" });
const projectRoot = path_1.default.join(__dirname, `../../../logs`);
function uploadFilesRecursivelyToS3(directoryPath, s3BucketName) {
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
                uploadFilesRecursivelyToS3(filePath, s3BucketName);
            }
        }
    }
    catch (err) {
        serverLogger_1.serverLogger.error("Something went wrong when uploading logs: " + err);
    }
}
function handleLogArchival() {
    // Schedule the task to run daily at midnight
    cron.schedule("0 0 * * *", () => {
        uploadFilesRecursivelyToS3(projectRoot, "fus-archived-logs");
    });
}
exports.handleLogArchival = handleLogArchival;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiYXJjaGl2ZUxvZ2dlci5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9taWRkbGV3YXJlL2xvZ2dlci9hcmNoaXZlTG9nZ2VyLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7Ozs7OztBQUFBLGdEQUF3QjtBQUN4QixpREFBOEM7QUFFOUMsTUFBTSxJQUFJLEdBQUcsT0FBTyxDQUFDLFdBQVcsQ0FBQyxDQUFDO0FBQ2xDLE1BQU0sRUFBRSxFQUFFLEVBQUUsR0FBRyxPQUFPLENBQUMsU0FBUyxDQUFDLENBQUM7QUFDbEMsTUFBTSxFQUFFLEdBQUcsT0FBTyxDQUFDLElBQUksQ0FBQyxDQUFDO0FBRXpCLE1BQU0sRUFBRSxHQUFHLElBQUksRUFBRSxDQUFDLEVBQUUsTUFBTSxFQUFFLFlBQVksRUFBRSxDQUFDLENBQUM7QUFDNUMsTUFBTSxXQUFXLEdBQUcsY0FBSSxDQUFDLElBQUksQ0FBQyxTQUFTLEVBQUUsZUFBZSxDQUFDLENBQUM7QUFFMUQsU0FBUywwQkFBMEIsQ0FBQyxhQUFxQixFQUFFLFlBQW9CO0lBQzlFLElBQUksQ0FBQztRQUNKLE1BQU0sS0FBSyxHQUFHLEVBQUUsQ0FBQyxXQUFXLENBQUMsYUFBYSxDQUFDLENBQUM7UUFFNUMsS0FBSyxNQUFNLElBQUksSUFBSSxLQUFLLEVBQUUsQ0FBQztZQUMxQixNQUFNLFFBQVEsR0FBRyxjQUFJLENBQUMsSUFBSSxDQUFDLGFBQWEsRUFBRSxJQUFJLENBQUMsQ0FBQztZQUNoRCxNQUFNLFFBQVEsR0FBRyxFQUFFLENBQUMsUUFBUSxDQUFDLFFBQVEsQ0FBQyxDQUFDO1lBQ3ZDLE1BQU0sV0FBVyxHQUFHLElBQUksSUFBSSxFQUFFLENBQUM7WUFDL0IsTUFBTSxJQUFJLEdBQUcsV0FBVyxDQUFDLFdBQVcsRUFBRSxDQUFDO1lBQ3ZDLE1BQU0sS0FBSyxHQUFHLE1BQU0sQ0FBQyxXQUFXLENBQUMsUUFBUSxFQUFFLEdBQUcsQ0FBQyxDQUFDLENBQUMsUUFBUSxDQUFDLENBQUMsRUFBRSxHQUFHLENBQUMsQ0FBQyxDQUFDLDBCQUEwQjtZQUM3RixNQUFNLEdBQUcsR0FBRyxNQUFNLENBQUMsV0FBVyxDQUFDLE9BQU8sRUFBRSxDQUFDLENBQUMsUUFBUSxDQUFDLENBQUMsRUFBRSxHQUFHLENBQUMsQ0FBQztZQUUzRCxrQ0FBa0M7WUFDbEMsTUFBTSxhQUFhLEdBQUcsR0FBRyxJQUFJLElBQUksS0FBSyxJQUFJLEdBQUcsRUFBRSxDQUFDO1lBQ2hELElBQUksUUFBUSxDQUFDLE1BQU0sRUFBRSxFQUFFLENBQUM7Z0JBQ3ZCLDBFQUEwRTtnQkFDMUUsTUFBTSxRQUFRLEdBQUcsRUFBRSxDQUFDLFlBQVksQ0FBQyxRQUFRLENBQUMsQ0FBQztnQkFDM0MsTUFBTSxLQUFLLEdBQUcsY0FBSSxDQUFDLFFBQVEsQ0FBQyxXQUFXLEVBQUUsUUFBUSxDQUFDLENBQUM7Z0JBQ25ELElBQUksQ0FBQyxRQUFRLENBQUMsUUFBUSxDQUFDLFFBQVEsQ0FBQyxJQUFJLFFBQVEsQ0FBQyxRQUFRLENBQUMsYUFBYSxDQUFDLEVBQUUsQ0FBQztvQkFDdEUsRUFBRSxDQUFDLE1BQU0sQ0FBQzt3QkFDVCxNQUFNLEVBQUUsWUFBWTt3QkFDcEIsR0FBRyxFQUFFLEtBQUssRUFBRSxzQ0FBc0M7d0JBQ2xELElBQUksRUFBRSxRQUFRO3FCQUNkLENBQUM7eUJBQ0EsT0FBTyxFQUFFO3lCQUNULElBQUksQ0FBQyxHQUFHLEVBQUU7d0JBQ1YsMkJBQVksQ0FBQyxJQUFJLENBQUMsU0FBUyxLQUFLLGdDQUFnQyxDQUFDLENBQUM7d0JBQ2xFLEVBQUUsQ0FBQyxVQUFVLENBQUMsUUFBUSxDQUFDLENBQUMsQ0FBQyx3Q0FBd0M7b0JBQ2xFLENBQUMsQ0FBQzt5QkFDRCxLQUFLLENBQUMsQ0FBQyxLQUFVLEVBQUUsRUFBRTt3QkFDckIsMkJBQVksQ0FBQyxLQUFLLENBQUMsb0JBQW9CLEtBQUssWUFBWSxLQUFLLEVBQUUsQ0FBQyxDQUFDO29CQUNsRSxDQUFDLENBQUMsQ0FBQztnQkFDTCxDQUFDO1lBQ0YsQ0FBQztpQkFBTSxJQUFJLFFBQVEsQ0FBQyxXQUFXLEVBQUUsRUFBRSxDQUFDO2dCQUNuQyw0RUFBNEU7Z0JBQzVFLDBCQUEwQixDQUFDLFFBQVEsRUFBRSxZQUFZLENBQUMsQ0FBQztZQUNwRCxDQUFDO1FBQ0YsQ0FBQztJQUNGLENBQUM7SUFBQyxPQUFPLEdBQUcsRUFBRSxDQUFDO1FBQ2QsMkJBQVksQ0FBQyxLQUFLLENBQUMsNENBQTRDLEdBQUcsR0FBRyxDQUFDLENBQUM7SUFDeEUsQ0FBQztBQUNGLENBQUM7QUFFRCxTQUFnQixpQkFBaUI7SUFDaEMsNkNBQTZDO0lBQzdDLElBQUksQ0FBQyxRQUFRLENBQUMsV0FBVyxFQUFFLEdBQUcsRUFBRTtRQUMvQiwwQkFBMEIsQ0FBQyxXQUFXLEVBQUUsbUJBQW1CLENBQUMsQ0FBQztJQUM5RCxDQUFDLENBQUMsQ0FBQztBQUNKLENBQUM7QUFMRCw4Q0FLQyJ9