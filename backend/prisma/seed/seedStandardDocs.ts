import { prisma } from "../../db";
import { sha256 } from "../../utils/hash";

async function main() {
  // Minimal placeholder text. Replace rawText with official normalized text when you have it.
  const docs = [
    {
      docCode: "FTC_10030",
      title: "예식장이용 표준약관",
      authority: "공정거래위원회",
      docNo: "10030",
      version: "v1.0",
      publishedAt: new Date("2020-01-01"),
      sourceUrl: "",
      rawText:
        "예식장이용 표준약관(제10030호) 기준 텍스트를 여기에 저장하세요.",
    },
    {
      docCode: "FTC_10082",
      title: "결혼준비대행업 표준계약서",
      authority: "공정거래위원회",
      docNo: "10082",
      version: "v1.0",
      publishedAt: new Date("2024-01-01"),
      sourceUrl: "",
      rawText:
        "결혼준비대행업 표준계약서(제10082호) 기준 텍스트를 여기에 저장하세요.",
    },
  ] as const;

  for (const d of docs) {
    await prisma.standardDoc
      .upsert({
        where: { id: "__never__" }, // force create by unique alternative
        create: {
          docCode: d.docCode,
          title: d.title,
          authority: d.authority,
          docNo: d.docNo,
          version: d.version,
          publishedAt: d.publishedAt,
          sourceUrl: d.sourceUrl,
          rawText: d.rawText,
          hash: sha256(d.rawText),
          isActive: true,
        },
        update: {},
      })
      .catch(async () => {
        // fallback: find by docCode + active
        const existing = await prisma.standardDoc.findFirst({
          where: { docCode: d.docCode, isActive: true },
        });
        if (!existing) {
          await prisma.standardDoc.create({
            data: {
              docCode: d.docCode,
              title: d.title,
              authority: d.authority,
              docNo: d.docNo,
              version: d.version,
              publishedAt: d.publishedAt,
              sourceUrl: d.sourceUrl,
              rawText: d.rawText,
              hash: sha256(d.rawText),
              isActive: true,
            },
          });
        }
      });
  }

  // Notice seed
  const anyNotice = await prisma.noticeVersion.findFirst({
    where: { isActive: true },
  });
  if (!anyNotice) {
    await prisma.noticeVersion.create({
      data: {
        version: "v1.0",
        content:
          "본 서비스는 법률 자문이 아닌 참고용 가이드입니다. 표준약관/표준계약서 대비 누락/모호/주의 신호를 제공합니다.",
        isActive: true,
      },
    });
  }
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
