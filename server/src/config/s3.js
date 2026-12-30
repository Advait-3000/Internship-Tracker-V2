import { S3Client } from "@aws-sdk/client-s3";
// Uses the standard AWS provider chain only when storage is requested.
export default new S3Client({});
