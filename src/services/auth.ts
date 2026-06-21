import { supabase } from '../lib/supabase';

export const authService = {
  async signInWithGoogle() {
    return await supabase.auth.signInWithOAuth({
      provider: 'google'
    });
  },

  // Update user metadata (used for assigning roles post-login)
  async updateUserRole(role: string) {
    return await supabase.auth.updateUser({
      data: { role }
    });
  },

  // Update full user profile metadata
  async updateUserProfile(metadata: any) {
    return await supabase.auth.updateUser({
      data: metadata
    });
  },

  // Completely wipe application metadata (used for account deletion)
  async resetUserMetadata() {
    return await supabase.auth.updateUser({
      data: {
        role: null,
        full_name: null,
        age: null,
        gender: null,
        contact_number: null,
        hospital_name: null,
        specialization: null,
        address: null
      }
    });
  },

  // Log out the current user
  async signOut() {
    return await supabase.auth.signOut();
  },

  // Get current user
  async getCurrentUser() {
    const { data: { user } } = await supabase.auth.getUser();
    return user;
  },

  // Subscribe to auth state changes
  onAuthStateChange(callback: (event: string, session: any) => void) {
    return supabase.auth.onAuthStateChange(callback);
  }
};
