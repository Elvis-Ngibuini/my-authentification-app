"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { signOut } from "firebase/auth";
import { useAuth, useUser, useFirestore, useDoc, useCollection, useMemoFirebase, addDocumentNonBlocking, deleteDocumentNonBlocking } from "@/firebase";
import { doc, collection, query, orderBy, serverTimestamp } from "firebase/firestore";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Loader2, Trash2 } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";

// A simple interface for our user profile data
interface UserProfile {
    firstName: string;
    lastName: string;
    email: string;
}

// Interface for a single note
interface Note {
    id: string;
    content: string;
    createdAt: any; // Firestore timestamp
}

// Zod schema for the note form
const NoteSchema = z.object({
    content: z.string().min(1, "Note content cannot be empty.").max(1000, "Note content is too long."),
});
type NoteInput = z.infer<typeof NoteSchema>;


export default function DashboardPage() {
    const { user, isUserLoading } = useUser();
    const auth = useAuth();
    const firestore = useFirestore();
    const router = useRouter();
    const { toast } = useToast();
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Memoize the document reference to prevent re-creating it on every render
    const userDocRef = useMemoFirebase(() => {
        if (!firestore || !user) return null;
        return doc(firestore, 'users', user.uid);
    }, [firestore, user]);

    const { data: userProfile, isLoading: isProfileLoading } = useDoc<UserProfile>(userDocRef);
    
    // Memoize the collection reference for notes
    const notesCollectionRef = useMemoFirebase(() => {
        if (!firestore || !user) return null;
        return collection(firestore, 'users', user.uid, 'notes');
    }, [firestore, user]);

    // Memoize the query for notes
    const notesQuery = useMemoFirebase(() => {
        if (!notesCollectionRef) return null;
        return query(notesCollectionRef, orderBy("createdAt", "desc"));
    }, [notesCollectionRef]);
    
    const { data: notes, isLoading: areNotesLoading } = useCollection<Note>(notesQuery);

    const form = useForm<NoteInput>({
        resolver: zodResolver(NoteSchema),
        defaultValues: {
            content: "",
        },
    });

    useEffect(() => {
        if (!isUserLoading && !user) {
            router.push('/');
        }
    }, [user, isUserLoading, router]);

    const handleSignOut = async () => {
        if (auth) {
            await signOut(auth);
            router.push('/');
        }
    };
    
    const handleAddNote = async (data: NoteInput) => {
        if (!firestore || !user || !notesCollectionRef) return;
        
        setIsSubmitting(true);
        const newNote = {
            userId: user.uid,
            content: data.content,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
        };

        addDocumentNonBlocking(notesCollectionRef, newNote);
        
        toast({ title: "Note Saved", description: "Your note has been saved." });
        form.reset();
        setIsSubmitting(false);
    };

    const handleDeleteNote = (noteId: string) => {
        if (!firestore || !user) return;
        const noteDocRef = doc(firestore, 'users', user.uid, 'notes', noteId);
        deleteDocumentNonBlocking(noteDocRef);
        toast({ title: "Note Deleted", description: "Your note has been removed." });
    };

    if (isUserLoading || isProfileLoading || !user) {
        return (
            <div className="flex min-h-svh w-full items-center justify-center">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
            </div>
        );
    }
    
    return (
        <div className="flex min-h-svh w-full items-center justify-center p-4">
            <Card className="w-full max-w-2xl bg-card/60 backdrop-blur-lg border-border/30 shadow-2xl shadow-primary/5">
                <CardHeader className="text-center">
                    <CardTitle className="text-4xl font-headline text-primary">
                        Welcome, {userProfile?.firstName || 'User'}!
                    </CardTitle>
                    <CardDescription className="pt-2">This is your private dashboard. Manage your notes below.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    {/* New Note Form */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg">Create a New Note</CardTitle>
                        </CardHeader>
                        <CardContent>
                             <Form {...form}>
                                <form onSubmit={form.handleSubmit(handleAddNote)} className="space-y-4">
                                    <FormField
                                        control={form.control}
                                        name="content"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormControl>
                                                    <Textarea
                                                        placeholder="What's on your mind?"
                                                        className="resize-none"
                                                        {...field}
                                                    />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <Button type="submit" disabled={isSubmitting} className="w-full">
                                        {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save Note"}
                                    </Button>
                                </form>
                            </Form>
                        </CardContent>
                    </Card>

                    <Separator />
                    
                    {/* Notes List */}
                    <div className="space-y-4">
                        <h3 className="text-xl font-semibold text-center">Your Notes</h3>
                        {areNotesLoading && <Loader2 className="mx-auto h-8 w-8 animate-spin text-primary" />}
                        {!areNotesLoading && notes?.length === 0 && (
                            <p className="text-center text-muted-foreground">You haven't created any notes yet.</p>
                        )}
                        <div className="grid gap-4 md:grid-cols-2">
                          {notes?.map((note) => (
                              <Card key={note.id} className="flex flex-col">
                                  <CardContent className="pt-6 flex-grow">
                                      <p className="text-sm">{note.content}</p>
                                  </CardContent>
                                  <CardFooter className="flex justify-between items-center text-xs text-muted-foreground pt-4">
                                      <span>
                                        {note.createdAt && new Date(note.createdAt.seconds * 1000).toLocaleDateString()}
                                      </span>
                                      <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive/70 hover:text-destructive" onClick={() => handleDeleteNote(note.id)}>
                                          <Trash2 className="h-4 w-4" />
                                          <span className="sr-only">Delete note</span>
                                      </Button>
                                  </CardFooter>
                              </Card>
                          ))}
                        </div>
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
    