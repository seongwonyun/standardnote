// // frontend/components/ConsentPage.tsx

// "use client";

// import { useEffect, useState } from "react";
// import { Info } from "lucide-react";
// import { useAppStore } from "@/store/useAppStore";
// import { api } from "@/lib/api";

// export default function ConsentPage() {
//   const {
//     setCurrentStep,
//     noticeData,
//     setNoticeData,
//     agreedToNotice,
//     setAgreedToNotice,
//   } = useAppStore();

//   const [loading, setLoading] = useState(false);

//   useEffect(() => {
//     const fetchNotice = async () => {
//       try {
//         const data = await api.getNotice();
//         setNoticeData(data);
//       } catch (error) {
//         console.error("고지문 로드 실패:", error);
//       }
//     };

//     if (!noticeData) {
//       fetchNotice();
//     }
//   }, [noticeData, setNoticeData]);

//   const handleSubmitConsent = async () => {
//     if (!agreedToNotice || !noticeData) return;

//     setLoading(true);
//     try {
//       await api.submitConsent(noticeData.id);
//       setCurrentStep("upload");
//     } catch (error) {
//       console.error("동의 처리 실패:", error);
//       alert("동의 처리 중 오류가 발생했습니다.");
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="min-h-screen bg-gray-50 py-12">
//       <div className="max-w-3xl mx-auto px-4">
//         <button
//           onClick={() => setCurrentStep("select")}
//           className="text-blue-600 hover:text-blue-700 mb-6 flex items-center"
//         >
//           ← 이전으로
//         </button>

//         <div className="bg-white rounded-xl shadow-lg p-8">
//           <div className="flex items-center mb-6">
//             <Info className="w-8 h-8 text-blue-600 mr-3" />
//             <h2 className="text-2xl font-bold text-gray-900">
//               서비스 이용 전 필수 안내
//             </h2>
//           </div>

//           <div className="bg-yellow-50 border-2 border-yellow-200 rounded-lg p-6 mb-6">
//             <h3 className="font-bold text-gray-900 mb-3 text-lg">
//               ⚠️ 반드시 확인해주세요
//             </h3>
//             <div className="space-y-3 text-gray-700">
//               <p>
//                 <strong>StandardNote는 법률 자문 서비스가 아닙니다.</strong>
//               </p>
//               <p>
//                 본 서비스는 공공 기준(표준약관, 표준계약서, 법령, 공공
//                 가이드라인)과의 비교를 통해 참고 정보를 제공할 뿐이며, 계약의
//                 효력, 위법성, 유효성 등에 대한 법적 판단을 제공하지 않습니다.
//               </p>
//               <p>
//                 최종 계약 체결의 책임은 전적으로 사용자에게 있으며, 중요한
//                 계약의 경우 반드시 전문 변호사와 상담하시기 바랍니다.
//               </p>
//             </div>
//           </div>

//           <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-6">
//             <h3 className="font-bold text-gray-900 mb-3">
//               📌 우리가 제공하는 것
//             </h3>
//             <ul className="space-y-2 text-gray-700">
//               <li>✓ 공공 기준 대비 비교 요약</li>
//               <li>✓ 필수 항목 누락 탐지</li>
//               <li>✓ 차이점의 근거 제시</li>
//               <li>✓ 다음 행동 선택지 제공</li>
//             </ul>
//           </div>

//           <div className="bg-red-50 border border-red-200 rounded-lg p-6 mb-6">
//             <h3 className="font-bold text-gray-900 mb-3">
//               ❌ 우리가 제공하지 않는 것
//             </h3>
//             <ul className="space-y-2 text-gray-700">
//               <li>✗ 계약 효력/위법/무효 판단</li>
//               <li>✗ 맞춤형 법률 조언</li>
//               <li>✗ 소송/분쟁 대응 전략</li>
//               <li>✗ 특정 조항 수정/삭제 지시</li>
//             </ul>
//           </div>

//           <label className="flex items-start space-x-3 mb-6 cursor-pointer">
//             <input
//               type="checkbox"
//               checked={agreedToNotice}
//               onChange={(e) => setAgreedToNotice(e.target.checked)}
//               className="w-5 h-5 mt-1 flex-shrink-0"
//             />
//             <span className="text-gray-700">
//               위 내용을 모두 확인했으며, StandardNote가 법률 자문 서비스가
//               아님을 이해했습니다. 본 서비스의 결과는 참고용이며, 최종 결정의
//               책임은 제게 있음을 동의합니다.
//             </span>
//           </label>

//           <button
//             onClick={handleSubmitConsent}
//             disabled={!agreedToNotice || loading}
//             className={`
//               w-full py-4 rounded-lg font-bold text-lg transition-all
//               ${
//                 agreedToNotice && !loading
//                   ? "bg-blue-600 hover:bg-blue-700 text-white"
//                   : "bg-gray-300 text-gray-500 cursor-not-allowed"
//               }
//             `}
//           >
//             {loading ? "처리 중..." : "동의하고 계속하기"}
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// }

