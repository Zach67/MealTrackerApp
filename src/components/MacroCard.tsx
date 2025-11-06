import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Card, Title, Paragraph } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { theme } from '../styles/theme';

interface MacroCardProps {
  title: string;
  value: number;
  unit: string;
  color?: string;
  icon?: string;
}

const MacroCard: React.FC<MacroCardProps> = ({ 
  title, 
  value, 
  unit, 
  color = theme.colors.primary,
  icon 
}) => {
  return (
    <Card style={[styles.card, { borderLeftColor: color }]}>
      <Card.Content style={styles.content}>
        <View style={styles.header}>
          <Title style={[styles.title, { color }]}>{title}</Title>
          {icon && (
            <Icon name={icon} size={20} color={color} />
          )}
        </View>
        <Paragraph style={styles.value}>
          {value.toFixed(1)} {unit}
        </Paragraph>
      </Card.Content>
    </Card>
  );
};

const styles = StyleSheet.create({
  card: {
    margin: 4,
    borderLeftWidth: 4,
    elevation: 2,
    flex: 1,
    minWidth: '45%',
    maxWidth: '48%',
  },
  content: {
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
  },
  value: {
    fontSize: 24,
    fontWeight: 'bold',
    color: theme.colors.text,
  },
});

export default MacroCard;
