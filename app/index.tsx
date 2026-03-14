import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useState } from 'react';
import {
    Alert,
    FlatList,
    Modal,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

// Types
interface CD {
  id: string;
  title: string;
  artist: string;
  availableCopies: number;
}

interface BorrowedCD {
  id: string;
  cdId: string;
  cdTitle: string;
  cdArtist: string;
  borrowerName: string;
  borrowDate: string;
  dueDate: string;
}

const PENALTY_PER_DAY = 2;
const LOAN_DURATION_DAYS = 7;
const STORAGE_KEYS = {
  CD_INVENTORY: '@cd_inventory',
  BORROWED_RECORDS: '@borrowed_records',
  TOTAL_INCOME: '@total_income',
};

export default function HomeScreen() {
  const [cdInventory, setCdInventory] = useState<CD[]>([]);
  const [borrowedRecords, setBorrowedRecords] = useState<BorrowedCD[]>([]);
  const [totalIncome, setTotalIncome] = useState(0);
  const [modalVisible, setModalVisible] = useState(false);
  const [returnModalVisible, setReturnModalVisible] = useState(false);
  const [selectedCD, setSelectedCD] = useState<CD | null>(null);
  const [selectedBorrowedCD, setSelectedBorrowedCD] = useState<BorrowedCD | null>(null);
  const [borrowerName, setBorrowerName] = useState('');

  // Load data on startup
  useEffect(() => {
    loadData();
  }, []);

  // Save data whenever it changes
  useEffect(() => {
    saveData();
  }, [cdInventory, borrowedRecords, totalIncome]);

  const loadData = async () => {
    try {
      const savedInventory = await AsyncStorage.getItem(STORAGE_KEYS.CD_INVENTORY);
      const savedBorrowed = await AsyncStorage.getItem(STORAGE_KEYS.BORROWED_RECORDS);
      const savedIncome = await AsyncStorage.getItem(STORAGE_KEYS.TOTAL_INCOME);

      if (savedInventory) {
        setCdInventory(JSON.parse(savedInventory));
      } else {
        initializeInventory();
      }

      if (savedBorrowed) {
        setBorrowedRecords(JSON.parse(savedBorrowed));
      }

      if (savedIncome) {
        setTotalIncome(parseFloat(savedIncome));
      }
    } catch (error) {
      console.error('Error loading data:', error);
      initializeInventory();
    }
  };

  const saveData = async () => {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.CD_INVENTORY, JSON.stringify(cdInventory));
      await AsyncStorage.setItem(STORAGE_KEYS.BORROWED_RECORDS, JSON.stringify(borrowedRecords));
      await AsyncStorage.setItem(STORAGE_KEYS.TOTAL_INCOME, totalIncome.toString());
    } catch (error) {
      console.error('Error saving data:', error);
    }
  };

  const initializeInventory = () => {
    const initialCDs: CD[] = [
      { id: '1', title: 'Thriller', artist: 'Michael Jackson', availableCopies: 5 },
      { id: '2', title: 'Back in Black', artist: 'AC/DC', availableCopies: 3 },
      { id: '3', title: 'The Dark Side of the Moon', artist: 'Pink Floyd', availableCopies: 4 },
      { id: '4', title: 'Abbey Road', artist: 'The Beatles', availableCopies: 6 },
      { id: '5', title: 'Rumours', artist: 'Fleetwood Mac', availableCopies: 2 },
    ];
    setCdInventory(initialCDs);
  };

  const calculatePenalty = (dueDate: string): number => {
    const today = new Date();
    const due = new Date(dueDate);
    if (today > due) {
      const daysOverdue = Math.ceil((today.getTime() - due.getTime()) / (1000 * 60 * 60 * 24));
      return daysOverdue * PENALTY_PER_DAY;
    }
    return 0;
  };

  const handleBorrow = () => {
    if (!borrowerName.trim()) {
      Alert.alert('Error', 'Please enter borrower name');
      return;
    }

    if (!selectedCD || selectedCD.availableCopies <= 0) {
      Alert.alert('Error', 'CD not available');
      return;
    }

    const borrowDate = new Date();
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + LOAN_DURATION_DAYS);

    const newBorrowedRecord: BorrowedCD = {
      id: Date.now().toString(),
      cdId: selectedCD.id,
      cdTitle: selectedCD.title,
      cdArtist: selectedCD.artist,
      borrowerName: borrowerName,
      borrowDate: borrowDate.toISOString(),
      dueDate: dueDate.toISOString(),
    };

    // Update inventory
    const updatedInventory = cdInventory.map(cd =>
      cd.id === selectedCD.id
        ? { ...cd, availableCopies: cd.availableCopies - 1 }
        : cd
    );

    setCdInventory(updatedInventory);
    setBorrowedRecords([...borrowedRecords, newBorrowedRecord]);
    setModalVisible(false);
    setBorrowerName('');
    setSelectedCD(null);

    Alert.alert('Success', 'CD borrowed successfully!');
  };

  const handleReturn = () => {
    if (!selectedBorrowedCD) return;

    const penalty = calculatePenalty(selectedBorrowedCD.dueDate);

    // Update inventory
    const updatedInventory = cdInventory.map(cd =>
      cd.id === selectedBorrowedCD.cdId
        ? { ...cd, availableCopies: cd.availableCopies + 1 }
        : cd
    );

    // Remove from borrowed records
    const updatedBorrowed = borrowedRecords.filter(
      record => record.id !== selectedBorrowedCD.id
    );

    setCdInventory(updatedInventory);
    setBorrowedRecords(updatedBorrowed);
    setTotalIncome(totalIncome + penalty);
    setReturnModalVisible(false);
    setSelectedBorrowedCD(null);

    Alert.alert(
      'Success',
      `CD returned successfully!${penalty > 0 ? ` Penalty: ₱${penalty}` : ''}`
    );
  };

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString();
  };

  const renderAvailableCD = ({ item }: { item: CD }) => (
    <TouchableOpacity
      style={styles.cdCard}
      onPress={() => {
        setSelectedCD(item);
        setModalVisible(true);
      }}
    >
      <View style={styles.cdInfo}>
        <Text style={styles.cdTitle}>{item.title}</Text>
        <Text style={styles.cdArtist}>Artist: {item.artist}</Text>
        <View style={styles.availableContainer}>
          <Text style={styles.availableLabel}>Available Copies:</Text>
          <Text style={[
            styles.availableCount,
            item.availableCopies === 0 && styles.noCopies
          ]}>
            {item.availableCopies}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  const renderBorrowedCD = ({ item }: { item: BorrowedCD }) => {
    const currentPenalty = calculatePenalty(item.dueDate);
    
    return (
      <TouchableOpacity
        style={[styles.cdCard, styles.borrowedCard]}
        onPress={() => {
          setSelectedBorrowedCD(item);
          setReturnModalVisible(true);
        }}
      >
        <View style={styles.cdInfo}>
          <Text style={styles.cdTitle}>{item.cdTitle}</Text>
          <Text style={styles.cdArtist}>Artist: {item.cdArtist}</Text>
          <View style={styles.borrowedDetails}>
            <Text style={styles.detailText}>Borrower: {item.borrowerName}</Text>
            <Text style={styles.detailText}>Borrowed: {formatDate(item.borrowDate)}</Text>
            <Text style={styles.detailText}>Due: {formatDate(item.dueDate)}</Text>
            <View style={styles.penaltyContainer}>
              <Text style={styles.penaltyLabel}>Penalty:</Text>
              <Text style={[
                styles.penaltyAmount,
                currentPenalty > 0 && styles.overduePenalty
              ]}>
                ₱{currentPenalty}
              </Text>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header with Stats */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>CD Library Manager</Text>
        <View style={styles.statsContainer}>
          <View style={styles.statBox}>
            <Text style={styles.statLabel}>Total Income</Text>
            <Text style={styles.statValue}>₱{totalIncome}</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statLabel}>Currently Borrowed</Text>
            <Text style={styles.statValue}>{borrowedRecords.length}</Text>
          </View>
        </View>
      </View>

      <ScrollView style={styles.content}>
        {/* Available CDs Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Available CDs</Text>
          {cdInventory.length > 0 ? (
            <FlatList
              data={cdInventory}
              renderItem={renderAvailableCD}
              keyExtractor={item => item.id}
              scrollEnabled={false}
            />
          ) : (
            <Text style={styles.emptyText}>No CDs available</Text>
          )}
        </View>

        {/* Borrowed CDs Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Borrowed CDs</Text>
          {borrowedRecords.length > 0 ? (
            <FlatList
              data={borrowedRecords}
              renderItem={renderBorrowedCD}
              keyExtractor={item => item.id}
              scrollEnabled={false}
            />
          ) : (
            <Text style={styles.emptyText}>No CDs borrowed</Text>
          )}
        </View>
      </ScrollView>

      {/* Borrow Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Borrow CD</Text>
            {selectedCD && (
              <>
                <Text style={styles.modalCDTitle}>{selectedCD.title}</Text>
                <Text style={styles.modalCDArtist}>by {selectedCD.artist}</Text>
                <Text style={styles.modalAvailable}>
                  Available: {selectedCD.availableCopies}
                </Text>
                
                <TextInput
                  style={styles.input}
                  placeholder="Enter borrower name"
                  value={borrowerName}
                  onChangeText={setBorrowerName}
                />

                <Text style={styles.infoText}>
                  Due date: {new Date(Date.now() + LOAN_DURATION_DAYS * 24 * 60 * 60 * 1000).toLocaleDateString()}
                </Text>

                <View style={styles.modalButtons}>
                  <TouchableOpacity
                    style={[styles.modalButton, styles.cancelButton]}
                    onPress={() => {
                      setModalVisible(false);
                      setBorrowerName('');
                      setSelectedCD(null);
                    }}
                  >
                    <Text style={styles.buttonText}>Cancel</Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity
                    style={[styles.modalButton, styles.confirmButton]}
                    onPress={handleBorrow}
                  >
                    <Text style={styles.buttonText}>Borrow</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>

      {/* Return Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={returnModalVisible}
        onRequestClose={() => setReturnModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Return CD</Text>
            {selectedBorrowedCD && (
              <>
                <Text style={styles.modalCDTitle}>{selectedBorrowedCD.cdTitle}</Text>
                <Text style={styles.modalCDArtist}>by {selectedBorrowedCD.cdArtist}</Text>
                
                <View style={styles.returnDetails}>
                  <Text style={styles.returnText}>
                    Borrower: {selectedBorrowedCD.borrowerName}
                  </Text>
                  <Text style={styles.returnText}>
                    Due Date: {formatDate(selectedBorrowedCD.dueDate)}
                  </Text>
                  <Text style={styles.returnText}>
                    Penalty: ₱{calculatePenalty(selectedBorrowedCD.dueDate)}
                  </Text>
                </View>

                <View style={styles.modalButtons}>
                  <TouchableOpacity
                    style={[styles.modalButton, styles.cancelButton]}
                    onPress={() => {
                      setReturnModalVisible(false);
                      setSelectedBorrowedCD(null);
                    }}
                  >
                    <Text style={styles.buttonText}>Cancel</Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity
                    style={[styles.modalButton, styles.confirmButton]}
                    onPress={handleReturn}
                  >
                    <Text style={styles.buttonText}>Return</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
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
  content: {
    flex: 1,
    padding: 15,
  },
  section: {
    marginBottom: 25,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 10,
  },
  cdCard: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 15,
    marginBottom: 10,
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
  cdInfo: {
    flex: 1,
  },
  cdTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2c3e50',
  },
  cdArtist: {
    fontSize: 14,
    color: '#7f8c8d',
    marginTop: 2,
  },
  availableContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  availableLabel: {
    fontSize: 14,
    color: '#34495e',
  },
  availableCount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#27ae60',
    marginLeft: 5,
  },
  noCopies: {
    color: '#e74c3c',
  },
  borrowedDetails: {
    marginTop: 8,
  },
  detailText: {
    fontSize: 13,
    color: '#34495e',
    marginTop: 2,
  },
  penaltyContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 5,
    paddingTop: 5,
    borderTopWidth: 1,
    borderTopColor: '#ecf0f1',
  },
  penaltyLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#34495e',
  },
  penaltyAmount: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#27ae60',
    marginLeft: 5,
  },
  overduePenalty: {
    color: '#e74c3c',
  },
  emptyText: {
    textAlign: 'center',
    color: '#95a5a6',
    fontSize: 16,
    padding: 20,
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 25,
    width: '90%',
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 15,
    textAlign: 'center',
  },
  modalCDTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#34495e',
    textAlign: 'center',
  },
  modalCDArtist: {
    fontSize: 14,
    color: '#7f8c8d',
    textAlign: 'center',
    marginBottom: 10,
  },
  modalAvailable: {
    fontSize: 16,
    color: '#27ae60',
    textAlign: 'center',
    marginBottom: 15,
  },
  input: {
    borderWidth: 1,
    borderColor: '#bdc3c7',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 15,
  },
  infoText: {
    fontSize: 14,
    color: '#34495e',
    textAlign: 'center',
    marginBottom: 20,
    fontStyle: 'italic',
  },
  returnDetails: {
    backgroundColor: '#f8f9fa',
    padding: 15,
    borderRadius: 8,
    marginVertical: 15,
  },
  returnText: {
    fontSize: 14,
    color: '#34495e',
    marginBottom: 5,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 20,
  },
  modalButton: {
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 8,
    minWidth: 120,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#95a5a6',
  },
  confirmButton: {
    backgroundColor: '#3498db',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});