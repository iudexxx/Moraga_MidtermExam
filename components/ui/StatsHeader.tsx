import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

interface StatsHeaderProps {
  totalIncome: number;
  totalBorrowed: number;
}

export const StatsHeader: React.FC<StatsHeaderProps> = ({ totalIncome, totalBorrowed }) => {
  return (
    <View style={styles.header}>
      <Text style={styles.headerTitle}>CD Library Manager</Text>
      <View style={styles.statsContainer}>
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>Total Income</Text>
          <Text style={styles.statValue}>₱{totalIncome}</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>Total Borrowed</Text>
          <Text style={styles.statValue}>{totalBorrowed}</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    backgroundColor: '#2c3e50',
    padding: 20,
    paddingTop: 60,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 15,
    textAlign: 'center',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statBox: {
    backgroundColor: '#34495e',
    padding: 15,
    borderRadius: 10,
    minWidth: 120,
    alignItems: 'center',
  },
  statLabel: {
    color: '#bdc3c7',
    fontSize: 12,
    marginBottom: 5,
  },
  statValue: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
  },
});