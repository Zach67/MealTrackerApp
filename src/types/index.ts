export interface FoodItem {
  id: string;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber?: number;
  sugar?: number;
  servingSize: string;
  brand?: string;
}

export interface MealEntry {
  id: string;
  foodItemId: string;
  foodItem: FoodItem;
  quantity: number;
  mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  date: string;
  notes?: string;
}

export interface DailyMacros {
  date: string;
  totalCalories: number;
  totalProtein: number;
  totalCarbs: number;
  totalFat: number;
  totalFiber?: number;
  totalSugar?: number;
  mealBreakdown: {
    breakfast: MacroBreakdown;
    lunch: MacroBreakdown;
    dinner: MacroBreakdown;
    snack: MacroBreakdown;
  };
}

export interface MacroBreakdown {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber?: number;
  sugar?: number;
  foodItems: MealEntry[];
}

export interface MealType {
  id: string;
  name: string;
  icon: string;
}
