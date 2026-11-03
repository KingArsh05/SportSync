import crypto from "node:crypto";
import { v2 as cloudinary } from "cloudinary";
import { ApiError } from "../ApiError.js";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const file_policies = {
  image: {
    resourceType: "image",
    allowedMimeTypes: ["image/jpeg", "image/png", "image/webp"],
    maxSize: 1 * 1024 * 1024,
    errorLabel: "Image",
  },

  pdf: {
    resourceType: "raw",
    allowedMimeTypes: ["application/pdf"],
    maxSize: 2 * 1024 * 1024,
    errorLabel: "PDF",
  },
};

export const uploadToCloudinary = async (file, folder, type) => {
  const policy = file_policies[type];
  if (!policy) {
    throw new ApiError(400, "Invalid file type.");
  }
  if (!file) {
    throw new ApiError(400, `${policy.errorLabel} file is required.`);
  }

  if (!folder || typeof folder !== "string" || !folder.trim()) {
    throw new ApiError(400, "Valid Cloudinary folder name is required.");
  }
  if (!policy.allowedMimeTypes.includes(file.mimetype)) {
    throw new ApiError(
      400,
      `Only ${policy.errorLabel} files in the allowed format are accepted.`
    );
  }
  if (file.size > policy.maxSize) {
    throw new ApiError(
      400,
      `${policy.errorLabel} size must not exceed ${
        policy.maxSize / (1024 * 1024)
      } MB.`
    );
  }
  if (!file.buffer?.length) {
    throw new ApiError(400, "Uploaded file is empty.");
  }

  const fileHash = crypto
    .createHash("sha256")
    .update(file.buffer)
    .digest("hex");

  try {
    const publicId =
      policy.resourceType === "raw"
        ? `${crypto.randomUUID()}.pdf`
        : crypto.randomUUID();

    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: folder.trim(),
          public_id: publicId,
          resource_type: policy.resourceType,
          overwrite: false,
        },
        (error, result) => {
          if (error) return reject(error);
          resolve(result);
        }
      );

      stream.end(file.buffer);
    });

    return {
      url: result.secure_url,
      public_id: result.public_id,
      resource_type: result.resource_type,
      format: result.format,
      size: result.bytes,
      original_name: file.originalname,
      mime_type: file.mimetype,
      file_hash: fileHash,
    };
  } catch (error) {
    console.error("Cloudinary Upload Error:", error);
    throw new ApiError(502, "Failed to upload file. Please try again.");
  }
};
