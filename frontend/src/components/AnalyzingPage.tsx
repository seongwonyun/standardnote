// // frontend/components/AnalyzingPage.tsx

// "use client";

// import { useEffect } from "react";
// import { useAppStore } from "@/store/useAppStore";
// import { api } from "@/lib/api";

// export default function AnalyzingPage() {
//   const {
//     analysisId,
//     progress,
//     setProgress,
//     setCurrentStep,
//     setAnalysisResult,
//     setError,
//   } = useAppStore();

//   useEffect(() => {
//     if (!analysisId) return;

//     const pollInterval = setInterval(async () => {
//       try {
//         const result = await api.getAnalysisResult(analysisId);

//         if (result.status === "PROCESSING") {
//           setProgress(result.progress || 0);
//         } else if (result.status === "DONE" && result.result) {
//           clearInterval(pollInterval);
//           setAnalysisResult(result.result);
//           setCurrentStep("result");
//         } else if (result.status === "ERROR") {
//           clearInterval(pollInterval);
//           setError(result.message || "분석 중 오류가 발생했습니다.");
//           setCurrentStep("upload");
//         }
//       } catch (error) {
//         console.error("결과 조회 오류:", error);
//       }
//     }, 2000);

//     return () => clearInterval(pollInterval);
//   }, [analysisId, setProgress, setCurrentStep, setAnalysisResult, setError]);

//   return (
//     <div className="min-h-screen bg-gray-50 flex items-center justify-center">
//       <div className="max-w-md mx-auto px-4">
//         <div className="bg-white rounded-xl shadow-lg p-8 text-center">
//           <div className="w-20 h-20 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-6"></div>
//           <h2 className="text-2xl font-bold text-gray-900 mb-4">
//             계약서를 분석하고 있습니다
//           </h2>
//           <div className="mb-6">
//             <div className="bg-gray-200 rounded-full h-3 mb-2">
//               <div
//                 className="bg-blue-600 h-3 rounded-full transition-all duration-500"
//                 style={{ width: `${progress}%` }}
//               ></div>
//             </div>
//             <p className="text-gray-600 text-sm">{progress}% 완료</p>
//           </div>
//           <div className="text-left bg-gray-50 rounded-lg p-4 text-sm text-gray-600 space-y-2">
//             <p className={progress >= 10 ? "text-blue-600 font-medium" : ""}>
//               ✓ 파일 업로드 완료
//             </p>
//             <p className={progress >= 30 ? "text-blue-600 font-medium" : ""}>
//               ✓ 텍스트 추출 중...
//             </p>
//             <p className={progress >= 50 ? "text-blue-600 font-medium" : ""}>
//               ✓ 민감정보 마스킹 중...
//             </p>
//             <p className={progress >= 70 ? "text-blue-600 font-medium" : ""}>
//               ✓ 표준약관과 비교 중...
//             </p>
//             <p className={progress >= 90 ? "text-blue-600 font-medium" : ""}>
//               ✓ 결과 생성 중...
//             </p>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

"use client";

import { useEffect, useRef } from "react";
import { useAppStore } from "@/store/useAppStore";
import { api } from "@/lib/api";

export default function AnalyzingPage() {
  const {
    analysisId, // ✅ 실제로는 uploadId
    progress,
    setProgress,
    setCurrentStep,
    setAnalysisResult,
    setError,
  } = useAppStore();

  const startedRef = useRef(false);

  useEffect(() => {
    if (!analysisId) return;
    if (startedRef.current) return;
    startedRef.current = true;

    setProgress(10);

    const pollInterval = setInterval(async () => {
      try {
        const res: any = await api.getAnalysisResult(analysisId);

        // ✅ 1) 백엔드 status에 맞춘 분기
        if (res.status === "UPLOADED") {
          setProgress((p) => (p < 20 ? 20 : p));
          return;
        }

        if (res.status === "ANALYZING") {
          // progress가 서버에 없으니, UI용으로 천천히 증가(최대 90)
          setProgress((p) => (p < 90 ? Math.min(90, p + 5) : p));
          return;
        }

        if (res.status === "FAILED") {
          clearInterval(pollInterval);
          startedRef.current = false;

          setError(res.message || "분석 중 오류가 발생했습니다.");
          setCurrentStep("upload");
          return;
        }

        if (res.status === "DONE") {
          clearInterval(pollInterval);
          startedRef.current = false;

          setProgress(100);

          // ✅ 2) ResultPage가 기대하는 형태로 "정규화"해서 저장
          // res.summary = { summary: {totalItems,...}, disclaimer: "..." }
          const normalized = {
            summary: res.summary?.summary ?? {
              totalItems: 0,
              greenCount: 0,
              orangeCount: 0,
              whiteCount: 0,
              requiredMissing: 0,
            },
            items: Array.isArray(res.result) ? res.result : [],
            disclaimer:
              res.summary?.disclaimer ||
              "StandardNote는 법률 자문 서비스가 아닙니다. 본 결과는 참고용입니다.",
          };

          setAnalysisResult(normalized as any);
          setCurrentStep("result");
          return;
        }

        console.warn("⚠️ 알 수 없는 status:", res?.status, res);
      } catch (error: any) {
        console.error("결과 조회 오류:", error);
        // 네트워크 오류 등 일시적일 수 있으니 계속 폴링
        setProgress((p) => (p < 85 ? p + 1 : p));
      }
    }, 2000);

    return () => {
      clearInterval(pollInterval);
      startedRef.current = false;
    };
  }, [analysisId, setProgress, setCurrentStep, setAnalysisResult, setError]);

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="max-w-md mx-auto px-4">
        <div className="bg-white rounded-xl shadow-lg p-8 text-center">
          <div className="w-20 h-20 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-6" />
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            계약서를 분석하고 있습니다
          </h2>

          <div className="mb-6">
            <div className="bg-gray-200 rounded-full h-3 mb-2">
              <div
                className="bg-blue-600 h-3 rounded-full transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="text-gray-600 text-sm">{progress}% 완료</p>
          </div>

          <div className="text-left bg-gray-50 rounded-lg p-4 text-sm text-gray-600 space-y-2">
            <p className={progress >= 10 ? "text-blue-600 font-medium" : ""}>
              ✓ 파일 업로드 완료
            </p>
            <p className={progress >= 30 ? "text-blue-600 font-medium" : ""}>
              ✓ 텍스트 추출 중...
            </p>
            <p className={progress >= 50 ? "text-blue-600 font-medium" : ""}>
              ✓ 민감정보 마스킹 중...
            </p>
            <p className={progress >= 70 ? "text-blue-600 font-medium" : ""}>
              ✓ 표준약관과 비교 중...
            </p>
            <p className={progress >= 90 ? "text-blue-600 font-medium" : ""}>
              ✓ 결과 생성 중...
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
