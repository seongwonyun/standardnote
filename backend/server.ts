// // server.ts (backend 루트)
// // Prisma 기반 + 업로드/분석 MVP
// // ★ 키워드 매칭 정규화(공백/줄바꿈/특수공백 제거) 반영 최종본

// import "dotenv/config";
// import express, { Request, Response, NextFunction } from "express";
// import cors from "cors";
// import helmet from "helmet";
// import rateLimit from "express-rate-limit";
// import multer from "multer";
// import path from "path";
// import fs from "fs/promises";
// import crypto from "crypto";
// import { prisma } from "./db";
// import { shouldRunLLM } from "./utils/shouldRunLLM";

// // ✅ pdf-parse v2: 클래스(PDFParse)
// const { PDFParse } = require("pdf-parse");

// const app = express();
// const PORT = Number(process.env.PORT) || 3001;

// const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:3000";

// // =========================
// // 0) 필수 ENV 체크
// // =========================
// if (!process.env.DATABASE_URL) {
//   console.error(
//     "★❌ [BOOT] DATABASE_URL이 설정되어 있지 않습니다. (.env 확인 필요)",
//   );
//   process.exit(1);
// }

// // =========================
// // 1) 공통 미들웨어
// // =========================
// app.use(
//   helmet({
//     contentSecurityPolicy: false,
//     crossOriginEmbedderPolicy: false,
//   }),
// );

// app.use(
//   cors({
//     origin: FRONTEND_URL,
//     credentials: true,
//     methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
//     allowedHeaders: ["Content-Type", "Authorization"],
//   }),
// );

// app.use(express.json({ limit: "10mb" }));
// app.use(express.urlencoded({ extended: true }));

// const uploadLimiter = rateLimit({
//   windowMs: 15 * 60 * 1000,
//   limit: 10,
//   message: "너무 많은 요청이 발생했습니다. 잠시 후 다시 시도해주세요.",
// });

// // =========================
// // 2) 업로드 디렉토리 (backend 루트 기준 고정)
// // =========================
// const UPLOAD_BASE = path.join(__dirname, "uploads");
// const TEMP_DIR = path.join(UPLOAD_BASE, "temp");
// const MASKED_DIR = path.join(UPLOAD_BASE, "masked");

// async function ensureDirectories() {
//   await fs.mkdir(TEMP_DIR, { recursive: true });
//   await fs.mkdir(MASKED_DIR, { recursive: true });
// }

// // =========================
// // 2-1) contractType -> docCode 매핑 (서버 자동 추론)
// // =========================
// const CONTRACT_TO_DOCCODE: Record<string, string> = {
//   wedding_venue: "FTC_10030",
//   wedding_planner: "FTC_10082",
// };

// function resolveDocCode(body: any): { docCode?: string; reason?: string } {
//   const rawDocCode = body?.docCode;
//   if (typeof rawDocCode === "string" && rawDocCode.trim().length > 0) {
//     return { docCode: rawDocCode.trim() };
//   }

//   const rawContractType = body?.contractType;
//   if (
//     typeof rawContractType === "string" &&
//     rawContractType.trim().length > 0
//   ) {
//     const ct = rawContractType.trim();
//     const mapped = CONTRACT_TO_DOCCODE[ct];

//     if (!mapped && /^FTC_\d{4,6}$/i.test(ct)) return { docCode: ct };
//     if (mapped) return { docCode: mapped };

//     return { reason: `contractType(${ct})에 대한 docCode 매핑이 없습니다.` };
//   }

//   return { reason: "docCode 또는 contractType이 필요합니다." };
// }

// // =========================
// // 2-2) multer 설정
// // =========================
// const storage = multer.diskStorage({
//   destination: (_req, _file, cb) => cb(null, TEMP_DIR),
//   filename: (_req, file, cb) => {
//     const uniqueName = `${Date.now()}-${crypto
//       .randomBytes(8)
//       .toString("hex")}${path.extname(file.originalname)}`;
//     cb(null, uniqueName);
//   },
// });

// const fileFilter: multer.Options["fileFilter"] = (_req, file, cb) => {
//   const allowedTypes = [
//     "application/pdf",
//     "image/jpeg",
//     "image/png",
//     "image/jpg",
//   ];
//   if (allowedTypes.includes(file.mimetype)) cb(null, true);
//   else
//     cb(new Error("지원하지 않는 파일 형식입니다. PDF, JPG, PNG만 가능합니다."));
// };

// const upload = multer({
//   storage,
//   fileFilter,
//   limits: { fileSize: 10 * 1024 * 1024 },
// });

// // =========================
// // 3) 유틸
// // =========================
// function getClientIp(req: Request) {
//   const xf = req.headers["x-forwarded-for"];
//   if (xf) return xf.toString().split(",")[0]?.trim() || null;
//   return req.ip || (req.socket?.remoteAddress ?? null);
// }

// const asyncHandler =
//   (fn: any) => (req: Request, res: Response, next: NextFunction) =>
//     Promise.resolve(fn(req, res, next)).catch(next);

// // =========================
// // ✅ 3-1) 텍스트/키워드 매칭 정규화
// // =========================
// // pdf-parse 결과는 "사 업 자" / "총\n금액" 처럼 공백/줄바꿈이 섞여 includes가 실패하는 경우가 많습니다.
// // -> 유니코드 정규화(NFKC) + 모든 공백류 제거 후 비교합니다.
// function normalizeForMatch(s: string) {
//   return (
//     (s || "")
//       .normalize("NFKC")
//       // 공백/개행/탭 + NBSP + 좁은공백 등 유니코드 공백 제거
//       .replace(/[\s\u00A0\u2000-\u200B\u202F\u205F\u3000]+/g, "")
//       // 구두점/특수문자 제거(필요 없으면 주석처리 가능)
//       .replace(/[·•.,:;()［\[\]］{}<>「」『』"'`~!@#$%^&*_=+|\\/？?]/g, "")
//   );
// }

