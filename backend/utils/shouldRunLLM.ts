// backend/utils/shouldRunLLM.ts
export type ResultItem = {
  severity?: number;
  signal?: "green" | "orange" | "white" | string;
  [key: string]: any;
};

export function shouldRunLLM(resultItems: ResultItem[]) {
  const targets = resultItems.filter(
    (x) =>
      (x.severity ?? 1) >= 3 && (x.signal === "orange" || x.signal === "white"),
  );

  const hasSev4NonGreen = resultItems.some(
    (x) => (x.severity ?? 1) >= 4 && x.signal !== "green",
  );

  // 운영하면서 조절: 비용↓=기준↑ / 정밀도↑=기준↓
  const run = hasSev4NonGreen || targets.length >= 3;

  return { run, targets };
}
