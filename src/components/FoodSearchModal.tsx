import React, { useState, useEffect } from 'react';
import { View, StyleSheet, FlatList, TextInput } from 'react-native';
import {
  Modal,
  Portal,
  Searchbar,
  List,
  Button,
  TextInput as PaperTextInput,
  Card,
  Title,
  Paragraph,
  Divider,
} from 'react-native-paper';
import { useDatabase } from '../context/DatabaseContext';
import { FoodItem } from '../types';
import { theme } from '../styles/theme';

interface FoodSearchModalProps {
  visible: boolean;
  onDismiss: () => void;
  onSelectFood: (food: FoodItem, quantity: number) => void;
  mealType: string;
}

const FoodSearchModal: React.FC<FoodSearchModalProps> = ({
  visible,
  onDismiss,
  onSelectFood,
  mealType,
}) => {
  const { searchFoodItems, addFoodItem } = useDatabase();
  const [searchQuery, setSearchQuery] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [selectedFood, setSelectedFood] = useState<FoodItem | null>(null);
  const [filteredFoods, setFilteredFoods] = useState<FoodItem[]>([]);
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [customFood, setCustomFood] = useState({
    name: '',
    calories: '',
    protein: '',
    carbs: '',
    fat: '',
    servingSize: '',
  });

  useEffect(() => {
    const results = searchFoodItems(searchQuery);
    setFilteredFoods(results);
  }, [searchQuery, searchFoodItems]);

  const handleSelectFood = (food: FoodItem) => {
    setSelectedFood(food);
  };

  const handleConfirm = () => {
    if (selectedFood && quantity) {
      onSelectFood(selectedFood, parseFloat(quantity));
      setSelectedFood(null);
      setQuantity('1');
      setSearchQuery('');
      onDismiss();
    }
  };

  const handleCreateCustomFood = async () => {
    try {
      const newFood: Omit<FoodItem, 'id'> = {
        name: customFood.name,
        calories: parseFloat(customFood.calories),
        protein: parseFloat(customFood.protein),
        carbs: parseFloat(customFood.carbs),
        fat: parseFloat(customFood.fat),
        fiber: 0,
        sugar: 0,
        servingSize: customFood.servingSize,
        brand: 'Custom',
      };

      await addFoodItem(newFood);
      setShowCustomForm(false);
      setCustomFood({
        name: '',
        calories: '',
        protein: '',
        carbs: '',
        fat: '',
        servingSize: '',
      });
      setSearchQuery(newFood.name);
    } catch (error) {
      console.error('Error creating custom food:', error);
    }
  };

  const resetCustomForm = () => {
    setCustomFood({
      name: '',
      calories: '',
      protein: '',
      carbs: '',
      fat: '',
      servingSize: '',
    });
    setShowCustomForm(false);
  };

  const renderFoodItem = ({ item }: { item: FoodItem }) => (
    <Card style={styles.foodCard}>
      <Card.Content>
        <List.Item
          title={item.name}
          description={`${item.calories} cal • ${item.protein}g protein • ${item.carbs}g carbs • ${item.fat}g fat`}
          left={() => <List.Icon icon="food" color={theme.colors.primary} />}
          onPress={() => handleSelectFood(item)}
          style={[
            styles.foodItem,
            selectedFood?.id === item.id && styles.selectedFood
          ]}
        />
      </Card.Content>
    </Card>
  );

  return (
    <Portal>
      <Modal
        visible={visible}
        onDismiss={onDismiss}
        contentContainerStyle={styles.modal}
      >
        <View style={styles.container}>
          <Title style={styles.title}>Add Food to {mealType}</Title>
          
          <Searchbar
            placeholder="Search for food..."
            onChangeText={setSearchQuery}
            value={searchQuery}
            style={styles.searchbar}
          />

          <View style={styles.buttonRow}>
            <Button
              mode="outlined"
              onPress={() => setShowCustomForm(!showCustomForm)}
              style={styles.toggleButton}
              icon="plus"
            >
              {showCustomForm ? 'Search Foods' : 'Add Custom Food'}
            </Button>
          </View>

          {showCustomForm ? (
            <Card style={styles.customFormCard}>
              <Card.Content>
                <Title>Create Custom Food</Title>

                <PaperTextInput
                  label="Food Name"
                  value={customFood.name}
                  onChangeText={(text) => setCustomFood(prev => ({ ...prev, name: text }))}
                  mode="outlined"
                  style={styles.inputField}
                />

                <View style={styles.macroInputRow}>
                  <PaperTextInput
                    label="Calories"
                    value={customFood.calories}
                    onChangeText={(text) => setCustomFood(prev => ({ ...prev, calories: text }))}
                    keyboardType="numeric"
                    mode="outlined"
                    style={styles.macroInput}
                  />
                  <PaperTextInput
                    label="Protein (g)"
                    value={customFood.protein}
                    onChangeText={(text) => setCustomFood(prev => ({ ...prev, protein: text }))}
                    keyboardType="numeric"
                    mode="outlined"
                    style={styles.macroInput}
                  />
                </View>

                <View style={styles.macroInputRow}>
                  <PaperTextInput
                    label="Carbs (g)"
                    value={customFood.carbs}
                    onChangeText={(text) => setCustomFood(prev => ({ ...prev, carbs: text }))}
                    keyboardType="numeric"
                    mode="outlined"
                    style={styles.macroInput}
                  />
                  <PaperTextInput
                    label="Fat (g)"
                    value={customFood.fat}
                    onChangeText={(text) => setCustomFood(prev => ({ ...prev, fat: text }))}
                    keyboardType="numeric"
                    mode="outlined"
                    style={styles.macroInput}
                  />
                </View>

                <PaperTextInput
                  label="Serving Size (e.g., 100g, 1 cup)"
                  value={customFood.servingSize}
                  onChangeText={(text) => setCustomFood(prev => ({ ...prev, servingSize: text }))}
                  mode="outlined"
                  style={styles.inputField}
                />

                <View style={styles.buttonContainer}>
                  <Button
                    mode="outlined"
                    onPress={resetCustomForm}
                    style={styles.button}
                  >
                    Cancel
                  </Button>
                  <Button
                    mode="contained"
                    onPress={handleCreateCustomFood}
                    style={styles.button}
                    disabled={!customFood.name || !customFood.calories || !customFood.protein || !customFood.carbs || !customFood.fat || !customFood.servingSize}
                  >
                    Create Food
                  </Button>
                </View>
              </Card.Content>
            </Card>
          ) : selectedFood ? (
            <Card style={styles.selectedCard}>
              <Card.Content>
                <Title>{selectedFood.name}</Title>
                <Paragraph>
                  {selectedFood.calories} cal • {selectedFood.protein}g protein • {selectedFood.carbs}g carbs • {selectedFood.fat}g fat
                </Paragraph>
                <Paragraph style={styles.servingSize}>
                  Per {selectedFood.servingSize}
                </Paragraph>

                <View style={styles.quantityContainer}>
                  <Paragraph style={styles.quantityLabel}>Quantity:</Paragraph>
                  <PaperTextInput
                    mode="outlined"
                    value={quantity}
                    onChangeText={setQuantity}
                    keyboardType="numeric"
                    style={styles.quantityInput}
                    dense
                  />
                </View>

                <View style={styles.buttonContainer}>
                  <Button
                    mode="outlined"
                    onPress={() => setSelectedFood(null)}
                    style={styles.button}
                  >
                    Cancel
                  </Button>
                  <Button
                    mode="contained"
                    onPress={handleConfirm}
                    style={styles.button}
                    disabled={!quantity || parseFloat(quantity) <= 0}
                  >
                    Add to {mealType}
                  </Button>
                </View>
              </Card.Content>
            </Card>
          ) : (
            <>
              {filteredFoods.length === 0 && searchQuery.length > 0 ? (
                <Card style={styles.noResultsCard}>
                  <Card.Content>
                    <Paragraph style={styles.noResultsText}>
                      No foods found for "{searchQuery}". Try a different search or create a custom food item.
                    </Paragraph>
                  </Card.Content>
                </Card>
              ) : (
                <FlatList
                  data={filteredFoods}
                  renderItem={renderFoodItem}
                  keyExtractor={(item) => item.id}
                  style={styles.foodList}
                  showsVerticalScrollIndicator={false}
                />
              )}
            </>
          )}
        </View>
      </Modal>
    </Portal>
  );
};

