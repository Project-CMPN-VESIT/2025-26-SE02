import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, KeyboardAvoidingView, Platform, Modal, Image, ActivityIndicator, RefreshControl, Alert, Share } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Colors } from '../constants/colors';
import { Spacing, Typography } from '../constants/typography';
import { Card } from '../components/Card';
import { BilingualText } from '../components/BilingualText';
import { Avatar } from '../components/Avatar';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { CustomHeader } from '../components/CustomHeader';
import * as ImagePicker from 'expo-image-picker';
import { getPosts, createPost, likePost, addComment, deletePost } from '../services/community.service';
import { useAuthStore } from '../store/authStore';

export const CommunityScreen = () => {
  const { t: AppTranslations } = useTranslation();
  const { user } = useAuthStore();
  const [CommunityPostsFeed, setCommunityPostsFeed] = useState<any[]>([]);
  const [ActiveCommentingPostId, setActiveCommentingPostId] = useState<string | null>(null);
  const [NewCommentInput, setNewCommentInput] = useState('');
  const [CreatePostModalVisibility, setCreatePostModalVisibility] = useState(false);
  const [EnglishPostBody, setEnglishPostBody] = useState('');
  const [HindiPostBody, setHindiPostBody] = useState('');
  const [PostCategorySelection, setPostCategorySelection] = useState('Success Story');
  const [SelectedImage, setSelectedImage] = useState<ImagePicker.ImagePickerAsset | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const formatPost = (p: any, currentUserId?: string) => ({
    id: p.id,
    user_name: p.user?.profile?.fullName || 'Anonymous',
    user_avatar: p.user?.profile?.avatarUrl || null,
    time_ago: new Date(p.createdAt).toLocaleDateString(),
    category: 'Post',
    body_en: p.content,
    body_hi: '',
    imageUrl: p.imageUrl || null,
    likes: p._count?.likes || 0,
    comments: p._count?.comments || 0,
    liked: p.likes?.some((l: any) => l.userId === currentUserId) || false,
    is_mine: p.userId === currentUserId,
    comment_list: (p.comments || []).map((c: any) => ({
      id: c.id,
      user_name: c.user?.profile?.fullName || 'Anonymous',
      user_avatar: c.user?.profile?.avatarUrl || null,
      body: c.content,
      time_ago: new Date(c.createdAt).toLocaleDateString(),
      is_mine: c.userId === currentUserId
    }))
  });

  const fetchPosts = async () => {
    try {
      setIsLoading(true);
      const data = await getPosts();
      setCommunityPostsFeed(data.map((p: any) => formatPost(p, user?.id)));
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.8,
    });
    if (!result.canceled) {
      setSelectedImage(result.assets[0]);
    }
  };

  const SubmitNewPostAction = async () => {
    if (!EnglishPostBody.trim() && !HindiPostBody.trim() && !SelectedImage) return;

    try {
      const content = EnglishPostBody.trim() || HindiPostBody.trim();
      const newPostRaw = await createPost(content, SelectedImage);
      setCommunityPostsFeed([formatPost(newPostRaw, user?.id), ...CommunityPostsFeed]);
      setCreatePostModalVisibility(false);
      setEnglishPostBody('');
      setHindiPostBody('');
      setSelectedImage(null);
    } catch (err) {
      console.error(err);
    }
  };

  const ToggleLikeAction = async (postId: string) => {
    try {
      const result = await likePost(postId);
      setCommunityPostsFeed(prev => prev.map(post => {
        if (post.id === postId) {
          return {
            ...post,
            liked: result.liked,
            likes: result.liked ? post.likes + 1 : post.likes - 1
          };
        }
        return post;
      }));
    } catch (e) {
      console.error(e);
    }
  };

  const AddNewCommentAction = async () => {
    if (!NewCommentInput.trim() || !ActiveCommentingPostId) return;

    try {
      const newCommentRaw = await addComment(ActiveCommentingPostId, NewCommentInput);
      setCommunityPostsFeed(prev => prev.map(post => {
        if (post.id === ActiveCommentingPostId) {
          const commentObj = {
            id: newCommentRaw.id,
            user_name: newCommentRaw.user?.profile?.fullName || 'You',
            user_avatar: newCommentRaw.user?.profile?.avatarUrl || null,
            body: newCommentRaw.content,
            time_ago: 'Just now',
            is_mine: true
          };
          return {
            ...post,
            comments: post.comments + 1,
            comment_list: [commentObj, ...(post.comment_list || [])]
          };
        }
        return post;
      }));
      setNewCommentInput('');
    } catch (e) {
      console.error(e);
    }
  };

  const DeleteCommentAction = (postId: string, commentId: string) => {
    setCommunityPostsFeed(prev => prev.map(post => {
      if (post.id === postId) {
        return {
          ...post,
          comments: Math.max(0, post.comments - 1),
          comment_list: (post.comment_list || []).filter(c => c.id !== commentId)
        };
      }
      return post;
    }));
  };

  const DeletePostAction = (postId: string) => {
    Alert.alert(
      AppTranslations('Delete Post') || 'Delete Post',
      AppTranslations('Are you sure you want to delete this post?') || 'Are you sure you want to delete this post?',
      [
        { text: AppTranslations('Cancel') || 'Cancel', style: 'cancel' },
        { 
          text: AppTranslations('Delete') || 'Delete', 
          style: 'destructive',
          onPress: async () => {
            try {
              await deletePost(postId);
              setCommunityPostsFeed(prev => prev.filter(post => post.id !== postId));
            } catch (e) {
              console.error(e);
              Alert.alert('Error', 'Failed to delete post');
            }
          }
        }
      ]
    );
  };

  const SharePostAction = async (item: any) => {
    try {
      const message = `${item.user_name} shared a post on Sakhi:\n\n${item.body_en || item.body_hi || ''}\n\nJoin Sakhi to see more!`;
      await Share.share({
        message,
        title: 'Share from Sakhi',
      });
    } catch (error) {
      console.error(error);
    }
  };

  const PostItemRenderer = ({ item }: { item: typeof CommunityPostsFeed[0] }) => (
    <Card style={styles.postCard}>
      <View style={styles.postHeader}>
        <Image
          source={item.user_avatar ? { uri: item.user_avatar } : require('../../assets/images/profile.png')}
          style={styles.postAvatar}
        />
        <View style={styles.headerText}>
          <Text style={styles.userName}>{item.user_name}</Text>
          <View style={styles.subHeader}>
            <Text style={styles.timeText}>{item.time_ago}</Text>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{item.category}</Text>
            </View>
          </View>
        </View>
        {item.is_mine && (
          <TouchableOpacity onPress={() => DeletePostAction(item.id)} style={{ padding: 4 }}>
            <Ionicons name="trash-outline" size={20} color={Colors.error} />
          </TouchableOpacity>
        )}
      </View>

      <BilingualText
        textEn={item.body_en}
        textHi={item.body_hi}
        style={styles.postBody}
        hiStyle={styles.postBodyHi}
        showBoth
      />
      {item.imageUrl && (
        <Image source={{ uri: item.imageUrl }} style={{ width: '100%', height: 200, borderRadius: 12, marginTop: 10 }} resizeMode="cover" />
      )}

      <View style={styles.divider} />

      <View style={styles.postActions}>
        <TouchableOpacity style={styles.actionBtn} onPress={() => ToggleLikeAction(item.id)}>
          <Ionicons name={item.liked ? "heart" : "heart-outline"} size={22} color={item.liked ? Colors.accent : Colors.grey} />
          <Text style={[styles.actionText, item.liked && { color: Colors.accent }]}>{item.likes}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionBtn} onPress={() => setActiveCommentingPostId(item.id)}>
          <Ionicons name="chatbubble-outline" size={20} color={Colors.grey} />
          <Text style={styles.actionText}>{item.comments}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionBtn} onPress={() => SharePostAction(item)}>
          <Ionicons name="share-social-outline" size={18} color={Colors.textSecondary} />
          <Text style={styles.actionText}>{AppTranslations('Share') || 'Share'}</Text>
        </TouchableOpacity>
      </View>

      {/* Inline Comments Preview (last 2) */}
      {item.comment_list && item.comment_list.length > 0 && (
        <View style={styles.commentsPreview}>
          {item.comment_list.slice(0, 2).map((comment: any) => (
            <View key={comment.id} style={styles.miniComment}>
              <Text style={styles.miniCommentUser}>{comment.user_name}: </Text>
              <Text style={styles.miniCommentBody} numberOfLines={1}>{comment.body}</Text>
            </View>
          ))}
        </View>
      )}
    </Card>
  );

  return (
    <View style={styles.container}>
      <CustomHeader EnglishTitle="Community" HindiTitle="समाज" />

      {isLoading && <ActivityIndicator size="large" color={Colors.primary} style={{ marginTop: 20 }} />}
      <FlatList
        data={CommunityPostsFeed}
        keyExtractor={(item) => item.id}
        renderItem={PostItemRenderer}
        refreshControl={<RefreshControl refreshing={isLoading} onRefresh={fetchPosts} />}
        ListHeaderComponent={
          <Card style={styles.shareCard}>
            <View style={styles.shareRow}>
              <Image
                source={require('../../assets/images/profile.png')}
                style={styles.postAvatar}
              />
              <TouchableOpacity
                style={styles.inputBox}
                onPress={() => setCreatePostModalVisibility(true)}
              >
                <Text style={styles.inputText}>{AppTranslations('Share Story')}</Text>
              </TouchableOpacity>
            </View>
          </Card>
        }
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />

      <TouchableOpacity
        style={styles.fab}
        onPress={() => setCreatePostModalVisibility(true)}
      >
        <Ionicons name="add" size={30} color={Colors.white} />
      </TouchableOpacity>

      {/* Comments Modal */}
      <Modal
        visible={!!ActiveCommentingPostId}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setActiveCommentingPostId(null)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{AppTranslations('Comments')}</Text>
              <TouchableOpacity onPress={() => setActiveCommentingPostId(null)}>
                <Ionicons name="close" size={24} color={Colors.textPrimary} />
              </TouchableOpacity>
            </View>

            <FlatList
              data={CommunityPostsFeed.find(p => p.id === ActiveCommentingPostId)?.comment_list || []}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <View style={styles.fullComment}>
                  <Image
                    source={item.user_avatar ? { uri: item.user_avatar } : require('../../assets/images/profile.png')}
                    style={styles.avatar}
                  />
                  <View style={styles.commentTextContainer}>
                    <View style={styles.commentInfo}>
                      <Text style={styles.commentUser}>{item.user_name}</Text>
                      <Text style={styles.commentTime}>{item.time_ago}</Text>
                    </View>
                    <Text style={styles.commentBody}>{item.body}</Text>
                  </View>
                  {item.is_mine && (
                    <TouchableOpacity onPress={() => DeleteCommentAction(ActiveCommentingPostId!, item.id)}>
                      <Ionicons name="trash-outline" size={18} color={Colors.accent} />
                    </TouchableOpacity>
                  )}
                </View>
              )}
              style={styles.commentsList}
              ListEmptyComponent={
                <View style={styles.emptyComments}>
                  <Text style={styles.emptyText}>No comments yet. Be the first!</Text>
                </View>
              }
            />

            <View style={styles.commentInputContainer}>
              <TextInput
                style={styles.commentInput}
                placeholder="Write a comment..."
                value={NewCommentInput}
                onChangeText={setNewCommentInput}
                multiline
              />
              <TouchableOpacity
                style={[styles.sendBtn, !NewCommentInput.trim() && { opacity: 0.5 }]}
                onPress={AddNewCommentAction}
                disabled={!NewCommentInput.trim()}
              >
                <Ionicons name="send" size={20} color={Colors.primary} />
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Create Post Modal */}
      <Modal
        visible={CreatePostModalVisibility}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setCreatePostModalVisibility(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{AppTranslations('Share Story')}</Text>
              <TouchableOpacity onPress={() => setCreatePostModalVisibility(false)}>
                <Ionicons name="close" size={24} color={Colors.textPrimary} />
              </TouchableOpacity>
            </View>

            <View style={{ padding: Spacing.lg }}>
              <Text style={styles.label}>{AppTranslations('Story Title En')}</Text>
              <TextInput
                style={styles.postInput}
                placeholder="Share your success in English..."
                value={EnglishPostBody}
                onChangeText={setEnglishPostBody}
                multiline
              />

              <Text style={styles.label}>{AppTranslations('Story Title Hi')}</Text>
              <TextInput
                style={styles.postInput}
                placeholder="अपनी सफलता की कहानी हिंदी में साझा करें..."
                value={HindiPostBody}
                onChangeText={setHindiPostBody}
                multiline
              />

              <TouchableOpacity style={{ marginTop: 15, flexDirection: 'row', alignItems: 'center' }} onPress={pickImage}>
                <Ionicons name="image-outline" size={24} color={Colors.primary} />
                <Text style={{ marginLeft: 8, color: Colors.primary }}>{SelectedImage ? 'Change Image' : 'Attach Image'}</Text>
              </TouchableOpacity>
              
              {SelectedImage && (
                <Image source={{ uri: SelectedImage.uri }} style={{ width: '100%', height: 150, borderRadius: 12, marginTop: 10 }} resizeMode="cover" />
              )}

              <TouchableOpacity
                style={[styles.mainBtn, (!EnglishPostBody.trim() && !HindiPostBody.trim() && !SelectedImage) && { opacity: 0.5 }]}
                onPress={SubmitNewPostAction}
                disabled={!EnglishPostBody.trim() && !HindiPostBody.trim() && !SelectedImage}
              >
                <Text style={styles.mainBtnText}>{AppTranslations('post' as any) || 'Post'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    paddingTop: 60,
    paddingBottom: 25,
    paddingHorizontal: Spacing.lg,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
  },
  headerTitle: { color: Colors.white, fontSize: Typography.fontSizeXL, fontWeight: Typography.fontWeightBold },
  listContent: { padding: Spacing.lg },
  shareCard: { marginBottom: Spacing.md, padding: Spacing.md },
  shareRow: { flexDirection: 'row', alignItems: 'center' },
  inputBox: {
    flex: 1,
    backgroundColor: Colors.lightGrey,
    borderRadius: 25,
    height: 44,
    justifyContent: 'center',
    paddingHorizontal: 20,
    marginLeft: Spacing.md
  },
  inputText: { color: Colors.textSecondary, fontSize: Typography.fontSizeSM },
  postCard: { marginBottom: Spacing.md, padding: Spacing.md },
  postHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.md },
  headerText: { marginLeft: Spacing.md, flex: 1 },
  userName: { fontWeight: Typography.fontWeightBold, fontSize: Typography.fontSizeBase },
  subHeader: { flexDirection: 'row', alignItems: 'center', marginTop: 2 },
  timeText: { fontSize: 10, color: Colors.textSecondary, marginRight: 8 },
  badge: { backgroundColor: Colors.primary + '15', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 4 },
  badgeText: { fontSize: 10, color: Colors.primary, fontWeight: Typography.fontWeightBold },
  postBody: { fontSize: Typography.fontSizeBase, lineHeight: 22, color: Colors.textPrimary },
  postBodyHi: { marginTop: 8 },
  divider: { height: 1, backgroundColor: Colors.border, marginVertical: Spacing.md },
  postActions: { flexDirection: 'row', justifyContent: 'space-between' },
  actionBtn: { flexDirection: 'row', alignItems: 'center' },
  actionText: { marginLeft: 6, fontSize: Typography.fontSizeSM, color: Colors.textSecondary },
  fab: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 5,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  commentsPreview: {
    marginTop: Spacing.md,
    backgroundColor: Colors.lightGrey,
    padding: Spacing.sm,
    borderRadius: 8,
  },
  miniComment: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  miniCommentUser: {
    fontWeight: 'bold',
    fontSize: 11,
    color: Colors.textPrimary,
  },
  miniCommentBody: {
    fontSize: 11,
    color: Colors.textSecondary,
    flex: 1,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: Colors.white,
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    height: '80%',
    paddingBottom: Platform.OS === 'ios' ? 20 : 0,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  modalTitle: {
    fontSize: Typography.fontSizeLG,
    fontWeight: Typography.fontWeightBold,
  },
  commentsList: {
    flex: 1,
    padding: Spacing.lg,
  },
  fullComment: {
    flexDirection: 'row',
    marginBottom: Spacing.lg,
  },
  commentTextContainer: {
    flex: 1,
    marginLeft: Spacing.md,
    backgroundColor: '#F7F7F7',
    padding: Spacing.md,
    borderRadius: 12,
  },
  commentInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  commentUser: {
    fontWeight: 'bold',
    fontSize: 13,
  },
  commentTime: {
    fontSize: 10,
    color: Colors.grey,
  },
  commentBody: {
    fontSize: 13,
    color: Colors.textPrimary,
    lineHeight: 18,
  },
  commentInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    backgroundColor: Colors.white,
  },
  commentInput: {
    flex: 1,
    backgroundColor: '#F0F2F5',
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 10,
    maxHeight: 100,
    fontSize: 14,
  },
  sendBtn: {
    marginLeft: 10,
    padding: 10,
  },
  emptyComments: {
    padding: 40,
    alignItems: 'center',
  },
  emptyText: {
    color: Colors.textSecondary,
    fontSize: 14,
  },
  postAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.lightGrey,
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.lightGrey,
  },
  label: {
    fontSize: Typography.fontSizeSM,
    fontWeight: Typography.fontWeightBold,
    color: Colors.textSecondary,
    marginBottom: 8,
    marginTop: Spacing.md,
  },
  postInput: {
    backgroundColor: '#F0F2F5',
    borderRadius: 12,
    padding: 15,
    height: 100,
    textAlignVertical: 'top',
    fontSize: 16,
  },
  mainBtn: {
    backgroundColor: Colors.primary,
    borderRadius: 12,
    padding: 15,
    alignItems: 'center',
    marginTop: Spacing.lg,
  },
  mainBtnText: {
    color: Colors.white,
    fontWeight: 'bold',
    fontSize: 16,
  },
});
