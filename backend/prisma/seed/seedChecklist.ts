// import { prisma } from "../../db";

// async function main() {
//   const doc10030 = await prisma.standardDoc.findFirst({
//     where: { docCode: "FTC_10030", isActive: true },
//   });
//   const doc10082 = await prisma.standardDoc.findFirst({
//     where: { docCode: "FTC_10082", isActive: true },
//   });

//   if (!doc10030 || !doc10082) throw new Error("Standard docs not seeded yet.");

//   // Minimal demo checklist; expand in production.
//   const items10030 = [
//     {
//       category: "기본정보",
//       title: "계약 당사자 정보",
//       description: "사업자/이용자 명칭 및 연락처가 명시되어 있는지 확인",
//       severity: 2,
//       rulesJson: {
//         keywords: ["사업자", "이용자", "연락처", "주소"],
//         needDetail: true,
//         detailHints: ["상호", "대표자", "전화", "주소"],
//       },
//       sources: [
//         {
//           clauseRef: "제1조",
//           excerpt: "계약 당사자 및 기본사항",
//           sourceUrl: "",
//         },
//       ],
//     },
//     {
//       category: "금액정보",
//       title: "총 이용금액/식대",
//       description: "총 금액 및 포함 내역이 명확한지 확인",
//       severity: 3,
//       rulesJson: {
//         keywords: ["총액", "총 금액", "식대", "대금"],
//         needDetail: true,
//         detailHints: ["원", "부가세", "포함", "별도"],
//       },
//       sources: [
//         { clauseRef: "제2조", excerpt: "이용 금액 및 구성", sourceUrl: "" },
//       ],
//     },
//     {
//       category: "취소/환불",
//       title: "해제/위약금 기준",
//       description: "취소 시 위약금 산정 기준과 기한이 명시되어 있는지 확인",
//       severity: 4,
//       rulesJson: {
//         keywords: ["해제", "취소", "위약금", "환불"],
//         needDetail: true,
//         detailHints: ["일 전", "기준", "퍼센트", "%", "산정"],
//       },
//       sources: [
//         { clauseRef: "제3조", excerpt: "계약 해제 및 위약금", sourceUrl: "" },
//       ],
//     },
//   ] as const;

//   const items10082 = [
//     {
//       category: "서비스범위",
//       title: "대행 서비스 범위",
//       description: "제공/미제공 범위와 대행 내용이 구체적인지 확인",
//       severity: 3,
//       rulesJson: {
//         keywords: ["대행", "서비스", "제공", "범위"],
//         needDetail: true,
//         detailHints: ["포함", "불포함", "일정", "항목"],
//       },
//       sources: [
//         { clauseRef: "제1조", excerpt: "서비스 범위 및 내용", sourceUrl: "" },
//       ],
//     },
//     {
//       category: "수수료/정산",
//       title: "수수료 및 추가비용",
//       description: "수수료/추가비용 발생 조건이 명확한지 확인",
//       severity: 4,
//       rulesJson: {
//         keywords: ["수수료", "추가비용", "추가 비용", "정산"],
//         needDetail: true,
//         detailHints: ["사전", "동의", "원", "기준"],
//       },
//       sources: [
//         { clauseRef: "제2조", excerpt: "수수료 및 비용", sourceUrl: "" },
//       ],
//     },
//   ] as const;

//   async function upsertItems(docId: string, items: any[]) {
//     for (const it of items) {
//       const created = await prisma.checkItem.create({
//         data: {
//           docId,
//           category: it.category,
//           title: it.title,
//           description: it.description,
//           severity: it.severity,
//           rulesJson: it.rulesJson,
//           sources: {
//             create: it.sources.map((s: any) => ({
//               clauseRef: s.clauseRef,
//               excerpt: s.excerpt,
//               sourceUrl: s.sourceUrl,
//             })),
//           },
//         },
//       });
//       void created;
//     }
//   }

//   // Avoid duplicates by clearing demo items (dev convenience)
//   await prisma.checkItemSource.deleteMany({});
//   await prisma.checkItem.deleteMany({});

//   await upsertItems(doc10030.id, items10030 as any);
//   await upsertItems(doc10082.id, items10082 as any);
// }

// main()
//   .then(() => prisma.$disconnect())
//   .catch(async (e) => {
//     console.error(e);
//     await prisma.$disconnect();
//     process.exit(1);
//   });

import { prisma } from "../../db";

