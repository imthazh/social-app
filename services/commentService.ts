import { supabase } from '../lib/supabase';

export const commentService = {
  // Tạo comment
  async createComment(userId: string, postId: string, content: string) {
    try {
      const { data, error } = await supabase
        .from('comments')
        .insert({ user_id: userId, post_id: postId, content })
        .select('*, profiles(*)')
        .single();

      if (error) throw error;
      return { data, error: null };
    } catch (error: any) {
      return { data: null, error: error.message };
    }
  },

  // Lấy comments của một post
  async getComments(postId: string, page = 0, limit = 20) {
    try {
      const from = page * limit;
      const to = from + limit - 1;

      const { data, error } = await supabase
        .from('comments')
        .select('*, profiles(*)')
        .eq('post_id', postId)
        .order('created_at', { ascending: false })
        .range(from, to);

      if (error) throw error;
      return { data, error: null };
    } catch (error: any) {
      return { data: null, error: error.message };
    }
  },

  // Xóa comment
  async deleteComment(commentId: string) {
    try {
      const { error } = await supabase
        .from('comments')
        .delete()
        .eq('id', commentId);

      if (error) throw error;
      return { error: null };
    } catch (error: any) {
      return { error: error.message };
    }
  },
};