"use client";

import { useState } from "react";
import { Button } from "@/components/atoms";
import { Icon } from "@/components/atoms";
import { Wallet, Key, Copy, CheckIcon } from "lucide-react";

interface WalletInfoProps {
  address?: string;
  balance?: string;
  onCopyAddress?: (address: string) => void;
}

export const WalletInfo = ({ address, balance = "0", onCopyAddress }: WalletInfoProps) => {
  const [copied, setCopied] = useState(false);

  const truncateAddress = (addr: string) => {
    if (!addr) return "";
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      onCopyAddress?.(text);
    } catch (err) {
      console.error('Failed to copy: ', err);
    }
  };

  if (!address) return null;

  return (
    <div className="space-y-4">
      {/* Wallet Address */}
      <div className="p-3 bg-muted rounded-lg">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Icon icon={Key} size="sm" className="text-muted-foreground" />
            <p className="text-sm text-muted-foreground">지갑 주소</p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => copyToClipboard(address)}
            className="h-6 w-6 p-0"
          >
            {copied ? (
              <Icon icon={CheckIcon} size="sm" className="text-green-600" />
            ) : (
              <Icon icon={Copy} size="sm" />
            )}
          </Button>
        </div>
        <p className="font-mono text-xs break-all">
          {truncateAddress(address)}
        </p>
      </div>

      {/* Balance */}
      <div className="p-3 bg-muted rounded-lg">
        <div className="flex items-center gap-2 mb-1">
          <div className="h-4 w-4 rounded-full bg-gradient-to-r from-purple-500 to-blue-500" />
          <p className="text-sm text-muted-foreground">ETH 잔액</p>
        </div>
        <p className="font-medium">{balance} ETH</p>
      </div>
    </div>
  );
};