async function main() {
  const doc10030 = await prisma.standardDoc.findFirst({
    where: { docCode: "FTC_10030", isActive: true },
  });
  const doc10082 = await prisma.standardDoc.findFirst({
    where: { docCode: "FTC_10082", isActive: true },
  });

  if (!doc10030 || !doc10082) throw new Error("Standard docs not seeded yet.");

  // =========================
  // FTC_10030 (예식장이용 표준약관, 2020.9.18 개정)
  // =========================
  const items10030 = [
    // ---- 제2조(약관 명시/설명 및 계약서 교부) ----
    {
      category: "기본정보",
      title: "약관/이용요금 게시 및 사전 설명",
      description:
        "사업자가 약관과 이용요금(내역별 금액)을 게시하고 계약 체결 전에 약관 내용을 설명했는지 확인",
      severity: 3,
      rulesJson: {
        keywords: ["약관", "이용요금", "내역별", "게시", "설명"],
        needDetail: false,
        detailHints: [],
      },
      sources: [
        {
          clauseRef: "제2조①",
          excerpt:
            "약관 및 이용요금(내역별 금액) 게시 + 계약 전 약관 내용 설명",
          sourceUrl: "",
        },
      ],
    },
    {
      category: "기본정보",
      title: "계약서 2통 작성 및 1통 교부",
      description:
        "계약서 2통을 마련하여 기명날인/서명 후 1통을 이용자에게 교부하는지 확인",
      severity: 2,
      rulesJson: {
        keywords: ["계약서", "2통", "기명날인", "서명", "교부"],
        needDetail: false,
        detailHints: [],
      },
      sources: [
        {
          clauseRef: "제2조②",
          excerpt: "계약서 2통 마련, 서명/날인 후 1통 교부",
          sourceUrl: "",
        },
      ],
    },
    {
      category: "기본정보",
      title: "사업자 정보(상호/주소/전화/담당자)",
      description:
        "계약서에 사업자 상호/주소/전화번호/담당자 이름이 명시되어 있는지 확인",
      severity: 4,
      rulesJson: {
        keywords: ["상호", "주소", "전화번호", "담당자", "사업자"],
        needDetail: true,
        detailHints: ["상호", "주소", "전화", "담당자"],
      },
      sources: [
        {
          clauseRef: "제2조②1",
          excerpt: "상호/주소/전화/담당자",
          sourceUrl: "",
        },
      ],
    },
    {
      category: "기본정보",
      title: "이용일시 및 이용시간",
      description:
        "예식(이용) 일시와 이용시간이 구체적으로 기재되어 있는지 확인",
      severity: 4,
      rulesJson: {
        keywords: ["이용일시", "이용시간", "예식", "시간"],
        needDetail: true,
        detailHints: ["년", "월", "일", "시", "분", "오전", "오후"],
      },
      sources: [
        { clauseRef: "제2조②2", excerpt: "이용일시/이용시간", sourceUrl: "" },
      ],
    },
    {
      category: "기본정보",
      title: "이용호실(홀) 명시",
      description: "이용호실(홀/연회장 등)이 명확히 기재되어 있는지 확인",
      severity: 3,
      rulesJson: {
        keywords: ["이용호실", "홀", "연회장", "호실"],
        needDetail: true,
        detailHints: ["홀", "호실", "룸", "층", "연회장"],
      },
      sources: [{ clauseRef: "제2조②3", excerpt: "이용호실", sourceUrl: "" }],
    },
    {
      category: "금액정보",
      title: "예식비용 내역별 기재(패키지 총액만 기재 위험)",
      description:
        "예식장/부대시설/부대서비스/부대물품 등 내역별로 이용요금이 기재되어 있는지 확인",
      severity: 4,
      rulesJson: {
        keywords: [
          "예식비용",
          "예식장",
          "부대시설",
          "부대서비스",
          "부대물품",
          "이용요금",
        ],
        needDetail: true,
        detailHints: ["내역", "원", "부가세", "포함", "별도"],
      },
      sources: [
        {
          clauseRef: "제2조②4",
          excerpt: "예식비용은 내역별 이용요금 기재",
          sourceUrl: "",
        },
      ],
    },
    {
      category: "금액정보",
      title: "계약금 금액 기재",
      description: "계약금 금액이 명시되어 있는지 확인",
      severity: 3,
      rulesJson: {
        keywords: ["계약금", "예약금", "선금"],
        needDetail: true,
        detailHints: ["원", "금액"],
      },
      sources: [{ clauseRef: "제2조②5", excerpt: "계약금", sourceUrl: "" }],
    },
    {
      category: "기본정보",
      title: "기타 예식에 필요한 사항(특약/주의사항 등)",
      description:
        "기타 예식에 관하여 필요한 사항(특약, 제한사항, 추가조건 등)이 계약서에 반영되어 있는지 확인",
      severity: 2,
      rulesJson: {
        keywords: ["특약", "주의", "제한", "기타", "필요한"],
        needDetail: false,
        detailHints: [],
      },
      sources: [
        {
          clauseRef: "제2조②6",
          excerpt: "기타 예식에 관하여 필요한 사항",
          sourceUrl: "",
        },
      ],
    },
    {
      category: "기본정보",
      title: "이용자 요구 시 약관 교부(또는 계약서에 약관 포함)",
      description:
        "이용자가 요구하면 약관을 교부하거나, 계약서에 약관이 기재되어 있는지 확인",
      severity: 2,
      rulesJson: {
        keywords: ["약관", "교부", "요구", "계약서", "기재"],
        needDetail: false,
        detailHints: [],
      },
      sources: [
        {
          clauseRef: "제2조③",
          excerpt: "요구 시 약관 교부(예외: 계약서에 약관 기재)",
          sourceUrl: "",
        },
      ],
    },

    // ---- 제3조(계약금/잔금) ----
    {
      category: "금액정보",
      title: "계약금 10% 이하",
      description: "계약금이 예식비용의 10% 이하인지 확인",
      severity: 4,
      rulesJson: {
        keywords: ["계약금", "예식비용", "10", "10%"],
        needDetail: true,
        detailHints: ["10", "%", "퍼센트", "이하"],
      },
      sources: [
        {
          clauseRef: "제3조①",
          excerpt: "계약금은 예식비용의 10% 이하",
          sourceUrl: "",
        },
      ],
    },
    {
      category: "금액정보",
      title: "잔금 지급 시점(예식 종료 즉시) 및 공제",
      description:
        "예식 종료 즉시 잔금을 지급하는지, 손해배상 발생 시 공제 가능 규정이 있는지 확인",
      severity: 3,
      rulesJson: {
        keywords: ["잔금", "예식", "종료", "즉시", "공제", "손해배상"],
        needDetail: true,
        detailHints: ["종료", "즉시", "공제"],
      },
      sources: [
        {
          clauseRef: "제3조②",
          excerpt: "예식 종료 즉시 잔금 지급(손해배상 공제 가능)",
          sourceUrl: "",
        },
      ],
    },

    // ---- 제4조(사업자 의무) ----
    {
      category: "서비스범위",
      title: "시설/부대시설 쾌적 유지 + 계약 서비스 사전 준비",
      description:
        "예식장 및 부대시설을 쾌적하게 유지하고 계약된 부대서비스/물품을 사전 준비하는지 확인",
      severity: 3,
      rulesJson: {
        keywords: [
          "쾌적",
          "유지",
          "부대시설",
          "부대서비스",
          "부대물품",
          "사전",
          "준비",
        ],
        needDetail: true,
        detailHints: ["사전", "준비", "제공", "점검"],
      },
      sources: [
        {
          clauseRef: "제4조①",
          excerpt: "쾌적 유지 + 계약 서비스/물품 사전 준비",
          sourceUrl: "",
        },
      ],
    },
    {
      category: "서비스범위",
      title: "계약비용 외 금품 요구 금지(팁/봉사료/사례비 등)",
      description:
        "계약서에 없는 별도 금품 요구(팁/봉사료/사례비 등)가 금지되는지 확인",
      severity: 4,
      rulesJson: {
        keywords: ["금품", "요구", "팁", "봉사료", "사례", "추가요금"],
        needDetail: false,
        detailHints: [],
      },
      sources: [
        {
          clauseRef: "제4조②",
          excerpt: "계약비용 이외 금품 요구 금지",
          sourceUrl: "",
        },
      ],
    },
    {
      category: "서비스범위",
      title: "부대서비스/물품 이용 강제 금지(식당/드레스/촬영 등)",
      description:
        "식당/정장/드레스/메이크업/촬영 등 이용을 계약 조건으로 강제하지 않는지 확인",
      severity: 4,
      rulesJson: {
        keywords: [
          "조건",
          "강제",
          "할 수 없습니다",
          "식당",
          "드레스",
          "촬영",
          "비디오",
        ],
        needDetail: true,
        detailHints: [
          "식당",
          "신랑정장",
          "신부드레스",
          "신부화장",
          "사진",
          "비디오",
        ],
      },
      sources: [
        {
          clauseRef: "제4조③",
          excerpt: "부대서비스/물품 이용을 조건으로 할 수 없음",
          sourceUrl: "",
        },
      ],
    },

    // ---- 제5조(이용자 의무) ----
    {
      category: "운영규정",
      title: "시설관리/질서유지 운영규정 준수",
      description: "이용자가 운영규정을 준수하고 예식 진행에 협력하는지 확인",
      severity: 2,
      rulesJson: {
        keywords: ["운영규정", "시설관리", "질서유지", "준수", "협력"],
        needDetail: false,
        detailHints: [],
      },
      sources: [
        {
          clauseRef: "제5조",
          excerpt: "운영규정 준수 및 협력 의무",
          sourceUrl: "",
        },
      ],
    },

    // ---- 제6조(계약 해제/손해배상) ----
    {
      category: "취소/환불",
      title: "해제 통지(예식일 전 통지로 해제 가능)",
      description:
        "예식일 전 통지로 계약 해제가 가능한지, 통지 방법/기한이 명확한지 확인",
      severity: 3,
      rulesJson: {
        keywords: ["예식일", "전", "통지", "해제", "취소"],
        needDetail: true,
        detailHints: ["일 전", "기한", "서면", "통보", "연락"],
      },
      sources: [
        {
          clauseRef: "제6조①",
          excerpt: "예식일 전 통지로 계약 해제 가능",
          sourceUrl: "",
        },
      ],
    },
    {
      category: "취소/환불",
      title: "해제 시 손해배상 기준(소비자분쟁해결기준 준용)",
      description:
        "사업자/이용자 귀책에 따른 손해배상(위약금) 기준이 소비자분쟁해결기준을 따르는지 확인",
      severity: 4,
      rulesJson: {
        keywords: [
          "손해배상",
          "위약금",
          "소비자분쟁해결기준",
          "공정거래위원회",
        ],
        needDetail: true,
        detailHints: ["기준", "산정", "%", "퍼센트"],
      },
      sources: [
        {
          clauseRef: "제6조②~③",
          excerpt: "손해배상은 소비자분쟁해결기준에 따름",
          sourceUrl: "",
        },
      ],
    },

    // ---- 제7조(부대서비스/물품 이용불가 배액배상) ----
    {
      category: "손해배상",
      title: "부대서비스/물품 이용불가 시 배액배상",
      description:
        "고의/과실로 부대서비스 또는 부대물품을 이용하지 못한 경우 이용요금 배액 배상 규정 확인",
      severity: 3,
      rulesJson: {
        keywords: ["부대서비스", "부대물품", "이용하지 못", "배액", "손해배상"],
        needDetail: true,
        detailHints: ["배액", "2배", "이용요금"],
      },
      sources: [
        {
          clauseRef: "제7조",
          excerpt: "부대서비스/물품 이용불가 시 이용요금 배액 배상",
          sourceUrl: "",
        },
      ],
    },

    // ---- 제8조(기념사진 손해배상) ----
    {
      category: "손해배상",
      title: "기념사진 멸실/훼손 시 배상(재촬영/배액/3배 등)",
      description:
        "기념사진 멸실/훼손 시 재촬영 또는 요금 배액/3배 등 배상 기준이 있는지 확인",
      severity: 3,
      rulesJson: {
        keywords: ["기념사진", "멸실", "훼손", "재촬영", "손해배상"],
        needDetail: true,
        detailHints: ["재촬영", "배액", "3배", "예식비용", "한도"],
      },
      sources: [
        { clauseRef: "제8조", excerpt: "기념사진 손해배상", sourceUrl: "" },
      ],
    },

    // ---- 제9~11조(책임) ----
    {
      category: "책임",
      title: "부대시설 업체 과실에 대한 책임(사전 고지 예외)",
      description:
        "부대시설 사업자가 별도여도 사업자에게 청구 가능한지, 사전 고지로 책임 제한하는 예외가 있는지 확인",
      severity: 2,
      rulesJson: {
        keywords: ["부대시설", "추천", "소개", "책임", "청구", "사전", "고지"],
        needDetail: true,
        detailHints: ["책임", "지지", "않", "미리", "분명히"],
      },
      sources: [
        {
          clauseRef: "제9조",
          excerpt: "부대시설 과실 손해에 대한 책임(예외: 사전 고지)",
          sourceUrl: "",
        },
      ],
    },
    {
      category: "책임",
      title: "사고 발생 시 책임(시설 하자/종업원 과실 등)",
      description:
        "시설 하자 또는 종업원 과실 등으로 사고 발생 시 손해배상 책임 규정이 있는지 확인",
      severity: 3,
      rulesJson: {
        keywords: ["사고", "시설", "하자", "종업원", "과실", "손해배상"],
        needDetail: false,
        detailHints: [],
      },
      sources: [
        { clauseRef: "제10조", excerpt: "사고로 인한 책임", sourceUrl: "" },
      ],
    },
    {
      category: "책임",
      title: "휴대물 보관 책임 + '책임없음 게시'로 면책 불가",
      description:
        "보관을 맡긴 휴대물 멸실/도난 책임 및 책임없음 게시만으로 면책 불가 여부 확인",
      severity: 3,
      rulesJson: {
        keywords: [
          "휴대물",
          "보관",
          "도난",
          "멸실",
          "책임없음",
          "게시",
          "면책",
        ],
        needDetail: true,
        detailHints: ["보관", "맡긴", "반환", "면책"],
      },
      sources: [
        {
          clauseRef: "제11조",
          excerpt: "휴대물 책임 및 게시로 면책 불가(고가물 예외 포함)",
          sourceUrl: "",
        },
      ],
    },

    // ---- 제12조(불가항력) ----
    {
      category: "면책",
      title: "불가항력(천재지변 등) 시 책임 및 계약금 반환",
      description:
        "천재지변 등 불가항력으로 이행 불가 시 책임 범위와 계약금 반환 규정 확인",
      severity: 3,
      rulesJson: {
        keywords: ["천재지변", "불가항력", "계약금", "반환", "책임"],
        needDetail: true,
        detailHints: ["반환", "환급", "청구"],
      },
      sources: [
        {
          clauseRef: "제12조",
          excerpt: "불가항력 시 책임 없음 + 계약금 반환",
          sourceUrl: "",
        },
      ],
    },

    // ---- 제13조(감염병 특칙) ----
    {
      category: "감염병특칙",
      title: "감염병 사유 계약변경(위약금/변경수수료 없이)",
      description:
        "1급감염병 등 사유 발생 시 계약변경을 위약금/변경수수료 없이 처리하는지 확인",
      severity: 4,
      rulesJson: {
        keywords: [
          "감염병",
          "계약변경",
          "위약금",
          "변경수수료",
          "수수료",
          "행정명령",
        ],
        needDetail: true,
        detailHints: [
          "특별재난지역",
          "집합제한",
          "폐쇄",
          "운영중단",
          "거리두기",
        ],
      },
      sources: [
        {
          clauseRef: "제13조①",
          excerpt: "감염병 관련 사유 시 계약변경(수수료/위약금 없이)",
          sourceUrl: "",
        },
      ],
    },
    {
      category: "감염병특칙",
      title: "감염병 사유 해제 시 위약금 감경/면책(40%/20%)",
      description:
        "감염병 사유 해제 시 계약금 환급 및 위약금 면책/40%/20% 감경 규정 확인",
      severity: 4,
      rulesJson: {
        keywords: [
          "감염병",
          "해제",
          "계약금",
          "환급",
          "면책",
          "40",
          "20",
          "감경",
        ],
        needDetail: true,
        detailHints: ["40", "20", "%", "퍼센트", "환급", "위약금"],
      },
      sources: [
        {
          clauseRef: "제13조③",
          excerpt: "감염병 해제 시 면책/40%/20% 감경",
          sourceUrl: "",
        },
      ],
    },

    // ---- 제14~15조(관할/기타) ----
    {
      category: "분쟁/기타",
      title: "재판관할(민사소송법상 관할법원)",
      description: "분쟁 발생 시 관할법원이 민사소송법상 관할법원인지 확인",
      severity: 1,
      rulesJson: {
        keywords: ["재판관할", "관할법원", "민사소송법"],
        needDetail: false,
        detailHints: [],
      },
      sources: [{ clauseRef: "제14조", excerpt: "재판관할", sourceUrl: "" }],
    },
    {
      category: "분쟁/기타",
      title: "미규정 사항 처리(합의/관계법령/일반관례)",
      description:
        "약관 미규정 사항 또는 해석 다툼 시 합의, 불성립 시 관계법령/일반관례에 따르는지 확인",
      severity: 1,
      rulesJson: {
        keywords: ["합의", "관계법령", "민법", "상법", "일반관례"],
        needDetail: false,
        detailHints: [],
      },
      sources: [
        {
          clauseRef: "제15조",
          excerpt: "기타사항(합의/관계법령/일반관례)",
          sourceUrl: "",
        },
      ],
    },
  ] as const;

  // =========================
  // FTC_10082 (결혼준비대행업 표준계약서/약관, 2025.3.26 제정)
  // =========================
  const items10082 = [
    // ---- 제3조(설명/교부/계약서 기재사항) 중심 ----
    {
      category: "기본정보",
      title: "계약 주요내용 충분한 설명",
      description:
        "대행업자가 계약 체결 상담 시 계약의 주요 내용을 충분히 설명했는지 확인",
      severity: 3,
      rulesJson: {
        keywords: ["충분히", "설명", "계약", "주요", "상담"],
        needDetail: false,
        detailHints: [],
      },
      sources: [
        {
          clauseRef: "제3조①",
          excerpt: "계약 체결 상담 시 주요 내용 충분히 설명",
          sourceUrl: "",
        },
      ],
    },
    {
      category: "기본정보",
      title: "계약서/약관 교부 및 확인 동의",
      description:
        "계약서 및 약관을 교부받고 확인/동의 절차가 있는지 확인(동의 체크/서명 등)",
      severity: 3,
      rulesJson: {
        keywords: ["약관", "설명받", "동의", "계약", "서명"],
        needDetail: false,
        detailHints: [],
      },
      sources: [
        {
          clauseRef: "제3조",
          excerpt: "계약서와 약관의 설명 및 교부 등",
          sourceUrl: "",
        },
      ],
    },
    {
      category: "기본정보",
      title: "대행업자 정보(상호/대표/연락처/사업자등록 등)",
      description:
        "계약서에 대행업자 상호/대표자/연락처/사업자등록번호/주소 등이 명시되어 있는지 확인",
      severity: 4,
      rulesJson: {
        keywords: ["회사명", "대표자", "사업자등록", "주소", "TEL", "연락처"],
        needDetail: true,
        detailHints: ["회사명", "대표자", "사업자등록번호", "주소", "TEL"],
      },
      sources: [
        {
          clauseRef: "제3조②",
          excerpt: "계약서 기재사항(대행업자 정보 포함)",
          sourceUrl: "",
        },
      ],
    },
    {
      category: "기본정보",
      title: "예식/촬영 등 주요 일정(일시/장소) 기재",
      description:
        "예식일자/장소, 촬영일자/장소 등 주요 일정이 계약서에 구체적으로 기재되어 있는지 확인",
      severity: 4,
      rulesJson: {
        keywords: ["예식", "일자", "장소", "촬영", "요일", ":"],
        needDetail: true,
        detailHints: ["년", "월", "일", "시", "분", "장소"],
      },
      sources: [
        {
          clauseRef: "제3조②",
          excerpt: "계약서 기재사항(주요 일정/장소 등)",
          sourceUrl: "",
        },
      ],
    },
    {
      category: "서비스범위",
      title: "대행서비스 범위(기본서비스/추가서비스) 구분",
      description:
        "기본서비스와 추가서비스(옵션)가 구분되어 있고, 제공 범위가 명확한지 확인",
      severity: 4,
      rulesJson: {
        keywords: ["기본서비스", "추가서비스", "옵션", "구분", "범위"],
        needDetail: true,
        detailHints: ["포함", "불포함", "별도", "옵션", "추가"],
      },
      sources: [
        {
          clauseRef: "제2조",
          excerpt: "용어 정의(기본서비스/추가서비스 등)",
          sourceUrl: "",
        },
      ],
    },
    {
      category: "서비스범위",
      title: "패키지 세부항목/구성/업체명 명시",
      description:
        "스튜디오/본식촬영/드레스/메이크업 등 세부항목별 업체명과 구성이 구체적으로 기재되어 있는지 확인",
      severity: 4,
      rulesJson: {
        keywords: [
          "세부항목",
          "업체명",
          "구성",
          "스튜디오",
          "드레스",
          "메이크업",
          "촬영",
        ],
        needDetail: true,
        detailHints: ["업체명", "구성", "데이터", "액자", "권", "P", "회"],
      },
      sources: [
        { clauseRef: "제5조", excerpt: "대행서비스의 범위", sourceUrl: "" },
      ],
    },
    {
      category: "금액정보",
      title: "총 대행요금 및 항목별 금액(선택 품목 가격 특정 기재)",
      description:
        "총 대행요금이 명시되고, 선택 품목(옵션)별 가격을 특정하여 기재했는지 확인",
      severity: 4,
      rulesJson: {
        keywords: ["총", "대행요금", "금액", "선택", "가격", "특정"],
        needDetail: true,
        detailHints: ["원", "만원", "부가세", "포함", "별도"],
      },
      sources: [
        {
          clauseRef: "제3조②",
          excerpt: "계약서 기재사항(요금/항목 등)",
          sourceUrl: "",
        },
      ],
    },
    {
      category: "금액정보",
      title: "계약금/중도금/잔금 지급 스케줄",
      description:
        "대행요금을 계약금/중도금/잔금으로 나누는 경우 지급 시기/조건이 명확한지 확인",
      severity: 4,
      rulesJson: {
        keywords: ["계약금", "중도금", "잔금", "지급", "일정"],
        needDetail: true,
        detailHints: ["지급일", "까지", "이내", "예식", "촬영", "진행"],
      },
      sources: [
        {
          clauseRef: "제6조①",
          excerpt: "대행요금(계약금/중도금/잔금)",
          sourceUrl: "",
        },
      ],
    },
    {
      category: "금액정보",
      title: "계약금 10% 이내",
      description:
        "대행업자가 계약 체결 시 총 대행요금의 10% 이내로 계약금을 받는지 확인",
      severity: 4,
      rulesJson: {
        keywords: ["계약금", "총", "대행요금", "10", "10%"],
        needDetail: true,
        detailHints: ["10", "%", "퍼센트", "이내"],
      },
      sources: [
        {
          clauseRef: "제6조②",
          excerpt: "계약금은 총 대행요금의 10% 이내",
          sourceUrl: "",
        },
      ],
    },

    // ---- 제4조(청약철회) ----
    {
      category: "취소/환불",
      title: "청약철회(방문판매 등) 14일 고지",
      description:
        "웨딩박람회 등 사업장 외 장소에서 계약 시 14일 이내 청약철회 가능 안내가 있는지 확인",
      severity: 4,
      rulesJson: {
        keywords: ["웨딩", "박람회", "사업장", "외", "14일", "청약철회"],
        needDetail: true,
        detailHints: ["14", "일", "이내", "서면", "철회"],
      },
      sources: [
        {
          clauseRef: "제4조①",
          excerpt: "사업장 외 계약 시 14일 이내 청약철회",
          sourceUrl: "",
        },
      ],
    },

    // ---- 제7조(계약조건 변경) ----
    {
      category: "변경/추가비용",
      title: "계약 후 서비스/제휴업체 변경 절차",
      description:
        "계약 후 제휴업체/서비스 내용 변경 요구 시 절차(협의/확정)와 비용 기준이 명확한지 확인",
      severity: 4,
      rulesJson: {
        keywords: ["변경", "요구", "제휴", "업체", "협의", "비용"],
        needDetail: true,
        detailHints: ["추가", "발생", "협의", "정합니다", "귀책"],
      },
      sources: [
        {
          clauseRef: "제7조①",
          excerpt: "서비스/제휴업체 변경 및 추가비용 협의",
          sourceUrl: "",
        },
      ],
    },

    // ---- 제8조(대행업자의 의무) ----
    {
      category: "서비스범위",
      title: "허위/과장광고 금지",
      description:
        "대행업자가 허위 또는 과장 광고로 고객을 유인하지 않는다는 조항이 있는지 확인",
      severity: 3,
      rulesJson: {
        keywords: ["허위", "과장", "광고", "유인", "금지"],
        needDetail: false,
        detailHints: [],
      },
      sources: [
        { clauseRef: "제8조①", excerpt: "허위/과장 광고 금지", sourceUrl: "" },
      ],
    },
    {
      category: "기본정보",
      title: "약관 게시(홈페이지/앱/사업장)로 열람 가능",
      description:
        "약관을 홈페이지/앱/사업장 등에 게시하여 이용자가 쉽게 확인할 수 있는지 확인",
      severity: 2,
      rulesJson: {
        keywords: ["약관", "홈페이지", "모바일", "앱", "게시", "확인"],
        needDetail: false,
        detailHints: [],
      },
      sources: [
        { clauseRef: "제8조", excerpt: "약관 게시 의무", sourceUrl: "" },
      ],
    },

    // ---- 제9조(이용자의 의무) ----
    {
      category: "운영규정",
      title: "스케줄 예약시간 준수 및 변경 통지",
      description:
        "이용자의 예약시간 준수 의무 및 예식일시 등 변경 시 지체 없는 통지 의무가 있는지 확인",
      severity: 2,
      rulesJson: {
        keywords: ["예약", "시간", "엄수", "변경", "통지", "지체없이"],
        needDetail: false,
        detailHints: [],
      },
      sources: [
        {
          clauseRef: "제9조",
          excerpt: "이용자의 의무(시간 준수/변경 통지)",
          sourceUrl: "",
        },
      ],
    },

    // ---- 제10조(계약해제·해지/환급·위약금) ----
    {
      category: "취소/환불",
      title: "계약해제·해지 사유별 환급/위약금 기준(표 형태 포함 여부)",
      description:
        "해제·해지 사유(대행업자 귀책/이용자 귀책 등)별 환급 및 위약금 기준이 구체적으로 기재되어 있는지 확인",
      severity: 4,
      rulesJson: {
        keywords: ["계약해제", "해지", "환급", "위약금", "기준", "귀책"],
        needDetail: true,
        detailHints: ["표", "기준", "산정", "%", "퍼센트", "공제"],
      },
      sources: [
        {
          clauseRef: "제10조①",
          excerpt: "해제·해지 사유별 환급 및 위약금 기준",
          sourceUrl: "",
        },
      ],
    },
    {
      category: "취소/환불",
      title: "대행업자 귀책 해제 시 환급/배상 기준",
      description:
        "대행업자 귀책사유로 해제·해지 시 환급/위약금/손해배상 처리 기준이 명확한지 확인",
      severity: 4,
      rulesJson: {
        keywords: ["대행업자", "귀책", "환급", "배상", "위약금"],
        needDetail: true,
        detailHints: ["전액", "환급", "배상", "공제"],
      },
      sources: [
        {
          clauseRef: "제10조",
          excerpt: "대행업자 귀책 해제·해지 기준",
          sourceUrl: "",
        },
      ],
    },
    {
      category: "취소/환불",
      title: "이용자 귀책 해제 시 공제/위약금 기준",
      description:
        "이용자 귀책사유로 해제·해지 시 진행 단계별 공제/위약금 기준이 명확한지 확인",
      severity: 4,
      rulesJson: {
        keywords: ["이용자", "귀책", "공제", "위약금", "진행", "단계"],
        needDetail: true,
        detailHints: ["계약금", "중도금", "잔금", "진행", "공제", "%"],
      },
      sources: [
        {
          clauseRef: "제10조",
          excerpt: "이용자 귀책 해제·해지 공제/위약금 기준",
          sourceUrl: "",
        },
      ],
    },

    // ---- 제11조(대행업자의 책임) ----
    {
      category: "책임",
      title: "대행업자의 계약 당사자로서 책임(중재/이행 관련)",
      description:
        "대행업자가 계약의 당사자로서 이행 및 중재 관련 책임 범위를 명시하는지 확인",
      severity: 3,
      rulesJson: {
        keywords: ["당사자", "책임", "이행", "중재", "고의", "과실"],
        needDetail: true,
        detailHints: ["고의", "과실", "책임", "그러하지"],
      },
      sources: [
        { clauseRef: "제11조", excerpt: "대행업자의 책임", sourceUrl: "" },
      ],
    },

    // ---- 제12조(개인정보 보호) ----
    {
      category: "개인정보",
      title: "개인정보 최소수집 및 동의",
      description:
        "결혼 관련 개인정보를 최소한으로 수집하고, 개인정보 수집/이용에 대한 동의 절차가 있는지 확인",
      severity: 4,
      rulesJson: {
        keywords: ["개인정보", "수집", "이용", "동의", "최소한"],
        needDetail: true,
        detailHints: ["목적", "항목", "보유", "기간", "동의"],
      },
      sources: [
        {
          clauseRef: "제12조①~②",
          excerpt: "개인정보 최소수집 및 동의",
          sourceUrl: "",
        },
      ],
    },

    // ---- 제13~14조(관할/기타) ----
    {
      category: "분쟁/기타",
      title: "재판관할(민사소송법 준용)",
      description:
        "분쟁 소송 관할이 민사소송법 규정에 따른다는 내용이 있는지 확인",
      severity: 1,
      rulesJson: {
        keywords: ["재판관할", "민사소송법", "분쟁", "소송"],
        needDetail: false,
        detailHints: [],
      },
      sources: [{ clauseRef: "제13조", excerpt: "재판관할", sourceUrl: "" }],
    },
    {
      category: "분쟁/기타",
      title: "미규정 사항 처리(합의/거래관행 등)",
      description:
        "약관 미규정 사항 또는 해석 다툼 시 합의 및 거래관행 등을 고려한다는 조항이 있는지 확인",
      severity: 1,
      rulesJson: {
        keywords: [
          "규정하지",
          "해석",
          "다툼",
          "합의",
          "거래",
          "관행",
          "신의성실",
        ],
        needDetail: false,
        detailHints: [],
      },
      sources: [
        {
          clauseRef: "제14조",
          excerpt: "기타 사항(합의/거래관행/신의성실)",
          sourceUrl: "",
        },
      ],
    },
  ] as const;

  async function upsertItems(docId: string, items: any[]) {
    for (const it of items) {
      await prisma.checkItem.create({
        data: {
          docId,
          category: it.category,
          title: it.title,
          description: it.description,
          severity: it.severity,
          rulesJson: it.rulesJson,
          sources: {
            create: it.sources.map((s: any) => ({
              clauseRef: s.clauseRef,
              excerpt: s.excerpt,
              sourceUrl: s.sourceUrl,
            })),
          },
        },
      });
    }
  }

  // Avoid duplicates by clearing demo items (dev convenience)
  await prisma.checkItemSource.deleteMany({});
  await prisma.checkItem.deleteMany({});

  await upsertItems(doc10030.id, items10030 as any);
  await upsertItems(doc10082.id, items10082 as any);
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
