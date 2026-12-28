// Packages
import crypto from "crypto";
import multer from "multer";
import { v2 as cloudinary } from "cloudinary";

const FOLDER = "nijatech_uploads";
const IMAGE_TYPE = /^image\/(jpeg|png|webp|gif|avif|heic|heif)$/;

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (req, file, callback) =>
    IMAGE_TYPE.test(file.mimetype)
      ? callback(null, true)
      : callback(new multer.MulterError("LIMIT_UNEXPECTED_FILE", file.fieldname)),
});

// Call it after all checks, so a refused request leaves nothing in Cloudinary.
export const savePicture = (file: Express.Multer.File) =>
  new Promise<string>((resolve, reject) => {
    const type = file.mimetype.split("/")[1];
    const options = {
      folder: FOLDER,
      public_id: `avatar-${crypto.randomUUID()}`,
      format: ["png", "jpeg"].includes(type) ? type : "jpg",
    };

    cloudinary.uploader
      .upload_stream(options, (error, result) =>
        error || !result ? reject(error) : resolve(result.secure_url),
      )
      .end(file.buffer);
  });

// Ignores pictures that are not in our Cloudinary folder. A failure is only
// logged, because the new picture is already saved.
export const deleteImage = async (url: string | null | undefined) => {
  const name = url?.match(
    new RegExp(`^https://res\\.cloudinary\\.com/.+/${FOLDER}/([^/.]+)\\.\\w+$`),
  )?.[1];
  if (!name) return;

  try {
    await cloudinary.uploader.destroy(`${FOLDER}/${name}`, { invalidate: true });
  } catch (error) {
    console.error("Old picture was not deleted", error);
  }
};

export default upload;
