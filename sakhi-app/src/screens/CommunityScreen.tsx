import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput,
  KeyboardAvoidingView, Platform, Modal, Image, ActivityIndicator, Share, Alert, RefreshControl
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { Colors } from '../constants/colors';
import { Spacing, Typography } from '../constants/typography';
import { Card } from '../components/Card';
import { MultilingualText } from '../components/MultilingualText';
import { Ionicons } from '@expo/vector-icons';
import { CustomHeader } from '../components/CustomHeader';
import { useScaledFont } from '../utils/accessibility';
import { getPosts, createPost, likePost, addComment, deletePost, deleteComment } from '../services/community.service';
import { useAuthStore } from '../store/authStore';

interface Post {
  id: string;
  content: string;
  imageUrl: string | null;
  createdAt: string;
  user: { id: string; profile: { fullName: string | null; avatarUrl: string | null } | null };
  _count: { likes: number; comments: number };
  comments: Array<{
    id: string;
    content: string;
    createdAt: string;
    user: { id: string; profile: { fullName: string | null; avatarUrl: string | null } | null };
  }>;
}

export const CommunityScreen = () => {
  const scaledFont = useScaledFont();
  const styles = React.useMemo(() => createStyles(scaledFont), [scaledFont]);
  const { t: AppTranslations } = useTranslation();
  const { user, isAuthenticated } = useAuthStore();

  const [Posts, setPosts] = useState<Post[]>([]);
  const [Page, setPage] = useState(1);
  const [HasMore, setHasMore] = useState(true);
  const [IsLoading, setIsLoading] = useState(true);
  const [IsLoadingMore, setIsLoadingMore] = useState(false);
  const [IsRefreshing, setIsRefreshing] = useState(false);

  const [LikedPostIds, setLikedPostIds] = useState<Set<string>>(new Set());
  const [ActiveCommentingPostId, setActiveCommentingPostId] = useState<string | null>(null);
  const [NewCommentInput, setNewCommentInput] = useState('');
  const [CreatePostModalVisibility, setCreatePostModalVisibility] = useState(false);
  const [NewPostContent, setNewPostContent] = useState('');
  const [IsPosting, setIsPosting] = useState(false);

  const fetchPosts = useCallback(async (pageNum: number, append = false) => {
    try {
      if (pageNum === 1 && !IsRefreshing) setIsLoading(true);
      else if (pageNum === 1 && IsRefreshing) {} // Don't show overlay loader when refreshing
      else setIsLoadingMore(true);

      const result = await getPosts(pageNum, 20);
      const newPosts: Post[] = result.data || result;

      setPosts(prev => append ? [...prev, ...newPosts] : newPosts);
      setHasMore(result.pagination?.hasMore ?? false);
      setPage(pageNum);
    } catch (error) {
      console.error('fetchPosts error:', error);
    } finally {
      setIsLoading(false);
      setIsLoadingMore(false);
      setIsRefreshing(false);
    }
  }, [IsRefreshing]);

  const onRefresh = useCallback(() => {
    setIsRefreshing(true);
    fetchPosts(1, false);
  }, [fetchPosts]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchPosts(1);
    } else {
      setIsLoading(false);
    }
  }, [isAuthenticated, fetchPosts]);

  const handleLoadMore = () => {
    if (!IsLoadingMore && HasMore) {
      fetchPosts(Page + 1, true);
    }
  };

  const SubmitNewPostAction = async () => {
    if (!NewPostContent.trim()) return;
    try {
      setIsPosting(true);
      const newPost = await createPost(NewPostContent);
      // Ensure _count and comments exist for the UI
      const safePost: Post = {
        ...newPost,
        _count: newPost._count || { likes: 0, comments: 0 },
        comments: newPost.comments || [],
        user: newPost.user || { id: user?.id || '', profile: { fullName: user?.profile?.fullName || 'You', avatarUrl: null } },
      };
      setPosts(prev => [safePost, ...prev]);
      setCreatePostModalVisibility(false);
      setNewPostContent('');
    } catch (error) {
      console.error('createPost error:', error);
    } finally {
      setIsPosting(false);
    }
  };

  const ToggleLikeAction = async (postId: string) => {
    try {
      const result = await likePost(postId);
      setLikedPostIds(prev => {
        const next = new Set(prev);
        result.liked ? next.add(postId) : next.delete(postId);
        return next;
      });
      setPosts(prev => prev.map(p => {
        if (p.id === postId) {
          const delta = result.liked ? 1 : -1;
          return { ...p, _count: { ...p._count, likes: p._count.likes + delta } };
        }
        return p;
      }));
    } catch (error) {
      console.error('likePost error:', error);
    }
  };

  const AddNewCommentAction = async () => {
    if (!NewCommentInput.trim() || !ActiveCommentingPostId) return;
    try {
      const comment = await addComment(ActiveCommentingPostId, NewCommentInput);
      setPosts(prev => prev.map(p => {
        if (p.id === ActiveCommentingPostId) {
          return { ...p, comments: [comment, ...p.comments], _count: { ...p._count, comments: p._count.comments + 1 } };
        }
        return p;
      }));
      setNewCommentInput('');
    } catch (error) {
      console.error('addComment error:', error);
    }
  };

  const handleDeletePost = async (postId: string) => {
    Alert.alert('Delete Post', 'Are you sure you want to delete this post?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => {
          try {
            await deletePost(postId);
            setPosts(prev => prev.filter(p => p.id !== postId));
          } catch (e) {
            console.error('deletePost error', e);
          }
      }}
    ]);
  };

  const handleDeleteComment = async (postId: string, commentId: string) => {
    Alert.alert('Delete Comment', 'Are you sure you want to delete this comment?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => {
          try {
            await deleteComment(commentId);
            setPosts(prev => prev.map(p => {
              if (p.id === postId) {
                return { ...p, comments: p.comments.filter(c => c.id !== commentId), _count: { ...p._count, comments: p._count.comments - 1 } };
              }
              return p;
            }));
          } catch (e) {
            console.error('deleteComment error', e);
          }
      }}
    ]);
  };

  const PostItemRenderer = ({ item }: { item: Post }) => {
    const isLiked = LikedPostIds.has(item.id);
    const authorName = item.user?.profile?.fullName || 'Community Member';
    const avatarUrl = item.user?.profile?.avatarUrl;

    const handleShare = async (post: Post) => {
      try {
        await Share.share({
          message: `Check out this post on Sakhi by ${authorName}:\n\n"${post.content}"\n\nJoin Sakhi to empower women and learn new skills!`,
        });
      } catch (error: any) {
        console.log('Share error', error.message);
      }
    };

    return (
      <Card style={styles.postCard}>
        <View style={styles.postHeader}>
          <Image
            source={avatarUrl ? { uri: avatarUrl } : require('../../assets/images/profile.jpg')}
            style={styles.postAvatar}
          />
          <View style={styles.headerText}>
            <Text style={styles.userName}>{authorName}</Text>
            <Text style={styles.timeText}>{new Date(item.createdAt).toLocaleDateString()}</Text>
          </View>
          {user?.role === 'ADMIN' && (
            <TouchableOpacity onPress={() => handleDeletePost(item.id)} style={{ padding: 8 }}>
              <Ionicons name="trash-outline" size={20} color={Colors.error} />
            </TouchableOpacity>
          )}
        </View>

        {item.content ? <Text style={styles.postBody}>{item.content}</Text> : null}

        <View style={styles.divider} />

        <View style={styles.postActions}>
          <TouchableOpacity
            style={styles.actionBtn}
            onPress={() => ToggleLikeAction(item.id)}
            accessibilityRole="button"
            accessibilityLabel={isLiked ? 'Unlike post' : 'Like post'}
          >
            <Ionicons name={isLiked ? 'heart' : 'heart-outline'} size={22} color={isLiked ? Colors.accent : Colors.grey} />
            <Text style={[styles.actionText, isLiked && { color: Colors.accent }]}>{item._count?.likes ?? 0}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionBtn}
            onPress={() => setActiveCommentingPostId(item.id)}
            accessibilityRole="button"
            accessibilityLabel={`${item._count?.comments ?? 0} comments`}
          >
            <Ionicons name="chatbubble-outline" size={20} color={Colors.grey} />
            <Text style={styles.actionText}>{item._count?.comments ?? 0}</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionBtn} onPress={() => handleShare(item)} accessibilityRole="button" accessibilityLabel="Share post">
            <Ionicons name="share-social-outline" size={18} color={Colors.textSecondary} />
            <Text style={styles.actionText}>{AppTranslations('Share')}</Text>
          </TouchableOpacity>
        </View>

        {item.comments?.length > 0 && (
          <View style={styles.commentsPreview}>
            {item.comments && item.comments.slice(0, 2).map((c) => (
              <View key={c.id} style={styles.miniComment}>
                <Text style={styles.miniCommentUser}>{c.user?.profile?.fullName || 'User'}: </Text>
                <Text style={styles.miniCommentBody} numberOfLines={1}>{c.content}</Text>
              </View>
            ))}
          </View>
        )}
      </Card>
    );
  };

  return (
    <View style={styles.container}>
      <CustomHeader 
        EnglishTitle="Community" 
        HindiTitle="समाज" 
        MarathiTitle="समुदाय" 
        onRefresh={onRefresh}
      />

      {IsLoading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      ) : (
        <FlatList
          data={Posts}
          keyExtractor={(item) => item.id}
          renderItem={PostItemRenderer}
          ListHeaderComponent={
            <Card style={styles.shareCard}>
              <View style={styles.shareRow}>
                <Image 
                  source={user?.profile?.avatarUrl ? { uri: user.profile.avatarUrl } : require('../../assets/images/profile.jpg')} 
                  style={styles.postAvatar} 
                />
                <TouchableOpacity
                  style={styles.inputBox}
                  onPress={() => setCreatePostModalVisibility(true)}
                  accessibilityRole="button"
                  accessibilityLabel="Share your story"
                >
                    <Text style={styles.inputText}>{AppTranslations('shareStory')}</Text>
                </TouchableOpacity>
              </View>
            </Card>
          }
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.4}
          refreshControl={
            <RefreshControl refreshing={IsRefreshing} onRefresh={onRefresh} colors={[Colors.primary]} />
          }
          ListFooterComponent={
            IsLoadingMore ? <ActivityIndicator style={{ padding: 20 }} color={Colors.primary} /> : null
          }
        />
      )}

      <TouchableOpacity
        style={styles.fab}
        onPress={() => setCreatePostModalVisibility(true)}
        accessibilityRole="button"
        accessibilityLabel="Create new post"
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
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{AppTranslations('comments')}</Text>
              <TouchableOpacity onPress={() => setActiveCommentingPostId(null)} accessibilityRole="button" accessibilityLabel="Close comments">
                <Ionicons name="close" size={24} color={Colors.textPrimary} />
              </TouchableOpacity>
            </View>
            <FlatList
              data={Posts.find(p => p.id === ActiveCommentingPostId)?.comments || []}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <View style={styles.fullComment}>
                  <Image
                    source={item.user?.profile?.avatarUrl ? { uri: item.user.profile.avatarUrl } : require('../../assets/images/profile.jpg')}
                    style={styles.avatar}
                  />
                  <View style={styles.commentTextContainer}>
                    <Text style={styles.commentUser}>{item.user?.profile?.fullName || 'User'}</Text>
                    <Text style={styles.commentBody}>{item.content}</Text>
                  </View>
                  {user?.role === 'ADMIN' && (
                    <TouchableOpacity onPress={() => handleDeleteComment(ActiveCommentingPostId as string, item.id)} style={{ padding: 8 }}>
                      <Ionicons name="trash-outline" size={18} color={Colors.error} />
                    </TouchableOpacity>
                  )}
                </View>
              )}
              style={styles.commentsList}
              ListEmptyComponent={<View style={styles.emptyComments}><Text style={styles.emptyText}>No comments yet. Be the first!</Text></View>}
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
                accessibilityRole="button"
                accessibilityLabel="Send comment"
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
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{AppTranslations('shareStory')}</Text>
              <TouchableOpacity onPress={() => setCreatePostModalVisibility(false)} accessibilityRole="button" accessibilityLabel="Close post creator">
                <Ionicons name="close" size={24} color={Colors.textPrimary} />
              </TouchableOpacity>
            </View>
            <View style={{ padding: Spacing.lg }}>
              <Text style={styles.label}>Share with Community</Text>
              <TextInput
                style={styles.postInput}
                placeholder="Share your story, experience, or question..."
                value={NewPostContent}
                onChangeText={setNewPostContent}
                multiline
              />
              <TouchableOpacity
                style={[styles.mainBtn, (!NewPostContent.trim() || IsPosting) && { opacity: 0.5 }]}
                onPress={SubmitNewPostAction}
                disabled={!NewPostContent.trim() || IsPosting}
                accessibilityRole="button"
                accessibilityLabel="Submit post"
              >
                {IsPosting
                  ? <ActivityIndicator color={Colors.white} />
                  : <Text style={styles.mainBtnText}>Post</Text>
                }
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
};

