// // // backend/utils/runLLMReview.ts
// // import OpenAI from "openai";
// // import { extractSnippetsForItem } from "./extractSnippetsForItem";

// // const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// // export type LLMTarget = {
// //   checkItemId: string;
// //   title: string;
// //   description: string;
// //   severity: number;
// //   signal: "green" | "orange" | "white";
// //   rulesJson?: {
// //     keywords?: string[];
// //     detailHints?: string[];
// //     needDetail?: boolean;
// //   };
// //   sources?: Array<{ clauseRef?: string; excerpt?: string; sourceUrl?: string }>;
// // };

// // // (선택) 결과 타입을 최소한으로만 잡아두면 프론트/서버 연결이 편합니다.
// // export type LLMReviewResult = {
// //   overall: {
// //     headline: string;
// //     topRisks: string[];
// //     disclaimer: string;
// //   };
// //   items: Array<{
// //     checkItemId: string;
// //     refinedSignal: "green" | "orange" | "white";
// //     reasoning: string;
// //     evidenceSnippets: string[];
// //     suggestedQuestions: string[];
// //     suggestedActions: string[];
// //   }>;
// // };

// // function safeJsonParse<T>(text: string): T {
// //   try {
// //     return JSON.parse(text) as T;
// //   } catch (e) {
// //     // 디버깅용: 응답이 JSON이 아닐 때 로그 확인
// //     throw new Error(
// //       `LLM 응답 JSON 파싱 실패: ${(e as Error).message}\n---RAW---\n${text}`,
// //     );
// //   }
// // }

// // export async function runLLMReview(params: {
// //   docCode: string;
// //   contractText: string;
// //   targets: LLMTarget[];
// // }): Promise<LLMReviewResult> {
// //   if (!process.env.OPENAI_API_KEY) {
// //     throw new Error("OPENAI_API_KEY가 설정되어 있지 않습니다.");
// //   }

// //   const model = process.env.OPENAI_MODEL || "gpt-4o-mini";

// //   // ✅ LLM 입력은 '전체 계약서'가 아니라, 타겟 항목별 '스니펫'만
// //   const prepared = params.targets.map((t) => {
// //     const keywords = Array.isArray(t.rulesJson?.keywords)
// //       ? t.rulesJson!.keywords!
// //       : [];
// //     const snippets = extractSnippetsForItem(params.contractText, keywords, 450);

// //     return {
// //       checkItemId: t.checkItemId,
// //       title: t.title,
// //       description: t.description,
// //       severity: t.severity,
// //       currentSignal: t.signal,
// //       standardSources: (t.sources || []).map((s) => ({
// //         clauseRef: s.clauseRef || "",
// //         excerpt: s.excerpt || "",
// //         sourceUrl: s.sourceUrl || "",
// //       })),
// //       contractSnippets: snippets,
// //       keywords,
// //     };
// //   });

// //   // ✅ Structured Outputs(JSON Schema)
// //   // - 타입 에러(빨간줄) 방지를 위해 response_format을 사용
// //   // - schema 객체는 그대로 재사용 가능
// //   const schema = {
// //     name: "llm_review_schema",
// //     strict: true,
// //     schema: {
// //       type: "object",
// //       additionalProperties: false,
// //       properties: {
// //         overall: {
// //           type: "object",
// //           additionalProperties: false,
// //           properties: {
// //             headline: { type: "string" },
// //             topRisks: { type: "array", items: { type: "string" } },
// //             disclaimer: { type: "string" },
// //           },
// //           required: ["headline", "topRisks", "disclaimer"],
// //         },
// //         items: {
// //           type: "array",
// //           items: {
// //             type: "object",
// //             additionalProperties: false,
// //             properties: {
// //               checkItemId: { type: "string" },
// //               refinedSignal: {
// //                 type: "string",
// //                 enum: ["green", "orange", "white"],
// //               },
// //               reasoning: { type: "string" },
// //               evidenceSnippets: { type: "array", items: { type: "string" } },
// //               suggestedQuestions: { type: "array", items: { type: "string" } },
// //               suggestedActions: { type: "array", items: { type: "string" } },
// //             },
// //             required: [
// //               "checkItemId",
// //               "refinedSignal",
// //               "reasoning",
// //               "evidenceSnippets",
// //               "suggestedQuestions",
// //               "suggestedActions",
// //             ],
// //           },
// //         },
// //       },
// //       required: ["overall", "items"],
// //     },
// //   } as const;

