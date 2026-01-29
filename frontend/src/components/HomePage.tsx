// frontend/components/HomePage.tsx

"use client";

import { Shield, Clock, Award, ArrowRight } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";

export default function HomePage() {
  const setCurrentStep = useAppStore((state) => state.setCurrentStep);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-blue-900">
      <div className="max-w-7xl mx-auto px-4 py-12">
        {/* 헤더 */}
        <div className="text-center mb-16">
          <div className="flex items-center justify-center mb-4">
            <Shield className="w-12 h-12 text-cyan-400 mr-3" />
            <h1 className="text-4xl font-bold text-white">StandardNote</h1>
          </div>
          <p className="text-2xl text-cyan-300 font-semibold mb-2">
            계약서, 싸인하기 전에 체크하세요
          </p>
          <p className="text-white/80 text-lg">
            법률·판례 기반 실효성 검증 서비스
          </p>
        </div>

        {/* 핵심 가치 제안 */}
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 text-center">
            <Shield className="w-12 h-12 text-green-400 mx-auto mb-4" />
            <h3 className="text-white font-bold text-xl mb-2">신뢰성</h3>
            <p className="text-white/70">공정거래위원회 표준약관 기반 검증</p>
          </div>
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 text-center">
            <Clock className="w-12 h-12 text-orange-400 mx-auto mb-4" />
            <h3 className="text-white font-bold text-xl mb-2">신속성</h3>
            <p className="text-white/70">30초 이내 실시간 분석 결과 제공</p>
          </div>
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 text-center">
            <Award className="w-12 h-12 text-cyan-400 mx-auto mb-4" />
            <h3 className="text-white font-bold text-xl mb-2">명확성</h3>
            <p className="text-white/70">신호 시스템으로 직관적인 안내</p>
          </div>
        </div>

        {/* CTA */}
        <div className="text-center">
          <button
            onClick={() => setCurrentStep("select")}
            className="bg-orange-500 hover:bg-orange-600 text-white font-bold text-xl px-12 py-4 rounded-xl shadow-lg transition-all transform hover:scale-105"
          >
            지금 바로 체크하기
            <ArrowRight className="inline-block ml-2 w-6 h-6" />
          </button>
          <p className="text-white/60 mt-4 text-sm">
            무료 • 빠른 분석 • 전문가 검증
          </p>
        </div>

        {/* 사용 사례 */}
        <div className="mt-16 bg-white/5 backdrop-blur-sm rounded-xl p-8">
          <h3 className="text-white text-2xl font-bold mb-6 text-center">
            이런 분들에게 필요합니다
          </h3>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="flex items-start space-x-4">
              <div className="w-12 h-12 bg-pink-500/20 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-2xl">💍</span>
              </div>
              <div>
                <h4 className="text-white font-bold mb-1">
                  결혼 준비 중인 예비 부부
                </h4>
                <p className="text-white/70 text-sm">
                  웨딩홀 계약서의 위약금 조항이 걱정되시나요?
                </p>
              </div>
            </div>
            <div className="flex items-start space-x-4">
              <div className="w-12 h-12 bg-blue-500/20 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-2xl">💼</span>
              </div>
              <div>
                <h4 className="text-white font-bold mb-1">
                  첫 직장을 구한 직장인
                </h4>
                <p className="text-white/70 text-sm">
                  근로계약서에 불리한 조항이 있는지 확인하세요
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
