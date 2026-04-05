import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Dimensions, ActivityIndicator } from 'react-native';
import * as FileSystem from 'expo-file-system';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { Colors } from '../constants/colors';
import { Spacing, Typography } from '../constants/typography';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { CustomHeader } from '../components/CustomHeader';
import { Video, ResizeMode, Audio } from 'expo-av';
import { getCourseById } from '../services/skills.service';
import { useScaledFont } from '../utils/accessibility';

const SAMPLE_VIDEO_URL = 'https://d23dyxeqlo5psv.cloudfront.net/big_buck_bunny.mp4';

const getOptimizedVideoUrl = (url: string) => {
  if (!url) return '';
  if (url.includes('cloudinary.com') && url.includes('/upload/')) {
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

  const [DownloadStatus, setDownloadStatus] = useState<'Not downloaded' | 'Downloading' | 'Downloaded'>('Not downloaded');
  const [DownloadProgress, setDownloadProgress] = useState(0);
  const [LocalVideoPath, setLocalVideoPath] = useState<string | null>(null);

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
            videoUrl: fullCourse.videoUrl
          });
        }
      } catch (error) {
        console.error(error);
        // Fallback: use the course passed via navigation params
        if (initialCourse.lessons?.length > 0) {
          setActiveLesson(initialCourse.lessons[0]);
        } else if (initialCourse.videoUrl) {
          setActiveLesson({ titleEn: 'Introduction', videoUrl: initialCourse.videoUrl });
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
    setIsVideoLoading(true);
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
        ShowBackButton
      />

      <View style={styles.videoPlayerContainer}>
        <Video
          ref={videoRef}
          style={styles.video}
          // ✅ FIX 2 APPLIED HERE
          source={{
            uri:
              LocalVideoPath ||
              getOptimizedVideoUrl(
                ActiveLesson?.videoUrl ||
                ActiveLesson?.video_url ||
                SAMPLE_VIDEO_URL
              ),
          }}
          useNativeControls
          resizeMode={ResizeMode.CONTAIN}
          onLoadStart={() => setIsVideoLoading(true)}
          onLoad={() => setIsVideoLoading(false)}
        />
      </View>

      {/* ✅ FIX 3 APPLIED HERE */}
      <Text style={styles.title}>
        {ActiveLesson?.titleEn ||
          ActiveLesson?.title_en ||
          ActiveCourse?.titleEn ||
          ActiveCourse?.title_en}
      </Text>

      {/* DOWNLOAD UI */}
      <View style={{ margin: 16, padding: 16, backgroundColor: '#FFF', borderRadius: 12 }}>
        <Text>Status: {DownloadStatus}</Text>

        {DownloadStatus === 'Downloading' && (
          <View style={{ height: 6, backgroundColor: '#EEE', marginVertical: 8 }}>
            <View style={{ height: 6, backgroundColor: '#F5A623', width: `${DownloadProgress * 100}%` }} />
          </View>
        )}

        {DownloadStatus !== 'Downloaded' ? (
          <TouchableOpacity onPress={handleDownload}>
            <Text>⬇ Download</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity onPress={handleDelete}>
            <Text>🗑 Delete</Text>
          </TouchableOpacity>
        )}
      </View>

      <ScrollView>
        {ActiveCourse?.lessons?.map((lesson: any) => (
          <TouchableOpacity key={lesson.id} onPress={() => HandleLessonSelect(lesson)}>
            {/* ✅ FIX 4 APPLIED HERE */}
            <Text>{lesson.titleEn || lesson.title_en}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
};

const createStyles = (scaledFont: any) =>
  StyleSheet.create({
    container: { flex: 1 },
    videoPlayerContainer: { height: 220, backgroundColor: '#000' },
    video: { width: '100%', height: '100%' },
    loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    title: { fontSize: 18, fontWeight: 'bold', margin: 12 },
  });