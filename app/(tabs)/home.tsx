import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  RefreshControl,
  TouchableOpacity,
  Image,
} from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import { postService } from '../../services/postService';
import { Post } from '../../lib/supabase';

const PostCard = ({ post, onLike, onComment }: any) => {
  const { colors } = useTheme();
  const { user } = useAuth();
  const [liked, setLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(post.likes_count);

  useEffect(() => {
    checkIfLiked();
  }, []);

  const checkIfLiked = async () => {
    if (user) {
      const { liked: isLiked } = await postService.checkIfLiked(user.id, post.id);
      setLiked(isLiked);
    }
  };

  const handleLike = async () => {
    if (!user) return;

    if (liked) {
      await postService.unlikePost(user.id, post.id);
      setLikesCount(likesCount - 1);
      setLiked(false);
    } else {
      await postService.likePost(user.id, post.id);
      setLikesCount(likesCount + 1);
      setLiked(true);
    }
  };

  const getBadgeEmoji = () => {
    if (!post.profiles?.badge_type) return null;
    switch (post.profiles.badge_type) {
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

  const styles = StyleSheet.create({
    card: {
      backgroundColor: colors.card,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
      padding: 15,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 10,
    },
    avatar: {
      width: 48,
      height: 48,
      borderRadius: 24,
      backgroundColor: colors.border,
      marginRight: 10,
    },
    userInfo: {
      flex: 1,
    },
    nameRow: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    name: {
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
    },
    content: {
      fontSize: 16,
      color: colors.text,
      lineHeight: 22,
      marginBottom: 10,
    },
    mediaContainer: {
      marginBottom: 10,
    },
    media: {
      width: '100%',
      height: 300,
      borderRadius: 10,
      backgroundColor: colors.border,
      marginBottom: 5,
    },
    hashtags: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      marginBottom: 10,
    },
    hashtag: {
      color: colors.primary,
      marginRight: 8,
      fontSize: 14,
    },
    actions: {
      flexDirection: 'row',
      justifyContent: 'space-around',
      paddingTop: 10,
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },
    actionButton: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    actionText: {
      marginLeft: 5,
      fontSize: 14,
      color: colors.textSecondary,
    },
    likedText: {
      color: colors.error,
    },
  });

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        {post.profiles?.avatar_url ? (
          <Image
            source={{ uri: post.profiles.avatar_url }}
            style={styles.avatar}
          />
        ) : (
          <View style={styles.avatar} />
        )}
        <View style={styles.userInfo}>
          <View style={styles.nameRow}>
            <Text style={styles.name}>{post.profiles?.full_name}</Text>
            {getBadgeEmoji() && (
              <Text style={styles.badge}>{getBadgeEmoji()}</Text>
            )}
          </View>
          <Text style={styles.username}>@{post.profiles?.username}</Text>
        </View>
      </View>

      <Text style={styles.content}>{post.content}</Text>

      {post.media_urls && post.media_urls.length > 0 && (
        <View style={styles.mediaContainer}>
          {post.media_urls.map((url: string, index: number) => (
            <Image key={index} source={{ uri: url }} style={styles.media} />
          ))}
        </View>
      )}

      {post.hashtags && post.hashtags.length > 0 && (
        <View style={styles.hashtags}>
          {post.hashtags.map((tag: string, index: number) => (
            <Text key={index} style={styles.hashtag}>
              #{tag}
            </Text>
          ))}
        </View>
      )}

      <View style={styles.actions}>
        <TouchableOpacity style={styles.actionButton} onPress={handleLike}>
          <Text style={{ fontSize: 20 }}>{liked ? '❤️' : '🤍'}</Text>
          <Text style={[styles.actionText, liked && styles.likedText]}>
            {likesCount}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionButton} onPress={onComment}>
          <Text style={{ fontSize: 20 }}>💬</Text>
          <Text style={styles.actionText}>{post.comments_count}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionButton}>
          <Text style={{ fontSize: 20 }}>🔄</Text>
          <Text style={styles.actionText}>{post.shares_count}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default function HomeScreen() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [page, setPage] = useState(0);
  const { colors } = useTheme();

  useEffect(() => {
    loadPosts();
  }, []);

  const loadPosts = async (reset = false) => {
    setLoading(true);
    const currentPage = reset ? 0 : page;
    const { data, error } = await postService.getFeed(currentPage);
    setLoading(false);

    if (!error && data) {
      if (reset) {
        setPosts(data);
        setPage(0);
      } else {
        setPosts([...posts, ...data]);
      }
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadPosts(true);
    setRefreshing(false);
  };

  const handleLoadMore = () => {
    if (!loading) {
      setPage(page + 1);
      loadPosts();
    }
  };

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    empty: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      padding: 20,
    },
    emptyText: {
      fontSize: 16,
      color: colors.textSecondary,
      textAlign: 'center',
    },
  });

  return (
    <View style={styles.container}>
      <FlatList
        data={posts}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <PostCard post={item} onComment={() => {}} />
        )}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={colors.primary}
          />
        }
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>
              Chưa có bài viết nào. Hãy theo dõi người khác để xem nội dung!
            </Text>
          </View>
        }
      />
    </View>
  );
}