const createStyles = (scaledFont: any) => StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  listContent: { padding: Spacing.lg },
  shareCard: { marginBottom: Spacing.md, padding: Spacing.md },
  shareRow: { flexDirection: 'row', alignItems: 'center' },
  inputBox: { flex: 1, backgroundColor: Colors.lightGrey, borderRadius: 25, height: 44, justifyContent: 'center', paddingHorizontal: 20, marginLeft: Spacing.md },
  inputText: { color: Colors.textSecondary, fontSize: Typography.fontSizeSM },
  postCard: { marginBottom: Spacing.md, padding: Spacing.md },
  postHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.md },
  headerText: { marginLeft: Spacing.md, flex: 1 },
  userName: { fontWeight: Typography.fontWeightBold, fontSize: scaledFont(Typography.fontSizeBase) },
  timeText: { fontSize: scaledFont(10), color: Colors.textSecondary, marginTop: 2 },
  postBody: { fontSize: scaledFont(Typography.fontSizeBase), lineHeight: 22, color: Colors.textPrimary, marginBottom: Spacing.sm },
  divider: { height: 1, backgroundColor: Colors.border, marginVertical: Spacing.sm },
  postActions: { flexDirection: 'row', justifyContent: 'space-between' },
  actionBtn: { flexDirection: 'row', alignItems: 'center' },
  actionText: { marginLeft: 6, fontSize: Typography.fontSizeSM, color: Colors.textSecondary },
  commentsPreview: { marginTop: Spacing.md, backgroundColor: Colors.lightGrey, padding: Spacing.sm, borderRadius: 8 },
  miniComment: { flexDirection: 'row', marginBottom: 4 },
  miniCommentUser: { fontWeight: 'bold', fontSize: scaledFont(11), color: Colors.textPrimary },
  miniCommentBody: { fontSize: scaledFont(11), color: Colors.textSecondary, flex: 1 },
  fab: { position: 'absolute', bottom: 20, right: 20, width: 60, height: 60, borderRadius: 30, backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center', elevation: 5 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: Colors.white, borderTopLeftRadius: 25, borderTopRightRadius: 25, height: '80%', paddingBottom: Platform.OS === 'ios' ? 20 : 0 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: Spacing.lg, borderBottomWidth: 1, borderBottomColor: Colors.border },
  modalTitle: { fontSize: Typography.fontSizeLG, fontWeight: Typography.fontWeightBold },
  commentsList: { flex: 1, padding: Spacing.lg },
  fullComment: { flexDirection: 'row', marginBottom: Spacing.lg },
  commentTextContainer: { flex: 1, marginLeft: Spacing.md, backgroundColor: '#F7F7F7', padding: Spacing.md, borderRadius: 12 },
  commentUser: { fontWeight: 'bold', fontSize: scaledFont(13), marginBottom: 4 },
  commentBody: { fontSize: scaledFont(13), color: Colors.textPrimary, lineHeight: 18 },
  commentInputContainer: { flexDirection: 'row', alignItems: 'center', padding: Spacing.md, borderTopWidth: 1, borderTopColor: Colors.border, backgroundColor: Colors.white },
  commentInput: { flex: 1, backgroundColor: '#F0F2F5', borderRadius: 20, paddingHorizontal: 15, paddingVertical: 10, maxHeight: 100, fontSize: scaledFont(14) },
  sendBtn: { marginLeft: 10, padding: 10 },
  emptyComments: { padding: 40, alignItems: 'center' },
  emptyText: { color: Colors.textSecondary, fontSize: scaledFont(14) },
  postAvatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: Colors.lightGrey },
  avatar: { width: 32, height: 32, borderRadius: 16, backgroundColor: Colors.lightGrey },
  label: { fontSize: Typography.fontSizeSM, fontWeight: Typography.fontWeightBold, color: Colors.textSecondary, marginBottom: 8, marginTop: Spacing.md },
  postInput: { backgroundColor: '#F0F2F5', borderRadius: 12, padding: 15, height: 100, textAlignVertical: 'top', fontSize: scaledFont(16) },
  mainBtn: { backgroundColor: Colors.primary, borderRadius: 12, padding: 15, alignItems: 'center', marginTop: Spacing.lg },
  mainBtnText: { color: Colors.white, fontWeight: 'bold', fontSize: scaledFont(16) },
});
