"use client";

import * as React from "react";
import { sendEmailVerification } from "firebase/auth";

import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/firebase";

interface VerifyOtpFormProps {
  email: string;
  onBack: () => void;
}

export function VerifyOtpForm({ email, onBack }: VerifyOtpFormProps) {
  const { toast } = useToast();
  const [isResending, setIsResending] = React.useState(false);
  const auth = useAuth();

  async function handleResendCode() {
    setIsResending(true);
    const user = auth.currentUser;

    if (user) {
        try {
            await sendEmailVerification(user);
            toast({
                title: "Verification Email Sent",
                description: `A new verification link has been sent to ${email}.`,
            });
        } catch (error: any) {
            toast({
                variant: "destructive",
                title: "Error",
                description: error.message || "Failed to send verification email.",
            });
        }
    } else {
        toast({
            variant: "destructive",
            title: "Not Logged In",
            description: "Could not find a user to send a verification email to. Please try logging in again.",
        });
    }
    setIsResending(false);
  }

  return (
    <div className="flex flex-col gap-6 items-center text-center">
      <p className="text-muted-foreground">
        Please check your inbox (and spam folder) for a verification link to activate your account.
      </p>
      
      <div className="text-sm text-muted-foreground">
        Didn't receive the email?{" "}
        <Button
          type="button"
          variant="link"
          className="h-auto p-0"
          onClick={handleResendCode}
          disabled={isResending}
        >
          {isResending ? "Resending..." : "Resend"}
        </Button>
      </div>

      <Button
        type="button"
        variant="ghost"
        className="text-sm text-muted-foreground"
        onClick={onBack}
      >
        &larr; Back to login
      </Button>
    </div>
  );
}