// //   const prompt = `
// // 당신은 "계약서 체크 보조 시스템"입니다.
// // 중요 규칙:
// // - 법률자문/효력 단정/위법·무효 단정 금지
// // - 표준(기준) 대비 "차이 가능성"을 신호(🟢🟠⚪)로만 표현
// // - 근거는 반드시 contractSnippets(실제 계약서 문장)에서 인용 요약(짧게)
// // - 확인이 부족하면 refinedSignal은 white 유지하고 "사용자에게 물어볼 질문"을 제시

// // 입력은 타겟 항목 배열입니다. 각 항목에 대해:
// // 1) refinedSignal 결정(보수적으로: green은 명확한 근거가 있을 때만)
// // 2) reasoning(2~3문장)
// // 3) evidenceSnippets(최대 2개, 계약서 원문 일부/요약)
// // 4) suggestedQuestions(최대 3개)
// // 5) suggestedActions(최대 3개: 예 '사업자에게 문서로 확인 요청', '추가 조항 기재 요청', '전문가 상담 고려')

// // 출력은 반드시 JSON Schema에 맞춰주세요.
// // `;

// //   // ✅ 여기서 핵심: response_format 사용(빨간줄 방지)
// //   const resp = await openai.responses.create({
// //     model,
// //     input: [
// //       { role: "system", content: prompt },
// //       {
// //         role: "user",
// //         content: JSON.stringify({
// //           docCode: params.docCode,
// //           items: prepared,
// //         }),
// //       },
// //     ],
// //     response_format: {
// //       type: "json_schema",
// //       json_schema: schema,
// //     } as any, // 일부 SDK 버전에서 타입이 빡빡하면 이 줄 하나로 해결됩니다.
// //   });

// //   // SDK 버전별로 output_text 유무가 달라 안전하게 추출
// //   const jsonText =
// //     (resp as any).output_text ??
// //     (resp as any).output?.[0]?.content?.[0]?.text ??
// //     "";

// //   if (!jsonText) {
// //     throw new Error(
// //       `LLM 응답에서 JSON 텍스트를 찾지 못했습니다: ${JSON.stringify(resp)}`,
// //     );
// //   }

// //   return safeJsonParse<LLMReviewResult>(jsonText);
// // }

// // backend/utils/runLLMReview.ts
// import OpenAI from "openai";
// import { extractSnippetsForItem } from "./extractSnippetsForItem";

// const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// export type LLMTarget = {
//   checkItemId: string;
//   title: string;
//   description: string;
//   severity: number;
//   signal: "green" | "orange" | "white";
//   rulesJson?: {
//     keywords?: string[];
//     detailHints?: string[];
//     needDetail?: boolean;
//   };
//   sources?: Array<{ clauseRef?: string; excerpt?: string; sourceUrl?: string }>;
// };

// export async function runLLMReview(params: {
//   docCode: string;
//   contractText: string;
//   targets: LLMTarget[];
// }) {
//   if (!process.env.OPENAI_API_KEY) {
//     throw new Error("OPENAI_API_KEY가 설정되어 있지 않습니다.");
//   }

//   const model = process.env.OPENAI_MODEL || "gpt-4o-mini";

//   const prepared = params.targets.map((t) => {
//     const keywords = Array.isArray(t.rulesJson?.keywords)
//       ? t.rulesJson!.keywords!
//       : [];

//     const snippets = extractSnippetsForItem(params.contractText, keywords, 450);

//     return {
//       checkItemId: t.checkItemId,
//       title: t.title,
//       description: t.description,
//       severity: t.severity,
//       currentSignal: t.signal,
//       standardSources: (t.sources || []).map((s) => ({
//         clauseRef: s.clauseRef || "",
//         excerpt: s.excerpt || "",
//         sourceUrl: s.sourceUrl || "",
//       })),
//       contractSnippets: snippets,
//       keywords,
//     };
//   });

