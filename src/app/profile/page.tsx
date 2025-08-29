import { getServerSession } from '@/lib/auth/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, Avatar, AvatarFallback, AvatarImage, Badge } from '@/components/atoms';
import { generateSearchConditions, generateUserIdentifier } from '@/lib/auth/userIdentifier';

export default async function ProfilePage() {
  // Get user session from JWT
  const session = await getServerSession();
  
  if (!session.isAuthenticated) {
    redirect('/');
  }

  // Get user profile from Supabase using improved search logic
  const supabase = await createServerSupabaseClient();
  let profile;
  
  // Generate search conditions based on session user data
  const searchConditions = generateSearchConditions({
    email: session.user.email,
    verifier: session.user.verifier,
    verifierId: session.user.verifierId
  });
  
  // Try to find existing profile with multiple search conditions
  let existingProfile = null;
  for (const condition of searchConditions) {
    console.log('🔍 Searching profile with condition:', condition);
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .match(condition)
      .single();
    
    if (!error && data) {
      existingProfile = data;
      console.log('✅ Found existing profile:', { condition, profileId: data.id });
      break;
    }
  }

  if (existingProfile) {
    // Update existing profile with current user identifier
    const userId = generateUserIdentifier({
      email: session.user.email,
      verifier: session.user.verifier,
      verifierId: session.user.verifierId
    });
    
    const { error: updateError } = await supabase
      .from('profiles')
      .update({
        web3auth_user_id: userId, // Ensure consistent identifier
        email: session.user.email,
        name: session.user.name,
        avatar_url: session.user.picture,
        verifier: session.user.verifier,
        verifier_id: session.user.verifierId,
        updated_at: new Date().toISOString()
      })
      .eq('id', existingProfile.id)
      .select('*')
      .single();
    
    if (updateError) {
      console.error('❌ Failed to update profile:', updateError);
      profile = existingProfile; // Use existing data if update fails
    } else {
      console.log('✅ Profile updated successfully');
      profile = { ...existingProfile, web3auth_user_id: userId }; // Use updated data
    }
  } else {
    // Profile doesn't exist, create it
    console.log('📝 Creating new user profile...');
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
      .select('*')
      .single();

    if (createError) {
      console.error('❌ Failed to create profile:', createError);
      profile = null;
    } else {
      profile = newProfile;
      console.log('✅ New profile created successfully');
    }
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="max-w-2xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-4">
              <Avatar className="h-16 w-16">
                <AvatarImage src={session.user.picture || profile?.avatar_url || ''} />
                <AvatarFallback>
                  {session.user.name?.charAt(0) || session.user.email?.charAt(0) || 'U'}
                </AvatarFallback>
              </Avatar>
              <div>
                <h1 className="text-2xl font-bold">
                  {session.user.name || profile?.name || 'Anonymous User'}
                </h1>
                <p className="text-gray-600">{session.user.email || profile?.email}</p>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4">
              <div>
                <label className="text-sm font-medium text-gray-600">User ID</label>
                <p className="font-mono text-sm bg-gray-100 p-2 rounded">
                  {session.user.sub}
                </p>
              </div>
              
              {session.user.verifier && (
                <div>
                  <label className="text-sm font-medium text-gray-600">Login Method</label>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge variant="secondary">
                      {session.user.verifier}
                    </Badge>
                    {session.user.verifierId && (
                      <span className="text-sm text-gray-500">
                        ({session.user.verifierId})
                      </span>
                    )}
                  </div>
                </div>
              )}

              <div>
                <label className="text-sm font-medium text-gray-600">Account Created</label>
                <p className="text-sm">
                  {profile?.created_at 
                    ? new Date(profile.created_at).toLocaleDateString() 
                    : 'Unknown'
                  }
                </p>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-600">Last Updated</label>
                <p className="text-sm">
                  {profile?.updated_at 
                    ? new Date(profile.updated_at).toLocaleDateString() 
                    : 'Unknown'
                  }
                </p>
              </div>
            </div>

            <div className="pt-4 border-t">
              <h3 className="text-lg font-semibold mb-2">Session Information</h3>
              <div className="text-sm text-gray-600 space-y-1">
                <p>✅ Server-side session: Active</p>
                <p>✅ JWT token: Valid</p>
                <p>✅ Database connection: Connected</p>
                <p>💾 This page was rendered on the server with your session data</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}