// // =========================
// // 4) API 라우트
// // =========================

// // 0) 헬스체크 + DB 핑
// app.get(
//   "/api/health",
//   asyncHandler(async (_req: Request, res: Response) => {
//     const now = await prisma.$queryRawUnsafe<{ now: Date }[]>(
//       "select now() as now",
//     );
//     return res.json({ ok: true, dbNow: now?.[0]?.now ?? null });
//   }),
// );

// // 1) 고지문 조회
// app.get(
//   "/api/notice/current",
//   asyncHandler(async (_req: Request, res: Response) => {
//     const notice = await prisma.noticeVersion.findFirst({
//       where: { isActive: true },
//       orderBy: { createdAt: "desc" },
//       select: {
//         id: true,
//         version: true,
//         content: true,
//         isActive: true,
//         createdAt: true,
//       },
//     });

//     if (!notice)
//       return res.status(404).json({ error: "활성화된 고지문이 없습니다." });
//     return res.json(notice);
//   }),
// );

// // 2) 동의 기록
// app.post(
//   "/api/consent",
//   asyncHandler(async (req: Request, res: Response) => {
//     const { noticeVersion } = (req.body || {}) as { noticeVersion?: string };
//     const DEV_USER_EMAIL =
//       process.env.DEV_USER_EMAIL || "dev@standardnote.local";

//     if (!noticeVersion || typeof noticeVersion !== "string") {
//       return res.status(400).json({
//         error: "noticeVersion(문자열)이 제공되지 않았습니다.",
//         receivedBody: req.body,
//       });
//     }

//     const user = await prisma.user.upsert({
//       where: { email: DEV_USER_EMAIL },
//       update: {},
//       create: {
//         email: DEV_USER_EMAIL,
//         passwordHash: "dev-only",
//         name: "Dev User",
//       },
//       select: { id: true, email: true },
//     });

//     const notice = await prisma.noticeVersion.findFirst({
//       where: { version: noticeVersion },
//       select: { id: true, version: true, isActive: true },
//     });

//     if (!notice) {
//       return res
//         .status(400)
//         .json({ error: "존재하지 않는 고지문 버전입니다.", noticeVersion });
//     }

//     const ipAddress = getClientIp(req);
//     const userAgent = req.get("user-agent") || null;

//     await prisma.consentLog.create({
//       data: {
//         userId: user.id,
//         noticeVersionId: notice.id,
//         ipAddress,
//         userAgent,
//       },
//     });

//     return res.json({ success: true, message: "동의가 기록되었습니다." });
//   }),
// );

// // 3) 계약 유형 목록 조회
// app.get("/api/contract-types", (_req: Request, res: Response) => {
//   const contractTypes = [
//     {
//       id: "wedding_venue",
//       name: "예식장 이용 계약",
//       description: "예식장(홀) 이용 및 연회 서비스 계약",
//       enabled: true,
//       standardDocCode: "FTC_10030",
//     },
//     {
//       id: "wedding_planner",
//       name: "결혼준비대행업 계약",
//       description: "결혼준비 대행 서비스 계약",
//       enabled: true,
//       standardDocCode: "FTC_10082",
//     },
//   ];
//   return res.json(contractTypes);
// });

// // 4) 파일 업로드 및 분석 시작
// app.post(
//   "/api/upload",
//   uploadLimiter,
//   upload.single("file"),
//   asyncHandler(async (req: Request, res: Response) => {
//     const file = (req as Request & { file?: Express.Multer.File }).file;

//     if (!file) {
//       return res.status(400).json({
//         error: "파일이 업로드되지 않았습니다 (req.file is undefined).",
//         hint: "프론트에서 FormData.append('file', file)로 보내는지 확인하세요.",
//       });
//     }

//     const { docCode, reason } = resolveDocCode(req.body);
//     if (!docCode) {
//       await fs.unlink(file.path).catch(() => {});
//       return res.status(400).json({
//         error: "docCode(기준문서 코드)가 필요합니다.",
//         detail: reason,
//         receivedBody: req.body,
//       });
//     }

//     const DEV_USER_EMAIL =
//       process.env.DEV_USER_EMAIL || "dev@standardnote.local";
//     const user = await prisma.user.upsert({
//       where: { email: DEV_USER_EMAIL },
//       update: {},
//       create: {
//         email: DEV_USER_EMAIL,
//         passwordHash: "dev-only",
//         name: "Dev User",
//       },
//       select: { id: true },
//     });

//     const std = await prisma.standardDoc.findFirst({
//       where: { docCode, isActive: true },
//       select: { id: true, docCode: true },
//     });

//     if (!std) {
//       await fs.unlink(file.path).catch(() => {});
//       return res
//         .status(400)
//         .json({ error: "유효하지 않은 docCode 입니다.", docCode });
//     }

//     const created = await prisma.upload.create({
//       data: {
//         userId: user.id,
//         originalName: file.originalname,
//         mime: file.mimetype,
//         size: file.size,
//         storageKeyOrig: file.path,
//         status: "UPLOADED",
//       },
//       select: { id: true },
//     });

//     processAnalysis(created.id, docCode).catch((e) =>
//       console.error("★❌ [ANALYSIS] processAnalysis 호출 실패:", e),
//     );

