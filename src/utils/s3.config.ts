import { S3Client, PutObjectCommand, ObjectCannedACL, GetObjectCommand, DeleteObjectCommand,DeleteObjectsCommand ,ListObjectsV2Command } from "@aws-sdk/client-s3";
import { createReadStream } from "fs";
import { v4 as uuidv4 } from "uuid";
import { AppError } from "../utils/classError";
import { Upload } from "@aws-sdk/lib-storage";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

// ===== Storage Enum =====
export enum StorageEnum {
  disk = "disk",
  cloud = "cloud",
}

// ===== S3 Client =====
export const s3Client = () => {
  return new S3Client({
    region: process.env.AWS_REGION!,
    credentials: {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
    },
  });
};

// ===== Upload Single File =====
export const uploadFile = async ({
  storeType = StorageEnum.cloud,
  Bucket = process.env.AWS_BUCKET_NAME!,
  path = "general",
  ACL = "private" as ObjectCannedACL,
  file,
}: {
  storeType?: StorageEnum;
  Bucket?: string;
  ACL?: ObjectCannedACL;
  path: string;
  file: Express.Multer.File;
}): Promise<string> => {
  const bucketName = Bucket ?? process.env.AWS_BUCKET_NAME!;
  if (!bucketName) throw new AppError("S3 Bucket name is required", 500);

  const command = new PutObjectCommand({
    Bucket: bucketName,
    ACL,
    Key: `${process.env.APPLICATION_NAME}/${path}/${uuidv4()}-${file.originalname}`,
    Body: storeType === StorageEnum.cloud ? file.buffer : createReadStream(file.path),
    ContentType: file.mimetype,
  });

  await s3Client().send(command);

  if (!command.input.Key) {
    throw new AppError("Failed to upload file to S3", 500);
  }

  return command.input.Key;
};

// ===== Upload Large File =====
export const uploadLargeFile = async ({
  storeType = StorageEnum.cloud,
  Bucket = process.env.AWS_BUCKET_NAME!,
  path = "general",
  ACL = "private" as ObjectCannedACL,
  file,
}: {
  storeType?: StorageEnum;
  Bucket?: string;
  ACL?: ObjectCannedACL;
  path: string;
  file: Express.Multer.File;
}) => {
  const bucketName = Bucket ?? process.env.AWS_BUCKET_NAME!;
  if (!bucketName) throw new AppError("S3 Bucket name is required", 500);

  const upload = new Upload({
    client: s3Client(),
    params: {
      Bucket: bucketName,
      ACL,
      Key: `${process.env.APPLICATION_NAME}/${path}/${uuidv4()}_${file.originalname}`,
      Body: storeType === StorageEnum.cloud ? file.buffer : createReadStream(file.path),
      ContentType: file.mimetype,
    },
  });

  upload.on("httpUploadProgress", (progress) => {
    console.log(progress);
  });

  const result = await upload.done();
  return result;
};

// ===== Upload Multiple Files =====
export const uploadFiles = async ({
  storeType = StorageEnum.cloud,
  Bucket = process.env.AWS_BUCKET_NAME!,
  path = "general",
  ACL = "private" as ObjectCannedACL,
  files,
}: {
  storeType?: StorageEnum;
  Bucket?: string;
  ACL?: ObjectCannedACL;
  path: string;
  files: Express.Multer.File[];
}): Promise<string[]> => {
  const urls: string[] = [];

  for (const file of files) {
    const key = await uploadFile({
      path: `${process.env.APPLICATION_NAME}/${path}/coverImages/${uuidv4()}_${file.originalname}`,
      file,
      Bucket,
      ACL,
      storeType,
    });
    urls.push(key);
  }

  return urls;
};

// ===== Get File from S3 =====
export const getFile = async ({
  Bucket,
  Key,
}: {
  Bucket?: string;
  Key: string;
}) => {
  const bucketName = Bucket ?? process.env.AWS_BUCKET_NAME!;
  if (!bucketName) throw new AppError("S3 Bucket name is required", 500);
  if (!Key) throw new AppError("S3 Key is required", 400);

  try {
    const command = new GetObjectCommand({ Bucket: bucketName, Key });
    const data = await s3Client().send(command);
    return data;
  } catch (err) {
    throw new AppError(`Failed to get file from S3: ${err}`, 500);
  }
};

// ===== Create Pre-Signed URL =====
export const createGetFilePreSignedUrl = async ({
  Bucket = process.env.AWS_BUCKET_NAME!,
  Key,
  expiresIn = 60,
}: {
  Bucket?: string;
  Key: string;
  expiresIn?: number;
}) => {
  if (!Bucket) throw new AppError("S3 Bucket name is required", 500);
  if (!Key) throw new AppError("S3 Key is required", 400);

  try {
    const command = new GetObjectCommand({ Bucket, Key });
    const url = await getSignedUrl(s3Client(), command, { expiresIn });
    return url;
  } catch (error) {
    throw new AppError(`Failed to create pre-signed URL: ${error}`, 500);
  }
};

// ===== Delete File =====
export const deleteFile = async ({
  Bucket = process.env.AWS_BUCKET_NAME!,
  Key,
}: {
  Bucket?: string;
  Key: string;
}) => {
  if (!Key) throw new AppError("S3 Key is required", 400);

  try {
    const command = new DeleteObjectCommand({ Bucket, Key });
    return await s3Client().send(command);
  } catch (error: any) {
    throw new AppError(`Failed to delete file from S3: ${error.message}`, 500);
  }
};
// ===== Delete Files =====
export const deleteFiles = async (
  {
    Bucket = process.env.AWS_BUCKET_NAME!,
    urls,
    Quiet = false
  }: {
    Bucket?: string,
    urls: string[],
    Quiet?: boolean
  }
) => {
  const command = new DeleteObjectsCommand({
    Bucket,
    Delete: {
      Objects: urls.map((url) => ({ Key: url })), 
      Quiet
    }
  });

  return await s3Client().send(command);
};


// ===== list Files =====
export const listFiles = async ({
  Bucket = process.env.AWS_BUCKET_NAME!,
  path,
}: {
  Bucket?: string;
  path: string;
}) => {
  const command = new ListObjectsV2Command({
    Bucket,
    Prefix: `${process.env.APPLICATION_NAME}/${path}`,
  });
  return await s3Client().send(command);
};
