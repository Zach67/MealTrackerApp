import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import {
  Card,
  Title,
  Paragraph,
  FAB,
  Chip,
  Divider,
  Text,
} from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useDatabase } from '../context/DatabaseContext';
import { DailyMacros, MealEntry } from '../types';
import MacroCard from '../components/MacroCard';
import MealEntryCard from '../components/MealEntryCard';
import FoodSearchModal from '../components/FoodSearchModal';
import { theme } from '../styles/theme';

const TodayScreen: React.FC = () => {
  const { getDailyMacros, mealEntries, deleteMealEntry, addMealEntry } = useDatabase();
  const [dailyMacros, setDailyMacros] = useState<DailyMacros | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [showFoodModal, setShowFoodModal] = useState(false);
  const [selectedMealType, setSelectedMealType] = useState<string>('breakfast');
  const [todayEntries, setTodayEntries] = useState<MealEntry[]>([]);

  const today = new Date().toISOString().split('T')[0];

  useEffect(() => {
    loadTodayData();
  }, [mealEntries]);

  const loadTodayData = async () => {
    try {
      const macros = await getDailyMacros(today);
      setDailyMacros(macros);
      
      const todayMeals = mealEntries.filter(entry => entry.date === today);
      setTodayEntries(todayMeals);
    } catch (error) {
      console.error('Error loading today data:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadTodayData();
    setRefreshing(false);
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

  const getMealEntries = (mealType: string) => {
    return todayEntries.filter(entry => entry.mealType === mealType);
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

  const getMealTypeIcon = (mealType: string) => {
    switch (mealType) {
      case 'breakfast': return 'coffee';
      case 'lunch': return 'lunch-dining';
      case 'dinner': return 'dinner-dining';
      case 'snack': return 'cookie';
      default: return 'food';
    }
  };

  const mealTypes = ['breakfast', 'lunch', 'dinner', 'snack'];

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Daily Summary */}
        {dailyMacros && (
          <Card style={styles.summaryCard}>
            <Card.Content>
              <Title style={styles.summaryTitle}>Today's Macros</Title>
              <View style={styles.macrosGrid}>
                <MacroCard
                  title="Calories"
                  value={dailyMacros.totalCalories}
                  unit="cal"
                  color={theme.colors.primary}
                  icon="local-fire-department"
                />
                <MacroCard
                  title="Protein"
                  value={dailyMacros.totalProtein}
                  unit="g"
                  color={theme.colors.info}
                  icon="fitness-center"
                />
                <MacroCard
                  title="Carbs"
                  value={dailyMacros.totalCarbs}
                  unit="g"
                  color={theme.colors.warning}
                  icon="bakery-dining"
                />
                <MacroCard
                  title="Fat"
                  value={dailyMacros.totalFat}
                  unit="g"
                  color={theme.colors.error}
                  icon="egg"
                />
              </View>
            </Card.Content>
          </Card>
        )}

        {/* Meals by Type */}
        {mealTypes.map((mealType) => {
          const entries = getMealEntries(mealType);
          const mealMacros = dailyMacros?.mealBreakdown[mealType as keyof typeof dailyMacros.mealBreakdown];
          
          return (
            <Card key={mealType} style={styles.mealCard}>
              <Card.Content>
                <View style={styles.mealHeader}>
                  <View style={styles.mealTitleContainer}>
                    <Title style={[styles.mealTitle, { color: getMealTypeColor(mealType) }]}>
                      {mealType.charAt(0).toUpperCase() + mealType.slice(1)}
                    </Title>
                    {mealMacros && (
                      <Text style={styles.mealCalories}>
                        {mealMacros.calories.toFixed(0)} cal
                      </Text>
                    )}
                  </View>
                  <Chip
                    icon="plus"
                    onPress={() => handleAddFood(mealType)}
                    style={[styles.addChip, { backgroundColor: getMealTypeColor(mealType) + '20' }]}
                    textStyle={{ color: getMealTypeColor(mealType) }}
                  >
                    Add Food
                  </Chip>
                </View>

                {entries.length === 0 ? (
                  <Paragraph style={styles.emptyMeal}>
                    No food added yet. Tap "Add Food" to get started!
                  </Paragraph>
                ) : (
                  entries.map((entry) => (
                    <MealEntryCard
                      key={entry.id}
                      entry={entry}
                      onEdit={handleEditEntry}
                      onDelete={handleDeleteEntry}
                    />
                  ))
                )}
              </Card.Content>
            </Card>
          );
        })}
      </ScrollView>

      <FAB
        icon="plus"
        style={styles.fab}
        onPress={() => setShowFoodModal(true)}
      />

      <FoodSearchModal
        visible={showFoodModal}
        onDismiss={() => setShowFoodModal(false)}
        onSelectFood={async (food, quantity) => {
          try {
            await addMealEntry({
              foodItemId: food.id,
              quantity,
              mealType: selectedMealType,
              date: today,
              notes: null,
            });
            setShowFoodModal(false);
          } catch (error) {
            console.error('Error adding meal entry:', error);
          }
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
  scrollView: {
    flex: 1,
  },
  summaryCard: {
    margin: 16,
    elevation: 4,
  },
  summaryTitle: {
    textAlign: 'center',
    marginBottom: 16,
    color: theme.colors.primary,
  },
  macrosGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  mealCard: {
    margin: 16,
    marginTop: 0,
    elevation: 2,
  },
  mealHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  mealTitleContainer: {
    flex: 1,
  },
  mealTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  mealCalories: {
    fontSize: 14,
    color: theme.colors.placeholder,
    marginTop: 4,
  },
  addChip: {
    marginLeft: 8,
  },
  emptyMeal: {
    textAlign: 'center',
    color: theme.colors.placeholder,
    fontStyle: 'italic',
    padding: 20,
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
    backgroundColor: theme.colors.primary,
  },
});

export default TodayScreen;
