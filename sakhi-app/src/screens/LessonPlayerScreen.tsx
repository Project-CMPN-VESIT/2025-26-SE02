import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Dimensions, ActivityIndicator } from 'react-native';
import { useTranslation } from 'react-i18next';
import * as FileSystem from 'expo-file-system';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { Colors } from '../constants/colors';
import { Spacing, Typography } from '../constants/typography';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { CustomHeader } from '../components/CustomHeader';
import { Video, ResizeMode, Audio, AVPlaybackStatusSuccess } from 'expo-av';
import { getCourseById, completeLesson } from '../services/skills.service';
import { useScaledFont } from '../utils/accessibility';
import { QuizModal } from '../components/QuizModal';
import { MultilingualText } from '../components/MultilingualText';


const getOptimizedVideoUrl = (url: string) => {
  if (!url) return '';
  let optimizedUrl = url;
  
  // Handle HTTP to HTTPS
  if (optimizedUrl.startsWith('http://') && !optimizedUrl.includes('localhost') && !optimizedUrl.includes('192.168')) {
    optimizedUrl = optimizedUrl.replace('http://', 'https://');
  }

  // Properly encode the URL to handle non-ASCII characters (like Hindi text in Cloudinary URLs)
  try {
    // decodeURI first to prevent double encoding if it's already partially encoded
    optimizedUrl = encodeURI(decodeURI(optimizedUrl));
  } catch (e) {
    // Fallback if encoding fails
  }

  return optimizedUrl;
};

