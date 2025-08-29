"use client";

import { Suspense } from "react";
import { AuthLayout } from "@/components/templates";
import { AuthenticationSection } from "@/components/organisms";
import { LoadingSpinner } from "@/components/atoms";

const AuthFallback = () => (
  <div className="flex flex-col items-center space-y-4">
    <LoadingSpinner size="md" />
    <p className="text-muted-foreground">로딩 중...</p>
  </div>
);

interface MainPageProps {
  onShowDetails?: () => void;
}

export const MainPage = ({ onShowDetails }: MainPageProps) => {
  return (
    <AuthLayout>
      <Suspense fallback={<AuthFallback />}>
        <AuthenticationSection onShowDetails={onShowDetails} />
      </Suspense>
    </AuthLayout>
  );
};