//     return res.json({
//       success: true,
//       uploadId: created.id,
//       docCode,
//       message: "파일 업로드가 완료되었습니다. 분석을 시작합니다.",
//     });
//   }),
// );

// // 5) 분석 결과 조회
// app.get(
//   "/api/result/:uploadId",
//   asyncHandler(async (req: Request, res: Response) => {
//     const { uploadId } = req.params;

//     const uploadRow = await prisma.upload.findUnique({
//       where: { id: uploadId },
//       select: {
//         id: true,
//         status: true,
//         originalName: true,
//         createdAt: true,
//         analysis: {
//           select: {
//             id: true,
//             docCode: true,
//             resultJson: true,
//             summaryJson: true,
//             createdAt: true,
//           },
//         },
//       },
//     });

//     if (!uploadRow)
//       return res.status(404).json({ error: "업로드를 찾을 수 없습니다." });

//     if (
//       uploadRow.status === "ANALYZING" ||
//       uploadRow.status === "MASKING" ||
//       uploadRow.status === "UPLOADED"
//     ) {
//       return res.json({
//         status: uploadRow.status,
//         message: "분석이 진행 중입니다...",
//       });
//     }

//     if (uploadRow.status === "FAILED") {
//       return res.json({
//         status: "FAILED",
//         message: "분석 중 오류가 발생했습니다.",
//       });
//     }

//     if (uploadRow.status === "DONE") {
//       return res.json({
//         status: "DONE",
//         uploadId: uploadRow.id,
//         fileName: uploadRow.originalName,
//         completedAt: uploadRow.analysis?.createdAt ?? null,
//         docCode: uploadRow.analysis?.docCode ?? null,
//         result: uploadRow.analysis?.resultJson ?? null,
//         summary: uploadRow.analysis?.summaryJson ?? null,
//       });
//     }

//     return res.json({
//       status: uploadRow.status,
//       message: "알 수 없는 상태입니다.",
//     });
//   }),
// );

// // 6) 체크리스트 조회
// app.get(
//   "/api/checklist/:docCode",
//   asyncHandler(async (req: Request, res: Response) => {
//     const { docCode } = req.params;

//     const doc = await prisma.standardDoc.findFirst({
//       where: { docCode, isActive: true },
//       select: {
//         docCode: true,
//         title: true,
//         checkItems: {
//           orderBy: { severity: "desc" },
//           select: {
//             id: true,
//             category: true,
//             title: true,
//             description: true,
//             severity: true,
//             rulesJson: true,
//             sources: {
//               select: { clauseRef: true, excerpt: true, sourceUrl: true },
//             },
//           },
//         },
//       },
//     });

//     if (!doc)
//       return res.status(404).json({ error: "기준 문서를 찾을 수 없습니다." });
//     return res.json(doc);
//   }),
// );

// // =========================
// // 5) 분석 처리 로직
// // =========================
// async function processAnalysis(uploadId: string, docCode: string) {
//   await prisma.upload.update({
//     where: { id: uploadId },
//     data: { status: "ANALYZING" },
//   });

//   try {
//     const up = await prisma.upload.findUnique({
//       where: { id: uploadId },
//       select: { storageKeyOrig: true, mime: true },
//     });
//     if (!up) throw new Error("Upload not found");

//     const extractedText = await extractText(up.storageKeyOrig, up.mime);
//     if (!extractedText || extractedText.trim().length === 0) {
//       throw new Error("텍스트 추출에 실패했습니다. 파일을 확인해주세요.");
//     }

//     const items = await prisma.checkItem.findMany({
//       where: { doc: { docCode, isActive: true } },
//       select: {
//         id: true,
//         category: true,
//         title: true,
//         description: true,
//         severity: true,
//         rulesJson: true,
//         sources: {
//           select: { clauseRef: true, excerpt: true, sourceUrl: true },
//         },
//       },
//     });

//     const result = matchChecklistWithRules(items, extractedText);
//     const summary = summarize(result);

//     await prisma.analysisResult.upsert({
//       where: { uploadId },
//       create: {
//         uploadId,
//         docCode,
//         resultJson: result as any,
//         summaryJson: summary as any,
//       },
//       update: {
//         docCode,
//         resultJson: result as any,
//         summaryJson: summary as any,
//       },
//     });

//     await prisma.upload.update({
//       where: { id: uploadId },
//       data: { status: "DONE" },
//     });
//   } catch (e: any) {
//     console.error("★❌ [ANALYSIS] 예외:", e?.message || e);
//     await prisma.upload.update({
//       where: { id: uploadId },
//       data: { status: "FAILED" },
//     });
//   }
// }

// // ✅ pdf-parse v2 적용본
// async function extractText(filePath: string, mime: string) {
//   if (mime === "application/pdf") {
//     const dataBuffer = await fs.readFile(filePath);

//     const parser = new PDFParse({ data: dataBuffer });
//     const result = await parser.getText();
//     await parser.destroy();

//     return result?.text || "";
//   }

//   if (mime === "image/jpeg" || mime === "image/jpg" || mime === "image/png") {
//     return "이미지 파일입니다. OCR 기능은 추후 구현 예정입니다.";
//   }

//   throw new Error("지원하지 않는 파일 형식입니다.");
// }

// function matchChecklistWithRules(items: any[], text: string) {
//   // ✅ 정규화된 텍스트로 비교 (공백/줄바꿈 때문에 includes가 실패하는 문제 해결)
//   const normalizedText = normalizeForMatch(text);