// frontend/components/ConsentPage.tsx
"use client";

import { useEffect, useState } from "react";
import { Info } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { api } from "@/lib/api";

export default function ConsentPage() {
  const {
    setCurrentStep,
    noticeData,
    setNoticeData,
    agreedToNotice,
    setAgreedToNotice,
  } = useAppStore();

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchNotice = async () => {
      try {
        const data = await api.getNotice();
        setNoticeData(data);
      } catch (error) {
        console.error("고지문 로드 실패:", error);
      }
    };

    if (!noticeData) fetchNotice();
  }, [noticeData, setNoticeData]);

  const handleSubmitConsent = async () => {
    if (!agreedToNotice) return;

    // ✅ 현재 고지문에서 version을 사용
    const noticeVersion = noticeData?.version;
    if (!noticeVersion) {
      alert(
        "고지문 버전을 불러오지 못했습니다. 새로고침 후 다시 시도해주세요."
      );
      return;
    }

    setLoading(true);
    try {
      await api.submitConsent(noticeVersion); // ✅ id가 아니라 version 전송
      setCurrentStep("upload");
    } catch (error) {
      console.error("동의 처리 실패:", error);
      alert("동의 처리 중 오류가 발생했습니다.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-3xl mx-auto px-4">
        <button
          onClick={() => setCurrentStep("select")}
          className="text-blue-600 hover:text-blue-700 mb-6 flex items-center"
        >
          ← 이전으로
        </button>

        <div className="bg-white rounded-xl shadow-lg p-8">
          <div className="flex items-center mb-6">
            <Info className="w-8 h-8 text-blue-600 mr-3" />
            <h2 className="text-2xl font-bold text-gray-900">
              서비스 이용 전 필수 안내
            </h2>
          </div>

          <div className="bg-yellow-50 border-2 border-yellow-200 rounded-lg p-6 mb-6">
            <h3 className="font-bold text-gray-900 mb-3 text-lg">
              ⚠️ 반드시 확인해주세요
            </h3>
            <div className="space-y-3 text-gray-700">
              <p>
                <strong>StandardNote는 법률 자문 서비스가 아닙니다.</strong>
              </p>
              <p>
                본 서비스는 공공 기준(표준약관, 표준계약서, 법령, 공공
                가이드라인)과의 비교를 통해 참고 정보를 제공할 뿐이며, 계약의
                효력, 위법성, 유효성 등에 대한 법적 판단을 제공하지 않습니다.
              </p>
              <p>
                최종 계약 체결의 책임은 전적으로 사용자에게 있으며, 중요한
                계약의 경우 반드시 전문 변호사와 상담하시기 바랍니다.
              </p>
            </div>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-6">
            <h3 className="font-bold text-gray-900 mb-3">
              📌 우리가 제공하는 것
            </h3>
            <ul className="space-y-2 text-gray-700">
              <li>✓ 공공 기준 대비 비교 요약</li>
              <li>✓ 필수 항목 누락 탐지</li>
              <li>✓ 차이점의 근거 제시</li>
              <li>✓ 다음 행동 선택지 제공</li>
            </ul>
          </div>

          <div className="bg-red-50 border border-red-200 rounded-lg p-6 mb-6">
            <h3 className="font-bold text-gray-900 mb-3">
              ❌ 우리가 제공하지 않는 것
            </h3>
            <ul className="space-y-2 text-gray-700">
              <li>✗ 계약 효력/위법/무효 판단</li>
              <li>✗ 맞춤형 법률 조언</li>
              <li>✗ 소송/분쟁 대응 전략</li>
              <li>✗ 특정 조항 수정/삭제 지시</li>
            </ul>
          </div>

          <label className="flex items-start space-x-3 mb-6 cursor-pointer">
            <input
              type="checkbox"
              checked={agreedToNotice}
              onChange={(e) => setAgreedToNotice(e.target.checked)}
              className="w-5 h-5 mt-1 flex-shrink-0"
            />
            <span className="text-gray-700">
              위 내용을 모두 확인했으며, StandardNote가 법률 자문 서비스가
              아님을 이해했습니다. 본 서비스의 결과는 참고용이며, 최종 결정의
              책임은 제게 있음을 동의합니다.
            </span>
          </label>

          <button
            onClick={handleSubmitConsent}
            disabled={!agreedToNotice || loading}
            className={`
              w-full py-4 rounded-lg font-bold text-lg transition-all
              ${
                agreedToNotice && !loading
                  ? "bg-blue-600 hover:bg-blue-700 text-white"
                  : "bg-gray-300 text-gray-500 cursor-not-allowed"
              }
            `}
          >
            {loading ? "처리 중..." : "동의하고 계속하기"}
          </button>
        </div>
      </div>
    </div>
  );
}