//   // Structured Outputs(JSON Schema)
//   const schema = {
//     name: "llm_review_schema",
//     strict: true,
//     schema: {
//       type: "object",
//       additionalProperties: false,
//       properties: {
//         overall: {
//           type: "object",
//           additionalProperties: false,
//           properties: {
//             headline: { type: "string" },
//             topRisks: { type: "array", items: { type: "string" } },
//             disclaimer: { type: "string" },
//           },
//           required: ["headline", "topRisks", "disclaimer"],
//         },
//         items: {
//           type: "array",
//           items: {
//             type: "object",
//             additionalProperties: false,
//             properties: {
//               checkItemId: { type: "string" },
//               refinedSignal: {
//                 type: "string",
//                 enum: ["green", "orange", "white"],
//               },
//               reasoning: { type: "string" },
//               evidenceSnippets: { type: "array", items: { type: "string" } },
//               suggestedQuestions: { type: "array", items: { type: "string" } },
//               suggestedActions: { type: "array", items: { type: "string" } },
//             },
//             required: [
//               "checkItemId",
//               "refinedSignal",
//               "reasoning",
//               "evidenceSnippets",
//               "suggestedQuestions",
//               "suggestedActions",
//             ],
//           },
//         },
//       },
//       required: ["overall", "items"],
//     },
//   } as const;

//   const instructions = `
// 당신은 "계약서 체크 보조 시스템"입니다.
// 중요 규칙:
// - 법률자문/효력 단정/위법·무효 단정 금지
// - 표준(기준) 대비 "차이 가능성"을 신호(🟢🟠⚪)로만 표현
// - 근거는 반드시 contractSnippets(실제 계약서 문장)에서 인용 요약(짧게)
// - 확인이 부족하면 refinedSignal은 white 유지하고 "사용자에게 물어볼 질문"을 제시

// 입력은 타겟 항목 배열입니다. 각 항목에 대해:
// 1) refinedSignal 결정(보수적으로: green은 명확한 근거가 있을 때만)
// 2) reasoning(2~3문장)
// 3) evidenceSnippets(최대 2개, 계약서 원문 일부/요약)
// 4) suggestedQuestions(최대 3개)
// 5) suggestedActions(최대 3개: 예 '사업자에게 문서로 확인 요청', '추가 조항 기재 요청', '전문가 상담 고려')

// 출력은 반드시 JSON Schema에 맞춰주세요.
// `.trim();

//   const resp = await openai.responses.create({
//     model,
//     instructions,
//     input: JSON.stringify({
//       docCode: params.docCode,
//       items: prepared,
//     }),
//     text: {
//       format: {
//         type: "json_schema",
//         json_schema: schema,
//       },
//     },
//   });

//   const jsonText = resp.output_text;
//   if (!jsonText) throw new Error("LLM 응답이 비어있습니다(output_text empty).");

//   return JSON.parse(jsonText);
// }

// backend/utils/runLLMReview.ts
import OpenAI from "openai";
import { extractSnippetsForItem } from "./extractSnippetsForItem";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export type LLMTarget = {
  checkItemId: string;
  title: string;
  description: string;
  severity: number;
  signal: "green" | "orange" | "white";
  rulesJson?: {
    keywords?: string[];
    detailHints?: string[];
    needDetail?: boolean;
  };
  sources?: Array<{ clauseRef?: string; excerpt?: string; sourceUrl?: string }>;
};

export type LLMReviewResult = {
  overall: {
    headline: string;
    topRisks: string[];
    disclaimer: string;
  };
  items: Array<{
    checkItemId: string;
    refinedSignal: "green" | "orange" | "white";
    reasoning: string;
    evidenceSnippets: string[];
    suggestedQuestions: string[];
    suggestedActions: string[];
  }>;
};

function safeJsonParse<T>(text: string): T {
  try {
    return JSON.parse(text) as T;
  } catch (e) {
    throw new Error(
      `LLM 응답 JSON 파싱 실패: ${(e as Error).message}\n---RAW---\n${text}`,
    );
  }
}

