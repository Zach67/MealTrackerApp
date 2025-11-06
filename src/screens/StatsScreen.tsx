import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Dimensions } from 'react-native';
import {
  Card,
  Title,
  Paragraph,
  SegmentedButtons,
  Text,
} from 'react-native-paper';
import { LineChart, BarChart, PieChart } from 'react-native-chart-kit';
import { useDatabase } from '../context/DatabaseContext';
import { DailyMacros } from '../types';
import { theme } from '../styles/theme';

const screenWidth = Dimensions.get('window').width;

const StatsScreen: React.FC = () => {
  const { getDailyMacros, mealEntries } = useDatabase();
  const [selectedPeriod, setSelectedPeriod] = useState('week');
  const [dailyData, setDailyData] = useState<DailyMacros[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStatsData();
  }, [selectedPeriod, mealEntries]);

  const loadStatsData = async () => {
    setLoading(true);
    try {
      const days = selectedPeriod === 'week' ? 7 : selectedPeriod === 'month' ? 30 : 7;
      const data: DailyMacros[] = [];
      
      for (let i = 0; i < days; i++) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateString = date.toISOString().split('T')[0];
        const macros = await getDailyMacros(dateString);
        data.unshift(macros); // Add to beginning to maintain chronological order
      }
      
      setDailyData(data);
    } catch (error) {
      console.error('Error loading stats data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getChartData = () => {
    const labels = dailyData.map((_, index) => {
      const date = new Date();
      date.setDate(date.getDate() - (dailyData.length - 1 - index));
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    });

    return {
      labels,
      datasets: [
        {
      data: dailyData.map(d => d.totalCalories),
      color: (opacity = 1) => `rgba(46, 125, 50, ${opacity})`,
      strokeWidth: 2,
    },
    {
      data: dailyData.map(d => d.totalProtein),
      color: (opacity = 1) => `rgba(33, 150, 243, ${opacity})`,
      strokeWidth: 2,
    },
    {
      data: dailyData.map(d => d.totalCarbs),
      color: (opacity = 1) => `rgba(255, 152, 0, ${opacity})`,
      strokeWidth: 2,
    },
    {
      data: dailyData.map(d => d.totalFat),
      color: (opacity = 1) => `rgba(244, 67, 54, ${opacity})`,
      strokeWidth: 2,
    },
  ],
    };
  };

  const getAverageMacros = () => {
    if (dailyData.length === 0) return { calories: 0, protein: 0, carbs: 0, fat: 0 };
    
    const totals = dailyData.reduce(
      (acc, day) => ({
        calories: acc.calories + day.totalCalories,
        protein: acc.protein + day.totalProtein,
        carbs: acc.carbs + day.totalCarbs,
        fat: acc.fat + day.totalFat,
      }),
      { calories: 0, protein: 0, carbs: 0, fat: 0 }
    );

    return {
      calories: totals.calories / dailyData.length,
      protein: totals.protein / dailyData.length,
      carbs: totals.carbs / dailyData.length,
      fat: totals.fat / dailyData.length,
    };
  };

  const getMacroDistribution = () => {
    const averages = getAverageMacros();
    const total = averages.calories;
    
    if (total === 0) return { protein: 0, carbs: 0, fat: 0 };
    
    return {
      protein: (averages.protein * 4) / total * 100,
      carbs: (averages.carbs * 4) / total * 100,
      fat: (averages.fat * 9) / total * 100,
    };
  };

  const chartConfig = {
    backgroundColor: theme.colors.surface,
    backgroundGradientFrom: theme.colors.surface,
    backgroundGradientTo: theme.colors.surface,
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(46, 125, 50, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(33, 33, 33, ${opacity})`,
    style: {
      borderRadius: 16,
    },
    propsForDots: {
      r: '6',
      strokeWidth: '2',
      stroke: theme.colors.primary,
    },
  };

  const pieData = () => {
    const distribution = getMacroDistribution();
    return [
      {
        name: 'Protein',
        population: distribution.protein,
        color: theme.colors.info,
        legendFontColor: theme.colors.text,
        legendFontSize: 12,
      },
      {
        name: 'Carbs',
        population: distribution.carbs,
        color: theme.colors.warning,
        legendFontColor: theme.colors.text,
        legendFontSize: 12,
      },
      {
        name: 'Fat',
        population: distribution.fat,
        color: theme.colors.error,
        legendFontColor: theme.colors.text,
        legendFontSize: 12,
      },
    ];
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Loading stats...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Title style={styles.title}>Nutrition Statistics</Title>
        <SegmentedButtons
          value={selectedPeriod}
          onValueChange={setSelectedPeriod}
          buttons={[
            { value: 'week', label: 'Week' },
            { value: 'month', label: 'Month' },
          ]}
          style={styles.segmentedButtons}
        />
      </View>

      {/* Average Macros */}
      <Card style={styles.card}>
        <Card.Content>
          <Title style={styles.cardTitle}>Average Daily Macros</Title>
          <View style={styles.averageContainer}>
            {(() => {
              const averages = getAverageMacros();
              return (
                <>
                  <View style={styles.averageItem}>
                    <Text style={styles.averageValue}>{averages.calories.toFixed(0)}</Text>
                    <Text style={styles.averageLabel}>Calories</Text>
                  </View>
                  <View style={styles.averageItem}>
                    <Text style={styles.averageValue}>{averages.protein.toFixed(1)}g</Text>
                    <Text style={styles.averageLabel}>Protein</Text>
                  </View>
                  <View style={styles.averageItem}>
                    <Text style={styles.averageValue}>{averages.carbs.toFixed(1)}g</Text>
                    <Text style={styles.averageLabel}>Carbs</Text>
                  </View>
                  <View style={styles.averageItem}>
                    <Text style={styles.averageValue}>{averages.fat.toFixed(1)}g</Text>
                    <Text style={styles.averageLabel}>Fat</Text>
                  </View>
                </>
              );
            })()}
          </View>
        </Card.Content>
      </Card>

      {/* Macro Distribution */}
      <Card style={styles.card}>
        <Card.Content>
          <Title style={styles.cardTitle}>Macro Distribution</Title>
          <View style={styles.pieChartContainer}>
            <PieChart
              data={pieData()}
              width={screenWidth - 64}
              height={220}
              chartConfig={chartConfig}
              accessor="population"
              backgroundColor="transparent"
              paddingLeft="15"
              center={[10, 0]}
            />
          </View>
        </Card.Content>
      </Card>

      {/* Daily Trends */}
      <Card style={styles.card}>
        <Card.Content>
          <Title style={styles.cardTitle}>Daily Calorie Trends</Title>
          <LineChart
            data={getChartData()}
            width={screenWidth - 64}
            height={220}
            chartConfig={chartConfig}
            bezier
            style={styles.chart}
          />
        </Card.Content>
      </Card>

      {/* Macro Trends */}
      <Card style={styles.card}>
        <Card.Content>
          <Title style={styles.cardTitle}>Macro Trends</Title>
          <BarChart
            data={getChartData()}
            width={screenWidth - 64}
            height={220}
            chartConfig={chartConfig}
            style={styles.chart}
          />
        </Card.Content>
      </Card>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: theme.colors.primary,
  },
  segmentedButtons: {
    marginLeft: 16,
  },
  card: {
    margin: 16,
    marginTop: 0,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
    color: theme.colors.primary,
  },
  averageContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  averageItem: {
    alignItems: 'center',
  },
  averageValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.text,
  },
  averageLabel: {
    fontSize: 12,
    color: theme.colors.placeholder,
    marginTop: 4,
  },
  pieChartContainer: {
    alignItems: 'center',
  },
  chart: {
    marginVertical: 8,
    borderRadius: 16,
  },
});

export default StatsScreen;
