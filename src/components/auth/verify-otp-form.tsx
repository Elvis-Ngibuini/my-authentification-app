"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { MailCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { OtpSchema, type OtpInput as OtpInputType } from "@/lib/schemas";
import { OtpInput } from "./otp-input";

interface VerifyOtpFormProps {
  email: string;
  onBack: () => void;
  onVerifySuccess: () => void;
}

export function VerifyOtpForm({ email, onBack, onVerifySuccess }: VerifyOtpFormProps) {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = React.useState(false);
  const [isResending, setIsResending] = React.useState(false);

  const form = useForm<OtpInputType>({
    resolver: zodResolver(OtpSchema),
    defaultValues: {
      otp: "",
    },
  });

  async function onSubmit(data: OtpInputType) {
    setIsLoading(true);
    // Mock API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    if (data.otp === "123456") {
      toast({
        title: "Verification Successful",
        description: "Your account has been verified.",
      });
      onVerifySuccess();
    } else {
      toast({
        variant: "destructive",
        title: "Verification Failed",
        description: "The code you entered is incorrect.",
      });
      form.reset();
    }
    setIsLoading(false);
  }

  async function handleResendCode() {
    setIsResending(true);
    // Mock API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    toast({
      title: "Code Resent",
      description: `A new verification code has been sent to ${email}.`,
    });
    setIsResending(false);
  }

  return (
    <div className="flex flex-col gap-6 items-center text-center">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="w-full space-y-6">
          <FormField
            control={form.control}
            name="otp"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="sr-only">One-Time Password</FormLabel>
                <FormControl>
                  <OtpInput {...field} onComplete={form.handleSubmit(onSubmit)} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? "Verifying..." : "Verify Account"}
            <MailCheck className="ml-2 h-4 w-4" />
          </Button>
        </form>
      </Form>
      
      <div className="text-sm text-muted-foreground">
        Didn't receive a code?{" "}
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
