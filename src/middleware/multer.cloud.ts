import { Request } from "express";
import multer, { FileFilterCallback } from "multer";
import { AppError } from "../utils/classError";


export const fileValidation = {
  image: ["image/png", "image/jpg", "image/jpeg"],
  video: ["video/mp4"],
  audio: ["audio/mpeg", "audio/mp3"],
  file: [
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ],
};


export enum StorageEnum {
  disk = "disk",
  cloud = "cloud",
}

interface MulterOptions {
  fileTypes?: string[];
  storeType?: StorageEnum;
  destinationFolder?: string; 
}

export const multerCloud = ({
  fileTypes = fileValidation.image,
  storeType = StorageEnum.cloud,
  destinationFolder = "uploads", 
}: MulterOptions) => {
  const storage =
    storeType === StorageEnum.cloud
      ? multer.memoryStorage()
      : multer.diskStorage({
          destination: (req, file, cb) => cb(null, destinationFolder),
          filename: (req, file, cb) =>
            cb(null, `${Date.now()}-${file.originalname}`),
        });

  const fileFilter = (
    req: Request,
    file: Express.Multer.File,
    cb: FileFilterCallback
  ) => {
    if (fileTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new AppError("Invalid file type", 400));
    }
  };

  return multer({ storage, fileFilter });
};
