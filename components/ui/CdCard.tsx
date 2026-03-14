import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface CdCardProps {
  title: string;
  artist: string;
  onPress: () => void;
  isBorrowed?: boolean;
  children: React.ReactNode;
}

export const CdCard: React.FC<CdCardProps> = ({ 
  title, 
  artist, 
  onPress, 
  isBorrowed = false,
  children 
}) => {
  return (
    <TouchableOpacity 
      style={[styles.card, isBorrowed && styles.borrowedCard]} 
      onPress={onPress}
    >
      <View style={styles.cardHeader}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.artist}>{artist}</Text>
      </View>
      <View style={styles.cardContent}>
        {children}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  borrowedCard: {
    backgroundColor: '#fff9e6',
    borderLeftWidth: 4,
    borderLeftColor: '#e74c3c',
  },
  cardHeader: {
    marginBottom: 10,
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2c3e50',
  },
  artist: {
    fontSize: 14,
    color: '#7f8c8d',
    marginTop: 2,
  },
  cardContent: {
    marginTop: 4,
  },
});