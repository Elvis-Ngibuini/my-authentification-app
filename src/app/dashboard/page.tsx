import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import Link from "next/link";

export default function DashboardPage() {
    return (
        <div className="flex min-h-svh w-full items-center justify-center p-4">
            <Card className="w-full max-w-lg bg-card/60 backdrop-blur-lg border-border/30 shadow-2xl shadow-primary/5">
                <CardHeader className="text-center">
                    <CardTitle className="text-4xl font-headline text-primary">Welcome to your Dashboard</CardTitle>
                    <CardDescription className="pt-2">You have successfully authenticated.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="text-center text-muted-foreground space-y-4">
                        <p>This is a protected area, a placeholder for your application's main content after a user logs in.</p>
                        <p className="font-bold text-foreground">All your secrets are safe here.</p>
                    </div>
                </CardContent>
                <CardFooter className="flex-col gap-4">
                    <Separator />
                    <Button asChild className="w-full" variant="secondary">
                        <Link href="/">Log Out</Link>
                    </Button>
                </CardFooter>
            </Card>
        </div>
    );
}
