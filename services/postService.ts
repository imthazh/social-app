import { supabase, Post } from '../lib/supabase';

export const postService = {
  // Tạo bài viết mới
  async createPost(
    userId: string,
    content: string,
    mediaUris: string[] = [],
    hashtags: string[] = [],
    taggedUsers: string[] = []
  ) {
    try {
      // Upload media files
      const mediaUrls: string[] = [];
      for (const uri of mediaUris) {
        const { url, error } = await this.uploadPostMedia(userId, uri);
        if (error) throw new Error(error);
        if (url) mediaUrls.push(url);
      }

      // Tạo post
      const { data, error } = await supabase
        .from('posts')
        .insert({
          user_id: userId,
          content,
          media_urls: mediaUrls.length > 0 ? mediaUrls : null,
          hashtags: hashtags.length > 0 ? hashtags : null,
          tagged_users: taggedUsers.length > 0 ? taggedUsers : null,
        })
        .select('*, profiles(*)')
        .single();

      if (error) throw error;
      return { data, error: null };
    } catch (error: any) {
      return { data: null, error: error.message };
    }
  },

  // Upload media cho post
  async uploadPostMedia(userId: string, uri: string) {
    try {
      const response = await fetch(uri);
      const blob = await response.blob();
      const ext = uri.split('.').pop();
      const fileName = `${userId}/${Date.now()}.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from('posts')
        .upload(fileName, blob, {
          contentType: blob.type,
        });

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('posts')
        .getPublicUrl(fileName);

      return { url: publicUrl, error: null };
    } catch (error: any) {
      return { url: null, error: error.message };
    }
  },

  // Lấy feed (tất cả bài viết)
  async getFeed(page = 0, limit = 20) {
    try {
      const from = page * limit;
      const to = from + limit - 1;

      const { data, error } = await supabase
        .from('posts')
        .select('*, profiles(*)')
        .order('created_at', { ascending: false })
        .range(from, to);

      if (error) throw error;
      return { data, error: null };
    } catch (error: any) {
      return { data: null, error: error.message };
    }
  },

  // Lấy bài viết của một user
  async getUserPosts(userId: string, page = 0, limit = 20) {
    try {
      const from = page * limit;
      const to = from + limit - 1;

      const { data, error } = await supabase
        .from('posts')
        .select('*, profiles(*)')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .range(from, to);

      if (error) throw error;
      return { data, error: null };
    } catch (error: any) {
      return { data: null, error: error.message };
    }
  },

  // Lấy chi tiết một bài viết
  async getPost(postId: string) {
    try {
      const { data, error } = await supabase
        .from('posts')
        .select('*, profiles(*)')
        .eq('id', postId)
        .single();

      if (error) throw error;
      return { data, error: null };
    } catch (error: any) {
      return { data: null, error: error.message };
    }
  },

  // Xóa bài viết
  async deletePost(postId: string) {
    try {
      const { error } = await supabase
        .from('posts')
        .delete()
        .eq('id', postId);

      if (error) throw error;
      return { error: null };
    } catch (error: any) {
      return { error: error.message };
    }
  },

  // Like bài viết
  async likePost(userId: string, postId: string) {
    try {
      const { error } = await supabase
        .from('likes')
        .insert({ user_id: userId, post_id: postId });

      if (error) throw error;
      return { error: null };
    } catch (error: any) {
      return { error: error.message };
    }
  },

  // Unlike bài viết
  async unlikePost(userId: string, postId: string) {
    try {
      const { error } = await supabase
        .from('likes')
        .delete()
        .eq('user_id', userId)
        .eq('post_id', postId);

      if (error) throw error;
      return { error: null };
    } catch (error: any) {
      return { error: error.message };
    }
  },

  // Kiểm tra đã like chưa
  async checkIfLiked(userId: string, postId: string) {
    try {
      const { data, error } = await supabase
        .from('likes')
        .select('id')
        .eq('user_id', userId)
        .eq('post_id', postId)
        .maybeSingle();

      if (error) throw error;
      return { liked: !!data, error: null };
    } catch (error: any) {
      return { liked: false, error: error.message };
    }
  },

  // Tìm kiếm bài viết theo hashtag
  async searchByHashtag(hashtag: string, page = 0, limit = 20) {
    try {
      const from = page * limit;
      const to = from + limit - 1;

      const { data, error } = await supabase
        .from('posts')
        .select('*, profiles(*)')
        .contains('hashtags', [hashtag])
        .order('created_at', { ascending: false })
        .range(from, to);

      if (error) throw error;
      return { data, error: null };
    } catch (error: any) {
      return { data: null, error: error.message };
    }
  },

  // Tìm kiếm bài viết theo nội dung
  async searchPosts(query: string, limit = 20) {
    try {
      const { data, error } = await supabase
        .from('posts')
        .select('*, profiles(*)')
        .ilike('content', `%${query}%`)
        .order('created_at', { ascending: false })
        .limit(limit);

      if (error) throw error;
      return { data, error: null };
    } catch (error: any) {
      return { data: null, error: error.message };
    }
  },
};