"use client";

interface AuthLayoutProps {
  children: React.ReactNode;
  title?: string;
  description?: string;
}

export const AuthLayout = ({ 
  children, 
  title = "Web3Auth + Supabase POC", 
  description = "Web3Auth를 활용한 하이브리드 아키텍처 및 Supabase 백엔드 통합"
}: AuthLayoutProps) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/20">
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col items-center justify-center min-h-[calc(100vh-4rem)]">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold tracking-tight mb-2">
              {title}
            </h1>
            <p className="text-muted-foreground max-w-md mx-auto">
              {description}
            </p>
          </div>

          {/* Main Content */}
          <div className="w-full max-w-md">
            {children}
          </div>

          {/* Footer */}
          <div className="mt-8 text-center text-xs text-muted-foreground">
            <p>하이브리드 아키텍처 POC - 클라이언트 인증 + 서버사이드 데이터</p>
          </div>
        </div>
      </div>
    </div>
  );
};