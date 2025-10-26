import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Image,
  Alert,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import { postService } from '../../services/postService';
import { useRouter } from 'expo-router';

export default function CreatePostScreen() {
  const [content, setContent] = useState('');
  const [mediaUris, setMediaUris] = useState<string[]>([]);
  const [hashtags, setHashtags] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const { colors } = useTheme();
  const { user } = useAuth();
  const router = useRouter();

  const extractHashtags = (text: string) => {
    const hashtagRegex = /#(\w+)/g;
    const matches = text.match(hashtagRegex);
    if (matches) {
      return matches.map((tag) => tag.substring(1));
    }
    return [];
  };

  const handleTextChange = (text: string) => {
    if (text.length <= 10000) {
      setContent(text);
      setHashtags(extractHashtags(text));
    }
  };

  const pickImage = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (permissionResult.granted === false) {
      Alert.alert('Lỗi', 'Cần cấp quyền truy cập thư viện ảnh');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.All,
      allowsMultipleSelection: true,
      quality: 0.8,
    });

    if (!result.canceled && result.assets) {
      const uris = result.assets.map((asset) => asset.uri);
      setMediaUris([...mediaUris, ...uris]);
    }
  };

  const removeMedia = (index: number) => {
    const newMedia = [...mediaUris];
    newMedia.splice(index, 1);
    setMediaUris(newMedia);
  };

  const handlePost = async () => {
    if (!content.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập nội dung bài viết');
      return;
    }

    if (!user) return;

    setLoading(true);
    const { error } = await postService.createPost(
      user.id,
      content,
      mediaUris,
      hashtags
    );
    setLoading(false);

    if (error) {
      Alert.alert('Lỗi', 'Không thể tạo bài viết. Vui lòng thử lại.');
    } else {
      Alert.alert('Thành công', 'Bài viết đã được đăng', [
        {
          text: 'OK',
          onPress: () => {
            setContent('');
            setMediaUris([]);
            setHashtags([]);
            router.push('/(tabs)/home');
          },
        },
      ]);
    }
  };

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    scrollContent: {
      padding: 15,
    },
    textInput: {
      fontSize: 18,
      color: colors.text,
      minHeight: 150,
      textAlignVertical: 'top',
      marginBottom: 15,
    },
    charCount: {
      textAlign: 'right',
      color: colors.textSecondary,
      fontSize: 12,
      marginBottom: 15,
    },
    overLimit: {
      color: colors.error,
    },
    mediaGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      marginBottom: 15,
    },
    mediaItem: {
      width: '48%',
      aspectRatio: 1,
      marginRight: '2%',
      marginBottom: 10,
      borderRadius: 10,
      overflow: 'hidden',
      position: 'relative',
    },
    mediaImage: {
      width: '100%',
      height: '100%',
    },
    removeButton: {
      position: 'absolute',
      top: 5,
      right: 5,
      backgroundColor: 'rgba(0,0,0,0.6)',
      borderRadius: 15,
      width: 30,
      height: 30,
      justifyContent: 'center',
      alignItems: 'center',
    },
    removeText: {
      color: '#FFFFFF',
      fontSize: 18,
      fontWeight: 'bold',
    },
    actionBar: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 10,
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },
    actionButton: {
      marginRight: 20,
      padding: 10,
    },
    actionIcon: {
      fontSize: 24,
    },
    postButton: {
      marginLeft: 'auto',
      backgroundColor: colors.primary,
      paddingHorizontal: 20,
      paddingVertical: 10,
      borderRadius: 20,
    },
    postButtonDisabled: {
      opacity: 0.5,
    },
    postButtonText: {
      color: '#FFFFFF',
      fontWeight: 'bold',
      fontSize: 16,
    },
  });

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <TextInput
          style={styles.textInput}
          placeholder="Bạn đang nghĩ gì?"
          placeholderTextColor={colors.textSecondary}
          value={content}
          onChangeText={handleTextChange}
          multiline
          maxLength={10000}
        />

        <Text
          style={[
            styles.charCount,
            content.length > 9500 && styles.overLimit,
          ]}
        >
          {content.length}/10000
        </Text>

        {mediaUris.length > 0 && (
          <View style={styles.mediaGrid}>
            {mediaUris.map((uri, index) => (
              <View key={index} style={styles.mediaItem}>
                <Image source={{ uri }} style={styles.mediaImage} />
                <TouchableOpacity
                  style={styles.removeButton}
                  onPress={() => removeMedia(index)}
                >
                  <Text style={styles.removeText}>×</Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      <View style={styles.actionBar}>
        <TouchableOpacity style={styles.actionButton} onPress={pickImage}>
          <Text style={styles.actionIcon}>🖼️</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionButton}>
          <Text style={styles.actionIcon}>#️⃣</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionButton}>
          <Text style={styles.actionIcon}>@</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.postButton,
            (loading || !content.trim()) && styles.postButtonDisabled,
          ]}
          onPress={handlePost}
          disabled={loading || !content.trim()}
        >
          <Text style={styles.postButtonText}>
            {loading ? 'Đang đăng...' : 'Đăng'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}