//   return items.map((it) => {
//     const rules = it.rulesJson || {};
//     const keywords: string[] = Array.isArray(rules.keywords)
//       ? rules.keywords
//       : [];

//     // ✅ 키워드도 동일 정규화
//     const found = keywords.filter((k) => {
//       const nk = normalizeForMatch(k);
//       if (!nk) return false;
//       return normalizedText.includes(nk);
//     });

//     let signal: "green" | "orange" | "white" = "white";
//     let message = "확인이 필요합니다.";

//     if (found.length > 0) {
//       const threshold = Math.min(2, keywords.length); // 2개 이상이면 green (키워드가 1개면 1개면 green)
//       signal = found.length >= threshold ? "green" : "orange";

//       message =
//         signal === "green"
//           ? `기준과 유사합니다. (발견: ${found.join(", ")})`
//           : `일부 확인됨. (발견: ${found.join(", ")})`;
//     } else {
//       signal = "white";
//       message =
//         (it.severity ?? 1) >= 3
//           ? "중요 항목이 누락되었을 수 있습니다."
//           : "확인이 필요합니다.";
//     }

//     return {
//       checkItemId: it.id,
//       category: it.category,
//       title: it.title,
//       description: it.description,
//       severity: it.severity,
//       signal,
//       message,
//       sources: it.sources,
//     };
//   });
// }

// function summarize(items: any[]) {
//   const summary = {
//     totalItems: items.length,
//     greenCount: items.filter((i) => i.signal === "green").length,
//     orangeCount: items.filter((i) => i.signal === "orange").length,
//     whiteCount: items.filter((i) => i.signal === "white").length,
//   };

//   return {
//     summary,
//     disclaimer:
//       "StandardNote는 법률 자문 서비스가 아닙니다. 본 결과는 공공 기준과의 비교를 통한 참고 정보이며, 최종 계약 체결의 책임은 사용자에게 있습니다.",
//   };
// }

// // =========================
// // 6) 에러 핸들러
// // =========================
// app.use((err: any, req: Request, res: Response, _next: NextFunction) => {
//   console.error("★❌ [HTTP ERROR] Unhandled error:", {
//     path: req.path,
//     method: req.method,
//     message: err?.message,
//     stack: err?.stack,
//   });
//   return res.status(500).json({
//     error: "서버 오류가 발생했습니다.",
//     detail: err?.message || String(err),
//   });
// });

// // =========================
// // 7) 서버 시작
// // =========================
// async function bootstrap() {
//   await ensureDirectories();

//   app.listen(PORT, async () => {
//     try {
//       const r = await prisma.$queryRawUnsafe<{ now: Date }[]>(
//         "select now() as now",
//       );
//       console.log("★✅ [BOOT] DB 연결 성공:", r?.[0]?.now ?? null);
//     } catch (e: any) {
//       console.error("★❌ [BOOT] DB 연결 실패:", e?.message || e);
//       console.error(
//         "★ [BOOT] DATABASE_URL / direct(5432) / sslmode=require 확인 필요",
//       );
//     }
//     console.log(
//       `★ [BOOT] StandardNote 백엔드 서버가 포트 ${PORT}에서 실행 중입니다.`,
//     );
//   });
// }

// bootstrap().catch((e) => {
//   console.error("★❌ [BOOT] bootstrap 실패:", e);
//   process.exit(1);
// });

// process.on("SIGINT", async () => {
//   await prisma.$disconnect().catch(() => {});
//   console.log("\n★ [BOOT] 서버가 종료되었습니다.");
//   process.exit(0);
// });

// server.ts (backend 루트)
// Prisma 기반 + 업로드/분석 MVP
// ★ 키워드 매칭 정규화(공백/줄바꿈/특수공백 제거) 반영 최종본
// ✅ LLM 게이팅(조건부 실행) + "항목별 스니펫"만 LLM에 전달
// ✅ llmJson / llmSummaryJson 저장·조회 반영본
// ✅ (추가) 분석 FAILED 원인 추적용 상세 로그 강화 버전
// ✅ (추가) PDF 파싱/LLM 호출 try/catch 로그 강화 + LLM 실패여도 분석은 DONE 유지

import "dotenv/config";
import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import multer from "multer";
import path from "path";
import fs from "fs/promises";
import crypto from "crypto";
import { prisma } from "./db";
import { shouldRunLLM } from "./utils/shouldRunLLM";
import { runLLMReview, type LLMTarget } from "./utils/runLLMReview";

// ✅ pdf-parse v2: 클래스(PDFParse)
const { PDFParse } = require("pdf-parse");

const app = express();
const PORT = Number(process.env.PORT) || 3001;
const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:3000";

// =========================
// ✅ (추가) 공용 로깅 유틸
// =========================
function safeJson(obj: any) {
  try {
    return JSON.stringify(obj);
  } catch {
    return "[unstringifiable]";
  }
}

function log(tag: string, data?: any) {
  const t = new Date().toISOString();
  if (data === undefined) console.log(`[${t}] ${tag}`);
  else console.log(`[${t}] ${tag} ${safeJson(data)}`);
}

function logError(tag: string, err: any, extra?: any) {
  const t = new Date().toISOString();
  const base = {
    name: err?.name,
    message: err?.message,
    code: err?.code,
    stack: err?.stack,
    prismaMeta: err?.meta,
  };
  console.error(`[${t}] ${tag}`, base, extra ?? "");
}

// =========================
// 0) 필수 ENV 체크
// =========================
if (!process.env.DATABASE_URL) {
  console.error(
    "★❌ [BOOT] DATABASE_URL이 설정되어 있지 않습니다. (.env 확인 필요)",
  );
  process.exit(1);
}

