"use client";

import { useState } from 'react';
import { Lock, ShieldCheck } from 'lucide-react';

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { SignInForm } from './sign-in-form';
import { SignUpForm } from './sign-up-form';
import { VerifyEmailInfo } from './verify-email-info';
import { ForgotPasswordForm } from './forgot-password-form';

type AuthView = 'tabs' | 'verify' | 'forgot';

export function AuthForm() {
  const [view, setView] = useState<AuthView>('tabs');
  const [email, setEmail] = useState('');

  const handleSignUpSuccess = (email: string) => {
    setEmail(email);
    setView('verify');
  };

  const handleVerificationNeeded = (email: string) => {
    setEmail(email);
    setView('verify');
  };

  const handleForgotRequest = (email: string) => {
    setEmail(email);
    setView('forgot');
  };
  
  const handleBackToLogin = () => {
    setView('tabs');
  }

  const getHeaderContent = () => {
    switch(view) {
      case 'verify':
        return { title: 'Check your email', description: `We've sent a verification link to ${email}` };
      case 'forgot':
        return { title: 'Forgot Password', description: 'Enter your email to receive a password reset link' };
      case 'tabs':
      default:
        return { title: 'Vault Auth', description: 'Securely access your account' };
    }
  }

  const { title, description } = getHeaderContent();

  return (
    <Card className="w-full max-w-md bg-card/60 backdrop-blur-lg border-border/30 shadow-2xl shadow-primary/5">
      <CardHeader className="text-center">
        <CardTitle className="text-4xl font-headline text-primary">{title}</CardTitle>
        <CardDescription className="pt-2">{description}</CardDescription>
      </CardHeader>

      <CardContent>
        {view === 'tabs' && (
          <Tabs defaultValue="sign-in" className="w-full">
            <TabsList className="grid w-full grid-cols-2 bg-muted/50">
              <TabsTrigger value="sign-in">Sign In</TabsTrigger>
              <TabsTrigger value="sign-up">Create Account</TabsTrigger>
            </TabsList>
            <TabsContent value="sign-in" className="pt-4">
              <SignInForm onForgotPassword={handleForgotRequest} onVerificationNeeded={handleVerificationNeeded} />
            </TabsContent>
            <TabsContent value="sign-up" className="pt-4">
              <SignUpForm onSignUpSuccess={handleSignUpSuccess} />
            </TabsContent>
          </Tabs>
        )}
        {view === 'verify' && (
          <VerifyEmailInfo email={email} onBack={handleBackToLogin} />
        )}
        {view === 'forgot' && (
          <ForgotPasswordForm onBack={handleBackToLogin} email={email} />
        )}
      </CardContent>

      <CardFooter className="flex-col gap-4 text-center text-xs text-muted-foreground">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-secondary" />
            <span>SOC 2 Type II</span>
          </div>
           <div className="flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-secondary" />
            <span>MFA Ready</span>
          </div>
           <div className="flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-secondary" />
            <span>GDPR Compliant</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Lock className="h-3 w-3" />
          <span>256-bit SSL Encryption · Zero-knowledge security</span>
        </div>
      </CardFooter>
    </Card>
  );
}
