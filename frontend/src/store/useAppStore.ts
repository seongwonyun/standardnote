// // frontend/store/useAppStore.ts

// import { create } from "zustand";
// import type { Step, NoticeVersion, AnalysisResult } from "@/types";

// interface AppState {
//   // 현재 단계
//   currentStep: Step;
//   setCurrentStep: (step: Step) => void;

//   // 선택된 계약 유형
//   selectedType: string | null;
//   setSelectedType: (type: string | null) => void;

//   // 고지문 데이터
//   noticeData: NoticeVersion | null;
//   setNoticeData: (data: NoticeVersion | null) => void;

//   // 동의 여부
//   agreedToNotice: boolean;
//   setAgreedToNotice: (agreed: boolean) => void;

//   // 업로드된 파일
//   file: File | null;
//   setFile: (file: File | null) => void;

//   // 분석 ID
//   analysisId: string | null;
//   setAnalysisId: (id: string | null) => void;

//   // 분석 진행률
//   progress: number;
//   setProgress: (progress: number) => void;

//   // 분석 결과
//   analysisResult: AnalysisResult | null;
//   setAnalysisResult: (result: AnalysisResult | null) => void;

//   // 에러 메시지
//   error: string | null;
//   setError: (error: string | null) => void;

//   // 전체 리셋
//   reset: () => void;
// }

// export const useAppStore = create<AppState>((set) => ({
//   currentStep: "home",
//   setCurrentStep: (step) => set({ currentStep: step }),

//   selectedType: null,
//   setSelectedType: (type) => set({ selectedType: type }),

//   noticeData: null,
//   setNoticeData: (data) => set({ noticeData: data }),

//   agreedToNotice: false,
//   setAgreedToNotice: (agreed) => set({ agreedToNotice: agreed }),

//   file: null,
//   setFile: (file) => set({ file: file }),

//   analysisId: null,
//   setAnalysisId: (id) => set({ analysisId: id }),

//   progress: 0,
//   setProgress: (progress) => set({ progress: progress }),

//   analysisResult: null,
//   setAnalysisResult: (result) => set({ analysisResult: result }),

//   error: null,
//   setError: (error) => set({ error: error }),

//   reset: () =>
//     set({
//       currentStep: "home",
//       selectedType: null,
//       noticeData: null,
//       agreedToNotice: false,
//       file: null,
//       analysisId: null,
//       progress: 0,
//       analysisResult: null,
//       error: null,
//     }),
// }));

import { create } from "zustand";
import type { Step, NoticeVersion, AnalysisResult } from "@/types";

interface AppState {
  // 현재 단계
  currentStep: Step;
  setCurrentStep: (step: Step) => void;

  // 선택된 계약 유형 (contractType: wedding_venue)
  selectedType: string | null;
  setSelectedType: (type: string | null) => void;

  // (선택) docCode 저장해두면 체크리스트 조회 편함 (FTC_10030)
  selectedDocCode?: string | null;
  setSelectedDocCode?: (code: string | null) => void;

  // 고지문 데이터
  noticeData: NoticeVersion | null;
  setNoticeData: (data: NoticeVersion | null) => void;

  // 동의 여부
  agreedToNotice: boolean;
  setAgreedToNotice: (agreed: boolean) => void;

  // 업로드된 파일
  file: File | null;
  setFile: (file: File | null) => void;

  // ✅ 이름은 analysisId지만 실제로는 uploadId를 저장
  analysisId: string | null;
  setAnalysisId: (id: string | null) => void;

  // 분석 진행률
  progress: number;
  setProgress: (progress: number | ((prev: number) => number)) => void;

  // 분석 결과 (ResultPage가 기대하는 구조)
  analysisResult: AnalysisResult | null;
  setAnalysisResult: (result: AnalysisResult | null) => void;

  // 에러 메시지
  error: string | null;
  setError: (error: string | null) => void;

  // 전체 리셋
  reset: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  currentStep: "home",
  setCurrentStep: (step) => set({ currentStep: step }),

  selectedType: null,
  setSelectedType: (type) => set({ selectedType: type }),

  // ✅ optional docCode
  selectedDocCode: null,
  setSelectedDocCode: (code) => set({ selectedDocCode: code }),

  noticeData: null,
  setNoticeData: (data) => set({ noticeData: data }),

  agreedToNotice: false,
  setAgreedToNotice: (agreed) => set({ agreedToNotice: agreed }),

  file: null,
  setFile: (file) => set({ file }),

  analysisId: null,
  setAnalysisId: (id) => set({ analysisId: id }),

  progress: 0,
  setProgress: (progress) =>
    set((state) => ({
      progress:
        typeof progress === "function" ? progress(state.progress) : progress,
    })),

  analysisResult: null,
  setAnalysisResult: (result) => set({ analysisResult: result }),

  error: null,
  setError: (error) => set({ error }),

  reset: () =>
    set({
      currentStep: "home",
      selectedType: null,
      selectedDocCode: null,
      noticeData: null,
      agreedToNotice: false,
      file: null,
      analysisId: null,
      progress: 0,
      analysisResult: null,
      error: null,
    }),
}));
