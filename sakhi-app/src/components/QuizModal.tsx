import React, { useState } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../constants/colors';
import { Spacing, Typography } from '../constants/typography';
import { BilingualText } from './BilingualText';
import { skillsService } from '../services/skills.service';
import { toastService } from '../utils/toast';

interface Props {
  visible: boolean;
  lessonId: string;
  courseId: string;
  questions: any[];
  onClose: (passed: boolean) => void;
}

export const QuizModal: React.FC<Props> = ({ visible, lessonId, courseId, questions, onClose }) => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [quizResult, setQuizResult] = useState<any>(null);

  const handleAnswerSelect = (option: string) => {
    const newAnswers = [...answers];
    newAnswers[currentQuestionIndex] = option;
    setAnswers(newAnswers);
  };

  const handleNext = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      submitQuiz();
    }
  };

  const submitQuiz = async () => {
    if (answers.length < questions.length) {
      Alert.alert("Incomplete", "Please answer all questions.");
      return;
    }

    try {
      setIsSubmitting(true);
      const res = await skillsService.submitQuiz(courseId, {
        lessonId,
        answers
      });
      setQuizResult(res.data);
      // Toast feedback
      if (res.data.passed) {
        toastService.success(`🎉 Score: ${res.data.score}%`, res.data.courseCompleted ? 'Course completed! Certificate earned!' : 'Great job! Quiz passed!');
      } else {
        toastService.error(`Score: ${res.data.score}%`, `Need ${res.data.total > 0 ? 70 : 60}% to pass. Try again!`);
      }
    } catch (error) {
       toastService.error('Quiz Error', 'Failed to submit quiz. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetQuiz = () => {
    setCurrentQuestionIndex(0);
    setAnswers([]);
    setQuizResult(null);
  };

  if (quizResult) {
    return (
      <Modal visible={visible} animationType="fade" transparent>
        <View style={styles.overlay}>
          <View style={styles.resultCard}>
            <Ionicons 
              name={quizResult.passed ? "trophy" : "alert-circle"} 
              size={80} 
              color={quizResult.passed ? Colors.primary : Colors.error} 
            />
            <Text style={styles.resultTitle}>{quizResult.passed ? "Congratulations!" : "Keep Trying!"}</Text>
            <Text style={styles.resultText}>You scored {quizResult.score}%</Text>
            
            {quizResult.courseCompleted && (
              <View style={styles.certAlert}>
                <Ionicons name="ribbon" size={24} color={Colors.white} />
                <Text style={styles.certAlertText}>Course Completed! Certificate emailed to you.</Text>
              </View>
            )}

            <TouchableOpacity 
              style={[styles.btn, { backgroundColor: quizResult.passed ? Colors.primary : Colors.grey }]}
              onPress={() => {
                const passed = quizResult.passed;
                resetQuiz();
                onClose(passed);
              }}
            >
              <Text style={styles.btnText}>{quizResult.passed ? "Continue" : "Back to Lesson"}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="fullScreen">
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => onClose(false)}>
            <Ionicons name="close" size={28} color={Colors.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Lesson Quiz</Text>
          <Text style={styles.progressText}>{currentQuestionIndex + 1} / {questions.length}</Text>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.questionCard}>
            <Text style={styles.questionText}>{currentQuestion.question}</Text>
            
            <View style={styles.optionsContainer}>
              {currentQuestion.options.map((option: string) => {
                const isSelected = answers[currentQuestionIndex] === option;
                return (
                  <TouchableOpacity 
                    key={option} 
                    style={[styles.optionBtn, isSelected && styles.optionSelected]}
                    onPress={() => handleAnswerSelect(option)}
                  >
                    <View style={[styles.radio, isSelected && styles.radioSelected]}>
                       {isSelected && <View style={styles.radioInner} />}
                    </View>
                    <Text style={[styles.optionText, isSelected && styles.optionTextSelected]}>{option}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        </ScrollView>

        <View style={styles.footer}>
           <TouchableOpacity 
             style={[styles.nextBtn, !answers[currentQuestionIndex] && styles.nextBtnDisabled]}
             onPress={handleNext}
             disabled={!answers[currentQuestionIndex] || isSubmitting}
           >
             <Text style={styles.nextBtnText}>
               {currentQuestionIndex === questions.length - 1 ? "Submit Quiz" : "Next Question"}
             </Text>
             <Ionicons name="chevron-forward" size={20} color={Colors.white} />
           </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.white },
  header: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'space-between', 
    padding: Spacing.lg,
    paddingTop: 60,
    borderBottomWidth: 1,
    borderBottomColor: Colors.lightGrey
  },
  headerTitle: { fontSize: 18, fontWeight: 'bold' },
  progressText: { color: Colors.textSecondary },
  scrollContent: { padding: Spacing.lg },
  questionCard: { marginTop: 20 },
  questionText: { fontSize: 22, fontWeight: '700', color: Colors.textPrimary, marginBottom: 30 },
  optionsContainer: { gap: 16 },
  optionBtn: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    padding: 20, 
    borderRadius: 16, 
    borderWidth: 2, 
    borderColor: '#F0F0F0',
    backgroundColor: '#F9F9F9'
  },
  optionSelected: { borderColor: Colors.primary, backgroundColor: Colors.primary + '08' },
  radio: { 
    width: 24, 
    height: 24, 
    borderRadius: 12, 
    borderWidth: 2, 
    borderColor: '#CCC', 
    marginRight: 15,
    alignItems: 'center',
    justifyContent: 'center'
  },
  radioSelected: { borderColor: Colors.primary },
  radioInner: { width: 12, height: 12, borderRadius: 6, backgroundColor: Colors.primary },
  optionText: { fontSize: 16, color: Colors.textPrimary },
  optionTextSelected: { fontWeight: 'bold', color: Colors.primary },
  footer: { padding: Spacing.lg, borderTopWidth: 1, borderTopColor: Colors.lightGrey },
  nextBtn: { 
    backgroundColor: Colors.primary, 
    height: 56, 
    borderRadius: 16, 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'center' 
  },
  nextBtnDisabled: { opacity: 0.5 },
  nextBtnText: { color: Colors.white, fontSize: 18, fontWeight: 'bold', marginRight: 8 },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', alignItems: 'center', padding: Spacing.xl },
  resultCard: { backgroundColor: Colors.white, borderRadius: 24, padding: 30, width: '100%', alignItems: 'center' },
  resultTitle: { fontSize: 28, fontWeight: 'bold', marginTop: 20 },
  resultText: { fontSize: 20, color: Colors.textSecondary, marginVertical: 10 },
  btn: { width: '100%', height: 50, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginTop: 30 },
  btnText: { color: Colors.white, fontSize: 16, fontWeight: 'bold' },
  certAlert: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: '#4CAF50', 
    padding: 12, 
    borderRadius: 12, 
    marginTop: 20 
  },
  certAlertText: { color: Colors.white, marginLeft: 10, fontWeight: '600', fontSize: 14 }
});
