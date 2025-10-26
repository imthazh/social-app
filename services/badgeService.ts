import { supabase } from '../lib/supabase';
import * as MailComposer from 'expo-mail-composer';

export const badgeService = {
  // Gửi yêu cầu verify badge
  async requestBadge(
    userId: string,
    requestType: 'organization' | 'individual',
    message: string
  ) {
    try {
      const { data, error } = await supabase
        .from('badge_requests')
        .insert({
          user_id: userId,
          request_type: requestType,
          message,
        })
        .select()
        .single();

      if (error) throw error;

      // Gửi email thông báo đến admin
      await this.sendBadgeRequestEmail(userId, requestType, message);

      return { data, error: null };
    } catch (error: any) {
      return { data: null, error: error.message };
    }
  },

  // Gửi email yêu cầu badge
  async sendBadgeRequestEmail(
    userId: string,
    requestType: string,
    message: string
  ) {
    try {
      const isAvailable = await MailComposer.isAvailableAsync();
      if (!isAvailable) {
        throw new Error('Email client not available');
      }

      await MailComposer.composeAsync({
        recipients: ['thazhteam@gmail.com'],
        subject: `Badge Verification Request - ${requestType}`,
        body: `User ID: ${userId}\nRequest Type: ${requestType}\n\nMessage:\n${message}`,
      });

      return { error: null };
    } catch (error: any) {
      return { error: error.message };
    }
  },

  // Lấy trạng thái request
  async getBadgeRequests(userId: string) {
    try {
      const { data, error } = await supabase
        .from('badge_requests')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return { data, error: null };
    } catch (error: any) {
      return { data: null, error: error.message };
    }
  },
};