// =========================
// 1) 공통 미들웨어
// =========================
app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false,
  }),
);

app.use(
  cors({
    origin: FRONTEND_URL,
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

const uploadLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  message: "너무 많은 요청이 발생했습니다. 잠시 후 다시 시도해주세요.",
});

// =========================
// 2) 업로드 디렉토리 (backend 루트 기준 고정)
// =========================
const UPLOAD_BASE = path.join(__dirname, "uploads");
const TEMP_DIR = path.join(UPLOAD_BASE, "temp");
const MASKED_DIR = path.join(UPLOAD_BASE, "masked");

async function ensureDirectories() {
  await fs.mkdir(TEMP_DIR, { recursive: true });
  await fs.mkdir(MASKED_DIR, { recursive: true });
}

// =========================
// 2-1) contractType -> docCode 매핑 (서버 자동 추론)
// =========================
const CONTRACT_TO_DOCCODE: Record<string, string> = {
  wedding_venue: "FTC_10030",
  wedding_planner: "FTC_10082",
};

function resolveDocCode(body: any): { docCode?: string; reason?: string } {
  const rawDocCode = body?.docCode;
  if (typeof rawDocCode === "string" && rawDocCode.trim().length > 0) {
    return { docCode: rawDocCode.trim() };
  }

  const rawContractType = body?.contractType;
  if (
    typeof rawContractType === "string" &&
    rawContractType.trim().length > 0
  ) {
    const ct = rawContractType.trim();
    const mapped = CONTRACT_TO_DOCCODE[ct];

    if (!mapped && /^FTC_\d{4,6}$/i.test(ct)) return { docCode: ct };
    if (mapped) return { docCode: mapped };

    return { reason: `contractType(${ct})에 대한 docCode 매핑이 없습니다.` };
  }

  return { reason: "docCode 또는 contractType이 필요합니다." };
}

// =========================
// 2-2) multer 설정
// =========================
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, TEMP_DIR),
  filename: (_req, file, cb) => {
    const uniqueName = `${Date.now()}-${crypto
      .randomBytes(8)
      .toString("hex")}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  },
});

const fileFilter: multer.Options["fileFilter"] = (_req, file, cb) => {
  const allowedTypes = [
    "application/pdf",
    "image/jpeg",
    "image/png",
    "image/jpg",
  ];
  if (allowedTypes.includes(file.mimetype)) cb(null, true);
  else
    cb(new Error("지원하지 않는 파일 형식입니다. PDF, JPG, PNG만 가능합니다."));
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 10 * 1024 * 1024 },
});

// =========================
// 3) 유틸
// =========================
function getClientIp(req: Request) {
  const xf = req.headers["x-forwarded-for"];
  if (xf) return xf.toString().split(",")[0]?.trim() || null;
  return req.ip || (req.socket?.remoteAddress ?? null);
}

const asyncHandler =
  (fn: any) => (req: Request, res: Response, next: NextFunction) =>
    Promise.resolve(fn(req, res, next)).catch(next);

// =========================
// ✅ 3-1) 텍스트/키워드 매칭 정규화
// =========================
function normalizeForMatch(s: string) {
  return (s || "")
    .normalize("NFKC")
    .replace(/[\s\u00A0\u2000-\u200B\u202F\u205F\u3000]+/g, "")
    .replace(/[·•.,:;()［\[\]］{}<>「」『』"'`~!@#$%^&*_=+|\\/？?]/g, "");
}

// =========================
// 4) API 라우트
// =========================

// 0) 헬스체크 + DB 핑
app.get(
  "/api/health",
  asyncHandler(async (_req: Request, res: Response) => {
    const now = await prisma.$queryRawUnsafe<{ now: Date }[]>(
      "select now() as now",
    );
    return res.json({ ok: true, dbNow: now?.[0]?.now ?? null });
  }),
);

// 1) 고지문 조회
app.get(
  "/api/notice/current",
  asyncHandler(async (_req: Request, res: Response) => {
    const notice = await prisma.noticeVersion.findFirst({
      where: { isActive: true },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        version: true,
        content: true,
        isActive: true,
        createdAt: true,
      },
    });

    if (!notice)
      return res.status(404).json({ error: "활성화된 고지문이 없습니다." });
    return res.json(notice);
  }),
);

// 2) 동의 기록
app.post(
  "/api/consent",
  asyncHandler(async (req: Request, res: Response) => {
    const { noticeVersion } = (req.body || {}) as { noticeVersion?: string };
    const DEV_USER_EMAIL =
      process.env.DEV_USER_EMAIL || "dev@standardnote.local";

    if (!noticeVersion || typeof noticeVersion !== "string") {
      return res.status(400).json({
        error: "noticeVersion(문자열)이 제공되지 않았습니다.",
        receivedBody: req.body,
      });
    }

    const user = await prisma.user.upsert({
      where: { email: DEV_USER_EMAIL },
      update: {},
      create: {
        email: DEV_USER_EMAIL,
        passwordHash: "dev-only",
        name: "Dev User",
      },
      select: { id: true, email: true },
    });

    const notice = await prisma.noticeVersion.findFirst({
      where: { version: noticeVersion },
      select: { id: true, version: true, isActive: true },
    });

    if (!notice) {
      return res
        .status(400)
        .json({ error: "존재하지 않는 고지문 버전입니다.", noticeVersion });
    }

    const ipAddress = getClientIp(req);
    const userAgent = req.get("user-agent") || null;

    await prisma.consentLog.create({
      data: {
        userId: user.id,
        noticeVersionId: notice.id,
        ipAddress,
        userAgent,
      },
    });

    return res.json({ success: true, message: "동의가 기록되었습니다." });
  }),
);

