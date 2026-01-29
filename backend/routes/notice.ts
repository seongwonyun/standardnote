import { Router } from "express";
import { prisma } from "../db"; // 경로는 프로젝트에 맞게
// 예: "../../db"를 쓰고 있다면 그대로 유지하세요.

export const noticeRouter = Router();

noticeRouter.get("/current", async (_req, res) => {
  try {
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

    if (!notice) {
      return res.status(404).json({ error: "활성화된 고지문이 없습니다." });
    }

    return res.json(notice);
  } catch (e: any) {
    console.error("notice/current error:", e);
    return res.status(500).json({
      error: "서버 오류가 발생했습니다.",
      detail: e?.message,
    });
  }
});
