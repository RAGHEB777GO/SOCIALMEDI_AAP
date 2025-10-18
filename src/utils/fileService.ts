export class FileService {
  static async uploadFile({
    path,
    files,
  }: {
    path: string;
    files: Express.Multer.File[];
  }) {
    return files.map((file) => ({
      url: `https://fake-storage.com/${path}/${file.originalname}`,
    }));
  }
}
