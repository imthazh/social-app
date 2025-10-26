import { supabase, Profile } from '../lib/supabase';

export const profileService = {
  // Lấy profile theo ID
  async getProfile(userId: string) {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) throw error;
      return { data, error: null };
    } catch (error: any) {
      return { data: null, error: error.message };
    }
  },

  // Lấy profile theo username
  async getProfileByUsername(username: string) {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('username', username)
        .single();

      if (error) throw error;
      return { data, error: null };
    } catch (error: any) {
      return { data: null, error: error.message };
    }
  },

  // Cập nhật profile
  async updateProfile(userId: string, updates: Partial<Profile>) {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', userId)
        .select()
        .single();

      if (error) throw error;
      return { data, error: null };
    } catch (error: any) {
      return { data: null, error: error.message };
    }
  },

  // Upload avatar
  async uploadAvatar(userId: string, uri: string) {
    try {
      const response = await fetch(uri);
      const blob = await response.blob();
      const ext = uri.split('.').pop();
      const fileName = `${userId}/avatar.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(fileName, blob, {
          contentType: `image/${ext}`,
          upsert: true,
        });

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(fileName);

      return { url: publicUrl, error: null };
    } catch (error: any) {
      return { url: null, error: error.message };
    }
  },

  // Upload cover photo
  async uploadCoverPhoto(userId: string, uri: string) {
    try {
      const response = await fetch(uri);
      const blob = await response.blob();
      const ext = uri.split('.').pop();
      const fileName = `${userId}/cover.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from('covers')
        .upload(fileName, blob, {
          contentType: `image/${ext}`,
          upsert: true,
        });

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('covers')
        .getPublicUrl(fileName);

      return { url: publicUrl, error: null };
    } catch (error: any) {
      return { url: null, error: error.message };
    }
  },

  // Lấy thống kê tài khoản
  async getAccountStats(userId: string) {
    try {
      // Đếm followers
      const { count: followersCount, error: followersError } = await supabase
        .from('follows')
        .select('*', { count: 'exact', head: true })
        .eq('following_id', userId);

      if (followersError) throw followersError;

      // Đếm following
      const { count: followingCount, error: followingError } = await supabase
        .from('follows')
        .select('*', { count: 'exact', head: true })
        .eq('follower_id', userId);

      if (followingError) throw followingError;

      // Đếm tổng likes trên các posts của user
      const { data: posts, error: postsError } = await supabase
        .from('posts')
        .select('likes_count')
        .eq('user_id', userId);

      if (postsError) throw postsError;

      const totalLikes = posts?.reduce((sum, post) => sum + post.likes_count, 0) || 0;

      return {
        data: {
          followers: followersCount || 0,
          following: followingCount || 0,
          likes: totalLikes,
        },
        error: null,
      };
    } catch (error: any) {
      return { data: null, error: error.message };
    }
  },

  // Tìm kiếm users
  async searchUsers(query: string, limit = 20) {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .or(`username.ilike.%${query}%,full_name.ilike.%${query}%`)
        .limit(limit);

      if (error) throw error;
      return { data, error: null };
    } catch (error: any) {
      return { data: null, error: error.message };
    }
  },
};