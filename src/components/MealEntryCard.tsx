import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Card, Title, Paragraph, IconButton } from 'react-native-paper';
import { MealEntry } from '../types';
import { theme } from '../styles/theme';

interface MealEntryCardProps {
  entry: MealEntry;
  onEdit: (entry: MealEntry) => void;
  onDelete: (entryId: string) => void;
}

const MealEntryCard: React.FC<MealEntryCardProps> = ({ entry, onEdit, onDelete }) => {

  const calculateMacros = () => {
    const multiplier = entry.quantity;
    return {
      calories: entry.foodItem.calories * multiplier,
      protein: entry.foodItem.protein * multiplier,
      carbs: entry.foodItem.carbs * multiplier,
      fat: entry.foodItem.fat * multiplier,
    };
  };

  const macros = calculateMacros();

  return (
    <Card style={styles.card}>
      <Card.Content>
        <View style={styles.header}>
          <View style={styles.titleContainer}>
            <Title style={styles.title}>{entry.foodItem.name}</Title>
          </View>
          <View style={styles.actions}>
            <IconButton
              icon="pencil"
              size={20}
              onPress={() => onEdit(entry)}
              iconColor={theme.colors.primary}
            />
            <IconButton
              icon="delete"
              size={20}
              onPress={() => onDelete(entry.id)}
              iconColor={theme.colors.error}
            />
          </View>
        </View>

        <Paragraph style={styles.quantity}>
          {entry.quantity}x {entry.foodItem.servingSize}
        </Paragraph>

        {entry.notes && (
          <Paragraph style={styles.notes}>{entry.notes}</Paragraph>
        )}

        <View style={styles.macrosContainer}>
          <View style={styles.macroItem}>
            <Paragraph style={styles.macroLabel}>Calories</Paragraph>
            <Paragraph style={styles.macroValue}>{macros.calories.toFixed(0)}</Paragraph>
          </View>
          <View style={styles.macroItem}>
            <Paragraph style={styles.macroLabel}>Protein</Paragraph>
            <Paragraph style={styles.macroValue}>{macros.protein.toFixed(1)}g</Paragraph>
          </View>
          <View style={styles.macroItem}>
            <Paragraph style={styles.macroLabel}>Carbs</Paragraph>
            <Paragraph style={styles.macroValue}>{macros.carbs.toFixed(1)}g</Paragraph>
          </View>
          <View style={styles.macroItem}>
            <Paragraph style={styles.macroLabel}>Fat</Paragraph>
            <Paragraph style={styles.macroValue}>{macros.fat.toFixed(1)}g</Paragraph>
          </View>
        </View>
      </Card.Content>
    </Card>
  );
};

const styles = StyleSheet.create({
  card: {
    margin: 8,
    elevation: 2,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  titleContainer: {
    flex: 1,
    marginRight: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  actions: {
    flexDirection: 'row',
  },
  quantity: {
    color: theme.colors.placeholder,
    marginBottom: 4,
  },
  notes: {
    fontStyle: 'italic',
    color: theme.colors.placeholder,
    marginBottom: 12,
  },
  macrosContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: theme.colors.background,
    padding: 12,
    borderRadius: 8,
  },
  macroItem: {
    alignItems: 'center',
  },
  macroLabel: {
    fontSize: 12,
    color: theme.colors.placeholder,
    marginBottom: 4,
  },
  macroValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: theme.colors.text,
  },
});

export default MealEntryCard;
