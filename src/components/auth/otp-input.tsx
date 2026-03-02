"use client";

import { cn } from "@/lib/utils";
import React, { useRef, useState, useImperativeHandle, forwardRef } from "react";

const INPUT_COUNT = 6;

interface OtpInputProps extends React.ComponentPropsWithoutRef<"input"> {
  onComplete?: (otp: string) => void;
}

export const OtpInput = forwardRef<HTMLInputElement, OtpInputProps>(
  ({ className, onComplete, onChange, ...props }, ref) => {
    const [otp, setOtp] = useState<string[]>(new Array(INPUT_COUNT).fill(""));
    const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

    useImperativeHandle(ref, () => inputRefs.current[0]!, []);

    const handleChange = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value;
      const newOtp = [...otp];
      newOtp[index] = value.slice(-1);
      setOtp(newOtp);

      const otpString = newOtp.join("");
      if (onChange) {
        // Create a synthetic event
        const syntheticEvent = {
          target: { value: otpString, name: props.name || "" } as HTMLInputElement,
        } as React.ChangeEvent<HTMLInputElement>;
        onChange(syntheticEvent);
      }

      if (value && index < INPUT_COUNT - 1) {
        inputRefs.current[index + 1]?.focus();
      }

      if (otpString.length === INPUT_COUNT && onComplete) {
        onComplete(otpString);
      }
    };

    const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Backspace" && !otp[index] && index > 0) {
        inputRefs.current[index - 1]?.focus();
      }
    };

    const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
      e.preventDefault();
      const pasteData = e.clipboardData.getData("text").slice(0, INPUT_COUNT);
      const newOtp = new Array(INPUT_COUNT).fill("");
      for (let i = 0; i < pasteData.length; i++) {
        newOtp[i] = pasteData[i];
      }
      setOtp(newOtp);

      const otpString = newOtp.join("");
      if (onChange) {
        const syntheticEvent = {
          target: { value: otpString, name: props.name || "" } as HTMLInputElement,
        } as React.ChangeEvent<HTMLInputElement>;
        onChange(syntheticEvent);
      }
      
      const lastFilledIndex = Math.min(pasteData.length, INPUT_COUNT - 1);
      inputRefs.current[lastFilledIndex]?.focus();

      if (otpString.length === INPUT_COUNT && onComplete) {
        onComplete(otpString);
      }
    };

    return (
      <div className="flex justify-center gap-2">
        {otp.map((value, index) => (
          <input
            key={index}
            ref={(el) => (inputRefs.current[index] = el)}
            type="text"
            inputMode="numeric"
            maxLength={1}
            value={value}
            onChange={(e) => handleChange(index, e)}
            onKeyDown={(e) => handleKeyDown(index, e)}
            onPaste={handlePaste}
            className={cn(
              "h-12 w-10 sm:h-14 sm:w-12 text-center text-xl sm:text-2xl font-bold rounded-md border-2 border-input bg-transparent text-foreground transition-all duration-200",
              "focus:border-primary focus:ring-2 focus:ring-primary/50 focus:outline-none",
              "disabled:cursor-not-allowed disabled:opacity-50",
              otp[index] && "border-primary/50",
              className
            )}
            autoComplete="one-time-code"
            name={`otp-${index}`}
            id={`otp-${index}`}
          />
        ))}
      </div>
    );
  }
);

OtpInput.displayName = "OtpInput";
