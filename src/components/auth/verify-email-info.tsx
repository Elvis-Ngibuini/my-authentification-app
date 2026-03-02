"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { sendEmailVerification } from "firebase/auth";

import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/firebase";

interface VerifyEmailInfoProps {
  email: string;
  onBack: () => void;
}

export function VerifyEmailInfo({ email, onBack }: VerifyEmailInfoProps) {
  const { toast } = useToast();
  const [isResending, setIsResending] = React.useState(false);
  const auth = useAuth();
  const router = useRouter();

  React.useEffect(() => {
    if (!auth) return;

    const interval = setInterval(async () => {
      const currentUser = auth.currentUser;
      if (currentUser) {
        await currentUser.reload();
        if (currentUser.emailVerified) {
          clearInterval(interval);
          toast({
            title: "Success!",
            description: "Your email has been verified. Redirecting...",
          });
          router.refresh();
        }
      }
    }, 3000); // Check every 3 seconds

    return () => clearInterval(interval);
  }, [auth, router, toast]);

  async function handleResendCode() {
    setIsResending(true);
    const currentUser = auth?.currentUser;

    if (currentUser) {
      try {
        await sendEmailVerification(currentUser);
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
        description: "Could not find a user session. Please try signing in again.",
      });
    }
    setIsResending(false);
  }

  return (
    <div className="flex flex-col gap-6 items-center text-center">
      <p className="text-muted-foreground">
        Please check your inbox (and spam folder) for a verification link to activate your account. This page will update automatically once you are verified.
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
