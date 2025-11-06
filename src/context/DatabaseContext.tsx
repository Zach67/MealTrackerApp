import React, { createContext, useContext, useEffect, useState } from 'react';
import SQLite from 'react-native-sqlite-storage';
import { FoodItem, MealEntry, DailyMacros } from '../types';

interface DatabaseContextType {
  foodItems: FoodItem[];
  mealEntries: MealEntry[];
  addFoodItem: (foodItem: Omit<FoodItem, 'id'>) => Promise<void>;
  addMealEntry: (mealEntry: Omit<MealEntry, 'id' | 'foodItem'>) => Promise<void>;
  updateMealEntry: (id: string, updates: Partial<MealEntry>) => Promise<void>;
  deleteMealEntry: (id: string) => Promise<void>;
  getDailyMacros: (date: string) => Promise<DailyMacros>;
  searchFoodItems: (query: string) => FoodItem[];
}

const DatabaseContext = createContext<DatabaseContextType | undefined>(undefined);

export const useDatabase = () => {
  const context = useContext(DatabaseContext);
  if (!context) {
    throw new Error('useDatabase must be used within a DatabaseProvider');
  }
  return context;
};

export const DatabaseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [db, setDb] = useState<SQLite.SQLiteDatabase | null>(null);
  const [foodItems, setFoodItems] = useState<FoodItem[]>([]);
  const [mealEntries, setMealEntries] = useState<MealEntry[]>([]);

  useEffect(() => {
    initializeDatabase();
    return () => {
      if (db) {
        db.close();
      }
    };
  }, []);

  const initializeDatabase = async () => {
    try {
      const database = await SQLite.openDatabase({
        name: 'MealTracker.db',
        location: 'default',
      });

      // Create tables
      await database.executeSql(`
        CREATE TABLE IF NOT EXISTS food_items (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          calories REAL NOT NULL,
          protein REAL NOT NULL,
          carbs REAL NOT NULL,
          fat REAL NOT NULL,
          fiber REAL,
          sugar REAL,
          serving_size TEXT NOT NULL,
          brand TEXT
        );
      `);

      await database.executeSql(`
        CREATE TABLE IF NOT EXISTS meal_entries (
          id TEXT PRIMARY KEY,
          food_item_id TEXT NOT NULL,
          quantity REAL NOT NULL,
          meal_type TEXT NOT NULL,
          date TEXT NOT NULL,
          notes TEXT,
          FOREIGN KEY (food_item_id) REFERENCES food_items (id)
        );
      `);

      // Insert sample food items
      await insertSampleData(database);

      setDb(database);
      loadData(database);
    } catch (error) {
      console.error('Database initialization error:', error);
    }
  };

  const insertSampleData = async (database: SQLite.SQLiteDatabase) => {
    const sampleFoods = [
      {
        id: '1',
        name: 'Chicken Breast',
        calories: 165,
        protein: 31,
        carbs: 0,
        fat: 3.6,
        fiber: 0,
        sugar: 0,
        servingSize: '100g',
        brand: 'Generic'
      },
      {
        id: '2',
        name: 'Brown Rice',
        calories: 111,
        protein: 2.6,
        carbs: 23,
        fat: 0.9,
        fiber: 1.8,
        sugar: 0.4,
        servingSize: '100g',
        brand: 'Generic'
      },
      {
        id: '3',
        name: 'Broccoli',
        calories: 34,
        protein: 2.8,
        carbs: 7,
        fat: 0.4,
        fiber: 2.6,
        sugar: 1.5,
        servingSize: '100g',
        brand: 'Generic'
      },
      {
        id: '4',
        name: 'Banana',
        calories: 89,
        protein: 1.1,
        carbs: 23,
        fat: 0.3,
        fiber: 2.6,
        sugar: 12,
        servingSize: '1 medium',
        brand: 'Generic'
      },
      {
        id: '5',
        name: 'Greek Yogurt',
        calories: 59,
        protein: 10,
        carbs: 3.6,
        fat: 0.4,
        fiber: 0,
        sugar: 3.6,
        servingSize: '100g',
        brand: 'Generic'
      }
    ];

    for (const food of sampleFoods) {
      await database.executeSql(
        'INSERT OR IGNORE INTO food_items (id, name, calories, protein, carbs, fat, fiber, sugar, serving_size, brand) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [food.id, food.name, food.calories, food.protein, food.carbs, food.fat, food.fiber, food.sugar, food.servingSize, food.brand]
      );
    }
  };

  const loadData = async (database: SQLite.SQLiteDatabase) => {
    try {
      // Load food items
      const [foodResults] = await database.executeSql('SELECT * FROM food_items');
      const foods: FoodItem[] = [];
      for (let i = 0; i < foodResults.rows.length; i++) {
        foods.push(foodResults.rows.item(i));
      }
      setFoodItems(foods);

      // Load meal entries
      const [mealResults] = await database.executeSql(`
        SELECT me.*, fi.* 
        FROM meal_entries me 
        JOIN food_items fi ON me.food_item_id = fi.id
        ORDER BY me.date DESC, me.meal_type
      `);
      const meals: MealEntry[] = [];
      for (let i = 0; i < mealResults.rows.length; i++) {
        const row = mealResults.rows.item(i);
        meals.push({
          id: row.id,
          foodItemId: row.food_item_id,
          foodItem: {
            id: row.food_item_id,
            name: row.name,
            calories: row.calories,
            protein: row.protein,
            carbs: row.carbs,
            fat: row.fat,
            fiber: row.fiber,
            sugar: row.sugar,
            servingSize: row.serving_size,
            brand: row.brand,
          },
          quantity: row.quantity,
          mealType: row.meal_type,
          date: row.date,
          notes: row.notes,
        });
      }
      setMealEntries(meals);
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  const addFoodItem = async (foodItem: Omit<FoodItem, 'id'>) => {
    if (!db) return;
    
    const id = Date.now().toString();
    try {
      await db.executeSql(
        'INSERT INTO food_items (id, name, calories, protein, carbs, fat, fiber, sugar, serving_size, brand) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [id, foodItem.name, foodItem.calories, foodItem.protein, foodItem.carbs, foodItem.fat, foodItem.fiber, foodItem.sugar, foodItem.servingSize, foodItem.brand]
      );
      loadData(db);
    } catch (error) {
      console.error('Error adding food item:', error);
    }
  };

  const addMealEntry = async (mealEntry: Omit<MealEntry, 'id' | 'foodItem'>) => {
    if (!db) return;
    
    const id = Date.now().toString();
    try {
      await db.executeSql(
        'INSERT INTO meal_entries (id, food_item_id, quantity, meal_type, date, notes) VALUES (?, ?, ?, ?, ?, ?)',
        [id, mealEntry.foodItemId, mealEntry.quantity, mealEntry.mealType, mealEntry.date, mealEntry.notes]
      );
      loadData(db);
    } catch (error) {
      console.error('Error adding meal entry:', error);
    }
  };

  const updateMealEntry = async (id: string, updates: Partial<MealEntry>) => {
    if (!db) return;
    
    try {
      const fields = [];
      const values = [];
      
      if (updates.quantity !== undefined) {
        fields.push('quantity = ?');
        values.push(updates.quantity);
      }
      if (updates.mealType) {
        fields.push('meal_type = ?');
        values.push(updates.mealType);
      }
      if (updates.notes !== undefined) {
        fields.push('notes = ?');
        values.push(updates.notes);
      }
      
      if (fields.length > 0) {
        values.push(id);
        await db.executeSql(
          `UPDATE meal_entries SET ${fields.join(', ')} WHERE id = ?`,
          values
        );
        loadData(db);
      }
    } catch (error) {
      console.error('Error updating meal entry:', error);
    }
  };

  const deleteMealEntry = async (id: string) => {
    if (!db) return;
    
    try {
      await db.executeSql('DELETE FROM meal_entries WHERE id = ?', [id]);
      loadData(db);
    } catch (error) {
      console.error('Error deleting meal entry:', error);
    }
  };

  const getDailyMacros = async (date: string): Promise<DailyMacros> => {
    if (!db) {
      return {
        date,
        totalCalories: 0,
        totalProtein: 0,
        totalCarbs: 0,
        totalFat: 0,
        mealBreakdown: {
          breakfast: { calories: 0, protein: 0, carbs: 0, fat: 0, foodItems: [] },
          lunch: { calories: 0, protein: 0, carbs: 0, fat: 0, foodItems: [] },
          dinner: { calories: 0, protein: 0, carbs: 0, fat: 0, foodItems: [] },
          snack: { calories: 0, protein: 0, carbs: 0, fat: 0, foodItems: [] },
        },
      };
    }

    try {
      const [results] = await db.executeSql(`
        SELECT me.*, fi.* 
        FROM meal_entries me 
        JOIN food_items fi ON me.food_item_id = fi.id
        WHERE me.date = ?
        ORDER BY me.meal_type
      `, [date]);

      const dailyEntries: MealEntry[] = [];
      for (let i = 0; i < results.rows.length; i++) {
        const row = results.rows.item(i);
        dailyEntries.push({
          id: row.id,
          foodItemId: row.food_item_id,
          foodItem: {
            id: row.food_item_id,
            name: row.name,
            calories: row.calories,
            protein: row.protein,
            carbs: row.carbs,
            fat: row.fat,
            fiber: row.fiber,
            sugar: row.sugar,
            servingSize: row.serving_size,
            brand: row.brand,
          },
          quantity: row.quantity,
          mealType: row.meal_type,
          date: row.date,
          notes: row.notes,
        });
      }

      // Calculate macros by meal type
      const mealBreakdown = {
        breakfast: { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0, sugar: 0, foodItems: [] as MealEntry[] },
        lunch: { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0, sugar: 0, foodItems: [] as MealEntry[] },
        dinner: { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0, sugar: 0, foodItems: [] as MealEntry[] },
        snack: { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0, sugar: 0, foodItems: [] as MealEntry[] },
      };

      dailyEntries.forEach(entry => {
        const multiplier = entry.quantity;
        const meal = mealBreakdown[entry.mealType];
        
        meal.calories += entry.foodItem.calories * multiplier;
        meal.protein += entry.foodItem.protein * multiplier;
        meal.carbs += entry.foodItem.carbs * multiplier;
        meal.fat += entry.foodItem.fat * multiplier;
        if (entry.foodItem.fiber) meal.fiber! += entry.foodItem.fiber * multiplier;
        if (entry.foodItem.sugar) meal.sugar! += entry.foodItem.sugar * multiplier;
        meal.foodItems.push(entry);
      });

      // Calculate totals
      const totalCalories = Object.values(mealBreakdown).reduce((sum, meal) => sum + meal.calories, 0);
      const totalProtein = Object.values(mealBreakdown).reduce((sum, meal) => sum + meal.protein, 0);
      const totalCarbs = Object.values(mealBreakdown).reduce((sum, meal) => sum + meal.carbs, 0);
      const totalFat = Object.values(mealBreakdown).reduce((sum, meal) => sum + meal.fat, 0);
      const totalFiber = Object.values(mealBreakdown).reduce((sum, meal) => sum + (meal.fiber || 0), 0);
      const totalSugar = Object.values(mealBreakdown).reduce((sum, meal) => sum + (meal.sugar || 0), 0);

      return {
        date,
        totalCalories,
        totalProtein,
        totalCarbs,
        totalFat,
        totalFiber,
        totalSugar,
        mealBreakdown,
      };
    } catch (error) {
      console.error('Error getting daily macros:', error);
      return {
        date,
        totalCalories: 0,
        totalProtein: 0,
        totalCarbs: 0,
        totalFat: 0,
        mealBreakdown: {
          breakfast: { calories: 0, protein: 0, carbs: 0, fat: 0, foodItems: [] },
          lunch: { calories: 0, protein: 0, carbs: 0, fat: 0, foodItems: [] },
          dinner: { calories: 0, protein: 0, carbs: 0, fat: 0, foodItems: [] },
          snack: { calories: 0, protein: 0, carbs: 0, fat: 0, foodItems: [] },
        },
      };
    }
  };

  const searchFoodItems = (query: string): FoodItem[] => {
    if (!query.trim()) return foodItems;
    return foodItems.filter(item =>
      item.name.toLowerCase().includes(query.toLowerCase()) ||
      (item.brand && item.brand.toLowerCase().includes(query.toLowerCase()))
    );
  };

  const value: DatabaseContextType = {
    foodItems,
    mealEntries,
    addFoodItem,
    addMealEntry,
    updateMealEntry,
    deleteMealEntry,
    getDailyMacros,
    searchFoodItems,
  };

  return (
    <DatabaseContext.Provider value={value}>
      {children}
    </DatabaseContext.Provider>
  );
};
