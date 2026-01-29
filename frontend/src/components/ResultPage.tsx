// // frontend/components/ResultPage.tsx

// "use client";

// import { useRef } from "react";
// import { CheckCircle, AlertCircle, Info, Download, Shield } from "lucide-react";
// import { useAppStore } from "@/store/useAppStore";
// import type { AnalysisItem } from "@/types";

// export default function ResultPage() {
//   const { analysisResult, reset } = useAppStore();
//   const printRef = useRef<HTMLDivElement | null>(null);

//   if (!analysisResult) return null;

//   const { summary, items, disclaimer } = analysisResult;

//   const handleDownloadPdf = () => {
//     // ✅ html2canvas/html2pdf 사용 안 함 -> lab() 에러 원천 차단
//     // ✅ 브라우저 인쇄 엔진 사용 -> "PDF로 저장" 선택 가능
//     window.print();
//   };

//   const getSignalColor = (signal: string) => {
//     switch (signal) {
//       case "green":
//         return "bg-green-100 border-green-500 text-green-800";
//       case "orange":
//         return "bg-orange-100 border-orange-500 text-orange-800";
//       case "white":
//         return "bg-gray-100 border-gray-500 text-gray-800";
//       default:
//         return "bg-gray-100 border-gray-500 text-gray-800";
//     }
//   };

//   const getSignalIcon = (signal: string) => {
//     switch (signal) {
//       case "green":
//         return <CheckCircle className="w-5 h-5" />;
//       case "orange":
//         return <AlertCircle className="w-5 h-5" />;
//       case "white":
//         return <Info className="w-5 h-5" />;
//       default:
//         return <Info className="w-5 h-5" />;
//     }
//   };

//   return (
//     <div className="min-h-screen bg-gray-50 py-12">
//       <div className="max-w-5xl mx-auto px-4">
//         {/* ✅ PDF로 저장할 영역 (print 전용) */}
//         <div ref={printRef} data-print-root="true">
//           {/* 고지 배너 */}
//           <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-6">
//             <p className="text-sm text-yellow-800">
//               <strong>:</strong> {disclaimer}
//             </p>
//           </div>

//           {/* 요약 카드 */}
//           <div className="bg-white rounded-xl shadow-lg p-8 mb-6">
//             <h2 className="text-3xl font-bold text-gray-900 mb-6">분석 결과</h2>

//             <div className="grid md:grid-cols-4 gap-4 mb-6">
//               <div className="bg-gray-50 rounded-lg p-4 text-center">
//                 <p className="text-gray-600 text-sm mb-1">전체 항목</p>
//                 <p className="text-3xl font-bold text-gray-900">
//                   {summary?.totalItems ?? 0}
//                 </p>
//               </div>

//               <div className="bg-green-50 rounded-lg p-4 text-center">
//                 <p className="text-green-700 text-sm mb-1">기준 유사</p>
//                 <p className="text-3xl font-bold text-green-700">
//                   {summary?.greenCount ?? 0}
//                 </p>
//               </div>

//               <div className="bg-orange-50 rounded-lg p-4 text-center">
//                 <p className="text-orange-700 text-sm mb-1">주의 필요</p>
//                 <p className="text-3xl font-bold text-orange-700">
//                   {summary?.orangeCount ?? 0}
//                 </p>
//               </div>

//               <div className="bg-gray-50 rounded-lg p-4 text-center">
//                 <p className="text-gray-700 text-sm mb-1">확인 필요</p>
//                 <p className="text-3xl font-bold text-gray-700">
//                   {summary?.whiteCount ?? 0}
//                 </p>
//               </div>
//             </div>

//             {(summary?.requiredMissing ?? 0) > 0 && (
//               <div className="bg-red-50 border border-red-200 rounded-lg p-4">
//                 <p className="text-red-800">
//                   <strong>⚠️ 주의:</strong> {summary.requiredMissing}개의 필수
//                   항목이 누락되었을 수 있습니다.
//                 </p>
//               </div>
//             )}
//           </div>

