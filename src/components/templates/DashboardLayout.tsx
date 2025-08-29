"use client";

import { Button } from "@/components/atoms";
import { Icon } from "@/components/atoms";
import { ArrowLeft, Home } from "lucide-react";
import Link from "next/link";

interface DashboardLayoutProps {
  children: React.ReactNode;
  title: string;
  description?: string;
  showBackButton?: boolean;
}

export const DashboardLayout = ({ 
  children, 
  title, 
  description,
  showBackButton = true
}: DashboardLayoutProps) => {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          {showBackButton && (
            <Link href="/">
              <Button variant="outline" size="sm" className="gap-2">
                <Icon icon={ArrowLeft} size="sm" />
                메인으로
              </Button>
            </Link>
          )}
          <div className="flex-1">
            <h1 className="text-2xl font-bold">{title}</h1>
            {description && (
              <p className="text-muted-foreground mt-1">{description}</p>
            )}
          </div>
          <Link href="/">
            <Button variant="ghost" size="sm" className="gap-2">
              <Icon icon={Home} size="sm" />
              홈
            </Button>
          </Link>
        </div>

        {/* Main Content */}
        <main className="space-y-6">
          {children}
        </main>

        {/* Footer */}
        <footer className="mt-12 pt-8 border-t text-center text-xs text-muted-foreground">
          <p>Web3Auth + Supabase 하이브리드 아키텍처 POC</p>
        </footer>
      </div>
    </div>
  );
};