export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          web3auth_user_id: string;
          email: string | null;
          name: string | null;
          avatar_url: string | null;
          verifier: string | null;
          verifier_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          web3auth_user_id: string;
          email?: string | null;
          name?: string | null;
          avatar_url?: string | null;
          verifier?: string | null;
          verifier_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          web3auth_user_id?: string;
          email?: string | null;
          name?: string | null;
          avatar_url?: string | null;
          verifier?: string | null;
          verifier_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      notes: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          content: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          content?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          title?: string;
          content?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
    };
  };
}

export type Profile = Database['public']['Tables']['profiles']['Row'];
export type Note = Database['public']['Tables']['notes']['Row'];
export type ProfileInsert = Database['public']['Tables']['profiles']['Insert'];
export type NoteInsert = Database['public']['Tables']['notes']['Insert'];