import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  ScrollView, Alert, ActivityIndicator, SafeAreaView, Modal, FlatList,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../constants/colors';
import { 
  adminCreateLesson, adminUpdateLesson,
  adminCreateHealthArticle, adminUpdateHealthArticle,
  adminCreateScheme, adminUpdateScheme,
  adminListUsers, 
  adminUpdateUserRole,
  adminGetCourses,
  adminGetHealthCategories,
  adminGetPendingSellers,
  adminApproveSeller,
  adminRejectSeller,
  adminGetQuiz,
  adminUpsertQuiz,
} from '../services/admin.service';
import api from '../services/api';

// ─── Types ────────────────────────────────────────────────────────────────────
interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: string;
}

const EMPTY_QUESTION: QuizQuestion = { question: '', options: ['', '', ''], correctAnswer: '' };

export const AdminAddLessonScreen = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { editItem, courseId: initialCourseId } = route.params || {};

  // ── Lesson fields ──
  const [courses, setCourses] = useState<any[]>([]);
  const [selectedCourse, setSelectedCourse] = useState<any>(editItem?.course || null);
  const [showCoursePicker, setShowCoursePicker] = useState(false);
  const [titleEn, setTitleEn] = useState(editItem?.titleEn || '');
  const [titleHi, setTitleHi] = useState(editItem?.titleHi || '');
  const [titleMr, setTitleMr] = useState(editItem?.titleMr || '');
  const [videoUrl, setVideoUrl] = useState(editItem?.videoUrl || '');
  const [contentEn, setContentEn] = useState(editItem?.contentEn || '');
  const [contentHi, setContentHi] = useState(editItem?.contentHi || '');
  const [contentMr, setContentMr] = useState(editItem?.contentMr || '');
  const [order, setOrder] = useState(editItem?.order?.toString() || '1');

  // ── Quiz fields ──
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [passingScore, setPassingScore] = useState('70');
  const [showQuizForm, setShowQuizForm] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [draftQ, setDraftQ] = useState<QuizQuestion>({ ...EMPTY_QUESTION, options: ['', '', ''] });

  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    adminGetCourses().then(res => {
      const list = res.data ? res.data : res;
      setCourses(list);
      if (initialCourseId && !selectedCourse) {
        const c = list.find((x: any) => x.id === initialCourseId);
        if (c) setSelectedCourse(c);
      }
      if (editItem && !selectedCourse && editItem.courseId) {
        const c = list.find((x: any) => x.id === editItem.courseId);
        if (c) setSelectedCourse(c);
      }
    }).catch(console.error);

    // Load existing quiz when editing
    if (editItem?.id) {
      adminGetQuiz(editItem.id).then(quiz => {
        if (quiz?.questions?.length) setQuestions(quiz.questions);
        if (quiz?.passingScore) setPassingScore(String(quiz.passingScore));
      }).catch(console.error);
    }
  }, []);

  // ── Quiz helpers ──
  const openAddQuestion = () => {
    setEditingIndex(null);
    setDraftQ({ ...EMPTY_QUESTION, options: ['', '', ''] });
    setShowQuizForm(true);
  };

  const openEditQuestion = (idx: number) => {
    setEditingIndex(idx);
    setDraftQ({ ...questions[idx], options: [...questions[idx].options] });
    setShowQuizForm(true);
  };

  const deleteQuestion = (idx: number) => {
    Alert.alert('Delete Question', 'Remove this question?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => setQuestions(prev => prev.filter((_, i) => i !== idx)) },
    ]);
  };

  const saveQuestion = () => {
    const { question, options, correctAnswer } = draftQ;
    const filled = options.filter(o => o.trim());
    if (!question.trim()) { Alert.alert('Error', 'Question text is required.'); return; }
    if (filled.length < 2) { Alert.alert('Error', 'At least 2 options are required.'); return; }
    if (!correctAnswer.trim()) { Alert.alert('Error', 'Select the correct answer.'); return; }
    if (!filled.includes(correctAnswer.trim())) { Alert.alert('Error', 'Correct answer must match one of the options exactly.'); return; }

    const cleaned: QuizQuestion = { question: question.trim(), options: filled, correctAnswer: correctAnswer.trim() };
    setQuestions(prev => {
      const updated = [...prev];
      if (editingIndex !== null) updated[editingIndex] = cleaned;
      else updated.push(cleaned);
      return updated;
    });
    setShowQuizForm(false);
  };

  // ── Submit lesson + quiz ──
  const handleSubmit = async () => {
    if (!selectedCourse) { Alert.alert('Error', 'Please select a course.'); return; }
    if (!titleEn.trim() || !titleHi.trim() || !titleMr.trim()) { Alert.alert('Error', 'Titles in all languages (English, Hindi, Marathi) are required.'); return; }
    if (!contentEn.trim() || !contentHi.trim() || !contentMr.trim()) { Alert.alert('Error', 'Content in all languages is required.'); return; }
    if (!videoUrl.trim()) { Alert.alert('Error', 'Cloudinary video URL is required.'); return; }
    try {
      setIsLoading(true);
      const lessonData = {
        courseId: selectedCourse.id,
        titleEn: titleEn.trim(), titleHi: titleHi.trim(), titleMr: titleMr.trim(),
        contentEn: contentEn.trim(), contentHi: contentHi.trim(), contentMr: contentMr.trim(),
        videoUrl: videoUrl.trim(), order: parseInt(order),
      };

      let lessonId: string;
      if (editItem) {
        await adminUpdateLesson(editItem.id, lessonData);
        lessonId = editItem.id;
      } else {
        const created = await adminCreateLesson(lessonData);
        lessonId = created.id;
      }

      // Save quiz if any questions exist
      if (questions.length > 0) {
        await adminUpsertQuiz(lessonId, { questions, passingScore: parseInt(passingScore) || 70 });
      }

      Alert.alert('Success! ✅', `Lesson "${titleEn}" ${editItem ? 'updated' : 'created'}.`, [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (error: any) {
      Alert.alert('Error', error?.response?.data?.error || `Failed to ${editItem ? 'update' : 'create'} lesson.`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          hitSlop={{ top: 20, bottom: 20, left: 20, right: 20 }}
          onPress={() => navigation.canGoBack() ? navigation.goBack() : navigation.navigate('AdminDashboard')}
          style={styles.backBtn}
        >
          <Ionicons name="arrow-back" size={24} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{editItem ? 'Edit Lesson' : 'Add Lesson'}</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.form} keyboardShouldPersistTaps="handled">
        {/* ── Lesson Fields ── */}
        <Text style={styles.label}>Course *</Text>
        <TouchableOpacity style={styles.picker} onPress={() => setShowCoursePicker(true)}>
          <Text style={selectedCourse ? styles.pickerText : styles.pickerPlaceholder}>
            {selectedCourse ? selectedCourse.titleEn : 'Select a course...'}
          </Text>
          <Ionicons name="chevron-down" size={20} color={Colors.textSecondary} />
        </TouchableOpacity>

        <Text style={styles.label}>Lesson Title (English) *</Text>
        <TextInput style={styles.input} placeholder="e.g. Introduction to Stitching" value={titleEn} onChangeText={setTitleEn} />
        <Text style={styles.label}>Lesson Title (Hindi) *</Text>
        <TextInput style={styles.input} placeholder="e.g. सिलाई का परिचय" value={titleHi} onChangeText={setTitleHi} />
        <Text style={styles.label}>Lesson Title (Marathi) *</Text>
        <TextInput style={styles.input} placeholder="उदा. शिवणकामाची ओळख" value={titleMr} onChangeText={setTitleMr} />

        <Text style={styles.label}>Cloudinary Video URL *</Text>
        <TextInput style={styles.input} placeholder="https://res.cloudinary.com/..." value={videoUrl} onChangeText={setVideoUrl} autoCapitalize="none" />
        <Text style={styles.hint}>Upload your video to Cloudinary and paste the URL here</Text>

        <Text style={styles.label}>Lesson Content (English) *</Text>
        <TextInput style={[styles.input, styles.multiline]} placeholder="Lesson notes in English" value={contentEn} onChangeText={setContentEn} multiline numberOfLines={4} />
        <Text style={styles.label}>Lesson Content (Hindi) *</Text>
        <TextInput style={[styles.input, styles.multiline]} placeholder="हिंदी में पाठ सामग्री" value={contentHi} onChangeText={setContentHi} multiline numberOfLines={4} />
        <Text style={styles.label}>Lesson Content (Marathi) *</Text>
        <TextInput style={[styles.input, styles.multiline]} placeholder="मराठीत पाठ सामग्री" value={contentMr} onChangeText={setContentMr} multiline numberOfLines={4} />

        <Text style={styles.label}>Lesson Order *</Text>
        <TextInput style={styles.input} placeholder="1" value={order} onChangeText={setOrder} keyboardType="numeric" />

        {/* ── Quiz Section ── */}
        <View style={styles.quizSection}>
          <View style={styles.quizHeader}>
            <Ionicons name="help-circle-outline" size={20} color={Colors.primary} />
            <Text style={styles.quizTitle}>Quiz Questions ({questions.length})</Text>
          </View>

          <Text style={styles.label}>Passing Score (%)</Text>
          <TextInput style={[styles.input, { marginBottom: 12 }]} placeholder="70" value={passingScore} onChangeText={setPassingScore} keyboardType="numeric" />

          {questions.map((q, idx) => (
            <View key={idx} style={styles.questionCard}>
              <View style={{ flex: 1 }}>
                <Text style={styles.questionText} numberOfLines={2}>Q{idx + 1}: {q.question}</Text>
                <Text style={styles.questionMeta}>Options: {q.options.join(' / ')}</Text>
                <Text style={styles.questionCorrect}>✓ {q.correctAnswer}</Text>
              </View>
              <View style={styles.questionActions}>
                <TouchableOpacity onPress={() => openEditQuestion(idx)} style={styles.questionActionBtn}>
                  <Ionicons name="pencil" size={16} color={Colors.primary} />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => deleteQuestion(idx)} style={[styles.questionActionBtn, { backgroundColor: '#FEE2E2' }]}>
                  <Ionicons name="trash" size={16} color={Colors.error} />
                </TouchableOpacity>
              </View>
            </View>
          ))}

          <TouchableOpacity style={styles.addQuestionBtn} onPress={openAddQuestion}>
            <Ionicons name="add-circle-outline" size={20} color={Colors.primary} />
            <Text style={styles.addQuestionText}>Add Question</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={[styles.submitBtn, isLoading && styles.submitBtnDisabled]} onPress={handleSubmit} disabled={isLoading}>
          {isLoading ? <ActivityIndicator color={Colors.white} /> : <Text style={styles.submitBtnText}>{editItem ? 'Update Lesson' : 'Create Lesson'}</Text>}
        </TouchableOpacity>
      </ScrollView>

      {/* Course Picker Modal */}
      <Modal visible={showCoursePicker} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Course</Text>
              <TouchableOpacity onPress={() => setShowCoursePicker(false)}>
                <Ionicons name="close" size={24} color={Colors.textPrimary} />
              </TouchableOpacity>
            </View>
            <FlatList
              data={courses}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <TouchableOpacity style={styles.categoryItem} onPress={() => { setSelectedCourse(item); setShowCoursePicker(false); }}>
                  <Text style={styles.categoryItemText}>{item.titleEn}</Text>
                  <Text style={styles.categoryItemSub}>{item.titleHi}</Text>
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>

      {/* Add/Edit Question Modal */}
      <Modal visible={showQuizForm} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { maxHeight: '85%' }]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{editingIndex !== null ? 'Edit Question' : 'Add Question'}</Text>
              <TouchableOpacity onPress={() => setShowQuizForm(false)}>
                <Ionicons name="close" size={24} color={Colors.textPrimary} />
              </TouchableOpacity>
            </View>
            <ScrollView style={{ padding: 16 }} keyboardShouldPersistTaps="handled">
              <Text style={styles.label}>Question *</Text>
              <TextInput
                style={[styles.input, styles.multiline]}
                placeholder="Type your question here"
                value={draftQ.question}
                onChangeText={v => setDraftQ(p => ({ ...p, question: v }))}
                multiline
              />
              {[0, 1, 2].map(i => (
                <View key={i}>
                  <Text style={styles.label}>Option {String.fromCharCode(65 + i)} {i < 2 ? '*' : '(optional)'}</Text>
                  <TextInput
                    style={styles.input}
                    placeholder={`Option ${String.fromCharCode(65 + i)}`}
                    value={draftQ.options[i] || ''}
                    onChangeText={v => setDraftQ(p => {
                      const opts = [...p.options];
                      opts[i] = v;
                      return { ...p, options: opts };
                    })}
                  />
                </View>
              ))}
              <Text style={styles.label}>Correct Answer * (must match an option exactly)</Text>
              {draftQ.options.filter(o => o.trim()).map((opt, i) => (
                <TouchableOpacity
                  key={i}
                  style={[styles.optionSelectBtn, draftQ.correctAnswer === opt.trim() && styles.optionSelectBtnActive]}
                  onPress={() => setDraftQ(p => ({ ...p, correctAnswer: opt.trim() }))}
                >
                  <Ionicons
                    name={draftQ.correctAnswer === opt.trim() ? 'radio-button-on' : 'radio-button-off'}
                    size={18}
                    color={draftQ.correctAnswer === opt.trim() ? Colors.primary : Colors.textSecondary}
                  />
                  <Text style={[styles.optionSelectText, draftQ.correctAnswer === opt.trim() && { color: Colors.primary, fontWeight: '700' }]}>{opt.trim()}</Text>
                </TouchableOpacity>
              ))}
              <TouchableOpacity style={[styles.submitBtn, { marginBottom: 20 }]} onPress={saveQuestion}>
                <Text style={styles.submitBtnText}>{editingIndex !== null ? 'Update Question' : 'Add Question'}</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};


// ─── AdminAddHealthArticleScreen.tsx ──────────────────────────────────────────

export const AdminAddHealthArticleScreen = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { editItem } = route.params || {};

  const [healthCategories, setHealthCategories] = useState<any[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<any>(editItem?.category || null);
  const [showPicker, setShowPicker] = useState(false);
  const [titleEn, setTitleEn] = useState(editItem?.titleEn || '');
  const [titleHi, setTitleHi] = useState(editItem?.titleHi || '');
  const [titleMr, setTitleMr] = useState(editItem?.titleMr || '');
  const [descriptionEn, setDescriptionEn] = useState(editItem?.descriptionEn || '');
  const [descriptionHi, setDescriptionHi] = useState(editItem?.descriptionHi || '');
  const [descriptionMr, setDescriptionMr] = useState(editItem?.descriptionMr || '');
  const [contentEn, setContentEn] = useState(editItem?.contentEn || '');
  const [contentHi, setContentHi] = useState(editItem?.contentHi || '');
  const [contentMr, setContentMr] = useState(editItem?.contentMr || '');
  const [imageUrl, setImageUrl] = useState(editItem?.imageUrl || '');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    adminGetHealthCategories().then(res => {
      const list = res.data ? res.data : res;
      setHealthCategories(list);
      if (editItem && !selectedCategory && editItem.categoryId) {
        const cat = list.find((c: any) => c.id === editItem.categoryId);
        if (cat) setSelectedCategory(cat);
      }
    }).catch(console.error);
  }, []);

  const handleSubmit = async () => {
    if (!selectedCategory) { Alert.alert('Error', 'Please select a health category.'); return; }
    if (!titleEn.trim() || !titleHi.trim() || !titleMr.trim()) { Alert.alert('Error', 'Titles in all languages are required.'); return; }
    if (!descriptionEn.trim() || !descriptionHi.trim() || !descriptionMr.trim()) { Alert.alert('Error', 'Short descriptions in all languages are required.'); return; }
    if (!contentEn.trim() || !contentHi.trim() || !contentMr.trim()) { Alert.alert('Error', 'Article content in all languages is required.'); return; }

    try {
      setIsLoading(true);
      const data = {
        categoryId: selectedCategory.id,
        titleEn: titleEn.trim(),
        titleHi: titleHi.trim(),
        titleMr: titleMr.trim(),
        descriptionEn: descriptionEn.trim(),
        descriptionHi: descriptionHi.trim(),
        descriptionMr: descriptionMr.trim(),
        contentEn: contentEn.trim(),
        contentHi: contentHi.trim(),
        contentMr: contentMr.trim(),
        imageUrl: imageUrl.trim(),
      };

      if (editItem) {
        await adminUpdateHealthArticle(editItem.id, data);
        Alert.alert('Success! ✅', 'Health article updated.', [
          { text: 'OK', onPress: () => navigation.goBack() },
        ]);
      } else {
        await adminCreateHealthArticle(data);
        Alert.alert('Success! ✅', 'Health article created.', [
          { text: 'Add Another', onPress: () => { 
            setTitleEn(''); setTitleHi(''); setTitleMr('');
            setDescriptionEn(''); setDescriptionHi(''); setDescriptionMr('');
            setContentEn(''); setContentHi(''); setContentMr('');
            setImageUrl(''); setSelectedCategory(null); 
          } },
          { text: 'Go Back', onPress: () => navigation.goBack() },
        ]);
      }
    } catch (error: any) {
      Alert.alert('Error', error?.response?.data?.error || `Failed to ${editItem ? 'update' : 'create'} article.`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity 
          hitSlop={{ top: 20, bottom: 20, left: 20, right: 20 }}
          onPress={() => navigation.canGoBack() ? navigation.goBack() : navigation.navigate('AdminDashboard')} 
          style={styles.backBtn}
        >
          <Ionicons name="arrow-back" size={24} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{editItem ? 'Edit Health Article' : 'Add Health Article'}</Text>
        <View style={{ width: 40 }} />
      </View>
      <ScrollView style={styles.form} keyboardShouldPersistTaps="handled">
        <Text style={styles.label}>Health Category *</Text>
        <TouchableOpacity style={styles.picker} onPress={() => setShowPicker(true)}>
          <Text style={selectedCategory ? styles.pickerText : styles.pickerPlaceholder}>
            {selectedCategory ? selectedCategory.nameEn : 'Select category...'}
          </Text>
          <Ionicons name="chevron-down" size={20} color={Colors.textSecondary} />
        </TouchableOpacity>
        <Text style={styles.label}>Title (English) *</Text>
        <TextInput style={styles.input} placeholder="Article title in English" value={titleEn} onChangeText={setTitleEn} />
        <Text style={styles.label}>Title (Hindi) *</Text>
        <TextInput style={styles.input} placeholder="लेख का शीर्षक हिंदी में" value={titleHi} onChangeText={setTitleHi} />
        <Text style={styles.label}>Title (Marathi) *</Text>
        <TextInput style={styles.input} placeholder="लेखाचे शीर्षक मराठीत" value={titleMr} onChangeText={setTitleMr} />

        <Text style={styles.label}>Short Description (English) *</Text>
        <TextInput style={[styles.input, styles.multiline]} placeholder="Short summary for list view" value={descriptionEn} onChangeText={setDescriptionEn} multiline />
        <Text style={styles.label}>Short Description (Hindi) *</Text>
        <TextInput style={[styles.input, styles.multiline]} placeholder="सूची दृश्य के लिए संक्षिप्त सारांश" value={descriptionHi} onChangeText={setDescriptionHi} multiline />
        <Text style={styles.label}>Short Description (Marathi) *</Text>
        <TextInput style={[styles.input, styles.multiline]} placeholder="सूची दृश्यासाठी संक्षिप्त सारांश" value={descriptionMr} onChangeText={setDescriptionMr} multiline />

        <Text style={styles.label}>Content (English) *</Text>
        <TextInput style={[styles.input, styles.multilineLarge]} placeholder="Full article content in English" value={contentEn} onChangeText={setContentEn} multiline numberOfLines={6} />
        <Text style={styles.label}>Content (Hindi) *</Text>
        <TextInput style={[styles.input, styles.multilineLarge]} placeholder="हिंदी में पूरी लेख सामग्री" value={contentHi} onChangeText={setContentHi} multiline numberOfLines={6} />
        <Text style={styles.label}>Content (Marathi) *</Text>
        <TextInput style={[styles.input, styles.multilineLarge]} placeholder="मराठीत पूर्ण लेख सामग्री" value={contentMr} onChangeText={setContentMr} multiline numberOfLines={6} />

        <Text style={styles.label}>Image URL (optional)</Text>
        <TextInput style={styles.input} placeholder="https://..." value={imageUrl} onChangeText={setImageUrl} autoCapitalize="none" />
        <TouchableOpacity style={[styles.submitBtn, { backgroundColor: '#FF6B6B' }, isLoading && styles.submitBtnDisabled]} onPress={handleSubmit} disabled={isLoading}>
          {isLoading ? <ActivityIndicator color={Colors.white} /> : <Text style={styles.submitBtnText}>{editItem ? 'Update Health Article' : 'Create Health Article'}</Text>}
        </TouchableOpacity>
      </ScrollView>
      <Modal visible={showPicker} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Category</Text>
              <TouchableOpacity onPress={() => setShowPicker(false)}>
                <Ionicons name="close" size={24} color={Colors.textPrimary} />
              </TouchableOpacity>
            </View>
            <FlatList data={healthCategories} keyExtractor={(item) => item.id} renderItem={({ item }) => (
              <TouchableOpacity style={styles.categoryItem} onPress={() => { setSelectedCategory(item); setShowPicker(false); }}>
                <Text style={styles.categoryItemText}>{item.nameEn}</Text>
              </TouchableOpacity>
            )} />
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

// ─── AdminAddSchemeScreen.tsx ─────────────────────────────────────────────────

export const AdminAddSchemeScreen = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { editItem } = route.params || {};

  const [titleEn, setTitleEn] = useState(editItem?.titleEn || '');
  const [titleHi, setTitleHi] = useState(editItem?.titleHi || '');
  const [titleMr, setTitleMr] = useState(editItem?.titleMr || '');
  const [descriptionEn, setDescriptionEn] = useState(editItem?.descriptionEn || '');
  const [descriptionHi, setDescriptionHi] = useState(editItem?.descriptionHi || '');
  const [descriptionMr, setDescriptionMr] = useState(editItem?.descriptionMr || '');
  const [link, setLink] = useState(editItem?.link || '');
  const [imageUrl, setImageUrl] = useState(editItem?.imageUrl || '');
  const [category, setCategory] = useState(editItem?.category || '');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async () => {
    if (!titleEn.trim() || !titleHi.trim() || !titleMr.trim()) { Alert.alert('Error', 'Titles in all languages are required.'); return; }
    if (!descriptionEn.trim() || !descriptionHi.trim() || !descriptionMr.trim()) { Alert.alert('Error', 'Descriptions in all languages are required.'); return; }
    try {
      setIsLoading(true);
      const data = {
        titleEn: titleEn.trim(),
        titleHi: titleHi.trim(),
        titleMr: titleMr.trim(),
        descriptionEn: descriptionEn.trim(),
        descriptionHi: descriptionHi.trim(),
        descriptionMr: descriptionMr.trim(),
        link: link.trim(),
        imageUrl: imageUrl.trim(),
        category: category.trim(),
      };

      if (editItem) {
        await adminUpdateScheme(editItem.id, data);
        Alert.alert('Success! ✅', 'Government scheme updated.', [
          { text: 'OK', onPress: () => navigation.goBack() },
        ]);
      } else {
        await adminCreateScheme(data);
        Alert.alert('Success! ✅', 'Government scheme created.', [
          { text: 'Add Another', onPress: () => { 
            setTitleEn(''); setTitleHi(''); setTitleMr('');
            setDescriptionEn(''); setDescriptionHi(''); setDescriptionMr('');
            setLink(''); setImageUrl(''); setCategory(''); 
          } },
          { text: 'Go Back', onPress: () => navigation.goBack() },
        ]);
      }
    } catch (error: any) {
      Alert.alert('Error', error?.response?.data?.error || `Failed to ${editItem ? 'update' : 'create'} scheme.`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity 
          hitSlop={{ top: 20, bottom: 20, left: 20, right: 20 }}
          onPress={() => navigation.canGoBack() ? navigation.goBack() : navigation.navigate('AdminDashboard')} 
          style={styles.backBtn}
        >
          <Ionicons name="arrow-back" size={24} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{editItem ? 'Edit Scheme' : 'Add Government Scheme'}</Text>
        <View style={{ width: 40 }} />
      </View>
      <ScrollView style={styles.form} keyboardShouldPersistTaps="handled">
        <Text style={styles.label}>Scheme Title (English) *</Text>
        <TextInput style={styles.input} placeholder="e.g. PM Ujjwala Yojana" value={titleEn} onChangeText={setTitleEn} />
        <Text style={styles.label}>Scheme Title (Hindi) *</Text>
        <TextInput style={styles.input} placeholder="e.g. पीएम उज्ज्वला योजना" value={titleHi} onChangeText={setTitleHi} />
        <Text style={styles.label}>Scheme Title (Marathi) *</Text>
        <TextInput style={styles.input} placeholder="उदा. पीएम उज्ज्वला योजना" value={titleMr} onChangeText={setTitleMr} />

        <Text style={styles.label}>Description (English) *</Text>
        <TextInput style={[styles.input, styles.multilineLarge]} placeholder="Describe the scheme in English" value={descriptionEn} onChangeText={setDescriptionEn} multiline numberOfLines={5} />
        <Text style={styles.label}>Description (Hindi) *</Text>
        <TextInput style={[styles.input, styles.multilineLarge]} placeholder="हिंदी में योजना का वर्णन" value={descriptionHi} onChangeText={setDescriptionHi} multiline numberOfLines={5} />
        <Text style={styles.label}>Description (Marathi) *</Text>
        <TextInput style={[styles.input, styles.multilineLarge]} placeholder="मराठीत योजनेचे वर्णन" value={descriptionMr} onChangeText={setDescriptionMr} multiline numberOfLines={5} />
        <Text style={styles.label}>Category</Text>
        <TextInput style={styles.input} placeholder="e.g. Social Welfare, Healthcare" value={category} onChangeText={setCategory} />
        <Text style={styles.label}>Official Website URL</Text>
        <TextInput style={styles.input} placeholder="https://..." value={link} onChangeText={setLink} autoCapitalize="none" />
        <Text style={styles.label}>Image URL</Text>
        <TextInput style={styles.input} placeholder="https://..." value={imageUrl} onChangeText={setImageUrl} autoCapitalize="none" />
        <TouchableOpacity style={[styles.submitBtn, { backgroundColor: '#06B6D4' }, isLoading && styles.submitBtnDisabled]} onPress={handleSubmit} disabled={isLoading}>
          {isLoading ? <ActivityIndicator color={Colors.white} /> : <Text style={styles.submitBtnText}>{editItem ? 'Update Scheme' : 'Create Scheme'}</Text>}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

// ─── AdminManageUsersScreen.tsx ───────────────────────────────────────────────

export const AdminManageUsersScreen = () => {
  const navigation = useNavigation<any>();
  const [users, setUsers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadUsers = async () => {
    try {
      setIsLoading(true);
      const data = await adminListUsers();
      setUsers(data);
    } catch (error) {
      Alert.alert('Error', 'Failed to load users.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { loadUsers(); }, []);

  const handleRoleChange = async (userId: string, currentRole: string) => {
    const roles = ['USER', 'SELLER', 'ADMIN'];
    const options = roles.filter(r => r !== currentRole);
    Alert.alert(
      'Change Role',
      `Change role to:`,
      [
        ...options.map(role => ({
          text: role,
          onPress: async () => {
            try {
              await adminUpdateUserRole(userId, role);
              Alert.alert('Success', `Role updated to ${role}`);
              loadUsers();
            } catch {
              Alert.alert('Error', 'Failed to update role.');
            }
          },
        })),
        { text: 'Cancel', style: 'cancel' },
      ]
    );
  };

  const getRoleColor = (role: string) => {
    if (role === 'ADMIN') return '#8B5CF6';
    if (role === 'SELLER') return '#F5A623';
    return '#2DB67D';
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity 
          hitSlop={{ top: 20, bottom: 20, left: 20, right: 20 }}
          onPress={() => navigation.canGoBack() ? navigation.goBack() : navigation.navigate('AdminDashboard')} 
          style={styles.backBtn}
        >
          <Ionicons name="arrow-back" size={24} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Manage Users</Text>
        <TouchableOpacity onPress={loadUsers} style={styles.backBtn}>
          <Ionicons name="refresh" size={22} color={Colors.primary} />
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      ) : (
        <FlatList
          data={users}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 16 }}
          renderItem={({ item }) => (
            <View style={styles.userCard}>
              <View style={styles.userAvatar}>
                <Text style={styles.userAvatarText}>
                  {(item.profile?.fullName || item.email || 'U')[0].toUpperCase()}
                </Text>
              </View>
              <View style={styles.userInfo}>
                <Text style={styles.userName}>{item.profile?.fullName || 'No Name'}</Text>
                <Text style={styles.userEmail}>{item.email}</Text>
                <Text style={styles.userDate}>
                  Joined {new Date(item.createdAt).toLocaleDateString('en-IN')}
                </Text>
              </View>
              <TouchableOpacity
                style={[styles.roleBadge, { backgroundColor: getRoleColor(item.role) + '20', borderColor: getRoleColor(item.role) }]}
                onPress={() => handleRoleChange(item.id, item.role)}
              >
                <Text style={[styles.roleText, { color: getRoleColor(item.role) }]}>{item.role}</Text>
              </TouchableOpacity>
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
};

// ─── AdminSellerApprovalsScreen.tsx ───────────────────────────────────────────────

export const AdminSellerApprovalsScreen = () => {
  const navigation = useNavigation<any>();
  const [sellers, setSellers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadSellers = async () => {
    try {
      setIsLoading(true);
      const data = await adminGetPendingSellers();
      setSellers(data);
    } catch (error) {
      Alert.alert('Error', 'Failed to load seller applications.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { loadSellers(); }, []);

  const handleApprove = async (id: string, businessName: string) => {
    Alert.alert('Approve Seller', `Approve ${businessName}?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Approve', style: 'default', onPress: async () => {
          try {
            await adminApproveSeller(id);
            Alert.alert('Success', `${businessName} approved as a Seller!`);
            loadSellers();
          } catch (error) {
            Alert.alert('Error', 'Failed to approve seller.');
          }
        }
      }
    ]);
  };

  const handleReject = async (id: string, businessName: string) => {
    Alert.alert('Reject Seller', `Reject ${businessName}?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Reject', style: 'destructive', onPress: async () => {
          try {
            await adminRejectSeller(id);
            Alert.alert('Success', `${businessName} application rejected.`);
            loadSellers();
          } catch (error) {
            Alert.alert('Error', 'Failed to reject seller.');
          }
        }
      }
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity 
          hitSlop={{ top: 20, bottom: 20, left: 20, right: 20 }}
          onPress={() => navigation.canGoBack() ? navigation.goBack() : navigation.navigate('AdminDashboard')} 
          style={styles.backBtn}
        >
          <Ionicons name="arrow-back" size={24} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Seller Applications</Text>
        <TouchableOpacity onPress={loadSellers} style={styles.backBtn}>
          <Ionicons name="refresh" size={22} color={Colors.primary} />
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      ) : sellers.length === 0 ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <Ionicons name="checkmark-done-circle-outline" size={64} color={Colors.border} />
          <Text style={{ color: Colors.textSecondary, marginTop: 10, fontSize: 16 }}>No pending applications</Text>
        </View>
      ) : (
        <FlatList
          data={sellers}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 16 }}
          renderItem={({ item }) => (
            <View style={styles.userCard}>
              <View style={styles.userInfo}>
                <Text style={styles.userName}>{item.businessName}</Text>
                <Text style={styles.userEmail}>{item.category} • User: {item.user?.profile?.fullName || item.user?.email}</Text>
                <Text style={styles.userDate} numberOfLines={2}>{item.description}</Text>
              </View>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <TouchableOpacity
                  style={{ backgroundColor: Colors.success, padding: 8, borderRadius: 8 }}
                  onPress={() => handleApprove(item.id, item.businessName)}
                >
                  <Ionicons name="checkmark" size={20} color={Colors.white} />
                </TouchableOpacity>
                <TouchableOpacity
                  style={{ backgroundColor: Colors.error, padding: 8, borderRadius: 8 }}
                  onPress={() => handleReject(item.id, item.businessName)}
                >
                  <Ionicons name="close" size={20} color={Colors.white} />
                </TouchableOpacity>
              </View>
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
};

// ─── Shared Styles ────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, borderBottomWidth: 1, borderBottomColor: Colors.border, backgroundColor: Colors.white },
  backBtn: { padding: 8 },
  headerTitle: { fontSize: 18, fontWeight: '700', color: Colors.textPrimary },
  form: { padding: 20 },
  label: { fontSize: 14, fontWeight: '600', color: Colors.textPrimary, marginBottom: 6, marginTop: 16 },
  hint: { fontSize: 12, color: Colors.textSecondary, marginTop: 4 },
  input: { backgroundColor: Colors.white, borderWidth: 1.5, borderColor: Colors.border, borderRadius: 12, padding: 14, fontSize: 15, color: Colors.textPrimary },
  multiline: { height: 90, textAlignVertical: 'top' },
  multilineLarge: { height: 130, textAlignVertical: 'top' },
  picker: { backgroundColor: Colors.white, borderWidth: 1.5, borderColor: Colors.border, borderRadius: 12, padding: 14, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  pickerText: { fontSize: 15, color: Colors.textPrimary },
  pickerPlaceholder: { fontSize: 15, color: Colors.textSecondary },
  submitBtn: { backgroundColor: Colors.primary, borderRadius: 14, padding: 16, alignItems: 'center', marginTop: 32, marginBottom: 40 },
  submitBtnDisabled: { opacity: 0.6 },
  submitBtnText: { color: Colors.white, fontSize: 16, fontWeight: '700' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: Colors.white, borderTopLeftRadius: 24, borderTopRightRadius: 24, maxHeight: '60%' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, borderBottomWidth: 1, borderBottomColor: Colors.border },
  modalTitle: { fontSize: 18, fontWeight: '700', color: Colors.textPrimary },
  categoryItem: { padding: 16, borderBottomWidth: 1, borderBottomColor: Colors.border },
  categoryItemText: { fontSize: 16, fontWeight: '600', color: Colors.textPrimary },
  categoryItemSub: { fontSize: 13, color: Colors.textSecondary, marginTop: 2 },
  userCard: { backgroundColor: Colors.white, borderRadius: 14, padding: 14, marginBottom: 12, flexDirection: 'row', alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2 },
  userAvatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: Colors.primary + '20', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  userAvatarText: { fontSize: 18, fontWeight: '700', color: Colors.primary },
  userInfo: { flex: 1 },
  userName: { fontSize: 15, fontWeight: '700', color: Colors.textPrimary },
  userEmail: { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
  userDate: { fontSize: 11, color: Colors.textLight, marginTop: 2 },
  roleBadge: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8, borderWidth: 1.5 },
  roleText: { fontSize: 12, fontWeight: '700' },
  // ── Quiz ──
  quizSection: { marginTop: 24, backgroundColor: '#F0F7FF', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: '#DBEAFE' },
  quizHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  quizTitle: { fontSize: 16, fontWeight: '700', color: Colors.primary, marginLeft: 8 },
  questionCard: { backgroundColor: Colors.white, borderRadius: 12, padding: 12, marginBottom: 10, flexDirection: 'row', alignItems: 'flex-start', shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 3, elevation: 2 },
  questionText: { fontSize: 14, fontWeight: '600', color: Colors.textPrimary, marginBottom: 4 },
  questionMeta: { fontSize: 12, color: Colors.textSecondary },
  questionCorrect: { fontSize: 12, color: '#16A34A', fontWeight: '700', marginTop: 2 },
  questionActions: { flexDirection: 'row', gap: 6, marginLeft: 8 },
  questionActionBtn: { backgroundColor: '#EFF6FF', padding: 8, borderRadius: 8 },
  addQuestionBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 12, borderRadius: 12, borderWidth: 1.5, borderColor: Colors.primary, borderStyle: 'dashed', marginTop: 8 },
  addQuestionText: { color: Colors.primary, fontWeight: '700', fontSize: 14, marginLeft: 6 },
  optionSelectBtn: { flexDirection: 'row', alignItems: 'center', padding: 12, borderRadius: 10, borderWidth: 1.5, borderColor: Colors.border, marginBottom: 8 },
  optionSelectBtnActive: { borderColor: Colors.primary, backgroundColor: '#EFF6FF' },
  optionSelectText: { fontSize: 14, color: Colors.textPrimary, marginLeft: 10 },
});
