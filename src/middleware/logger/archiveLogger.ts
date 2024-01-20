import path from "path";
import { serverLogger } from "./serverLogger";

const cron = require("node-cron");
const { S3 } = require("aws-sdk");
const fs = require("fs");

const s3 = new S3({ region: "ap-south-1" });
const projectRoot = path.join(__dirname, `../../../logs`);

function uploadFilesRecursivelyToS3(directoryPath: string, s3BucketName: string) {
	try {
		const files = fs.readdirSync(directoryPath);

		for (const file of files) {
			const filePath = path.join(directoryPath, file);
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
				const s3Key = path.relative(projectRoot, filePath);
				if (!filePath.includes("%DATE%") && filePath.includes(formattedDate)) {
					s3.upload({
						Bucket: s3BucketName,
						Key: s3Key, // Use the relative path as the S3 key
						Body: fileData,
					})
						.promise()
						.then(() => {
							serverLogger.info(`File "${s3Key}" uploaded to S3 successfully.`);
							fs.unlinkSync(filePath); // Delete the local file after uploading
						})
						.catch((error: any) => {
							serverLogger.error(`Error uploading "${s3Key}" to S3: ${error}`);
						});
				}
			} else if (fileStat.isDirectory()) {
				// It's a directory, so recursively call the function for nested directories
				uploadFilesRecursivelyToS3(filePath, s3BucketName);
			}
		}
	} catch (err) {
		serverLogger.error("Something went wrong when uploading logs: " + err);
	}
}

export function handleLogArchival() {
	// Schedule the task to run daily at midnight
	cron.schedule("0 0 * * *", () => {
		uploadFilesRecursivelyToS3(projectRoot, "fus-archived-logs");
	});
}