export async function runLLMReview(params: {
  docCode: string;
  contractText: string;
  targets: LLMTarget[];
}): Promise<LLMReviewResult> {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error("OPENAI_API_KEY가 설정되어 있지 않습니다.");
  }

  const model = process.env.OPENAI_MODEL || "gpt-4o-mini";

  // ✅ LLM 입력: 항목별 스니펫만 (전체 계약서 X)
  const prepared = params.targets.map((t) => {
    const keywords = Array.isArray(t.rulesJson?.keywords)
      ? t.rulesJson!.keywords!
      : [];

    const snippets = extractSnippetsForItem(params.contractText, keywords, 450);

    return {
      checkItemId: t.checkItemId,
      title: t.title,
      description: t.description,
      severity: t.severity,
      currentSignal: t.signal,
      standardSources: (t.sources || []).map((s) => ({
        clauseRef: s.clauseRef || "",
        excerpt: s.excerpt || "",
        sourceUrl: s.sourceUrl || "",
      })),
      contractSnippets: snippets,
      keywords,
    };
  });

  // ✅ JSON Schema (Structured Outputs)
  const jsonSchema = {
    type: "object",
    additionalProperties: false,
    properties: {
      overall: {
        type: "object",
        additionalProperties: false,
        properties: {
          headline: { type: "string" },
          topRisks: { type: "array", items: { type: "string" } },
          disclaimer: { type: "string" },
        },
        required: ["headline", "topRisks", "disclaimer"],
      },
      items: {
        type: "array",
        items: {
          type: "object",
          additionalProperties: false,
          properties: {
            checkItemId: { type: "string" },
            refinedSignal: {
              type: "string",
              enum: ["green", "orange", "white"],
            },
            reasoning: { type: "string" },
            evidenceSnippets: { type: "array", items: { type: "string" } },
            suggestedQuestions: { type: "array", items: { type: "string" } },
            suggestedActions: { type: "array", items: { type: "string" } },
          },
          required: [
            "checkItemId",
            "refinedSignal",
            "reasoning",
            "evidenceSnippets",
            "suggestedQuestions",
            "suggestedActions",
          ],
        },
      },
    },
    required: ["overall", "items"],
  } as const;

  const instructions = `
당신은 "계약서 체크 보조 시스템"입니다.
중요 규칙:
- 법률자문/효력 단정/위법·무효 단정 금지
- 표준(기준) 대비 "차이 가능성"을 신호(🟢🟠⚪)로만 표현
- 근거는 반드시 contractSnippets(실제 계약서 문장)에서 인용 요약(짧게)
- 확인이 부족하면 refinedSignal은 white 유지하고 "사용자에게 물어볼 질문"을 제시

입력은 타겟 항목 배열입니다. 각 항목에 대해:
1) refinedSignal 결정(보수적으로: green은 명확한 근거가 있을 때만)
2) reasoning(2~3문장)
3) evidenceSnippets(최대 2개, 계약서 원문 일부/요약)
4) suggestedQuestions(최대 3개)
5) suggestedActions(최대 3개: 예 '사업자에게 문서로 확인 요청', '추가 조항 기재 요청', '전문가 상담 고려')

출력은 반드시 JSON Schema에 맞춰주세요.
`.trim();

  const resp = await openai.responses.create({
    model,
    instructions,
    input: JSON.stringify({
      docCode: params.docCode,
      items: prepared,
    }),

    // ✅ 핵심: text.format 바로 아래에 name/strict/schema가 있어야 함
    text: {
      format: {
        type: "json_schema",
        name: "llm_review_schema",
        strict: true,
        schema: jsonSchema,
      } as any, // (TS 타입이 빡빡하면 as any로 빨간줄 방지)
    },
  });

  // SDK/버전에 따라 output_text가 비는 경우가 있어 방어적으로 추출
  const jsonText =
    (resp as any).output_text ??
    (resp as any).output?.[0]?.content?.[0]?.text ??
    "";

  if (!jsonText) {
    throw new Error(
      `LLM 응답에서 JSON 텍스트를 찾지 못했습니다.\nresp keys: ${Object.keys(
        resp as any,
      ).join(", ")}`,
    );
  }

  return safeJsonParse<LLMReviewResult>(jsonText);
}