// 3) 계약 유형 목록 조회
app.get("/api/contract-types", (_req: Request, res: Response) => {
  return res.json([
    {
      id: "wedding_venue",
      name: "예식장 이용 계약",
      description: "예식장(홀) 이용 및 연회 서비스 계약",
      enabled: true,
      standardDocCode: "FTC_10030",
    },
    {
      id: "wedding_planner",
      name: "결혼준비대행업 계약",
      description: "결혼준비 대행 서비스 계약",
      enabled: true,
      standardDocCode: "FTC_10082",
    },
  ]);
});

// 4) 파일 업로드 및 분석 시작
app.post(
  "/api/upload",
  uploadLimiter,
  upload.single("file"),
  asyncHandler(async (req: Request, res: Response) => {
    const file = (req as Request & { file?: Express.Multer.File }).file;

    if (!file) {
      return res.status(400).json({
        error: "파일이 업로드되지 않았습니다 (req.file is undefined).",
        hint: "프론트에서 FormData.append('file', file)로 보내는지 확인하세요.",
      });
    }

    const { docCode, reason } = resolveDocCode(req.body);
    if (!docCode) {
      await fs.unlink(file.path).catch(() => {});
      return res.status(400).json({
        error: "docCode(기준문서 코드)가 필요합니다.",
        detail: reason,
        receivedBody: req.body,
      });
    }

    log("★ [UPLOAD] received", {
      originalName: file.originalname,
      mime: file.mimetype,
      size: file.size,
      tempPath: file.path,
      docCode,
    });

    const DEV_USER_EMAIL =
      process.env.DEV_USER_EMAIL || "dev@standardnote.local";

    const user = await prisma.user.upsert({
      where: { email: DEV_USER_EMAIL },
      update: {},
      create: {
        email: DEV_USER_EMAIL,
        passwordHash: "dev-only",
        name: "Dev User",
      },
      select: { id: true },
    });

    const std = await prisma.standardDoc.findFirst({
      where: { docCode, isActive: true },
      select: { id: true, docCode: true },
    });

    if (!std) {
      await fs.unlink(file.path).catch(() => {});
      return res
        .status(400)
        .json({ error: "유효하지 않은 docCode 입니다.", docCode });
    }

    const created = await prisma.upload.create({
      data: {
        userId: user.id,
        originalName: file.originalname,
        mime: file.mimetype,
        size: file.size,
        storageKeyOrig: file.path,
        status: "UPLOADED",
      },
      select: { id: true },
    });

    log("★ [UPLOAD] created row", { uploadId: created.id, docCode });

    processAnalysis(created.id, docCode).catch((e) =>
      logError("★❌ [ANALYSIS] processAnalysis 호출 실패", e, {
        uploadId: created.id,
        docCode,
      }),
    );

    return res.json({
      success: true,
      uploadId: created.id,
      docCode,
      message: "파일 업로드가 완료되었습니다. 분석을 시작합니다.",
    });
  }),
);

// 5) 분석 결과 조회
app.get(
  "/api/result/:uploadId",
  asyncHandler(async (req: Request, res: Response) => {
    const { uploadId } = req.params;

    const uploadRow = await prisma.upload.findUnique({
      where: { id: uploadId },
      select: {
        id: true,
        status: true,
        originalName: true,
        createdAt: true,
        analysis: {
          select: {
            id: true,
            docCode: true,
            resultJson: true,
            summaryJson: true,
            llmJson: true,
            llmSummaryJson: true,
            createdAt: true,
          },
        },
      },
    });

    if (!uploadRow)
      return res.status(404).json({ error: "업로드를 찾을 수 없습니다." });

    if (
      ["ANALYZING", "MASKING", "UPLOADED"].includes(uploadRow.status as any)
    ) {
      return res.json({
        status: uploadRow.status,
        message: "분석이 진행 중입니다...",
      });
    }

    if (uploadRow.status === "FAILED") {
      return res.json({
        status: "FAILED",
        message: "분석 중 오류가 발생했습니다.",
        uploadId: uploadRow.id,
        fileName: uploadRow.originalName,
        createdAt: uploadRow.createdAt,
      });
    }

    if (uploadRow.status === "DONE") {
      return res.json({
        status: "DONE",
        uploadId: uploadRow.id,
        fileName: uploadRow.originalName,
        completedAt: uploadRow.analysis?.createdAt ?? null,
        docCode: uploadRow.analysis?.docCode ?? null,
        result: uploadRow.analysis?.resultJson ?? null,
        summary: uploadRow.analysis?.summaryJson ?? null,
        llm: uploadRow.analysis?.llmJson ?? null,
        llmSummary: uploadRow.analysis?.llmSummaryJson ?? null,
      });
    }

    return res.json({
      status: uploadRow.status,
      message: "알 수 없는 상태입니다.",
    });
  }),
);

// 6) 체크리스트 조회
app.get(
  "/api/checklist/:docCode",
  asyncHandler(async (req: Request, res: Response) => {
    const { docCode } = req.params;

    const doc = await prisma.standardDoc.findFirst({
      where: { docCode, isActive: true },
      select: {
        docCode: true,
        title: true,
        checkItems: {
          orderBy: { severity: "desc" },
          select: {
            id: true,
            category: true,
            title: true,
            description: true,
            severity: true,
            rulesJson: true,
            sources: {
              select: { clauseRef: true, excerpt: true, sourceUrl: true },
            },
          },
        },
      },
    });

    if (!doc)
      return res.status(404).json({ error: "기준 문서를 찾을 수 없습니다." });
    return res.json(doc);
  }),
);