//           {/* 상세 항목 */}
//           <div className="space-y-4">
//             {(items ?? []).map((item: AnalysisItem, index: number) => (
//               <div
//                 key={index}
//                 className={`border-l-4 rounded-lg p-6 ${getSignalColor(
//                   item.signal,
//                 )}`}
//               >
//                 <div className="flex items-start justify-between mb-3">
//                   <div className="flex items-center space-x-3">
//                     {getSignalIcon(item.signal)}
//                     <h3 className="font-bold text-lg">
//                       {item.title}
//                       {item.isRequired && (
//                         <span className="ml-2 text-xs bg-red-100 text-red-700 px-2 py-1 rounded">
//                           필수
//                         </span>
//                       )}
//                     </h3>
//                   </div>
//                   <span className="text-sm opacity-75">{item.category}</span>
//                 </div>

//                 <p className="text-sm mb-3">{item.description}</p>

//                 <div className="bg-white/50 rounded p-3 text-sm">
//                   <p className="font-medium mb-1">
//                     📋 기준: {item.standardReference}
//                   </p>
//                   <p className="opacity-75">💬 {item.message}</p>
//                 </div>
//               </div>
//             ))}
//           </div>

//           {/* 하단 면책 */}
//           <div className="mt-6 bg-gray-100 rounded-lg p-4 text-center text-sm text-gray-600">
//             {disclaimer}
//           </div>
//         </div>

//         {/* 버튼 영역 (인쇄 시 숨김) */}
//         <div className="bg-white rounded-xl shadow-lg p-8 mt-6 print-hide">
//           <h3 className="text-xl font-bold text-gray-900 mb-4">
//             다음 단계를 선택하세요
//           </h3>

//           <div className="grid md:grid-cols-3 gap-4">
//             <button
//               onClick={handleDownloadPdf}
//               className="p-4 border-2 border-blue-200 hover:border-blue-500 rounded-lg text-left transition-all"
//             >
//               <Download className="w-8 h-8 text-blue-600 mb-2" />
//               <h4 className="font-bold text-gray-900 mb-1">PDF 저장</h4>
//               <p className="text-sm text-gray-600">
//                 인쇄창에서 ‘PDF로 저장’을 선택하세요
//               </p>
//             </button>

//             <button className="p-4 border-2 border-orange-200 hover:border-orange-500 rounded-lg text-left transition-all">
//               <AlertCircle className="w-8 h-8 text-orange-600 mb-2" />
//               <h4 className="font-bold text-gray-900 mb-1">재확인 요청</h4>
//               <p className="text-sm text-gray-600">업체에 조항 재확인 문의</p>
//             </button>

//             <button className="p-4 border-2 border-green-200 hover:border-green-500 rounded-lg text-left transition-all">
//               <Shield className="w-8 h-8 text-green-600 mb-2" />
//               <h4 className="font-bold text-gray-900 mb-1">전문가 상담</h4>
//               <p className="text-sm text-gray-600">변호사 상담 연결</p>
//             </button>
//           </div>
//         </div>

//         <button
//           onClick={reset}
//           className="w-full mt-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold transition-all print-hide"
//         >
//           새로운 계약서 분석하기
//         </button>
//       </div>
//     </div>
//   );
// }

// frontend/components/ResultPage.tsx

"use client";

import { useRef } from "react";
import {
  CheckCircle,
  AlertCircle,
  Info,
  Download,
  Shield,
  Mail,
} from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import type { AnalysisItem } from "@/types";