const styles = StyleSheet.create({
  modal: {
    backgroundColor: 'white',
    margin: 20,
    borderRadius: 8,
    maxHeight: '80%',
  },
  container: {
    padding: 16,
  },
  title: {
    textAlign: 'center',
    marginBottom: 16,
    color: theme.colors.primary,
  },
  searchbar: {
    marginBottom: 16,
  },
  foodList: {
    maxHeight: 300,
  },
  foodCard: {
    marginVertical: 4,
  },
  foodItem: {
    paddingVertical: 8,
  },
  selectedFood: {
    backgroundColor: theme.colors.primary + '20',
  },
  selectedCard: {
    marginVertical: 16,
    backgroundColor: theme.colors.surface,
  },
  servingSize: {
    fontStyle: 'italic',
    color: theme.colors.placeholder,
  },
  quantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 16,
  },
  quantityLabel: {
    marginRight: 16,
    fontSize: 16,
  },
  quantityInput: {
    flex: 1,
    maxWidth: 100,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
  },
  button: {
    flex: 1,
    marginHorizontal: 4,
  },
  buttonRow: {
    marginBottom: 16,
  },
  toggleButton: {
    marginBottom: 8,
  },
  customFormCard: {
    marginVertical: 8,
  },
  inputField: {
    marginBottom: 12,
  },
  macroInputRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  macroInput: {
    flex: 1,
    marginHorizontal: 4,
  },
  noResultsCard: {
    marginVertical: 16,
  },
  noResultsText: {
    textAlign: 'center',
    color: theme.colors.placeholder,
  },
});

export default FoodSearchModal;
