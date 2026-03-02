"use client";

import { cn } from "@/lib/utils";
import React, { useMemo } from "react";

interface PasswordStrengthIndicatorProps {
  password?: string;
}

const strengthLevels = [
  { label: "Weak", color: "bg-red-500", width: "w-1/4" },
  { label: "Fair", color: "bg-orange-500", width: "w-1/2" },
  { label: "Strong", color: "bg-yellow-500", width: "w-3/4" },
  { label: "Excellent", color: "bg-green-500", width: "w-full" },
];

export function PasswordStrengthIndicator({ password = "" }: PasswordStrengthIndicatorProps) {
  const strength = useMemo(() => {
    let score = 0;
    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^a-zA-Z0-9]/.test(password)) score++;
    return score;
  }, [password]);

  if (!password) {
    return null;
  }
  
  const currentStrength = strengthLevels[strength > 0 ? strength - 1 : 0];

  return (
    <div className="space-y-1.5 pt-1">
      <div className="relative h-1 w-full rounded-full bg-muted">
        <div
          className={cn(
            "h-1 rounded-full transition-all duration-300",
            strength > 0 ? currentStrength.color : 'bg-transparent',
            strength > 0 ? currentStrength.width : 'w-0'
          )}
        />
      </div>
      <p className="text-xs text-muted-foreground">
        {strength > 0 ? `${currentStrength.label} password` : "Password strength"}
      </p>
    </div>
  );
}
