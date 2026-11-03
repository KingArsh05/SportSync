import axios from "axios";
import path from "path";
import crypto from "crypto";
import { ApiError } from "../ApiError.js";

const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const CHAT_ID = process.env.TELEGRAM_MEDIA_CHAT_ID;
const MAX_FILE_SIZE_BYTES = 2 * 1024 * 1024;

export const telegramFileSaver = async (
  file,
  username = "user",
  existingHash = null
) => {
  if (!file || !file.buffer) {
    throw new ApiError(400, "File buffer is required for upload.");
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    throw new ApiError(
      400,
      "File size exceeds the 2 MB limit. Please upload a smaller file."
    );
  }

  const fileHash = crypto
    .createHash("sha256")
    .update(`${username}_${file.originalname}`)
    .digest("hex");

  if (existingHash && existingHash === fileHash) {
    return null;
  }

  const ext = (path.extname(file.originalname) || ".jpg").toLowerCase();
  const rawBase = path.basename(file.originalname, ext);

  const cleanUsername = String(username)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, "");

  const cleanFileName = rawBase
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9_-]/g, "");

  const dateStr = new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  })
    .format(new Date())
    .replace(/\s+/g, "-");

  const formattedFileName = `${cleanUsername}_${cleanFileName}_${dateStr}${ext}`;

  const telegramForm = new FormData();
  telegramForm.append("chat_id", CHAT_ID);
  telegramForm.append(
    "document",
    new Blob([file.buffer], {
      type: file.mimetype,
    }),
    formattedFileName
  );

  const { data } = await axios.post(
    `https://api.telegram.org/bot${BOT_TOKEN}/sendDocument`,
    telegramForm
  );

  return {
    file_id: data.result.document.file_id,
    file_unique_id: data.result.document.file_unique_id,
    file_size: data.result.document.file_size,
    file_name: data.result.document.file_name,
    mime_type: data.result.document.mime_type,
    file_hash: fileHash,
  };
};

export const telegramFileURL = async (file_id) => {
  if (!file_id) {
    throw new ApiError(400, "File ID is required for fetch file URL");
  }
  let athlete_photo_url = null;
  try {
    const { data } = await axios.get(
      `https://api.telegram.org/bot${BOT_TOKEN}/getFile`,
      { params: { file_id } }
    );
    if (data?.ok && data.result?.file_path) {
      athlete_photo_url = `https://api.telegram.org/file/bot${BOT_TOKEN}/${data.result.file_path}`;
    }
  } catch (err) {
    console.error("Failed to fetch Telegram photo URL:", err.message);
  }
  return athlete_photo_url;
};