export const LessonPlayerScreen = () => {
  const scaledFont = useScaledFont();
  const styles = React.useMemo(() => createStyles(scaledFont), [scaledFont]);
  const { t: AppTranslations, i18n } = useTranslation();
  const navigation = useNavigation<any>();
  const route = useRoute();
  const { course: initialCourse } = route.params as { course: any };

  const [ActiveCourse, setActiveCourse] = useState<any>(initialCourse);
  const [ActiveLesson, setActiveLesson] = useState<any>(null);

  const [IsLoading, setIsLoading] = useState(true);
  const [IsVideoLoading, setIsVideoLoading] = useState(false);

  const [DownloadStatus, setDownloadStatus] = useState<'Not downloaded' | 'Downloading' | 'Downloaded'>('Not downloaded');
  const [DownloadProgress, setDownloadProgress] = useState(0);
  const [LocalVideoPath, setLocalVideoPath] = useState<string | null>(null);

  const [ShowQuiz, setShowQuiz] = useState(false);
  const [HasQuiz, setHasQuiz] = useState(false);

  const downloadResumableRef = useRef<FileSystem.DownloadResumable | null>(null);
  const videoRef = useRef<Video>(null);

  // ✅ FIX 1 APPLIED HERE
  useEffect(() => {
    const fetchCourseDetails = async () => {
      try {
        setIsLoading(true);
        const fullCourse = await getCourseById(initialCourse.id);
        setActiveCourse(fullCourse);

        if (fullCourse.lessons?.length > 0) {
          setActiveLesson(fullCourse.lessons[0]);
        } else if (fullCourse.videoUrl) {
          setActiveLesson({
            titleEn: 'Introduction',
            titleHi: 'परिचय',
            titleMr: 'प्रस्तावना',
            videoUrl: fullCourse.videoUrl
          });
        }
      } catch (error) {
        console.error(error);
        // Fallback: use the course passed via navigation params
        if (initialCourse.lessons?.length > 0) {
          setActiveLesson(initialCourse.lessons[0]);
        } else if (initialCourse.videoUrl) {
          setActiveLesson({ 
            titleEn: 'Introduction', 
            titleHi: 'परिचय', 
            titleMr: 'प्रस्तावना', 
            videoUrl: initialCourse.videoUrl 
          });
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchCourseDetails();

    Audio.setAudioModeAsync({
      playsInSilentModeIOS: true,
    });
  }, [initialCourse.id]);

  useEffect(() => {
    const checkDownload = async () => {
      const id = ActiveLesson?.id || ActiveCourse?.id;
      if (!id) return;

      try {
        const savedPath = await AsyncStorage.getItem(`download:${id}`);
        if (savedPath) {
          const fileInfo = await FileSystem.getInfoAsync(savedPath);
          if (fileInfo.exists) {
            setLocalVideoPath(savedPath);
            setDownloadStatus('Downloaded');
            return;
          }
          await AsyncStorage.removeItem(`download:${id}`);
        }

        setLocalVideoPath(null);
        setDownloadStatus('Not downloaded');
      } catch (e) {
        console.error(e);
      }
    };

    checkDownload();
  }, [ActiveLesson, ActiveCourse?.id]);

  const HandleLessonSelect = (lesson: any) => {
    setActiveLesson(lesson);
    setHasQuiz(!!lesson.quiz);
    setIsVideoLoading(true);
    setShowQuiz(false);
  };

  const onPlaybackStatusUpdate = (status: any) => {
    if (status.isLoaded && !status.isBuffering && status.didJustFinish) {
      if (ActiveLesson?.quiz) {
        setShowQuiz(true);
      } else if (ActiveLesson?.id) {
        // Mark lesson as complete automatically if no quiz
        completeLesson(ActiveLesson.id)
          .then(() => {
            // Refresh course to update checkmarks/progress
            getCourseById(ActiveCourse.id).then(setActiveCourse);
          })
          .catch(console.error);
      }
    }
  };

  const handleDownload = async () => {
    const id = ActiveLesson?.id || ActiveCourse?.id;
    const videoUrl = ActiveLesson?.videoUrl || ActiveLesson?.video_url;
    if (!id || !videoUrl) return;

    const fileUri = `${FileSystem.documentDirectory}lesson_${id}.mp4`;

    setDownloadStatus('Downloading');
    setDownloadProgress(0);

    downloadResumableRef.current = FileSystem.createDownloadResumable(
      videoUrl,
      fileUri,
      {},
      (p) => setDownloadProgress(p.totalBytesWritten / p.totalBytesExpectedToWrite)
    );

    try {
      const result = await downloadResumableRef.current.downloadAsync();
      if (result?.uri) {
        await AsyncStorage.setItem(`download:${id}`, result.uri);
        setLocalVideoPath(result.uri);
        setDownloadStatus('Downloaded');
      }
    } catch (e) {
      console.error(e);
      setDownloadStatus('Not downloaded');
    }
  };

  const handleDelete = async () => {
    const id = ActiveLesson?.id || ActiveCourse?.id;
    if (!id || !LocalVideoPath) return;

    await FileSystem.deleteAsync(LocalVideoPath, { idempotent: true });
    await AsyncStorage.removeItem(`download:${id}`);

    setLocalVideoPath(null);
    setDownloadStatus('Not downloaded');
    setDownloadProgress(0);
  };

  if (IsLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CustomHeader
        EnglishTitle={ActiveCourse?.titleEn || ActiveCourse?.title_en || 'Lesson'}
        HindiTitle={ActiveCourse?.titleHi || ActiveCourse?.title_hi || 'पाठ'}
        MarathiTitle={ActiveCourse?.titleMr || ActiveCourse?.title_mr || 'धडा'}
        ShowBackButton
      />

      <View style={styles.videoPlayerContainer}>
        {(LocalVideoPath || ActiveLesson?.videoUrl || ActiveLesson?.video_url) ? (
          <Video
            ref={videoRef}
            style={styles.video}
            source={{
              uri:
                LocalVideoPath ||
                getOptimizedVideoUrl(
                  ActiveLesson?.videoUrl ||
                  ActiveLesson?.video_url ||
                  ''
                ),
            }}
            useNativeControls
            resizeMode={ResizeMode.CONTAIN}
            shouldPlay={false}
            onPlaybackStatusUpdate={onPlaybackStatusUpdate}
            onLoadStart={() => setIsVideoLoading(true)}
            onLoad={() => setIsVideoLoading(false)}
          />
        ) : (
          <View style={[styles.video, { alignItems: 'center', justifyContent: 'center', backgroundColor: '#111' }]}>
             {IsVideoLoading ? (
               <ActivityIndicator size="large" color={Colors.primary} />
             ) : (
               <>
                 <Ionicons name="videocam-off-outline" size={48} color={Colors.grey} />
                 <Text style={{ color: '#fff', fontSize: 16, marginTop: 12 }}>{AppTranslations('noVideo')}</Text>
               </>
             )}
          </View>
        )}
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.lessonInfo}>
          <Text style={styles.title}>
            {i18n.language === 'hi'
              ? ActiveLesson?.titleHi || ActiveLesson?.title_hi || ActiveCourse?.titleHi || ActiveCourse?.title_hi
              : i18n.language === 'mr'
                ? ActiveLesson?.titleMr || ActiveLesson?.title_mr || ActiveCourse?.titleMr || ActiveCourse?.title_mr
                : ActiveLesson?.titleEn || ActiveLesson?.title_en || ActiveCourse?.titleEn || ActiveCourse?.title_en}
          </Text>
          <Text style={styles.description}>
            {i18n.language === 'hi'
              ? ActiveLesson?.contentHi || ActiveLesson?.content_hi || ActiveCourse?.descriptionHi || ActiveCourse?.description_hi
              : i18n.language === 'mr'
                ? ActiveLesson?.contentMr || ActiveLesson?.content_mr || ActiveCourse?.descriptionMr || ActiveCourse?.description_mr
                : ActiveLesson?.contentEn || ActiveLesson?.content_en || ActiveCourse?.descriptionEn || ActiveCourse?.description_en}
          </Text>
        </View>

        <View style={styles.actionRow}>
          <TouchableOpacity 
            style={[styles.downloadBtn, DownloadStatus === 'Downloaded' && styles.downloadedBtn]} 
            onPress={DownloadStatus === 'Downloaded' ? handleDelete : handleDownload}
          >
            <Ionicons 
              name={DownloadStatus === 'Downloaded' ? 'trash-outline' : 'download-outline'} 
              size={20} 
              color={DownloadStatus === 'Downloaded' ? Colors.error : Colors.primary} 
            />
            <Text style={[styles.downloadText, DownloadStatus === 'Downloaded' && { color: Colors.error }]}>
              {DownloadStatus === 'Downloaded' ? AppTranslations('removeOffline') : AppTranslations('watchOffline')}
            </Text>
          </TouchableOpacity>

          {ActiveLesson?.quiz && (
            <TouchableOpacity 
              style={[styles.downloadBtn, { backgroundColor: Colors.primary }]} 
              onPress={() => setShowQuiz(true)}
            >
              <Ionicons name="help-circle-outline" size={20} color={Colors.white} />
              <Text style={[styles.downloadText, { color: Colors.white, marginLeft: 8 }]}>{AppTranslations('takeQuiz')}</Text>
            </TouchableOpacity>
          )}
        </View>

        {DownloadStatus === 'Downloading' && (
          <View style={styles.progressContainer}>
            <View style={[styles.progressBar, { width: `${DownloadProgress * 100}%` }]} />
            <Text style={styles.progressText}>{Math.round(DownloadProgress * 100)}%</Text>
          </View>
        )}

        <View style={styles.lessonListContainer}>
          <MultilingualText textEn="Course Content" textHi="कोर्स की सामग्री" textMr="अभ्यासक्रम सामग्री" style={styles.listTitle} />
          {ActiveCourse?.lessons?.map((lesson: any, index: number) => {
            const isActive = lesson.id === ActiveLesson?.id;
            return (
              <TouchableOpacity 
                key={lesson.id} 
                style={[styles.lessonItem, isActive && styles.activeLessonItem]} 
                onPress={() => HandleLessonSelect(lesson)}
              >
                <View style={[styles.indexBubble, isActive && styles.activeIndexBubble, !isActive && lesson.lessonProgress?.length > 0 && styles.completedBubble]}>
                  {isActive ? (
                     <Ionicons name="play" size={16} color={Colors.white} />
                  ) : lesson.lessonProgress?.length > 0 ? (
                    <Ionicons name="checkmark" size={16} color={Colors.white} />
                  ) : (
                    <Text style={styles.indexText}>{index + 1}</Text>
                  )}
                </View>
                <View style={styles.lessonDetails}>
                  <MultilingualText 
                    textEn={lesson.titleEn || lesson.title_en} 
                    textHi={lesson.titleHi || lesson.title_hi}
                    textMr={lesson.titleMr || lesson.title_mr}
                    style={isActive ? styles.activeLessonTitle : styles.lessonTitle}
                  />
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Ionicons name="time-outline" size={12} color={Colors.textSecondary} />
                    <Text style={styles.duration}>Lesson {index + 1}</Text>
                    {lesson.quiz && (
                      <View style={styles.quizBadge}>
                        <Text style={styles.quizBadgeText}>Quiz</Text>
                      </View>
                    )}
                  </View>
                </View>
                {isActive && <Ionicons name="chevron-forward" size={20} color={Colors.primary} />}
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>

      {ActiveLesson?.quiz && (
        <QuizModal
          visible={ShowQuiz}
          lessonId={ActiveLesson.id}
          courseId={ActiveCourse.id}
          questions={ActiveLesson.quiz.questions}
          onClose={(passed) => {
            setShowQuiz(false);
            if (passed) {
               // Full refresh to update progress
               getCourseById(initialCourse.id).then(setActiveCourse);
            }
          }}
        />
      )}
    </View>
  );
};

const createStyles = (scaledFont: any) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.background },
    videoPlayerContainer: { height: 230, backgroundColor: '#000' },
    video: { width: '100%', height: '100%' },
    loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    content: { flex: 1 },
    lessonInfo: { padding: Spacing.lg, backgroundColor: Colors.white },
    title: { fontSize: scaledFont(20), fontWeight: 'bold', color: Colors.textPrimary, marginBottom: 8 },
    description: { fontSize: scaledFont(14), color: Colors.textSecondary, lineHeight: 20 },
    actionRow: { padding: Spacing.lg, flexDirection: 'row', backgroundColor: Colors.white, borderBottomWidth: 1, borderBottomColor: Colors.lightGrey },
    downloadBtn: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, paddingHorizontal: 16, borderRadius: 20, borderWidth: 1, borderColor: Colors.primary },
    downloadedBtn: { borderColor: Colors.error },
    downloadText: { marginLeft: 8, fontWeight: 'bold', color: Colors.primary, fontSize: scaledFont(14) },
    progressContainer: { padding: Spacing.lg, backgroundColor: Colors.white, flexDirection: 'row', alignItems: 'center' },
    progressBar: { height: 4, backgroundColor: Colors.primary, borderRadius: 2 },
    progressText: { marginLeft: 12, fontSize: scaledFont(12), color: Colors.textSecondary },
    lessonListContainer: { padding: Spacing.lg },
    listTitle: { fontSize: scaledFont(18), fontWeight: 'bold', marginBottom: Spacing.md, color: Colors.textPrimary },
    lessonItem: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.white, padding: Spacing.md, borderRadius: 12, marginBottom: Spacing.sm, elevation: 1 },
    activeLessonItem: { borderWidth: 1, borderColor: Colors.primary, backgroundColor: Colors.primary + '05' },
    indexBubble: { width: 32, height: 32, borderRadius: 16, backgroundColor: Colors.lightGrey, alignItems: 'center', justifyContent: 'center', marginRight: Spacing.md },
    activeIndexBubble: { backgroundColor: Colors.primary },
    completedBubble: { backgroundColor: Colors.success },
    indexText: { fontWeight: 'bold', color: Colors.textSecondary },
    activeIndexText: { color: Colors.white },
    lessonDetails: { flex: 1 },
    lessonTitle: { fontSize: scaledFont(15), fontWeight: '600', color: Colors.textPrimary },
    activeLessonTitle: { color: Colors.primary },
    duration: { fontSize: scaledFont(12), color: Colors.textSecondary, marginTop: 2, marginLeft: 4 },
    quizBadge: { 
      backgroundColor: Colors.secondary + '20', 
      paddingHorizontal: 8, 
      paddingVertical: 2, 
      borderRadius: 4, 
      marginLeft: 12 
    },
    quizBadgeText: { fontSize: scaledFont(10), color: Colors.secondary, fontWeight: 'bold' },
  });