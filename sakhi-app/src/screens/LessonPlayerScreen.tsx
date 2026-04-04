import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Dimensions, ActivityIndicator } from 'react-native';
import { Colors } from '../constants/colors';
import { Spacing, Typography } from '../constants/typography';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { CustomHeader } from '../components/CustomHeader';
import { Video, ResizeMode, Audio } from 'expo-av';
import { getCourseById } from '../services/skills.service';

import * as FileSystem from 'expo-file-system';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useScaledFont } from '../utils/accessibility';


const { width } = Dimensions.get('window');
const SAMPLE_VIDEO_URL = 'https://d23dyxeqlo5psv.cloudfront.net/big_buck_bunny.mp4';

const getOptimizedVideoUrl = (url: string) => {
  if (!url) return '';
  if (url.includes('cloudinary.com') && url.includes('/upload/')) {
    // Inject f_auto (auto-format) and q_auto (auto-quality) for faster mobile streaming
    return url.replace('/upload/', '/upload/f_auto,q_auto/');
  }
  return url;
};

export const LessonPlayerScreen = () => {
  const scaledFont = useScaledFont();
  const styles = React.useMemo(() => createStyles(scaledFont), [scaledFont]);
  const navigation = useNavigation<any>();
  const route = useRoute();
  const { course: initialCourse } = route.params as { course: any };

  const [ActiveCourse, setActiveCourse] = useState<any>(initialCourse);
  const [ActiveLesson, setActiveLesson] = useState<any>(null);
  const [IsLoading, setIsLoading] = useState(true);
  const [IsVideoLoading, setIsVideoLoading] = useState(false);
  const videoRef = useRef<Video>(null);

  useEffect(() => {
    const fetchCourseDetails = async () => {
      try {
        setIsLoading(true);
        // Fetch detailed course info from backend including Cloudinary URLs
        const fullCourse = await getCourseById(initialCourse.id);
        setActiveCourse(fullCourse);

        // Default to the first lesson if available
        if (fullCourse.lessons && fullCourse.lessons.length > 0) {
          setActiveLesson(fullCourse.lessons[0]);
        } else if (fullCourse.video_url) {
          // Fallback if course has a main video but no sub-lessons
          setActiveLesson({ title_en: 'Introduction', video_url: fullCourse.video_url });
        }
      } catch (error) {
        console.error('Error fetching course lessons:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchCourseDetails();

    // Enable audio even if the device is on silent mode
    Audio.setAudioModeAsync({
      playsInSilentModeIOS: true,
      allowsRecordingIOS: false,
      staysActiveInBackground: false,
      playThroughEarpieceAndroid: false,
    });
  }, [initialCourse.id]);

  const HandleLessonSelect = (lesson: any) => {
    setActiveLesson(lesson);
    setIsVideoLoading(true);
  };

  if (IsLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>Loading Lesson Details...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CustomHeader
        EnglishTitle={ActiveCourse?.title_en || 'Lesson'}
        HindiTitle={ActiveCourse?.title_hi || 'पाठ'}
        ShowBackButton
      />

      <View style={styles.videoPlayerContainer}>
        {(ActiveLesson?.video_url || SAMPLE_VIDEO_URL) ? (
          <>
            <Video
              ref={videoRef}
              style={styles.video}
              source={{ uri: getOptimizedVideoUrl(ActiveLesson?.video_url || SAMPLE_VIDEO_URL) }}
              posterSource={typeof ActiveCourse?.thumbnail_url === 'string' ? { uri: ActiveCourse.thumbnail_url } : ActiveCourse?.thumbnail_url}
              usePoster={true}
              posterStyle={{ resizeMode: 'cover' }}
              useNativeControls
              resizeMode={ResizeMode.CONTAIN}
              isLooping={false}
              shouldPlay={false}
              onLoadStart={() => setIsVideoLoading(true)}
              onLoad={() => setIsVideoLoading(false)}
              onError={(e) => console.log('Video Error:', e)}
            />
            {IsVideoLoading && (
              <View style={styles.videoOverlay}>
                <ActivityIndicator size="large" color={Colors.white} />
                <Text style={styles.bufferingText}>Buffering...</Text>
              </View>
            )}
          </>
        ) : (
          <View style={styles.noVideoContainer}>
            <Ionicons name="alert-circle-outline" size={48} color={Colors.grey} />
            <Text style={styles.noVideoText}>Video not available for this lesson</Text>
          </View>
        )}
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.infoSection}>
          <Text style={styles.nowPlayingLabel}>NOW PLAYING</Text>
          <Text style={styles.title}>{ActiveLesson?.title_en || ActiveCourse?.title_en}</Text>

          <View style={styles.metaRow}>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{ActiveCourse?.category}</Text>
            </View>
            <Text style={styles.duration}>{ActiveLesson?.duration || ActiveCourse?.duration || '15 mins'}</Text>
          </View>

          <View style={styles.divider} />

          <Text style={styles.sectionTitle}>Course Lessons</Text>
          {ActiveCourse?.lessons?.length > 0 ? (
            ActiveCourse.lessons.map((lesson: any, index: number) => (
              <TouchableOpacity
                key={lesson.id || index}
                style={[
                  styles.lessonItem,
                  ActiveLesson?.id === lesson.id && styles.activeLessonItem
                ]}
                onPress={() => HandleLessonSelect(lesson)}
              >
                <View style={[styles.lessonNumber, ActiveLesson?.id === lesson.id && styles.activeLessonNumber]}>
                  {ActiveLesson?.id === lesson.id ? (
                    <Ionicons name="play" size={14} color={Colors.white} />
                  ) : (
                    <Text style={styles.lessonNumberText}>{index + 1}</Text>
                  )}
                </View>
                <View style={styles.lessonInfo}>
                  <Text style={[styles.lessonTitle, ActiveLesson?.id === lesson.id && styles.activeLessonTitle]}>
                    {lesson.title_en}
                  </Text>
                  <Text style={styles.lessonDuration}>{lesson.duration || '5:00'}</Text>
                </View>
                {ActiveLesson?.id === lesson.id && (
                  <View style={styles.playingBadge}>
                    <Text style={styles.playingText}>PLAYING</Text>
                  </View>
                )}
              </TouchableOpacity>
            ))
          ) : (
            <Text style={styles.description}>
              {ActiveCourse?.description_en || 'Start your learning journey with this comprehensive lesson.'}
            </Text>
          )}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity style={styles.actionBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.actionBtnText}>Finish & Take Quiz</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const createStyles = (scaledFont: any) => StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.white },
  loadingText: { marginTop: 12, fontSize: 14, color: Colors.textSecondary },
  videoPlayerContainer: {
    width: '100%',
    height: 240,
    backgroundColor: '#000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  video: {
    width: '100%',
    height: '100%',
  },
  videoOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  bufferingText: {
    color: Colors.white,
    marginTop: 10,
    fontSize: 12,
    fontWeight: '700',
    opacity: 0.8,
  },
  noVideoContainer: {
    alignItems: 'center',
  },
  noVideoText: {
    color: Colors.grey,
    marginTop: 8,
    fontSize: 14,
  },
  content: { flex: 1 },
  infoSection: {
    padding: Spacing.lg,
  },
  nowPlayingLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: Colors.primary,
    letterSpacing: 1,
    marginBottom: 4,
  },
  title: {
    fontSize: Typography.fontSizeXL,
    fontWeight: Typography.fontWeightBold,
    color: Colors.textPrimary,
    marginBottom: 8,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  badge: {
    backgroundColor: Colors.primary + '15',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    marginRight: 10,
  },
  badgeText: {
    fontSize: 10,
    color: Colors.primary,
    fontWeight: Typography.fontWeightBold,
  },
  duration: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: 15,
  },
  sectionTitle: {
    fontSize: Typography.fontSizeMD,
    fontWeight: Typography.fontWeightBold,
    color: Colors.textPrimary,
    marginTop: 5,
    marginBottom: 15,
  },
  description: {
    fontSize: Typography.fontSizeSM,
    color: Colors.textSecondary,
    lineHeight: 22,
  },
  lessonItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    padding: 12,
    borderRadius: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  activeLessonItem: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primary + '05',
    elevation: 2,
  },
  lessonNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  activeLessonNumber: {
    backgroundColor: Colors.primary,
  },
  lessonNumberText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.textSecondary,
  },
  lessonInfo: {
    flex: 1,
  },
  lessonTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  activeLessonTitle: {
    color: Colors.primary,
    fontWeight: '800',
  },
  lessonDuration: {
    fontSize: 11,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  playingBadge: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  playingText: {
    fontSize: 8,
    color: Colors.white,
    fontWeight: '900',
  },
  footer: {
    padding: Spacing.lg,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    backgroundColor: Colors.white,
  },
  actionBtn: {
    backgroundColor: Colors.primary,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  actionBtnText: {
    color: Colors.white,
    fontSize: Typography.fontSizeBase,
    fontWeight: Typography.fontWeightBold,
  },
});
