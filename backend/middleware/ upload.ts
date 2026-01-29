// // middleware/upload.ts

// import multer from "multer";
// import path from "path";
// import fs from "fs/promises";

// const TEMP_DIR = path.join(process.cwd(), "uploads", "temp");

// async function ensureUploadDir() {
//   await fs.mkdir(TEMP_DIR, { recursive: true });
// }

// // ⚠️ top-level await이 안 되는 환경이면, server.ts에서 호출해야 함
// await ensureUploadDir();

// const upload = multer({
//   dest: TEMP_DIR,
//   limits: { fileSize: 10 * 1024 * 1024 },
// });

// export default upload;

import multer from "multer";
import path from "path";
import fs from "fs/promises";

const TEMP_DIR = path.join(process.cwd(), "uploads", "temp");

export async function ensureUploadDir() {
  await fs.mkdir(TEMP_DIR, { recursive: true });
}

export const upload = multer({
  dest: TEMP_DIR,
  limits: { fileSize: 10 * 1024 * 1024 },
});
