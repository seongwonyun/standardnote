"use client";

import { useState } from "react";
import { Upload, FileText, Shield } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { api } from "@/lib/api";

export default function UploadPage() {
  const {
    setCurrentStep,
    selectedType, // 예: "wedding_venue"
    file,
    setFile,
    setAnalysisId, // store 이름 유지 (여기에 uploadId를 넣어도 됨)
    setError,
  } = useAppStore();

  const [uploading, setUploading] = useState(false);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (!selectedFile) return;

    // 파일 크기 체크 (10MB)
    if (selectedFile.size > 10 * 1024 * 1024) {
      alert("파일 크기는 10MB 이하여야 합니다.");
      return;
    }

    // 파일 형식 체크
    const allowedTypes = [
      "application/pdf",
      "image/jpeg",
      "image/png",
      "image/jpg",
    ];
    if (!allowedTypes.includes(selectedFile.type)) {
      alert("PDF, JPG, PNG 파일만 업로드 가능합니다.");
      return;
    }

    setFile(selectedFile);
    setError(null);
  };

  const handleUpload = async () => {
    if (!file || !selectedType) return;

    setUploading(true);
    setError(null);

    try {
      const response: any = await api.uploadFile(file, selectedType);

      if (!response?.success) {
        throw new Error(response?.error || "업로드 실패");
      }

      // ✅ 업로드 ID 키가 어떤 이름으로 오든 대응 (uploadId / analysisId / id)
      const id =
        response.uploadId ?? response.analysisId ?? response.id ?? null;

      if (!id) {
        throw new Error(
          "업로드 응답에 ID가 없습니다. (uploadId/analysisId/id 중 하나가 필요합니다)",
        );
      }

      // ✅ store 필드명은 analysisId지만 실제로는 uploadId를 저장해도 됨
      setAnalysisId(String(id));

      // 다음 단계로 이동
      setCurrentStep("analyzing");
    } catch (error: any) {
      console.error("업로드 오류:", error);
      setError(
        error?.response?.data?.error ||
          error?.message ||
          "파일 업로드 중 오류가 발생했습니다.",
      );
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-3xl mx-auto px-4">
        <button
          onClick={() => setCurrentStep("consent")}
          className="text-blue-600 hover:text-blue-700 mb-6 flex items-center"
        >
          ← 이전으로
        </button>

        <div className="bg-white rounded-xl shadow-lg p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            계약서를 업로드하세요
          </h2>

          <div
            onClick={() => document.getElementById("fileInput")?.click()}
            className="border-2 border-dashed border-gray-300 rounded-xl p-12 text-center hover:border-blue-500 transition-all cursor-pointer"
          >
            {file ? (
              <div>
                <FileText className="w-16 h-16 text-green-500 mx-auto mb-4" />
                <p className="text-gray-900 font-medium mb-2">{file.name}</p>
                <p className="text-gray-500 text-sm">
                  {(file.size / 1024 / 1024).toFixed(2)} MB
                </p>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setFile(null);
                    setError(null);
                  }}
                  className="text-red-600 hover:text-red-700 mt-4 text-sm"
                >
                  파일 제거
                </button>
              </div>
            ) : (
              <div>
                <Upload className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-700 font-medium mb-2">
                  클릭하여 파일을 선택하거나 드래그하여 업로드
                </p>
                <p className="text-gray-500 text-sm">
                  PDF, JPG, PNG 파일 (최대 10MB)
                </p>
              </div>
            )}
          </div>

          <input
            id="fileInput"
            type="file"
            accept=".pdf,.jpg,.jpeg,.png"
            onChange={handleFileSelect}
            className="hidden"
          />

          <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h3 className="font-bold text-gray-900 mb-2 flex items-center">
              <Shield className="w-5 h-5 mr-2 text-blue-600" />
              개인정보 보호
            </h3>
            <p className="text-gray-700 text-sm">
              업로드된 계약서는 자동으로 민감정보가 마스킹 처리됩니다.
              주민등록번호, 전화번호, 계좌번호 등은 안전하게 가려집니다.
            </p>
          </div>

          <button
            onClick={handleUpload}
            disabled={!file || uploading}
            className={`
              w-full mt-6 py-4 rounded-lg font-bold text-lg transition-all
              ${
                file && !uploading
                  ? "bg-orange-500 hover:bg-orange-600 text-white"
                  : "bg-gray-300 text-gray-500 cursor-not-allowed"
              }
            `}
          >
            {uploading ? "업로드 중..." : "분석 시작하기"}
          </button>
        </div>
      </div>
    </div>
  );
}