// =========================
// 5) 분석 처리 로직 (로그 강화)
// =========================
async function processAnalysis(uploadId: string, docCode: string) {
  const ctx = { uploadId, docCode };
  log("★ [ANALYSIS] start", ctx);

  await prisma.upload.update({
    where: { id: uploadId },
    data: { status: "ANALYZING" },
  });
  log("★ [ANALYSIS] status => ANALYZING", ctx);

  try {
    // 1) 업로드 로우 확인
    log("★ [ANALYSIS] step1: load upload row", ctx);
    const up = await prisma.upload.findUnique({
      where: { id: uploadId },
      select: {
        storageKeyOrig: true,
        mime: true,
        originalName: true,
        size: true,
      },
    });
    if (!up) throw new Error("Upload not found");

    log("★ [ANALYSIS] upload loaded", {
      ...ctx,
      mime: up.mime,
      size: up.size,
      path: up.storageKeyOrig,
      originalName: up.originalName,
    });

    // 2) 파일 존재 여부 확인
    try {
      const st = await fs.stat(up.storageKeyOrig);
      log("★ [ANALYSIS] file stat ok", { ...ctx, bytes: st.size });
    } catch {
      throw new Error(
        `업로드 파일 경로에 접근할 수 없습니다: ${up.storageKeyOrig}`,
      );
    }

    // 3) 텍스트 추출
    log("★ [ANALYSIS] step2: extractText begin", ctx);
    const extractedText = await extractText(up.storageKeyOrig, up.mime, ctx);
    log("★ [ANALYSIS] extractText done", {
      ...ctx,
      textLen: extractedText?.length ?? 0,
      textPreview: (extractedText || "").slice(0, 200),
    });

    if (!extractedText || extractedText.trim().length === 0) {
      throw new Error("텍스트 추출에 실패했습니다. (추출 결과가 비어있음)");
    }

    // 4) 체크리스트 로딩
    log("★ [ANALYSIS] step3: load checkItems", ctx);
    const items = await prisma.checkItem.findMany({
      where: { doc: { docCode, isActive: true } },
      select: {
        id: true,
        category: true,
        title: true,
        description: true,
        severity: true,
        rulesJson: true,
        sources: {
          select: { clauseRef: true, excerpt: true, sourceUrl: true },
        },
      },
    });
    log("★ [ANALYSIS] checkItems loaded", { ...ctx, itemsCount: items.length });
    if (items.length === 0) {
      throw new Error(
        `체크리스트가 0개입니다. (docCode=${docCode}) seed/DB 확인 필요`,
      );
    }

    // 5) 규칙 매칭
    log("★ [ANALYSIS] step4: matchChecklistWithRules begin", ctx);
    const result = matchChecklistWithRules(items, extractedText);
    const counts = {
      green: result.filter((x: any) => x.signal === "green").length,
      orange: result.filter((x: any) => x.signal === "orange").length,
      white: result.filter((x: any) => x.signal === "white").length,
    };
    log("★ [ANALYSIS] matchChecklistWithRules done", { ...ctx, counts });

    // 6) 요약
    const summary = summarize(result);
    log("★ [ANALYSIS] summary done", { ...ctx, summary: summary.summary });

    // 7) 게이팅
    const gate = shouldRunLLM(result);
    log("★ [ANALYSIS] gate result", {
      ...ctx,
      gateRun: gate.run,
      targetsCount: gate.targets?.length ?? 0,
      LLM_ENABLED: process.env.LLM_ENABLED,
      OPENAI_MODEL: process.env.OPENAI_MODEL || "gpt-4o-mini",
    });

    // 8) LLM (조건부)
    let llmJson: any = null;
    let llmSummaryJson: any = null;

    if (process.env.LLM_ENABLED === "true" && gate.run) {
      log("★ [ANALYSIS] LLM enabled & gate.run=true", ctx);

      const targets: LLMTarget[] = (gate.targets || [])
        .map((t: any) => {
          const origin = items.find((x: any) => x.id === t.checkItemId);
          if (!origin) return null;

          return {
            checkItemId: origin.id,
            title: origin.title,
            description: origin.description,
            severity: origin.severity,
            signal: t.signal ?? "white",
            rulesJson: origin.rulesJson ?? {},
            sources: origin.sources ?? [],
          } satisfies LLMTarget;
        })
        .filter(Boolean) as LLMTarget[];

      log("★ [ANALYSIS] LLM targets prepared", {
        ...ctx,
        targetsCount: targets.length,
        targets: targets.map((t) => t.checkItemId),
      });

      try {
        llmJson = await runLLMReview({
          docCode,
          contractText: extractedText,
          targets,
        });
        llmSummaryJson = llmJson?.overall ?? null;
        log("★ [ANALYSIS] LLM done", {
          ...ctx,
          hasOverall: !!llmSummaryJson,
          data: llmSummaryJson,
        });
      } catch (e: any) {
        // ✅ LLM 실패여도 전체 분석은 DONE 유지 (원인 저장 + 로그)
        logError("★❌ [ANALYSIS] LLM 호출 실패", e, ctx);

        llmJson = {
          error: "LLM_FAILED",
          message: e?.message || String(e),
          code: e?.code,
        };
        llmSummaryJson = null;

        // ⚠️ 전체 분석까지 FAILED로 만들고 싶으면 아래를 켜세요.
        // throw e;
      }
    } else {
      log("★ [ANALYSIS] LLM skipped", {
        ...ctx,
        LLM_ENABLED: process.env.LLM_ENABLED,
        gateRun: gate.run,
      });
    }

    // 9) DB 업서트
    log("★ [ANALYSIS] step5: upsert analysisResult begin", ctx);
    await prisma.analysisResult.upsert({
      where: { uploadId },
      create: {
        uploadId,
        docCode,
        resultJson: result as any,
        summaryJson: summary as any,
        llmJson: llmJson as any,
        llmSummaryJson: llmSummaryJson as any,
      },
      update: {
        docCode,
        resultJson: result as any,
        summaryJson: summary as any,
        llmJson: llmJson as any,
        llmSummaryJson: llmSummaryJson as any,
      },
    });
    log("★ [ANALYSIS] upsert analysisResult done", ctx);

    // 10) DONE
    await prisma.upload.update({
      where: { id: uploadId },
      data: { status: "DONE" },
    });
    log("★ [ANALYSIS] status => DONE", ctx);
  } catch (e: any) {
    logError("★❌ [ANALYSIS] FAILED", e, ctx);

    await prisma.upload.update({
      where: { id: uploadId },
      data: { status: "FAILED" },
    });
    log("★ [ANALYSIS] status => FAILED", ctx);
  }
}

