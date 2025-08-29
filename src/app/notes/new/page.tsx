import { getServerSession } from '@/lib/auth/server';
import { redirect } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, Button, Input, Label, Textarea } from '@/components/atoms';
import Link from 'next/link';
import { createNote } from '../actions';

export default async function NewNotePage() {
  // Get user session from JWT
  const session = await getServerSession();
  
  if (!session.isAuthenticated) {
    redirect('/');
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="mb-8">
          <Link href="/notes" className="text-blue-600 hover:underline text-sm">
            ← Back to Notes
          </Link>
          <h1 className="text-3xl font-bold mt-4">Create New Note ✍️</h1>
          <p className="text-gray-600 mt-2">
            Create a new note using server actions
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Note Details</CardTitle>
          </CardHeader>
          <CardContent>
            <form action={createNote} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="title">Title *</Label>
                <Input
                  id="title"
                  name="title"
                  placeholder="Enter note title..."
                  required
                  className="w-full"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="content">Content</Label>
                <Textarea
                  id="content"
                  name="content"
                  placeholder="Write your note content here..."
                  className="w-full min-h-[200px]"
                />
              </div>

              <div className="flex gap-4 pt-4">
                <Button type="submit" className="flex-1">
                  Create Note
                </Button>
                <Link href="/notes" className="flex-1">
                  <Button type="button" variant="outline" className="w-full">
                    Cancel
                  </Button>
                </Link>
              </div>
            </form>
          </CardContent>
        </Card>

        <div className="mt-6">
          <Card>
            <CardContent className="pt-6">
              <div className="text-sm text-gray-600">
                <p className="font-medium mb-2">🔧 Server Action Demo:</p>
                <ul className="space-y-1 text-xs">
                  <li>• This form submits to a server action</li>
                  <li>• The server validates your JWT token</li>
                  <li>• Database insert happens server-side</li>
                  <li>• RLS ensures you only create notes for yourself</li>
                  <li>• Page revalidates and redirects after success</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}