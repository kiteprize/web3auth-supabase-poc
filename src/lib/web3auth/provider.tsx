"use client";

import { Web3AuthProvider } from "@web3auth/modal/react";
import web3AuthContextConfig from "./config";
import { useEffect, useState } from "react";

export const Web3AuthProviderWrapper = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) {
    return null; // 클라이언트 사이드에서만 렌더링
  }

  return (
    <Web3AuthProvider config={web3AuthContextConfig}>
      {children}
    </Web3AuthProvider>
  );
};