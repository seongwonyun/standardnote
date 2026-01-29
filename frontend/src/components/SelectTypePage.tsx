// frontend/components/SelectTypePage.tsx

"use client";

import { useAppStore } from "@/store/useAppStore";

const contractTypes = [
  {
    id: "wedding_venue",
    name: "예식장 이용 계약",
    description: "예식장(홀) 이용 및 연회 서비스 계약",
    icon: "💒",
    enabled: true,
    standard: "공정거래위원회 예식장 표준약관",
  },
  {
    id: "wedding_planner",
    name: "웨딩 플래너 계약",
    description: "웨딩 플래너 및 대행 서비스",
    icon: "💐",
    enabled: false,
    comingSoon: true,
  },
  {
    id: "labor_contract",
    name: "근로 계약",
    description: "근로계약서 및 연봉계약서",
    icon: "📝",
    enabled: false,
    comingSoon: true,
  },
];

export default function SelectTypePage() {
  const { setCurrentStep, setSelectedType } = useAppStore();

  const handleSelectType = (typeId: string, enabled: boolean) => {
    if (enabled) {
      setSelectedType(typeId);
      setCurrentStep("consent");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto px-4">
        <button
          onClick={() => setCurrentStep("home")}
          className="text-blue-600 hover:text-blue-700 mb-6 flex items-center"
        >
          ← 홈으로 돌아가기
        </button>

        <h2 className="text-3xl font-bold text-gray-900 mb-2">
          계약 유형을 선택하세요
        </h2>
        <p className="text-gray-600 mb-8">
          분석하실 계약서의 종류를 선택해주세요
        </p>

        <div className="grid gap-4">
          {contractTypes.map((type) => (
            <button
              key={type.id}
              onClick={() => handleSelectType(type.id, type.enabled)}
              disabled={!type.enabled}
              className={`
                p-6 rounded-xl border-2 text-left transition-all
                ${
                  type.enabled
                    ? "border-blue-200 hover:border-blue-500 hover:shadow-lg bg-white cursor-pointer"
                    : "border-gray-200 bg-gray-50 cursor-not-allowed opacity-60"
                }
              `}
            >
              <div className="flex items-start">
                <div className="text-4xl mr-4">{type.icon}</div>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-xl font-bold text-gray-900">
                      {type.name}
                    </h3>
                    {type.comingSoon && (
                      <span className="text-xs bg-gray-200 text-gray-600 px-2 py-1 rounded">
                        준비 중
                      </span>
                    )}
                  </div>
                  <p className="text-gray-600 mb-2">{type.description}</p>
                  {type.standard && (
                    <p className="text-sm text-blue-600">
                      📋 기준: {type.standard}
                    </p>
                  )}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
