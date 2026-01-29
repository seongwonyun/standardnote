// // frontend/lib/api.ts
// import axios, { AxiosError } from "axios";
// import type {
//   NoticeVersion,
//   ContractType,
//   ChecklistItem,
//   AnalysisResponse,
//   UploadResponse,
// } from "@/types";

// const API_BASE_URL =
//   process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

// const apiClient = axios.create({
//   baseURL: API_BASE_URL,
//   headers: { "Content-Type": "application/json" },
//   withCredentials: true,
// });

// // (선택) 디버깅 인터셉터 유지
// apiClient.interceptors.request.use(
//   (config) => {
//     console.log(
//       "🚀 API 요청:",
//       config.method?.toUpperCase()
//       // config.baseURL + config.url
//     );
//     console.log("📦 요청 데이터:", config.data);
//     return config;
//   },
//   (error) => {
//     console.error("❌ 요청 오류:", error);
//     return Promise.reject(error);
//   }
// );

// apiClient.interceptors.response.use(
//   (response) => {
//     console.log("✅ API 응답:", response.status, response.data);
//     return response;
//   },
//   (error: AxiosError) => {
//     console.error(
//       "❌ 응답 오류:",
//       error.response?.status,
//       error.response?.data
//     );
//     return Promise.reject(error);
//   }
// );

// export const api = {
//   // 고지문 조회: GET /api/notice/current
//   async getNotice(): Promise<NoticeVersion> {
//     const response = await apiClient.get<NoticeVersion>("/notice/current");
//     return response.data;
//   },

//   // 동의 기록: POST /api/consent
//   // ✅ 백엔드가 요구하는 noticeVersion(문자열)을 전송
//   async submitConsent(noticeVersion: string): Promise<void> {
//     if (!noticeVersion) {
//       throw new Error("noticeVersion이 비어있습니다.");
//     }

//     const requestData = { noticeVersion };
//     await apiClient.post("/consent", requestData);
//   },

//   // 계약 유형 목록 조회
//   async getContractTypes(): Promise<ContractType[]> {
//     const response = await apiClient.get<ContractType[]>("/contract-types");
//     return response.data;
//   },

//   // 체크리스트 항목 조회
//   async getChecklist(contractType: string): Promise<ChecklistItem[]> {
//     const response = await apiClient.get<ChecklistItem[]>(
//       `/checklist/${contractType}`
//     );
//     return response.data;
//   },

//   // 파일 업로드
//   async uploadFile(file: File, contractType: string): Promise<UploadResponse> {
//     const formData = new FormData();
//     formData.append("file", file);
//     formData.append("contractType", contractType);

//     const response = await apiClient.post<UploadResponse>("/upload", formData, {
//       headers: { "Content-Type": "multipart/form-data" },
//     });
//     return response.data;
//   },

//   // 분석 결과 조회
//   async getAnalysisResult(analysisId: string): Promise<AnalysisResponse> {
//     const response = await apiClient.get<AnalysisResponse>(
//       `/result/${analysisId}`
//     );
//     return response.data;
//   },
// };

// frontend/lib/api.ts
import axios, { AxiosError } from "axios";
import type {
  NoticeVersion,
  ContractType,
  ChecklistItem,
  AnalysisResponse,
  UploadResponse,
} from "@/types";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api";

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  // ❌ Content-Type을 전역으로 고정하지 마세요.
  // headers: { "Content-Type": "application/json" },
  withCredentials: true,
});

// (선택) 디버깅 인터셉터
apiClient.interceptors.request.use(
  (config) => {
    console.log("🚀 API 요청:", config.method?.toUpperCase(), config.url);

    // FormData면 keys만 출력 (req.file 디버깅에 도움)
    if (config.data instanceof FormData) {
      console.log("📦 FormData keys:", Array.from(config.data.keys()));
    } else {
      console.log("📦 요청 데이터:", config.data);
    }

    return config;
  },
  (error) => {
    console.error("❌ 요청 오류:", error);
    return Promise.reject(error);
  },
);

apiClient.interceptors.response.use(
  (response) => {
    console.log("✅ API 응답:", response.status, response.data);
    return response;
  },
  (error: AxiosError) => {
    console.error(
      "❌ 응답 오류:",
      error.response?.status,
      error.response?.data,
    );
    return Promise.reject(error);
  },
);

export const api = {
  // 고지문 조회: GET /api/notice/current
  async getNotice(): Promise<NoticeVersion> {
    const response = await apiClient.get<NoticeVersion>("/notice/current");
    return response.data;
  },

  // 동의 기록: POST /api/consent
  async submitConsent(noticeVersion: string): Promise<void> {
    if (!noticeVersion) {
      throw new Error("noticeVersion이 비어있습니다.");
    }
    await apiClient.post("/consent", { noticeVersion });
  },

  // 계약 유형 목록 조회
  async getContractTypes(): Promise<ContractType[]> {
    const response = await apiClient.get<ContractType[]>("/contract-types");
    return response.data;
  },

  // 체크리스트 항목 조회
  async getChecklist(contractType: string): Promise<ChecklistItem[]> {
    const response = await apiClient.get<ChecklistItem[]>(
      `/checklist/${contractType}`,
    );
    return response.data;
  },

  // 파일 업로드
  async uploadFile(file: File, contractType: string): Promise<UploadResponse> {
    const formData = new FormData();
    formData.append("file", file); // ✅ key = "file"
    formData.append("contractType", contractType);

    // ✅ headers에 multipart/form-data를 직접 넣지 마세요.
    // axios가 boundary 포함해서 자동 설정합니다.
    const response = await apiClient.post<UploadResponse>("/upload", formData);
    return response.data;
  },

  // 분석 결과 조회
  async getAnalysisResult(analysisId: string): Promise<AnalysisResponse> {
    const response = await apiClient.get<AnalysisResponse>(
      `/result/${analysisId}`,
    );
    return response.data;
  },
};
