"use client";

import { useEffect, useState } from "react";
import { useWeb3AuthState } from "@/hooks/useWeb3AuthState";
import { Button, Card, CardContent, CardHeader, CardTitle, Badge } from "@/components/atoms";
import { UserCard, WalletInfo } from "@/components/molecules";
import { Icon } from "@/components/atoms";
import { LogOut, Info, ArrowRight, Mail } from "lucide-react";
import Link from "next/link";

interface UserProfileProps {
  onShowDetails?: () => void;
  showNavigation?: boolean;
}

export const UserProfile = ({ onShowDetails, showNavigation = true }: UserProfileProps) => {
  const { userInfo, address, logout, getBalance, isAuthenticated } = useWeb3AuthState();
  const [balance, setBalance] = useState<string>("0");
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  useEffect(() => {
    const fetchBalance = async () => {
      if (isAuthenticated && address) {
        const bal = await getBalance();
        setBalance(bal);
      }
    };

    fetchBalance();
  }, [isAuthenticated, address, getBalance]);

  if (!isAuthenticated || !userInfo) {
    return null;
  }

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await logout();
    } finally {
      // State will be cleared by logout, but just in case
      setIsLoggingOut(false);
    }
  };

  const handleCopyAddress = (address: string) => {
    console.log("Address copied:", address);
  };

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <CardTitle className="text-xl">프로필</CardTitle>
          <div className="flex gap-2">
            {onShowDetails && (
              <Button
                onClick={onShowDetails}
                variant="outline"
                size="sm"
                className="gap-2"
              >
                <Icon icon={Info} size="sm" />
                상세 정보
              </Button>
            )}
            <Button
              onClick={handleLogout}
              variant="outline"
              size="sm"
              className="gap-2"
              disabled={isLoggingOut}
            >
              <Icon icon={LogOut} size="sm" />
              {isLoggingOut ? "로그아웃 중..." : "로그아웃"}
            </Button>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* User Info Card */}
        <UserCard
          name={userInfo.name}
          email={userInfo.email}
          profileImage={userInfo.profileImage}
          loginType={userInfo.typeOfLogin}
          size="md"
        />

        {/* Additional User Info */}
        <div className="space-y-4">
          {userInfo.email && (
            <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
              <div className="flex items-center gap-2">
                <Icon icon={Mail} size="sm" className="text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">이메일</p>
                  <p className="font-medium text-sm">{userInfo.email}</p>
                </div>
              </div>
            </div>
          )}

          {/* Wallet Info */}
          <WalletInfo
            address={address}
            balance={balance}
            onCopyAddress={handleCopyAddress}
          />

          {/* Verifier Info */}
          {userInfo.verifier && (
            <div className="p-3 bg-muted rounded-lg">
              <p className="text-sm text-muted-foreground mb-1">검증자</p>
              <Badge variant="outline">{userInfo.verifier}</Badge>
            </div>
          )}
        </div>

        {/* Navigation Links */}
        {showNavigation && (
          <div className="space-y-3 pt-4 border-t">
            <h4 className="font-semibold text-sm text-muted-foreground">
              🚀 SSR + Supabase 기능 체험
            </h4>
            
            <Link href="/dashboard">
              <Button variant="outline" className="w-full justify-between">
                <span>대시보드 (SSR)</span>
                <Icon icon={ArrowRight} size="sm" />
              </Button>
            </Link>
            
            <Link href="/profile">
              <Button variant="outline" className="w-full justify-between">
                <span>프로필 페이지 (SSR)</span>
                <Icon icon={ArrowRight} size="sm" />
              </Button>
            </Link>
            
            <Link href="/notes">
              <Button variant="outline" className="w-full justify-between">
                <span>노트 관리 (CRUD)</span>
                <Icon icon={ArrowRight} size="sm" />
              </Button>
            </Link>
            
            <div className="text-xs text-muted-foreground text-center pt-2">
              ✅ 서버사이드 세션 인증 동작 확인
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};