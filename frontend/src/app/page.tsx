// frontend/app/page.tsx

"use client";

import { useAppStore } from "@/store/useAppStore";
import HomePage from "@/components/HomePage";
import SelectTypePage from "@/components/SelectTypePage";
import ConsentPage from "@/components/ConsentPage";
import UploadPage from "@/components/UploadPage";
import AnalyzingPage from "@/components/AnalyzingPage";
import ResultPage from "@/components/ResultPage";

export default function Home() {
  const currentStep = useAppStore((state) => state.currentStep);

  return (
    <main>
      {currentStep === "home" && <HomePage />}
      {currentStep === "select" && <SelectTypePage />}
      {currentStep === "consent" && <ConsentPage />}
      {currentStep === "upload" && <UploadPage />}
      {currentStep === "analyzing" && <AnalyzingPage />}
      {currentStep === "result" && <ResultPage />}
    </main>
  );
}
