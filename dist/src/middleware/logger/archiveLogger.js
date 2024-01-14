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
    const files = fs.readdirSync(directoryPath);
    for (const file of files) {
        const filePath = path_1.default.join(directoryPath, file);
        const fileStat = fs.statSync(filePath);
        if (fileStat.isFile()) {
            // It's a file, so upload it to S3 with a key (path) based on the filename
            const fileData = fs.readFileSync(filePath);
            const s3Key = path_1.default.relative(projectRoot, filePath);
            s3.upload({
                Bucket: s3BucketName,
                Key: s3Key,
                Body: fileData,
            })
                .promise()
                .then(() => {
                serverLogger_1.serverLogger.info(`File "${s3Key}" uploaded to S3 successfully.`);
                fs.unlinkSync(filePath); // Delete the local file after uploading
                serverLogger_1.serverLogger.info(`Local file "${s3Key}" deleted.`);
            })
                .catch((error) => {
                serverLogger_1.serverLogger.error(`Error uploading "${s3Key}" to S3: ${error}`);
            });
        }
        else if (fileStat.isDirectory()) {
            // It's a directory, so recursively call the function for nested directories
            uploadFilesRecursivelyToS3(filePath, s3BucketName);
        }
    }
}
function handleLogArchival() {
    // Schedule the task to run daily at midnight
    cron.schedule("0 0 * * *", () => {
        uploadFilesRecursivelyToS3(projectRoot, "archived-logs");
    });
}
exports.handleLogArchival = handleLogArchival;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiYXJjaGl2ZUxvZ2dlci5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9taWRkbGV3YXJlL2xvZ2dlci9hcmNoaXZlTG9nZ2VyLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7Ozs7OztBQUFBLGdEQUF3QjtBQUN4QixpREFBOEM7QUFFOUMsTUFBTSxJQUFJLEdBQUcsT0FBTyxDQUFDLFdBQVcsQ0FBQyxDQUFDO0FBQ2xDLE1BQU0sRUFBRSxFQUFFLEVBQUUsR0FBRyxPQUFPLENBQUMsU0FBUyxDQUFDLENBQUM7QUFDbEMsTUFBTSxFQUFFLEdBQUcsT0FBTyxDQUFDLElBQUksQ0FBQyxDQUFDO0FBRXpCLE1BQU0sRUFBRSxHQUFHLElBQUksRUFBRSxDQUFDLEVBQUUsTUFBTSxFQUFFLFlBQVksRUFBRSxDQUFDLENBQUM7QUFDNUMsTUFBTSxXQUFXLEdBQUcsY0FBSSxDQUFDLElBQUksQ0FBQyxTQUFTLEVBQUUsZUFBZSxDQUFDLENBQUM7QUFFMUQsU0FBUywwQkFBMEIsQ0FBQyxhQUFxQixFQUFFLFlBQW9CO0lBQzlFLE1BQU0sS0FBSyxHQUFHLEVBQUUsQ0FBQyxXQUFXLENBQUMsYUFBYSxDQUFDLENBQUM7SUFFNUMsS0FBSyxNQUFNLElBQUksSUFBSSxLQUFLLEVBQUU7UUFDekIsTUFBTSxRQUFRLEdBQUcsY0FBSSxDQUFDLElBQUksQ0FBQyxhQUFhLEVBQUUsSUFBSSxDQUFDLENBQUM7UUFDaEQsTUFBTSxRQUFRLEdBQUcsRUFBRSxDQUFDLFFBQVEsQ0FBQyxRQUFRLENBQUMsQ0FBQztRQUV2QyxJQUFJLFFBQVEsQ0FBQyxNQUFNLEVBQUUsRUFBRTtZQUN0QiwwRUFBMEU7WUFDMUUsTUFBTSxRQUFRLEdBQUcsRUFBRSxDQUFDLFlBQVksQ0FBQyxRQUFRLENBQUMsQ0FBQztZQUMzQyxNQUFNLEtBQUssR0FBRyxjQUFJLENBQUMsUUFBUSxDQUFDLFdBQVcsRUFBRSxRQUFRLENBQUMsQ0FBQztZQUVuRCxFQUFFLENBQUMsTUFBTSxDQUFDO2dCQUNULE1BQU0sRUFBRSxZQUFZO2dCQUNwQixHQUFHLEVBQUUsS0FBSztnQkFDVixJQUFJLEVBQUUsUUFBUTthQUNkLENBQUM7aUJBQ0EsT0FBTyxFQUFFO2lCQUNULElBQUksQ0FBQyxHQUFHLEVBQUU7Z0JBQ1YsMkJBQVksQ0FBQyxJQUFJLENBQUMsU0FBUyxLQUFLLGdDQUFnQyxDQUFDLENBQUM7Z0JBQ2xFLEVBQUUsQ0FBQyxVQUFVLENBQUMsUUFBUSxDQUFDLENBQUMsQ0FBQyx3Q0FBd0M7Z0JBQ2pFLDJCQUFZLENBQUMsSUFBSSxDQUFDLGVBQWUsS0FBSyxZQUFZLENBQUMsQ0FBQztZQUNyRCxDQUFDLENBQUM7aUJBQ0QsS0FBSyxDQUFDLENBQUMsS0FBVSxFQUFFLEVBQUU7Z0JBQ3JCLDJCQUFZLENBQUMsS0FBSyxDQUFDLG9CQUFvQixLQUFLLFlBQVksS0FBSyxFQUFFLENBQUMsQ0FBQztZQUNsRSxDQUFDLENBQUMsQ0FBQztTQUNKO2FBQU0sSUFBSSxRQUFRLENBQUMsV0FBVyxFQUFFLEVBQUU7WUFDbEMsNEVBQTRFO1lBQzVFLDBCQUEwQixDQUFDLFFBQVEsRUFBRSxZQUFZLENBQUMsQ0FBQztTQUNuRDtLQUNEO0FBQ0YsQ0FBQztBQUVELFNBQWdCLGlCQUFpQjtJQUNoQyw2Q0FBNkM7SUFDN0MsSUFBSSxDQUFDLFFBQVEsQ0FBQyxXQUFXLEVBQUUsR0FBRyxFQUFFO1FBQy9CLDBCQUEwQixDQUFDLFdBQVcsRUFBRSxlQUFlLENBQUMsQ0FBQztJQUMxRCxDQUFDLENBQUMsQ0FBQztBQUNKLENBQUM7QUFMRCw4Q0FLQyJ9