import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  FlatList,
  Alert,
  TextInput,
  Modal,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import { profileService } from '../../services/profileService';
import { postService } from '../../services/postService';
import { Post } from '../../lib/supabase';

export default function ProfileScreen() {
  const { colors } = useTheme();
  const { user, profile, refreshProfile } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [stats, setStats] = useState({
    followers: 0,
    following: 0,
    likes: 0,
  });
  const [editMode, setEditMode] = useState(false);
  const [editData, setEditData] = useState({
    full_name: '',
    bio: '',
    website_links: [] as string[],
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      loadUserPosts();
      loadStats();
    }
  }, [user]);

  useEffect(() => {
    if (profile) {
      setEditData({
        full_name: profile.full_name || '',
        bio: profile.bio || '',
        website_links: profile.website_links || [],
      });
    }
  }, [profile]);

  const loadUserPosts = async () => {
    if (!user) return;
    const { data } = await postService.getUserPosts(user.id);
    setPosts(data || []);
  };

  const loadStats = async () => {
    if (!user) return;
    const { data } = await profileService.getAccountStats(user.id);
    if (data) setStats(data);
  };

  const handleChangeAvatar = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0] && user) {
      setLoading(true);
      const { url, error } = await profileService.uploadAvatar(
        user.id,
        result.assets[0].uri
      );

      if (!error && url) {
        await profileService.updateProfile(user.id, { avatar_url: url });
        await refreshProfile();
      } else {
        Alert.alert('Lỗi', 'Không thể cập nhật avatar');
      }
      setLoading(false);
    }
  };

  const handleChangeCover = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [16, 9],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0] && user) {
      setLoading(true);
      const { url, error } = await profileService.uploadCoverPhoto(
        user.id,
        result.assets[0].uri
      );

      if (!error && url) {
        await profileService.updateProfile(user.id, { cover_photo_url: url });
        await refreshProfile();
      } else {
        Alert.alert('Lỗi', 'Không thể cập nhật ảnh bìa');
      }
      setLoading(false);
    }
  };

  const handleSaveProfile = async () => {
    if (!user) return;

    setLoading(true);
    const { error } = await profileService.updateProfile(user.id, editData);
    setLoading(false);

    if (error) {
      Alert.alert('Lỗi', 'Không thể cập nhật profile');
    } else {
      await refreshProfile();
      setEditMode(false);
      Alert.alert('Thành công', 'Profile đã được cập nhật');
    }
  };

  const getBadgeEmoji = () => {
    if (!profile?.badge_type) return null;
    switch (profile.badge_type) {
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

  const renderPost = ({ item }: { item: Post }) => (
    <TouchableOpacity style={styles.postItem}>
      <Text style={styles.postContent} numberOfLines={3}>
        {item.content}
      </Text>
      <View style={styles.postStats}>
        <Text style={styles.postStat}>❤️ {item.likes_count}</Text>
        <Text style={styles.postStat}>💬 {item.comments_count}</Text>
      </View>
    </TouchableOpacity>
  );

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    coverPhoto: {
      width: '100%',
      height: 150,
      backgroundColor: colors.border,
    },
    coverButton: {
      position: 'absolute',
      right: 15,
      bottom: 15,
      backgroundColor: 'rgba(0,0,0,0.6)',
      padding: 8,
      borderRadius: 20,
    },
    profileHeader: {
      padding: 15,
      alignItems: 'center',
      marginTop: -40,
    },
    avatarContainer: {
      position: 'relative',
    },
    avatar: {
      width: 100,
      height: 100,
      borderRadius: 50,
      backgroundColor: colors.border,
      borderWidth: 4,
      borderColor: colors.background,
    },
    avatarButton: {
      position: 'absolute',
      right: 0,
      bottom: 0,
      backgroundColor: colors.primary,
      width: 32,
      height: 32,
      borderRadius: 16,
      justifyContent: 'center',
      alignItems: 'center',
    },
    nameRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: 10,
    },
    name: {
      fontSize: 24,
      fontWeight: 'bold',
      color: colors.text,
    },
    badge: {
      marginLeft: 8,
      fontSize: 20,
    },
    username: {
      fontSize: 16,
      color: colors.textSecondary,
      marginTop: 4,
    },
    bio: {
      fontSize: 14,
      color: colors.text,
      textAlign: 'center',
      marginTop: 8,
    },
    statsContainer: {
      flexDirection: 'row',
      justifyContent: 'space-around',
      paddingVertical: 15,
      borderTopWidth: 1,
      borderBottomWidth: 1,
      borderColor: colors.border,
      marginTop: 15,
    },
    statItem: {
      alignItems: 'center',
    },
    statNumber: {
      fontSize: 18,
      fontWeight: 'bold',
      color: colors.text,
    },
    statLabel: {
      fontSize: 12,
      color: colors.textSecondary,
      marginTop: 2,
    },
    editButton: {
      backgroundColor: colors.primary,
      borderRadius: 20,
      paddingVertical: 8,
      paddingHorizontal: 20,
      marginTop: 15,
    },
    editButtonText: {
      color: '#FFFFFF',
      fontWeight: 'bold',
    },
    postsHeader: {
      padding: 15,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    postsTitle: {
      fontSize: 18,
      fontWeight: 'bold',
      color: colors.text,
    },
    postItem: {
      padding: 15,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    postContent: {
      fontSize: 14,
      color: colors.text,
      lineHeight: 20,
    },
    postStats: {
      flexDirection: 'row',
      marginTop: 8,
    },
    postStat: {
      fontSize: 12,
      color: colors.textSecondary,
      marginRight: 15,
    },
    modalContainer: {
      flex: 1,
      backgroundColor: colors.background,
      padding: 20,
    },
    modalTitle: {
      fontSize: 24,
      fontWeight: 'bold',
      color: colors.text,
      marginBottom: 20,
    },
    input: {
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 10,
      padding: 12,
      fontSize: 16,
      color: colors.text,
      marginBottom: 15,
    },
    multilineInput: {
      height: 100,
      textAlignVertical: 'top',
    },
    modalButtons: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginTop: 20,
    },
    modalButton: {
      flex: 1,
      padding: 15,
      borderRadius: 10,
      alignItems: 'center',
      marginHorizontal: 5,
    },
    cancelButton: {
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
    },
    saveButton: {
      backgroundColor: colors.primary,
    },
    buttonText: {
      fontSize: 16,
      fontWeight: 'bold',
    },
    cancelButtonText: {
      color: colors.text,
    },
    saveButtonText: {
      color: '#FFFFFF',
    },
  });

  if (!profile) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={{ color: colors.text }}>Đang tải...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView>
        <View>
          {profile.cover_photo_url ? (
            <Image
              source={{ uri: profile.cover_photo_url }}
              style={styles.coverPhoto}
            />
          ) : (
            <View style={styles.coverPhoto} />
          )}
          <TouchableOpacity
            style={styles.coverButton}
            onPress={handleChangeCover}
          >
            <Text style={{ color: '#FFFFFF' }}>📷</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.profileHeader}>
          <View style={styles.avatarContainer}>
            {profile.avatar_url ? (
              <Image
                source={{ uri: profile.avatar_url }}
                style={styles.avatar}
              />
            ) : (
              <View style={styles.avatar} />
            )}
            <TouchableOpacity
              style={styles.avatarButton}
              onPress={handleChangeAvatar}
            >
              <Text style={{ color: '#FFFFFF' }}>✏️</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.nameRow}>
            <Text style={styles.name}>{profile.full_name}</Text>
            {getBadgeEmoji() && (
              <Text style={styles.badge}>{getBadgeEmoji()}</Text>
            )}
          </View>
          <Text style={styles.username}>@{profile.username}</Text>
          {profile.bio && <Text style={styles.bio}>{profile.bio}</Text>}

          <View style={styles.statsContainer}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{stats.following}</Text>
              <Text style={styles.statLabel}>Đang theo dõi</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{stats.followers}</Text>
              <Text style={styles.statLabel}>Người theo dõi</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{stats.likes}</Text>
              <Text style={styles.statLabel}>Lượt thích</Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.editButton}
            onPress={() => setEditMode(true)}
          >
            <Text style={styles.editButtonText}>Chỉnh sửa profile</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.postsHeader}>
          <Text style={styles.postsTitle}>Bài viết của bạn</Text>
        </View>

        <FlatList
          data={posts}
          keyExtractor={(item) => item.id}
          renderItem={renderPost}
          scrollEnabled={false}
        />
      </ScrollView>

      <Modal visible={editMode} animationType="slide">
        <View style={styles.modalContainer}>
          <Text style={styles.modalTitle}>Chỉnh sửa Profile</Text>

          <TextInput
            style={styles.input}
            placeholder="Họ và tên"
            placeholderTextColor={colors.textSecondary}
            value={editData.full_name}
            onChangeText={(text) =>
              setEditData({ ...editData, full_name: text })
            }
          />

          <TextInput
            style={[styles.input, styles.multilineInput]}
            placeholder="Tiểu sử"
            placeholderTextColor={colors.textSecondary}
            value={editData.bio}
            onChangeText={(text) => setEditData({ ...editData, bio: text })}
            multiline
          />

          <View style={styles.modalButtons}>
            <TouchableOpacity
              style={[styles.modalButton, styles.cancelButton]}
              onPress={() => setEditMode(false)}
            >
              <Text style={[styles.buttonText, styles.cancelButtonText]}>
                Hủy
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.modalButton, styles.saveButton]}
              onPress={handleSaveProfile}
              disabled={loading}
            >
              <Text style={[styles.buttonText, styles.saveButtonText]}>
                {loading ? 'Đang lưu...' : 'Lưu'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}