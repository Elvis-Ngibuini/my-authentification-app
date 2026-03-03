"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, UserPlus } from "lucide-react";
import Link from 'next/link';
import { useRouter } from "next/navigation";
import { 
  createUserWithEmailAndPassword, 
  sendEmailVerification, 
  type User as FirebaseUser,
  GoogleAuthProvider,
  GithubAuthProvider,
  OAuthProvider,
  signInWithPopup,
  getAdditionalUserInfo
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
import { useToast } from "@/hooks/use-toast";
import { SignUpSchema, type SignUpInput } from "@/lib/schemas";
import { PasswordStrengthIndicator } from "./password-strength-indicator";
import { useAuth, useFirestore, setDocumentNonBlocking } from "@/firebase";
import { Separator } from "@/components/ui/separator";
import { GoogleIcon } from "../icons/google";
import { GithubIcon } from "../icons/github";
import { AppleIcon } from "../icons/apple";

interface SignUpFormProps {
  onSignUpSuccess: (email: string) => void;
}

export function SignUpForm({ onSignUpSuccess }: SignUpFormProps) {
  const { toast } = useToast();
  const router = useRouter();
  const [showPassword, setShowPassword] = React.useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);
  const auth = useAuth();
  const firestore = useFirestore();

  const form = useForm<SignUpInput>({
    resolver: zodResolver(SignUpSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      password: "",
      confirmPassword: "",
      terms: false,
    },
  });

  const password = form.watch("password");

  const createProfileInFirestore = (user: FirebaseUser, data: SignUpInput) => {
    if (!firestore) return;
    const userDocRef = doc(firestore, "users", user.uid);
    const userProfile = {
      id: user.uid,
      email: data.email,
      firstName: data.firstName,
      lastName: data.lastName,
      verified: user.emailVerified,
      locked: false,
      failedAttempts: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    setDocumentNonBlocking(userDocRef, userProfile, { merge: true });
  }

  const createProfileForSocialUser = (user: FirebaseUser) => {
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
        toast({
            title: "Account Created",
            description: "Redirecting to your dashboard...",
        });
      } else {
         toast({
            title: "Login Successful",
            description: "Redirecting to your dashboard...",
        });
      }
      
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
        title: "Sign Up Failed",
        description: description,
      });
    } finally {
      setIsLoading(false);
    }
  }

  async function onSubmit(data: SignUpInput) {
    setIsLoading(true);
    try {
      if (!auth) {
        throw new Error("Firebase Auth is not initialized.");
      }
      const userCredential = await createUserWithEmailAndPassword(auth, data.email, data.password);
      
      createProfileInFirestore(userCredential.user, data);

      await sendEmailVerification(userCredential.user);
      
      toast({
        title: "Account Created",
        description: "Please check your email to verify your account.",
      });
      onSignUpSuccess(data.email);

    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Sign Up Failed",
        description: error.message || "An unexpected error occurred.",
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div className="grid grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="firstName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>First Name</FormLabel>
                  <FormControl>
                    <Input placeholder="John" autoComplete="given-name" {...field} name="firstName" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="lastName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Last Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Doe" autoComplete="family-name" {...field} name="lastName" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email Address</FormLabel>
                <FormControl>
                  <Input type="email" placeholder="name@example.com" autoComplete="email" {...field} name="email" />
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
                      autoComplete="new-password"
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
                <PasswordStrengthIndicator password={password} />
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="confirmPassword"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Confirm Password</FormLabel>
                <div className="relative">
                  <FormControl>
                    <Input
                      type={showConfirmPassword ? "text" : "password"}
                      placeholder="••••••••"
                      autoComplete="new-password"
                      {...field}
                      name="confirmPassword"
                    />
                  </FormControl>
                  <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="absolute right-1 top-1/2 h-7 w-7 -translate-y-1/2 text-muted-foreground"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    >
                      {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </Button>
                </div>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="terms"
            render={({ field }) => (
              <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                <FormControl>
                  <Checkbox
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                </FormControl>
                <div className="space-y-1 leading-none">
                  <FormLabel className="text-sm font-normal">
                    I agree to the{" "}
                    <Button variant="link" asChild className="h-auto p-0"><Link href="#">Terms of Service</Link></Button> and{" "}
                    <Button variant="link" asChild className="h-auto p-0"><Link href="#">Privacy Policy</Link></Button>.
                  </FormLabel>
                  <FormMessage />
                </div>
              </FormItem>
            )}
          />
          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? "Creating Account..." : "Create Account"}
            <UserPlus className="ml-2 h-4 w-4" />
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
