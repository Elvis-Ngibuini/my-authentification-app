"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, LogIn } from "lucide-react";
import { useRouter } from "next/navigation";
import { 
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  GithubAuthProvider,
  OAuthProvider,
  signInWithPopup,
  getAdditionalUserInfo,
  type User
} from "firebase/auth";
import { doc } from "firebase/firestore";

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
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { SignInSchema, type SignInInput } from "@/lib/schemas";
import { GoogleIcon } from "../icons/google";
import { GithubIcon } from "../icons/github";
import { AppleIcon } from "../icons/apple";
import { useAuth, useFirestore, setDocumentNonBlocking } from "@/firebase";

interface SignInFormProps {
  onForgotPassword: (email: string) => void;
  onVerificationNeeded: (email: string) => void;
}

export function SignInForm({ onForgotPassword, onVerificationNeeded }: SignInFormProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [showPassword, setShowPassword] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);
  const auth = useAuth();
  const firestore = useFirestore();

  const form = useForm<SignInInput>({
    resolver: zodResolver(SignInSchema),
    defaultValues: {
      email: "",
      password: "",
      rememberMe: false,
    },
  });

  const createProfileForSocialUser = (user: User) => {
    if (!firestore || !user.email) return;

    const nameParts = user.displayName?.split(" ") || ["", ""];
    const firstName = nameParts[0];
    const lastName = nameParts.slice(1).join(" ") || firstName;

    const userDocRef = doc(firestore, "users", user.uid);
    const userProfile = {
      id: user.uid,
      email: user.email,
      firstName: firstName,
      lastName: lastName,
      verified: user.emailVerified,
      locked: false,
      failedAttempts: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setDocumentNonBlocking(userDocRef, userProfile, { merge: true });
  }

  const handleSocialSignIn = async (providerName: 'google' | 'github' | 'apple') => {
    setIsLoading(true);
    let provider;
    switch (providerName) {
      case 'google':
        provider = new GoogleAuthProvider();
        break;
      case 'github':
        provider = new GithubAuthProvider();
        break;
      case 'apple':
        provider = new OAuthProvider('apple.com');
        break;
    }

    try {
      if (!auth) {
        throw new Error("Firebase Auth is not initialized.");
      }
      const result = await signInWithPopup(auth, provider);
      const additionalUserInfo = getAdditionalUserInfo(result);

      if (additionalUserInfo?.isNewUser) {
        createProfileForSocialUser(result.user);
      }

      toast({
        title: "Login Successful",
        description: "Redirecting to your dashboard...",
      });
      router.push("/dashboard");

    } catch (error: any) {
      let description = "An unexpected error occurred. Please try again.";
      if (error.code) {
        switch (error.code) {
          case 'auth/operation-not-allowed':
            description = `Sign-in with ${providerName} is not enabled. Please enable it in your Firebase project settings.`;
            break;
          case 'auth/popup-blocked-by-browser':
            description = "Sign-in popup was blocked by the browser. Please allow popups and try again.";
            break;
          case 'auth/cancelled-popup-request':
            description = "The sign-in flow was cancelled. Please try again.";
            break;
          default:
            description = error.message;
            break;
        }
      }
      toast({
        variant: "destructive",
        title: "Login Failed",
        description: description,
      });
    } finally {
      setIsLoading(false);
    }
  }

  async function onSubmit(data: SignInInput) {
    setIsLoading(true);
    try {
      if (!auth) {
        throw new Error("Firebase Auth is not initialized.");
      }
      const userCredential = await signInWithEmailAndPassword(auth, data.email, data.password);
      if (!userCredential.user.emailVerified) {
        toast({
            variant: "destructive",
            title: "Email not verified",
            description: "Please verify your email before logging in.",
        });
        onVerificationNeeded(data.email);
      } else {
        toast({
          title: "Login Successful",
          description: "Redirecting to your dashboard...",
        });
        router.push("/dashboard");
      }
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Login Failed",
        description: error.message || "Invalid email or password.",
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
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
                    name="email"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Password</FormLabel>
                <div className="relative">
                  <FormControl>
                    <Input
                      type={showPassword ? "text" : "password"}
                      placeholder="••••••••"
                      autoComplete="current-password"
                      {...field}
                      name="password"
                    />
                  </FormControl>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="absolute right-1 top-1/2 h-7 w-7 -translate-y-1/2 text-muted-foreground"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </Button>
                </div>
                <FormMessage />
              </FormItem>
            )}
          />
          <div className="flex items-center justify-between">
            <FormField
              control={form.control}
              name="rememberMe"
              render={({ field }) => (
                <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                  <div className="space-y-1 leading-none">
                    <FormLabel className="text-sm font-normal">Remember me</FormLabel>
                  </div>
                </FormItem>
              )}
            />
            <Button
              type="button"
              variant="link"
              className="h-auto p-0 text-sm font-normal"
              onClick={() => onForgotPassword(form.getValues("email"))}
            >
              Forgot password?
            </Button>
          </div>
          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? "Signing In..." : "Sign In"}
            <LogIn className="ml-2 h-4 w-4" />
          </Button>
        </form>
      </Form>
      
      <div className="relative">
        <Separator />
        <span className="absolute left-1/2 -top-3 -translate-x-1/2 bg-card px-2 text-xs text-muted-foreground">
          or continue with
        </span>
      </div>

      <div className="grid gap-3">
        <Button variant="outline" onClick={() => handleSocialSignIn('google')} disabled={isLoading}>
          <GoogleIcon />
          Continue with Google
        </Button>
        <Button variant="outline" onClick={() => handleSocialSignIn('github')} disabled={isLoading}>
          <GithubIcon />
          Continue with Github
        </Button>
        <Button variant="outline" onClick={() => handleSocialSignIn('apple')} disabled={isLoading}>
          <AppleIcon />
          Continue with Apple
        </Button>
      </div>
    </div>
  );
}