export default function ResultPage() {
  const { analysisResult, reset } = useAppStore();
  const printRef = useRef<HTMLDivElement | null>(null);

  if (!analysisResult) return null;

  const { summary, items, disclaimer } = analysisResult;

  const handleDownloadPdf = () => {
    window.print();
  };

  const handleEmailShare = () => {
    // 이메일 본문 생성
    const emailSubject = encodeURIComponent("계약서 분석 결과");

    let emailBody = `계약서 분석 결과\n\n`;
    emailBody += `전체 항목: ${summary?.totalItems ?? 0}개\n`;
    emailBody += `기준 유사: ${summary?.greenCount ?? 0}개\n`;
    emailBody += `주의 필요: ${summary?.orangeCount ?? 0}개\n`;
    emailBody += `확인 필요: ${summary?.whiteCount ?? 0}개\n\n`;

    if ((summary?.requiredMissing ?? 0) > 0) {
      emailBody += `⚠️ ${summary.requiredMissing}개의 필수 항목이 누락되었을 수 있습니다.\n\n`;
    }

    emailBody += `상세 항목:\n\n`;

    (items ?? []).forEach((item: AnalysisItem, index: number) => {
      emailBody += `${index + 1}. ${item.title}${item.isRequired ? " (필수)" : ""}\n`;
      emailBody += `   분류: ${item.category}\n`;
      emailBody += `   상태: ${item.signal === "green" ? "✅ 기준 유사" : item.signal === "orange" ? "⚠️ 주의 필요" : "ℹ️ 확인 필요"}\n`;
      emailBody += `   설명: ${item.description}\n`;
      emailBody += `   기준: ${item.standardReference}\n`;
      emailBody += `   메시지: ${item.message}\n\n`;
    });

    emailBody += `\n면책 고지: ${disclaimer}`;

    const mailtoLink = `mailto:?subject=${emailSubject}&body=${encodeURIComponent(emailBody)}`;
    window.location.href = mailtoLink;
  };

  const getSignalColor = (signal: string) => {
    switch (signal) {
      case "green":
        return "bg-green-100 border-green-500 text-green-800";
      case "orange":
        return "bg-orange-100 border-orange-500 text-orange-800";
      case "white":
        return "bg-gray-100 border-gray-500 text-gray-800";
      default:
        return "bg-gray-100 border-gray-500 text-gray-800";
    }
  };

  const getSignalIcon = (signal: string) => {
    switch (signal) {
      case "green":
        return <CheckCircle className="w-5 h-5" />;
      case "orange":
        return <AlertCircle className="w-5 h-5" />;
      case "white":
        return <Info className="w-5 h-5" />;
      default:
        return <Info className="w-5 h-5" />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-5xl mx-auto px-4">
        {/* ✅ PDF로 저장할 영역 (print 전용) */}
        <div ref={printRef} data-print-root="true">
          {/* 고지 배너 */}
          <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-6">
            <p className="text-sm text-yellow-800">
              <strong>고지:</strong> {disclaimer}
            </p>
          </div>

          {/* 요약 카드 */}
          <div className="bg-white rounded-xl shadow-lg p-8 mb-6">
            <h2 className="text-3xl font-bold text-gray-900 mb-6">분석 결과</h2>

            <div className="grid md:grid-cols-4 gap-4 mb-6">
              <div className="bg-gray-50 rounded-lg p-4 text-center">
                <p className="text-gray-600 text-sm mb-1">전체 항목</p>
                <p className="text-3xl font-bold text-gray-900">
                  {summary?.totalItems ?? 0}
                </p>
              </div>

              <div className="bg-green-50 rounded-lg p-4 text-center">
                <p className="text-green-700 text-sm mb-1">기준 유사</p>
                <p className="text-3xl font-bold text-green-700">
                  {summary?.greenCount ?? 0}
                </p>
              </div>

              <div className="bg-orange-50 rounded-lg p-4 text-center">
                <p className="text-orange-700 text-sm mb-1">주의 필요</p>
                <p className="text-3xl font-bold text-orange-700">
                  {summary?.orangeCount ?? 0}
                </p>
              </div>

              <div className="bg-gray-50 rounded-lg p-4 text-center">
                <p className="text-gray-700 text-sm mb-1">확인 필요</p>
                <p className="text-3xl font-bold text-gray-700">
                  {summary?.whiteCount ?? 0}
                </p>
              </div>
            </div>

            {(summary?.requiredMissing ?? 0) > 0 && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <p className="text-red-800">
                  <strong>⚠️ 주의:</strong> {summary.requiredMissing}개의 필수
                  항목이 누락되었을 수 있습니다.
                </p>
              </div>
            )}
          </div>

          {/* 상세 항목 */}
          <div className="space-y-4">
            {(items ?? []).map((item: AnalysisItem, index: number) => (
              <div
                key={index}
                className={`border-l-4 rounded-lg p-6 ${getSignalColor(
                  item.signal,
                )}`}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center space-x-3">
                    {getSignalIcon(item.signal)}
                    <h3 className="font-bold text-lg">
                      {item.title}
                      {item.isRequired && (
                        <span className="ml-2 text-xs bg-red-100 text-red-700 px-2 py-1 rounded">
                          필수
                        </span>
                      )}
                    </h3>
                  </div>
                  <span className="text-sm opacity-75">{item.category}</span>
                </div>

                <p className="text-sm mb-3">{item.description}</p>

                <div className="bg-white/50 rounded p-3 text-sm">
                  <p className="font-medium mb-1">
                    📋 기준: {item.standardReference}
                  </p>
                  <p className="opacity-75">💬 {item.message}</p>
                </div>
              </div>
            ))}
          </div>

          {/* 하단 면책 */}
          <div className="mt-6 bg-gray-100 rounded-lg p-4 text-center text-sm text-gray-600">
            {disclaimer}
          </div>
        </div>

        {/* 버튼 영역 (인쇄 시 숨김) */}
        <div className="bg-white rounded-xl shadow-lg p-8 mt-6 print-hide">
          <h3 className="text-xl font-bold text-gray-900 mb-4">
            다음 단계를 선택하세요
          </h3>

          <div className="grid md:grid-cols-4 gap-4">
            <button
              onClick={handleDownloadPdf}
              className="p-4 border-2 border-blue-200 hover:border-blue-500 rounded-lg text-left transition-all"
            >
              <Download className="w-8 h-8 text-blue-600 mb-2" />
              <h4 className="font-bold text-gray-900 mb-1">PDF 저장</h4>
              <p className="text-sm text-gray-600">
                인쇄창에서 'PDF로 저장'을 선택하세요
              </p>
            </button>

            <button
              onClick={handleEmailShare}
              className="p-4 border-2 border-purple-200 hover:border-purple-500 rounded-lg text-left transition-all"
            >
              <Mail className="w-8 h-8 text-purple-600 mb-2" />
              <h4 className="font-bold text-gray-900 mb-1">이메일 공유</h4>
              <p className="text-sm text-gray-600">분석 결과를 이메일로 전송</p>
            </button>

            <button className="p-4 border-2 border-orange-200 hover:border-orange-500 rounded-lg text-left transition-all">
              <AlertCircle className="w-8 h-8 text-orange-600 mb-2" />
              <h4 className="font-bold text-gray-900 mb-1">재확인 요청</h4>
              <p className="text-sm text-gray-600">업체에 조항 재확인 문의</p>
            </button>

            <button className="p-4 border-2 border-green-200 hover:border-green-500 rounded-lg text-left transition-all">
              <Shield className="w-8 h-8 text-green-600 mb-2" />
              <h4 className="font-bold text-gray-900 mb-1">전문가 상담</h4>
              <p className="text-sm text-gray-600">변호사 상담 연결</p>
            </button>
          </div>
        </div>

        <button
          onClick={reset}
          className="w-full mt-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold transition-all print-hide"
        >
          새로운 계약서 분석하기
        </button>
      </div>
    </div>
  );
}
