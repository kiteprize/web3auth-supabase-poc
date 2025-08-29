'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { getServerSession } from '@/lib/auth/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { generateSearchConditions } from '@/lib/auth/userIdentifier';

export async function createNote(formData: FormData) {
  const session = await getServerSession();
  
  if (!session.isAuthenticated) {
    throw new Error('Unauthorized');
  }

  const title = formData.get('title') as string;
  const content = formData.get('content') as string;

  if (!title.trim()) {
    throw new Error('Title is required');
  }

  const supabase = await createServerSupabaseClient();
  
  // Get user's profile ID using improved search logic
  const searchConditions = generateSearchConditions({
    email: session.user.email,
    verifier: session.user.verifier,
    verifierId: session.user.verifierId
  });
  
  let profile = null;
  for (const condition of searchConditions) {
    const { data, error } = await supabase
      .from('profiles')
      .select('id')
      .match(condition)
      .single();
    
    if (!error && data) {
      profile = data;
      break;
    }
  }

  if (!profile) {
    throw new Error('Profile not found - please log in again');
  }

  const { error } = await supabase
    .from('notes')
    .insert({
      user_id: profile.id,
      title: title.trim(),
      content: content.trim() || null,
    });

  if (error) {
    console.error('Error creating note:', error);
    throw new Error('Failed to create note');
  }

  revalidatePath('/notes');
  redirect('/notes');
}

export async function updateNote(formData: FormData) {
  const session = await getServerSession();
  
  if (!session.isAuthenticated) {
    throw new Error('Unauthorized');
  }

  const noteId = formData.get('noteId') as string;
  const title = formData.get('title') as string;
  const content = formData.get('content') as string;

  if (!noteId || !title.trim()) {
    throw new Error('Note ID and title are required');
  }

  const supabase = await createServerSupabaseClient();

  const { error } = await supabase
    .from('notes')
    .update({
      title: title.trim(),
      content: content.trim() || null,
    })
    .eq('id', noteId);

  if (error) {
    console.error('Error updating note:', error);
    throw new Error('Failed to update note');
  }

  revalidatePath('/notes');
  revalidatePath(`/notes/${noteId}`);
}

export async function deleteNote(noteId: string) {
  const session = await getServerSession();
  
  if (!session.isAuthenticated) {
    throw new Error('Unauthorized');
  }

  const supabase = await createServerSupabaseClient();

  const { error } = await supabase
    .from('notes')
    .delete()
    .eq('id', noteId);

  if (error) {
    console.error('Error deleting note:', error);
    throw new Error('Failed to delete note');
  }

  revalidatePath('/notes');
}