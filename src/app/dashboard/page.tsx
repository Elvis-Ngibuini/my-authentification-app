"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { signOut } from "firebase/auth";
import { useAuth, useUser } from "@/firebase";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Loader2 } from "lucide-react";

export default function DashboardPage() {
    const { user, isUserLoading } = useUser();
    const auth = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!isUserLoading && !user) {
            router.push('/');
        }
    }, [user, isUserLoading, router]);

    const handleSignOut = async () => {
        await signOut(auth);
        router.push('/');
    };

    if (isUserLoading || !user) {
        return (
            <div className="flex min-h-svh w-full items-center justify-center">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
            </div>
        );
    }
    
    return (
        <div className="flex min-h-svh w-full items-center justify-center p-4">
            <Card className="w-full max-w-lg bg-card/60 backdrop-blur-lg border-border/30 shadow-2xl shadow-primary/5">
                <CardHeader className="text-center">
                    <CardTitle className="text-4xl font-headline text-primary">Welcome to your Dashboard</CardTitle>
                    <CardDescription className="pt-2">You have successfully authenticated. Your email is {user.email}.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="text-center text-muted-foreground space-y-4">
                        <p>This is a protected area, a placeholder for your application's main content after a user logs in.</p>
                        <p className="font-bold text-foreground">All your secrets are safe here.</p>
                    </div>
                </CardContent>
                <CardFooter className="flex-col gap-4">
                    <Separator />
                    <Button onClick={handleSignOut} className="w-full" variant="secondary">
                        Log Out
                    </Button>
                </CardFooter>
            </Card>
        </div>
    );
}
