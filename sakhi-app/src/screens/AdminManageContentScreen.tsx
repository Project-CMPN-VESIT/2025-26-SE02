import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  Alert, ActivityIndicator, SafeAreaView, TextInput,
} from 'react-native';
import { useNavigation, useRoute, useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../constants/colors';
import { 
  adminGetCourses, adminDeleteCourse,
  adminGetCategories, adminDeleteCategory,
  adminGetHealthCategories, adminDeleteHealthCategory,
  adminGetHealthArticles, adminDeleteHealthArticle,
  adminGetSchemes, adminDeleteScheme,
  adminGetLessons, adminDeleteLesson
} from '../services/admin.service';

type ContentType = 'courses' | 'categories' | 'healthCategories' | 'healthArticles' | 'schemes' | 'lessons';

export const AdminManageContentScreen = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { type, courseId } = route.params as { type: ContentType; courseId?: string };

  const [items, setItems] = useState<any[]>([]);
  const [filteredItems, setFilteredItems] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const getConfig = () => {
    switch (type) {
      case 'courses':
        return { 
          title: 'Manage Courses', 
          fetch: adminGetCourses, 
          delete: adminDeleteCourse,
          editScreen: 'AdminAddCourse',
          getTitle: (item: any) => item.titleEn,
          getSubtitle: (item: any) => item.category?.nameEn || 'No Category'
        };
      case 'categories':
        return { 
          title: 'Course Categories', 
          fetch: adminGetCategories, 
          delete: adminDeleteCategory,
          editScreen: 'AdminAddCategory',
          getTitle: (item: any) => item.nameEn,
          getSubtitle: (item: any) => `${item._count?.courses || 0} courses`
        };
      case 'healthCategories':
        return { 
          title: 'Health Categories', 
          fetch: adminGetHealthCategories, 
          delete: adminDeleteHealthCategory,
          editScreen: 'AdminAddHealthCategory',
          getTitle: (item: any) => item.nameEn,
          getSubtitle: (item: any) => `${item._count?.articles || 0} articles`
        };
      case 'healthArticles':
        return { 
          title: 'Health Articles', 
          fetch: adminGetHealthArticles, 
          delete: adminDeleteHealthArticle,
          editScreen: 'AdminAddHealthArticle',
          getTitle: (item: any) => item.titleEn,
          getSubtitle: (item: any) => item.category?.nameEn || ''
        };
      case 'schemes':
        return { 
          title: 'Gov Schemes', 
          fetch: adminGetSchemes, 
          delete: adminDeleteScheme,
          editScreen: 'AdminAddScheme',
          getTitle: (item: any) => item.titleEn,
          getSubtitle: (item: any) => item.category || ''
        };
      case 'lessons':
        return { 
          title: 'Manage Lessons', 
          fetch: () => adminGetLessons(courseId), 
          delete: adminDeleteLesson,
          editScreen: 'AdminAddLesson',
          getTitle: (item: any) => item.titleEn,
          getSubtitle: (item: any) => `Order: ${item.order}`
        };
      default:
        return { title: 'Manage', fetch: async () => ({ data: [] }), delete: async () => {}, editScreen: '', getTitle: () => '', getSubtitle: () => '' };
    }
  };

  const config = getConfig();

  const loadItems = async () => {
    try {
      setIsLoading(true);
      const data = await config.fetch();
      const list = data.data ? data.data : data;
      setItems(Array.isArray(list) ? list : []);
      setFilteredItems(Array.isArray(list) ? list : []);
    } catch (error) {
      Alert.alert('Error', 'Failed to load content.');
    } finally {
      setIsLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadItems();
    }, [type, courseId])
  );

  useEffect(() => {
    if (searchQuery.trim() === '') {
      setFilteredItems(items);
    } else {
      const q = searchQuery.toLowerCase();
      setFilteredItems(items.filter(item => 
        config.getTitle(item).toLowerCase().includes(q) || 
        config.getSubtitle(item).toLowerCase().includes(q)
      ));
    }
  }, [searchQuery, items]);

  const handleDelete = (item: any) => {
    Alert.alert(
      'Confirm Delete',
      `Are you sure you want to delete "${config.getTitle(item)}"? This action cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: async () => {
            try {
              await config.delete(item.id);
              loadItems();
            } catch (error: any) {
              Alert.alert('Error', error?.response?.data?.error || 'Failed to delete item.');
            }
          }
        }
      ]
    );
  };

  const handleEdit = (item: any) => {
    navigation.navigate(config.editScreen, { editItem: item });
  };

  const handleAdd = () => {
    navigation.navigate(config.editScreen, { courseId });
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity 
          hitSlop={{ top: 20, bottom: 20, left: 20, right: 20 }}
          onPress={() => {
            if (navigation.canGoBack()) {
              navigation.goBack();
            } else {
              navigation.navigate('AdminDashboard');
            }
          }} 
          style={styles.backBtn}
        >
          <Ionicons name="arrow-back" size={24} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{config.title}</Text>
        <TouchableOpacity onPress={loadItems} style={styles.backBtn}>
          <Ionicons name="refresh" size={22} color={Colors.primary} />
        </TouchableOpacity>
      </View>

      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Ionicons name="search" size={20} color={Colors.textLight} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search..."
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={18} color={Colors.textLight} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      ) : (
        <FlatList
          data={filteredItems}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={styles.cardInfo}>
                <Text style={styles.cardTitle}>{config.getTitle(item)}</Text>
                <Text style={styles.cardSubtitle}>{config.getSubtitle(item)}</Text>
              </View>
              <View style={styles.actions}>
                {type === 'courses' && (
                  <TouchableOpacity 
                    style={styles.actionBtn} 
                    onPress={() => navigation.navigate('AdminManageContent', { type: 'lessons', courseId: item.id })}
                  >
                    <Ionicons name="play-circle-outline" size={22} color={'#2DB67D'} />
                  </TouchableOpacity>
                )}
                <TouchableOpacity style={styles.actionBtn} onPress={() => handleEdit(item)}>
                  <Ionicons name="pencil" size={20} color={Colors.primary} />
                </TouchableOpacity>
                <TouchableOpacity style={styles.actionBtn} onPress={() => handleDelete(item)}>
                  <Ionicons name="trash-outline" size={20} color={Colors.error} />
                </TouchableOpacity>
              </View>
            </View>
          )}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Ionicons name="document-text-outline" size={48} color={Colors.border} />
              <Text style={styles.emptyText}>No items found.</Text>
            </View>
          }
        />
      )}

      <TouchableOpacity style={styles.fab} onPress={handleAdd}>
        <Ionicons name="add" size={30} color={Colors.white} />
      </TouchableOpacity>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'space-between', 
    padding: 16, 
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border
  },
  backBtn: { padding: 8 },
  headerTitle: { fontSize: 18, fontWeight: '700', color: Colors.textPrimary },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  searchContainer: { padding: 16, backgroundColor: Colors.white },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 44,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 15,
    color: Colors.textPrimary,
  },
  list: { padding: 16, paddingBottom: 100 },
  card: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  cardInfo: { flex: 1 },
  cardTitle: { fontSize: 16, fontWeight: '700', color: Colors.textPrimary },
  cardSubtitle: { fontSize: 13, color: Colors.textSecondary, marginTop: 4 },
  actions: { flexDirection: 'row' },
  actionBtn: { padding: 10, marginLeft: 4 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', marginTop: 100 },
  emptyText: { marginTop: 12, color: Colors.textSecondary, fontSize: 16 },
  fab: {
    position: 'absolute',
    right: 24,
    bottom: 24,
    backgroundColor: Colors.primary,
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
});
