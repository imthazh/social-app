import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://qcvkqbogudbflmczklhx.supabase.co'; // Thay bằng URL của bạn
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFjdmtxYm9ndWRiZmxtY3prbGh4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjE0NDczOTQsImV4cCI6MjA3NzAyMzM5NH0.bNZuEqdPrHoNWUZ8SUmx05_cceqrSN7V9990bWAofV8'; // Thay bằng Anon Key của bạn

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

// Types cho database
export interface Profile {
  id: string;
  username: string;
  full_name: string | null;
  bio: string | null;
  avatar_url: string | null;
  cover_photo_url: string | null;
  website_links: string[] | null;
  badge_type: 'admin' | 'organization' | 'individual' | null;
  badge_organization_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface Post {
  id: string;
  user_id: string;
  content: string;
  media_urls: string[] | null;
  hashtags: string[] | null;
  tagged_users: string[] | null;
  likes_count: number;
  comments_count: number;
  shares_count: number;
  created_at: string;
  updated_at: string;
  profiles?: Profile;
}

export interface Follow {
  id: string;
  follower_id: string;
  following_id: string;
  created_at: string;
}

export interface Like {
  id: string;
  user_id: string;
  post_id: string;
  created_at: string;
}

export interface Comment {
  id: string;
  user_id: string;
  post_id: string;
  content: string;
  created_at: string;
  profiles?: Profile;
}

export interface BadgeRequest {
  id: string;
  user_id: string;
  request_type: 'organization' | 'individual';
  message: string;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
}