// ✅ pdf-parse v2 적용본 (+ 원인 로그 강화)
async function extractText(filePath: string, mime: string, ctx?: any) {
  if (mime === "application/pdf") {
    const dataBuffer = await fs.readFile(filePath);

    try {
      const parser = new PDFParse({ data: dataBuffer });
      const result = await parser.getText();
      await parser.destroy();

      return result?.text || "";
    } catch (e: any) {
      logError("★❌ [ANALYSIS] PDF parse failed", e, {
        ...ctx,
        filePath,
        mime,
      });
      throw new Error(
        `PDF 텍스트 추출(pdf-parse) 실패: ${e?.message || String(e)}`,
      );
    }
  }

  if (mime === "image/jpeg" || mime === "image/jpg" || mime === "image/png") {
    return "이미지 파일입니다. OCR 기능은 추후 구현 예정입니다.";
  }

  throw new Error(`지원하지 않는 파일 형식입니다. mime=${mime}`);
}

function matchChecklistWithRules(items: any[], text: string) {
  const normalizedText = normalizeForMatch(text);

  return items.map((it) => {
    const rules = it.rulesJson || {};
    const keywords: string[] = Array.isArray(rules.keywords)
      ? rules.keywords
      : [];

    const found = keywords.filter((k) => {
      const nk = normalizeForMatch(k);
      if (!nk) return false;
      return normalizedText.includes(nk);
    });

    let signal: "green" | "orange" | "white" = "white";
    let message = "확인이 필요합니다.";

    if (found.length > 0) {
      const threshold = Math.min(2, keywords.length);
      signal = found.length >= threshold ? "green" : "orange";
      message =
        signal === "green"
          ? `기준과 유사합니다. (발견: ${found.join(", ")})`
          : `일부 확인됨. (발견: ${found.join(", ")})`;
    } else {
      signal = "white";
      message =
        (it.severity ?? 1) >= 3
          ? "중요 항목이 누락되었을 수 있습니다."
          : "확인이 필요합니다.";
    }

    return {
      checkItemId: it.id,
      category: it.category,
      title: it.title,
      description: it.description,
      severity: it.severity,
      signal,
      message,
      sources: it.sources,
    };
  });
}

function summarize(items: any[]) {
  const summary = {
    totalItems: items.length,
    greenCount: items.filter((i) => i.signal === "green").length,
    orangeCount: items.filter((i) => i.signal === "orange").length,
    whiteCount: items.filter((i) => i.signal === "white").length,
  };

  return {
    summary,
    disclaimer:
      "StandardNote는 법률 자문 서비스가 아닙니다. 본 결과는 공공 기준과의 비교를 통한 참고 정보이며, 최종 계약 체결의 책임은 사용자에게 있습니다.",
  };
}

// =========================
// 6) 에러 핸들러
// =========================
app.use((err: any, req: Request, res: Response, _next: NextFunction) => {
  logError("★❌ [HTTP ERROR] Unhandled error", err, {
    path: req.path,
    method: req.method,
  });
  return res.status(500).json({
    error: "서버 오류가 발생했습니다.",
    detail: err?.message || String(err),
  });
});

// =========================
// 7) 서버 시작
// =========================
async function bootstrap() {
  await ensureDirectories();

  app.listen(PORT, async () => {
    try {
      const r = await prisma.$queryRawUnsafe<{ now: Date }[]>(
        "select now() as now",
      );
      console.log("★✅ [BOOT] DB 연결 성공:", r?.[0]?.now ?? null);
    } catch (e: any) {
      console.error("★❌ [BOOT] DB 연결 실패:", e?.message || e);
      console.error(
        "★ [BOOT] DATABASE_URL / direct(5432) / sslmode=require 확인 필요",
      );
    }
    console.log(
      `★ [BOOT] StandardNote 백엔드 서버가 포트 ${PORT}에서 실행 중입니다.`,
    );
  });
}

bootstrap().catch((e) => {
  console.error("★❌ [BOOT] bootstrap 실패:", e);
  process.exit(1);
});

process.on("SIGINT", async () => {
  await prisma.$disconnect().catch(() => {});
  console.log("\n★ [BOOT] 서버가 종료되었습니다.");
  process.exit(0);
});
