import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Image,
} from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';
import { profileService } from '../../services/profileService';
import { postService } from '../../services/postService';
import { Profile, Post } from '../../lib/supabase';
import { Picker } from '@react-native-picker/picker';

type SearchType = 'users' | 'posts' | 'hashtags';

export default function SearchScreen() {
  const [query, setQuery] = useState('');
  const [searchType, setSearchType] = useState<SearchType>('users');
  const [users, setUsers] = useState<Profile[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(false);
  const { colors } = useTheme();

  const handleSearch = async () => {
    if (!query.trim()) return;

    setLoading(true);

    if (searchType === 'users') {
      const { data } = await profileService.searchUsers(query);
      setUsers(data || []);
      setPosts([]);
    } else if (searchType === 'posts') {
      const { data } = await postService.searchPosts(query);
      setPosts(data || []);
      setUsers([]);
    } else if (searchType === 'hashtags') {
      const hashtag = query.startsWith('#') ? query.substring(1) : query;
      const { data } = await postService.searchByHashtag(hashtag);
      setPosts(data || []);
      setUsers([]);
    }

    setLoading(false);
  };

  const getBadgeEmoji = (badgeType: string | null) => {
    if (!badgeType) return null;
    switch (badgeType) {
      case 'admin':
        return '🥇';
      case 'organization':
        return '🏢';
      case 'individual':
        return '✓';
      default:
        return null;
    }
  };

  const renderUser = ({ item }: { item: Profile }) => (
    <TouchableOpacity style={styles.userItem}>
      {item.avatar_url ? (
        <Image source={{ uri: item.avatar_url }} style={styles.avatar} />
      ) : (
        <View style={styles.avatar} />
      )}
      <View style={styles.userInfo}>
        <View style={styles.nameRow}>
          <Text style={styles.userName}>{item.full_name}</Text>
          {getBadgeEmoji(item.badge_type) && (
            <Text style={styles.badge}>{getBadgeEmoji(item.badge_type)}</Text>
          )}
        </View>
        <Text style={styles.username}>@{item.username}</Text>
        {item.bio && <Text style={styles.bio}>{item.bio}</Text>}
      </View>
    </TouchableOpacity>
  );

  const renderPost = ({ item }: { item: Post }) => (
    <TouchableOpacity style={styles.postItem}>
      <View style={styles.postHeader}>
        {item.profiles?.avatar_url ? (
          <Image
            source={{ uri: item.profiles.avatar_url }}
            style={styles.smallAvatar}
          />
        ) : (
          <View style={styles.smallAvatar} />
        )}
        <View style={styles.postUserInfo}>
          <View style={styles.nameRow}>
            <Text style={styles.postUserName}>{item.profiles?.full_name}</Text>
            {getBadgeEmoji(item.profiles?.badge_type || null) && (
              <Text style={styles.badge}>
                {getBadgeEmoji(item.profiles?.badge_type || null)}
              </Text>
            )}
          </View>
          <Text style={styles.postUsername}>@{item.profiles?.username}</Text>
        </View>
      </View>
      <Text style={styles.postContent} numberOfLines={3}>
        {item.content}
      </Text>
      {item.hashtags && item.hashtags.length > 0 && (
        <View style={styles.hashtagsRow}>
          {item.hashtags.map((tag: string, index: number) => (
            <Text key={index} style={styles.hashtag}>
              #{tag}
            </Text>
          ))}
        </View>
      )}
    </TouchableOpacity>
  );

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    searchBar: {
      padding: 15,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    searchInput: {
      backgroundColor: colors.card,
      borderRadius: 10,
      padding: 12,
      fontSize: 16,
      color: colors.text,
      marginBottom: 10,
    },
    picker: {
      backgroundColor: colors.card,
      borderRadius: 10,
      color: colors.text,
    },
    searchButton: {
      backgroundColor: colors.primary,
      borderRadius: 10,
      padding: 12,
      alignItems: 'center',
      marginTop: 10,
    },
    searchButtonText: {
      color: '#FFFFFF',
      fontWeight: 'bold',
      fontSize: 16,
    },
    userItem: {
      flexDirection: 'row',
      padding: 15,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    avatar: {
      width: 50,
      height: 50,
      borderRadius: 25,
      backgroundColor: colors.border,
      marginRight: 12,
    },
    userInfo: {
      flex: 1,
    },
    nameRow: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    userName: {
      fontSize: 16,
      fontWeight: 'bold',
      color: colors.text,
    },
    badge: {
      marginLeft: 5,
      fontSize: 14,
    },
    username: {
      fontSize: 14,
      color: colors.textSecondary,
      marginTop: 2,
    },
    bio: {
      fontSize: 14,
      color: colors.text,
      marginTop: 4,
    },
    postItem: {
      padding: 15,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    postHeader: {
      flexDirection: 'row',
      marginBottom: 8,
    },
    smallAvatar: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: colors.border,
      marginRight: 10,
    },
    postUserInfo: {
      flex: 1,
    },
    postUserName: {
      fontSize: 14,
      fontWeight: 'bold',
      color: colors.text,
    },
    postUsername: {
      fontSize: 12,
      color: colors.textSecondary,
    },
    postContent: {
      fontSize: 14,
      color: colors.text,
      lineHeight: 20,
    },
    hashtagsRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      marginTop: 8,
    },
    hashtag: {
      color: colors.primary,
      marginRight: 8,
      fontSize: 12,
    },
    empty: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      padding: 40,
    },
    emptyText: {
      fontSize: 16,
      color: colors.textSecondary,
      textAlign: 'center',
    },
  });

  return (
    <View style={styles.container}>
      <View style={styles.searchBar}>
        <TextInput
          style={styles.searchInput}
          placeholder="Tìm kiếm..."
          placeholderTextColor={colors.textSecondary}
          value={query}
          onChangeText={setQuery}
          onSubmitEditing={handleSearch}
        />

        <Picker
          selectedValue={searchType}
          onValueChange={setSearchType}
          style={styles.picker}
        >
          <Picker.Item label="Người dùng" value="users" />
          <Picker.Item label="Bài viết" value="posts" />
          <Picker.Item label="Hashtag" value="hashtags" />
        </Picker>

        <TouchableOpacity
          style={styles.searchButton}
          onPress={handleSearch}
          disabled={loading}
        >
          <Text style={styles.searchButtonText}>
            {loading ? 'Đang tìm...' : 'Tìm kiếm'}
          </Text>
        </TouchableOpacity>
      </View>

      {searchType === 'users' ? (
        <FlatList
          data={users}
          keyExtractor={(item) => item.id}
          renderItem={renderUser}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyText}>
                {query ? 'Không tìm thấy người dùng' : 'Nhập từ khóa để tìm kiếm'}
              </Text>
            </View>
          }
        />
      ) : (
        <FlatList
          data={posts}
          keyExtractor={(item) => item.id}
          renderItem={renderPost}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyText}>
                {query ? 'Không tìm thấy bài viết' : 'Nhập từ khóa để tìm kiếm'}
              </Text>
            </View>
          }
        />
      )}
    </View>
  );
}