"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Send } from "lucide-react";
import { sendPasswordResetEmail } from "firebase/auth";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { ForgotPasswordSchema, type ForgotPasswordInput } from "@/lib/schemas";
import { useAuth } from "@/firebase";

interface ForgotPasswordFormProps {
  onBack: () => void;
  email: string;
}

export function ForgotPasswordForm({ onBack, email }: ForgotPasswordFormProps) {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = React.useState(false);
  const auth = useAuth();

  const form = useForm<ForgotPasswordInput>({
    resolver: zodResolver(ForgotPasswordSchema),
    defaultValues: {
      email: email || "",
    },
  });

  async function onSubmit(data: ForgotPasswordInput) {
    setIsLoading(true);
    try {
       if (!auth) {
        throw new Error("Firebase Auth is not initialized.");
      }
      await sendPasswordResetEmail(auth, data.email);
      toast({
        title: "Reset Link Sent",
        description: `If an account exists for ${data.email}, a password reset link has been sent.`,
      });
      onBack();
    } catch (error: any) {
      console.error("Password Reset Error:", error);
      toast({
        variant: "destructive",
        title: "Error Sending Reset Link",
        description: error.message || "An unexpected error occurred. Please check the console for details.",
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email Address</FormLabel>
                <FormControl>
                  <Input
                    type="email"
                    placeholder="name@example.com"
                    autoComplete="email"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? "Sending..." : "Send Reset Link"}
            <Send className="ml-2 h-4 w-4" />
          </Button>
        </form>
      </Form>
      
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
