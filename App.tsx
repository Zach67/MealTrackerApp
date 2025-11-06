import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
} from 'react-native';

interface FoodItem {
  id: string;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  servingSize: string;
}

interface MealEntry {
  id: string;
  foodItem: FoodItem;
  quantity: number;
  mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  date: string;
}

const sampleFoods: FoodItem[] = [
  {
    id: '1',
    name: 'Chicken Breast',
    calories: 165,
    protein: 31,
    carbs: 0,
    fat: 3.6,
    servingSize: '100g',
  },
  {
    id: '2',
    name: 'Brown Rice',
    calories: 111,
    protein: 2.6,
    carbs: 23,
    fat: 0.9,
    servingSize: '100g',
  },
  {
    id: '3',
    name: 'Broccoli',
    calories: 34,
    protein: 2.8,
    carbs: 7,
    fat: 0.4,
    servingSize: '100g',
  },
  {
    id: '4',
    name: 'Banana',
    calories: 89,
    protein: 1.1,
    carbs: 23,
    fat: 0.3,
    servingSize: '1 medium',
  },
  {
    id: '5',
    name: 'Greek Yogurt',
    calories: 59,
    protein: 10,
    carbs: 3.6,
    fat: 0.4,
    servingSize: '100g',
  },
];

const App = () => {
  const [foodItems, setFoodItems] = useState<FoodItem[]>(sampleFoods);
  const [mealEntries, setMealEntries] = useState<MealEntry[]>([]);
  const [showFoodModal, setShowFoodModal] = useState(false);
  const [showCustomFoodModal, setShowCustomFoodModal] = useState(false);
  const [selectedMealType, setSelectedMealType] = useState<'breakfast' | 'lunch' | 'dinner' | 'snack'>('breakfast');
  const [selectedFood, setSelectedFood] = useState<FoodItem | null>(null);
  const [quantity, setQuantity] = useState('1');
  const [searchQuery, setSearchQuery] = useState('');
  const [showMacroBreakdown, setShowMacroBreakdown] = useState(false);
  const [macroViewMode, setMacroViewMode] = useState<'daily' | 'meals' | 'foods'>('daily');

  // Custom food form
  const [customFood, setCustomFood] = useState({
    name: '',
    calories: '',
    protein: '',
    carbs: '',
    fat: '',
    servingSize: '',
  });

  const today = new Date().toISOString().split('T')[0];
  const todayEntries = mealEntries.filter(entry => entry.date === today);

  const getMealEntries = (mealType: string) => {
    return todayEntries.filter(entry => entry.mealType === mealType);
  };

  const calculateDailyMacros = () => {
    return todayEntries.reduce(
      (totals, entry) => ({
        calories: totals.calories + entry.foodItem.calories * entry.quantity,
        protein: totals.protein + entry.foodItem.protein * entry.quantity,
        carbs: totals.carbs + entry.foodItem.carbs * entry.quantity,
        fat: totals.fat + entry.foodItem.fat * entry.quantity,
      }),
      { calories: 0, protein: 0, carbs: 0, fat: 0 }
    );
  };

  const calculateMealMacros = (mealType: string) => {
    const mealEntries = getMealEntries(mealType);
    return mealEntries.reduce(
      (totals, entry) => ({
        calories: totals.calories + entry.foodItem.calories * entry.quantity,
        protein: totals.protein + entry.foodItem.protein * entry.quantity,
        carbs: totals.carbs + entry.foodItem.carbs * entry.quantity,
        fat: totals.fat + entry.foodItem.fat * entry.quantity,
      }),
      { calories: 0, protein: 0, carbs: 0, fat: 0 }
    );
  };

  const getMealIcon = (mealType: string) => {
    switch (mealType) {
      case 'breakfast': return '🌅';
      case 'lunch': return '☀️';
      case 'dinner': return '🌙';
      case 'snack': return '🍎';
      default: return '🍽️';
    }
  };

  const filteredFoods = foodItems.filter(food =>
    food.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const addMealEntry = () => {
    if (selectedFood && quantity) {
      const newEntry: MealEntry = {
        id: Date.now().toString(),
        foodItem: selectedFood,
        quantity: parseFloat(quantity),
        mealType: selectedMealType,
        date: today,
      };
      setMealEntries(prev => [...prev, newEntry]);
      setSelectedFood(null);
      setQuantity('1');
      setShowFoodModal(false);
    }
  };

  const addCustomFood = () => {
    if (customFood.name && customFood.calories && customFood.protein && customFood.carbs && customFood.fat && customFood.servingSize) {
      const newFood: FoodItem = {
        id: Date.now().toString(),
        name: customFood.name,
        calories: parseFloat(customFood.calories),
        protein: parseFloat(customFood.protein),
        carbs: parseFloat(customFood.carbs),
        fat: parseFloat(customFood.fat),
        servingSize: customFood.servingSize,
      };
      setFoodItems(prev => [...prev, newFood]);
      setCustomFood({
        name: '',
        calories: '',
        protein: '',
        carbs: '',
        fat: '',
        servingSize: '',
      });
      setShowCustomFoodModal(false);
      Alert.alert('Success', 'Custom food added successfully!');
    }
  };

  const deleteMealEntry = (entryId: string) => {
    setMealEntries(prev => prev.filter(entry => entry.id !== entryId));
  };

  const dailyMacros = calculateDailyMacros();

  const openFoodModal = (mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack') => {
    setSelectedMealType(mealType);
    setShowFoodModal(true);
    setSearchQuery('');
  };

  return (
    <View style={styles.container}>
      <View style={styles.headerContainer}>
        <Text style={styles.header}>🍽️ Meal Tracker</Text>
        <TouchableOpacity
          style={styles.macroButton}
          onPress={() => setShowMacroBreakdown(true)}
        >
          <Text style={styles.macroButtonText}>📊</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content}>
        {/* Daily Summary */}
        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>Today's Macros</Text>
          <View style={styles.macrosGrid}>
            <View style={styles.macroCard}>
              <Text style={styles.macroIcon}>🔥</Text>
              <Text style={styles.macroTitle}>Calories</Text>
              <Text style={styles.macroValue}>{dailyMacros.calories.toFixed(0)}</Text>
            </View>
            <View style={styles.macroCard}>
              <Text style={styles.macroIcon}>💪</Text>
              <Text style={styles.macroTitle}>Protein</Text>
              <Text style={styles.macroValue}>{dailyMacros.protein.toFixed(1)}g</Text>
            </View>
            <View style={styles.macroCard}>
              <Text style={styles.macroIcon}>🌾</Text>
              <Text style={styles.macroTitle}>Carbs</Text>
              <Text style={styles.macroValue}>{dailyMacros.carbs.toFixed(1)}g</Text>
            </View>
            <View style={styles.macroCard}>
              <Text style={styles.macroIcon}>🥑</Text>
              <Text style={styles.macroTitle}>Fat</Text>
              <Text style={styles.macroValue}>{dailyMacros.fat.toFixed(1)}g</Text>
            </View>
          </View>
        </View>

        {/* Meals */}
        {(['breakfast', 'lunch', 'dinner', 'snack'] as const).map((mealType) => {
          const entries = getMealEntries(mealType);
          return (
            <View key={mealType} style={styles.mealCard}>
              <View style={styles.mealHeader}>
                <View style={styles.mealTitleContainer}>
                  <Text style={styles.mealIcon}>{getMealIcon(mealType)}</Text>
                  <Text style={styles.mealTitle}>
                    {mealType.charAt(0).toUpperCase() + mealType.slice(1)}
                  </Text>
                </View>
                <TouchableOpacity
                  style={styles.addButton}
                  onPress={() => openFoodModal(mealType)}
                >
                  <Text style={styles.addButtonText}>➕ Add Food</Text>
                </TouchableOpacity>
              </View>

              {entries.length === 0 ? (
                <Text style={styles.emptyMeal}>No food added yet</Text>
              ) : (
                entries.map((entry) => (
                  <View key={entry.id} style={styles.foodEntry}>
                    <View style={styles.foodInfo}>
                      <Text style={styles.foodName}>{entry.foodItem.name}</Text>
                      <Text style={styles.foodDetails}>
                        {entry.quantity}x {entry.foodItem.servingSize} • {' '}
                        {(entry.foodItem.calories * entry.quantity).toFixed(0)} cal
                      </Text>
                    </View>
                    <TouchableOpacity
                      style={styles.deleteButton}
                      onPress={() => deleteMealEntry(entry.id)}
                    >
                      <Text style={styles.deleteButtonText}>🗑️</Text>
                    </TouchableOpacity>
                  </View>
                ))
              )}
            </View>
          );
        })}
      </ScrollView>

      {/* Food Selection Modal */}
      <Modal visible={showFoodModal} animationType="slide">
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Add Food to {selectedMealType}</Text>
            <TouchableOpacity onPress={() => setShowFoodModal(false)}>
              <Text style={styles.closeButton}>✕</Text>
            </TouchableOpacity>
          </View>

          <TextInput
            style={styles.searchInput}
            placeholder="Search for food..."
            value={searchQuery}
            onChangeText={setSearchQuery}
          />

          <TouchableOpacity
            style={styles.customFoodButton}
            onPress={() => {
              setShowFoodModal(false);
              setShowCustomFoodModal(true);
            }}
          >
            <Text style={styles.customFoodButtonText}>✨ Add Custom Food</Text>
          </TouchableOpacity>

          <ScrollView style={styles.foodList}>
            {filteredFoods.map((food) => (
              <TouchableOpacity
                key={food.id}
                style={[
                  styles.foodItem,
                  selectedFood?.id === food.id && styles.selectedFoodItem
                ]}
                onPress={() => setSelectedFood(food)}
              >
                <Text style={styles.foodItemName}>{food.name}</Text>
                <Text style={styles.foodItemDetails}>
                  {food.calories} cal • {food.protein}g protein • {food.carbs}g carbs • {food.fat}g fat
                </Text>
                <Text style={styles.foodItemServing}>Per {food.servingSize}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {selectedFood && (
            <View style={styles.quantitySection}>
              <Text style={styles.quantityLabel}>Quantity:</Text>
              <TextInput
                style={styles.quantityInput}
                value={quantity}
                onChangeText={setQuantity}
                keyboardType="numeric"
                placeholder="1"
              />
              <TouchableOpacity style={styles.addFoodButton} onPress={addMealEntry}>
                <Text style={styles.addFoodButtonText}>Add to {selectedMealType}</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </Modal>

      {/* Custom Food Modal */}
      <Modal visible={showCustomFoodModal} animationType="slide">
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Create Custom Food</Text>
            <TouchableOpacity onPress={() => setShowCustomFoodModal(false)}>
              <Text style={styles.closeButton}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.customFoodForm}>
            <TextInput
              style={styles.input}
              placeholder="Food Name"
              value={customFood.name}
              onChangeText={(text) => setCustomFood(prev => ({ ...prev, name: text }))}
            />
            <TextInput
              style={styles.input}
              placeholder="Calories"
              value={customFood.calories}
              onChangeText={(text) => setCustomFood(prev => ({ ...prev, calories: text }))}
              keyboardType="numeric"
            />
            <TextInput
              style={styles.input}
              placeholder="Protein (g)"
              value={customFood.protein}
              onChangeText={(text) => setCustomFood(prev => ({ ...prev, protein: text }))}
              keyboardType="numeric"
            />
            <TextInput
              style={styles.input}
              placeholder="Carbs (g)"
              value={customFood.carbs}
              onChangeText={(text) => setCustomFood(prev => ({ ...prev, carbs: text }))}
              keyboardType="numeric"
            />
            <TextInput
              style={styles.input}
              placeholder="Fat (g)"
              value={customFood.fat}
              onChangeText={(text) => setCustomFood(prev => ({ ...prev, fat: text }))}
              keyboardType="numeric"
            />
            <TextInput
              style={styles.input}
              placeholder="Serving Size (e.g., 100g, 1 cup)"
              value={customFood.servingSize}
              onChangeText={(text) => setCustomFood(prev => ({ ...prev, servingSize: text }))}
            />

            <TouchableOpacity style={styles.createFoodButton} onPress={addCustomFood}>
              <Text style={styles.createFoodButtonText}>Create Food</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </Modal>

      {/* Macro Breakdown Modal */}
      <Modal visible={showMacroBreakdown} animationType="slide">
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>📊 Macro Breakdown</Text>
            <TouchableOpacity onPress={() => setShowMacroBreakdown(false)}>
              <Text style={styles.closeButton}>✕</Text>
            </TouchableOpacity>
          </View>

          {/* View Mode Selector */}
          <View style={styles.viewModeSelector}>
            <TouchableOpacity
              style={[styles.viewModeButton, macroViewMode === 'daily' && styles.activeViewMode]}
              onPress={() => setMacroViewMode('daily')}
            >
              <Text style={[styles.viewModeText, macroViewMode === 'daily' && styles.activeViewModeText]}>
                🗓️ Daily
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.viewModeButton, macroViewMode === 'meals' && styles.activeViewMode]}
              onPress={() => setMacroViewMode('meals')}
            >
              <Text style={[styles.viewModeText, macroViewMode === 'meals' && styles.activeViewModeText]}>
                🍽️ By Meal
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.viewModeButton, macroViewMode === 'foods' && styles.activeViewMode]}
              onPress={() => setMacroViewMode('foods')}
            >
              <Text style={[styles.viewModeText, macroViewMode === 'foods' && styles.activeViewModeText]}>
                🥗 By Food
              </Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.breakdownContent}>
            {macroViewMode === 'daily' && (
              <View style={styles.breakdownSection}>
                <Text style={styles.breakdownSectionTitle}>📈 Daily Totals</Text>
                <View style={styles.macroBreakdownCard}>
                  <View style={styles.macroBreakdownRow}>
                    <Text style={styles.macroBreakdownLabel}>🔥 Calories:</Text>
                    <Text style={styles.macroBreakdownValue}>{dailyMacros.calories.toFixed(0)}</Text>
                  </View>
                  <View style={styles.macroBreakdownRow}>
                    <Text style={styles.macroBreakdownLabel}>💪 Protein:</Text>
                    <Text style={styles.macroBreakdownValue}>{dailyMacros.protein.toFixed(1)}g</Text>
                  </View>
                  <View style={styles.macroBreakdownRow}>
                    <Text style={styles.macroBreakdownLabel}>🌾 Carbs:</Text>
                    <Text style={styles.macroBreakdownValue}>{dailyMacros.carbs.toFixed(1)}g</Text>
                  </View>
                  <View style={styles.macroBreakdownRow}>
                    <Text style={styles.macroBreakdownLabel}>🥑 Fat:</Text>
                    <Text style={styles.macroBreakdownValue}>{dailyMacros.fat.toFixed(1)}g</Text>
                  </View>
                </View>
              </View>
            )}

            {macroViewMode === 'meals' && (
              <View style={styles.breakdownSection}>
                <Text style={styles.breakdownSectionTitle}>🍽️ By Meal Category</Text>
                {(['breakfast', 'lunch', 'dinner', 'snack'] as const).map((mealType) => {
                  const mealMacros = calculateMealMacros(mealType);
                  const hasEntries = getMealEntries(mealType).length > 0;

                  if (!hasEntries) return null;

                  return (
                    <View key={mealType} style={styles.macroBreakdownCard}>
                      <Text style={styles.mealBreakdownTitle}>
                        {getMealIcon(mealType)} {mealType.charAt(0).toUpperCase() + mealType.slice(1)}
                      </Text>
                      <View style={styles.macroBreakdownRow}>
                        <Text style={styles.macroBreakdownLabel}>🔥 Calories:</Text>
                        <Text style={styles.macroBreakdownValue}>{mealMacros.calories.toFixed(0)}</Text>
                      </View>
                      <View style={styles.macroBreakdownRow}>
                        <Text style={styles.macroBreakdownLabel}>💪 Protein:</Text>
                        <Text style={styles.macroBreakdownValue}>{mealMacros.protein.toFixed(1)}g</Text>
                      </View>
                      <View style={styles.macroBreakdownRow}>
                        <Text style={styles.macroBreakdownLabel}>🌾 Carbs:</Text>
                        <Text style={styles.macroBreakdownValue}>{mealMacros.carbs.toFixed(1)}g</Text>
                      </View>
                      <View style={styles.macroBreakdownRow}>
                        <Text style={styles.macroBreakdownLabel}>🥑 Fat:</Text>
                        <Text style={styles.macroBreakdownValue}>{mealMacros.fat.toFixed(1)}g</Text>
                      </View>
                    </View>
                  );
                })}
              </View>
            )}

            {macroViewMode === 'foods' && (
              <View style={styles.breakdownSection}>
                <Text style={styles.breakdownSectionTitle}>🥗 By Individual Food</Text>
                {todayEntries.map((entry) => (
                  <View key={entry.id} style={styles.macroBreakdownCard}>
                    <Text style={styles.foodBreakdownTitle}>
                      {entry.foodItem.name} ({entry.quantity}x {entry.foodItem.servingSize})
                    </Text>
                    <Text style={styles.foodBreakdownMeal}>
                      {getMealIcon(entry.mealType)} {entry.mealType.charAt(0).toUpperCase() + entry.mealType.slice(1)}
                    </Text>
                    <View style={styles.macroBreakdownRow}>
                      <Text style={styles.macroBreakdownLabel}>🔥 Calories:</Text>
                      <Text style={styles.macroBreakdownValue}>
                        {(entry.foodItem.calories * entry.quantity).toFixed(0)}
                      </Text>
                    </View>
                    <View style={styles.macroBreakdownRow}>
                      <Text style={styles.macroBreakdownLabel}>💪 Protein:</Text>
                      <Text style={styles.macroBreakdownValue}>
                        {(entry.foodItem.protein * entry.quantity).toFixed(1)}g
                      </Text>
                    </View>
                    <View style={styles.macroBreakdownRow}>
                      <Text style={styles.macroBreakdownLabel}>🌾 Carbs:</Text>
                      <Text style={styles.macroBreakdownValue}>
                        {(entry.foodItem.carbs * entry.quantity).toFixed(1)}g
                      </Text>
                    </View>
                    <View style={styles.macroBreakdownRow}>
                      <Text style={styles.macroBreakdownLabel}>🥑 Fat:</Text>
                      <Text style={styles.macroBreakdownValue}>
                        {(entry.foodItem.fat * entry.quantity).toFixed(1)}g
                      </Text>
                    </View>
                  </View>
                ))}
                {todayEntries.length === 0 && (
                  <Text style={styles.emptyBreakdown}>No food entries for today</Text>
                )}
              </View>
            )}
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#2196F3',
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  header: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    flex: 1,
  },
  macroButton: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    padding: 8,
    borderRadius: 20,
    minWidth: 40,
    alignItems: 'center',
  },
  macroButtonText: {
    fontSize: 20,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  summaryCard: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 16,
    color: '#2196F3',
  },
  macrosGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
  },
  macroCard: {
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    padding: 12,
    minWidth: '45%',
    marginBottom: 8,
    alignItems: 'center',
  },
  macroIcon: {
    fontSize: 18,
    marginBottom: 4,
  },
  macroTitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  macroValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  mealCard: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
  },
  mealHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  mealTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  mealIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  mealTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  addButton: {
    backgroundColor: '#2196F3',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  addButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  emptyMeal: {
    textAlign: 'center',
    color: '#999',
    fontStyle: 'italic',
    paddingVertical: 20,
  },
  foodEntry: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  foodInfo: {
    flex: 1,
  },
  foodName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  foodDetails: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  deleteButton: {
    backgroundColor: '#f44336',
    width: 30,
    height: 30,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: 'white',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  closeButton: {
    fontSize: 24,
    color: '#999',
  },
  searchInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    margin: 16,
    fontSize: 16,
  },
  customFoodButton: {
    backgroundColor: '#4CAF50',
    padding: 12,
    margin: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  customFoodButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  foodList: {
    flex: 1,
    paddingHorizontal: 16,
  },
  foodItem: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  selectedFoodItem: {
    backgroundColor: '#e3f2fd',
  },
  foodItemName: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  foodItemDetails: {
    fontSize: 14,
    color: '#666',
    marginBottom: 2,
  },
  foodItemServing: {
    fontSize: 12,
    color: '#999',
    fontStyle: 'italic',
  },
  quantitySection: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#eee',
    flexDirection: 'row',
    alignItems: 'center',
  },
  quantityLabel: {
    fontSize: 16,
    marginRight: 12,
  },
  quantityInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 4,
    padding: 8,
    width: 80,
    textAlign: 'center',
    marginRight: 12,
  },
  addFoodButton: {
    backgroundColor: '#2196F3',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 4,
    flex: 1,
  },
  addFoodButtonText: {
    color: 'white',
    textAlign: 'center',
    fontWeight: 'bold',
  },
  customFoodForm: {
    flex: 1,
    padding: 16,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    fontSize: 16,
  },
  createFoodButton: {
    backgroundColor: '#4CAF50',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 16,
  },
  createFoodButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  // Macro Breakdown Modal Styles
  viewModeSelector: {
    flexDirection: 'row',
    backgroundColor: '#f0f0f0',
    margin: 16,
    borderRadius: 8,
  },
  viewModeButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
    borderRadius: 8,
  },
  activeViewMode: {
    backgroundColor: '#2196F3',
  },
  viewModeText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  activeViewModeText: {
    color: 'white',
  },
  breakdownContent: {
    flex: 1,
    paddingHorizontal: 16,
  },
  breakdownSection: {
    marginBottom: 24,
  },
  breakdownSectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#333',
  },
  macroBreakdownCard: {
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
  },
  macroBreakdownRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  macroBreakdownLabel: {
    fontSize: 16,
    color: '#666',
  },
  macroBreakdownValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  mealBreakdownTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#333',
  },
  foodBreakdownTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    marginBottom: 4,
    color: '#333',
  },
  foodBreakdownMeal: {
    fontSize: 13,
    color: '#666',
    marginBottom: 8,
    fontStyle: 'italic',
  },
  emptyBreakdown: {
    textAlign: 'center',
    color: '#999',
    fontStyle: 'italic',
    paddingVertical: 40,
    fontSize: 16,
  },
});

export default App;