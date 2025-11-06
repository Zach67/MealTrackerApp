import React, { useState, useEffect } from 'react';
import { View, StyleSheet, FlatList, RefreshControl } from 'react-native';
import {
  Card,
  Title,
  Paragraph,
  Searchbar,
  Chip,
  FAB,
  Text,
} from 'react-native-paper';
import { useDatabase } from '../context/DatabaseContext';
import { MealEntry } from '../types';
import MealEntryCard from '../components/MealEntryCard';
import FoodSearchModal from '../components/FoodSearchModal';
import { theme } from '../styles/theme';

const MealsScreen: React.FC = () => {
  const { mealEntries, deleteMealEntry } = useDatabase();
  const [searchQuery, setSearchQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [showFoodModal, setShowFoodModal] = useState(false);
  const [selectedMealType, setSelectedMealType] = useState<string>('breakfast');
  const [filteredEntries, setFilteredEntries] = useState<MealEntry[]>([]);

  useEffect(() => {
    filterEntries();
  }, [mealEntries, searchQuery]);

  const filterEntries = () => {
    let filtered = mealEntries;
    
    if (searchQuery.trim()) {
      filtered = mealEntries.filter(entry =>
        entry.foodItem.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        entry.mealType.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (entry.notes && entry.notes.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    }
    
    // Sort by date (newest first), then by meal type
    filtered.sort((a, b) => {
      const dateCompare = new Date(b.date).getTime() - new Date(a.date).getTime();
      if (dateCompare !== 0) return dateCompare;
      
      const mealOrder = { breakfast: 0, lunch: 1, dinner: 2, snack: 3 };
      return mealOrder[a.mealType] - mealOrder[b.mealType];
    });
    
    setFilteredEntries(filtered);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    // Simulate refresh delay
    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
  };

  const handleAddFood = (mealType: string) => {
    setSelectedMealType(mealType);
    setShowFoodModal(true);
  };

  const handleEditEntry = (entry: MealEntry) => {
    // TODO: Implement edit functionality
    console.log('Edit entry:', entry);
  };

  const handleDeleteEntry = async (entryId: string) => {
    try {
      await deleteMealEntry(entryId);
    } catch (error) {
      console.error('Error deleting entry:', error);
    }
  };

  const getMealTypeColor = (mealType: string) => {
    switch (mealType) {
      case 'breakfast': return theme.colors.warning;
      case 'lunch': return theme.colors.info;
      case 'dinner': return theme.colors.primary;
      case 'snack': return theme.colors.secondary;
      default: return theme.colors.placeholder;
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString('en-US', { 
        weekday: 'short', 
        month: 'short', 
        day: 'numeric' 
      });
    }
  };

  const groupEntriesByDate = () => {
    const grouped: { [key: string]: MealEntry[] } = {};
    
    filteredEntries.forEach(entry => {
      if (!grouped[entry.date]) {
        grouped[entry.date] = [];
      }
      grouped[entry.date].push(entry);
    });
    
    return Object.entries(grouped).map(([date, entries]) => ({
      date,
      entries,
    }));
  };

  const renderDateSection = ({ item }: { item: { date: string; entries: MealEntry[] } }) => (
    <View style={styles.dateSection}>
      <Card style={styles.dateCard}>
        <Card.Content>
          <Title style={styles.dateTitle}>{formatDate(item.date)}</Title>
          <Paragraph style={styles.dateSubtitle}>
            {item.entries.length} food item{item.entries.length !== 1 ? 's' : ''}
          </Paragraph>
        </Card.Content>
      </Card>
      
      {item.entries.map((entry) => (
        <MealEntryCard
          key={entry.id}
          entry={entry}
          onEdit={handleEditEntry}
          onDelete={handleDeleteEntry}
        />
      ))}
    </View>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyTitle}>No meals found</Text>
      <Paragraph style={styles.emptyText}>
        {searchQuery ? 'Try adjusting your search terms' : 'Start tracking your meals by adding food items'}
      </Paragraph>
    </View>
  );

  const groupedEntries = groupEntriesByDate();

  return (
    <View style={styles.container}>
      <View style={styles.searchContainer}>
        <Searchbar
          placeholder="Search meals..."
          onChangeText={setSearchQuery}
          value={searchQuery}
          style={styles.searchbar}
        />
      </View>

      <FlatList
        data={groupedEntries}
        renderItem={renderDateSection}
        keyExtractor={(item) => item.date}
        style={styles.list}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={renderEmptyState}
        showsVerticalScrollIndicator={false}
      />

      <FAB
        icon="plus"
        style={styles.fab}
        onPress={() => setShowFoodModal(true)}
      />

      <FoodSearchModal
        visible={showFoodModal}
        onDismiss={() => setShowFoodModal(false)}
        onSelectFood={(food, quantity) => {
          // TODO: Implement add meal entry
          console.log('Add food:', food, quantity, selectedMealType);
        }}
        mealType={selectedMealType}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  searchContainer: {
    padding: 16,
    paddingBottom: 8,
  },
  searchbar: {
    elevation: 2,
  },
  list: {
    flex: 1,
  },
  dateSection: {
    marginBottom: 16,
  },
  dateCard: {
    margin: 16,
    marginBottom: 8,
    elevation: 1,
    backgroundColor: theme.colors.surface,
  },
  dateTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.primary,
  },
  dateSubtitle: {
    color: theme.colors.placeholder,
    marginTop: 4,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.placeholder,
    marginBottom: 8,
  },
  emptyText: {
    textAlign: 'center',
    color: theme.colors.placeholder,
    lineHeight: 20,
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
    backgroundColor: theme.colors.primary,
  },
});

export default MealsScreen;
