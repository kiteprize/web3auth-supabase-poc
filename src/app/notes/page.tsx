import { getServerSession } from '@/lib/auth/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, Button } from '@/components/atoms';
import { NotesList } from '@/components/organisms';
import { generateSearchConditions, generateUserIdentifier } from '@/lib/auth/userIdentifier';
import Link from 'next/link';

export default async function NotesPage() {
  // Get user session from JWT
  const session = await getServerSession();
  
  if (!session.isAuthenticated) {
    redirect('/');
  }

  // Get user profile and notes from Supabase using improved search logic
  const supabase = await createServerSupabaseClient();
  
  // Generate search conditions based on session user data
  const searchConditions = generateSearchConditions({
    email: session.user.email,
    verifier: session.user.verifier,
    verifierId: session.user.verifierId
  });
  
  // Try to find existing profile with multiple search conditions
  let profile = null;
  for (const condition of searchConditions) {
    console.log('🔍 Searching profile for notes with condition:', condition);
    const { data, error } = await supabase
      .from('profiles')
      .select('id, web3auth_user_id, verifier, verifier_id')
      .match(condition)
      .single();
    
    if (!error && data) {
      profile = data;
      console.log('✅ Found existing profile for notes:', { condition, profileId: data.id });
      
      // Update the profile with consistent identifier if needed
      const userId = generateUserIdentifier({
        email: session.user.email,
        verifier: session.user.verifier,
        verifierId: session.user.verifierId
      });
      
      if (data.web3auth_user_id !== userId) {
        console.log('🔄 Updating profile with consistent identifier');
        await supabase
          .from('profiles')
          .update({ web3auth_user_id: userId })
          .eq('id', data.id);
      }
      break;
    }
  }

  if (!profile) {
    // Profile doesn't exist, create it
    console.log('📝 Creating new user profile for notes access...');
    const userId = generateUserIdentifier({
      email: session.user.email,
      verifier: session.user.verifier,
      verifierId: session.user.verifierId
    });
    
    const { data: newProfile, error: createError } = await supabase
      .from('profiles')
      .insert({
        web3auth_user_id: userId,
        email: session.user.email,
        name: session.user.name,
        avatar_url: session.user.picture,
        verifier: session.user.verifier,
        verifier_id: session.user.verifierId,
      })
      .select('id')
      .single();

    if (createError) {
      console.error('❌ Failed to create profile:', createError);
      // If we can't create profile due to DB issues, show notes page without user-specific content
      profile = null;
    } else {
      profile = newProfile;
      console.log('✅ New profile created successfully for notes:', profile);
    }
  }

  let notes = [];
  if (profile) {
    const { data: notesData, error: notesError } = await supabase
      .from('notes')
      .select('*')
      .eq('user_id', profile.id)
      .order('created_at', { ascending: false });

    if (notesError) {
      console.error('Error fetching notes:', notesError);
    } else {
      notes = notesData || [];
    }
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold">My Notes 📝</h1>
            <p className="text-gray-600 mt-2">
              Create and manage your notes with server-side actions
            </p>
          </div>
          <Link href="/notes/new">
            <Button>Create New Note</Button>
          </Link>
        </div>

        {notes && notes.length > 0 ? (
          <NotesList notes={notes} />
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>No Notes Yet</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 mb-4">
                You haven&apos;t created any notes yet. Create your first note to get started!
              </p>
              <Link href="/notes/new">
                <Button>Create Your First Note</Button>
              </Link>
            </CardContent>
          </Card>
        )}

        <div className="mt-8">
          <Card>
            <CardHeader>
              <CardTitle>🚀 Server-Side CRUD in Action</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-gray-600 space-y-2">
              <p>
                ✅ <strong>This page demonstrates:</strong>
              </p>
              <ul className="ml-4 space-y-1">
                <li>• Server-side rendering with authenticated user data</li>
                <li>• Direct database queries using JWT authentication</li>
                <li>• Row Level Security (RLS) protecting your data</li>
                <li>• Server actions for Create, Update, Delete operations</li>
                <li>• Real-time revalidation after mutations</li>
              </ul>
              <p className="pt-2">
                💡 All CRUD operations happen on the server using your authenticated session!
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}