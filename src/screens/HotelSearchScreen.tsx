import React, {useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import DateTimePicker from '@react-native-community/datetimepicker';
import Modal from 'react-native-modal';
import Icon from 'react-native-vector-icons/MaterialIcons';
import {HotelSearchParams} from '../types';
import {HotelService} from '../services/api';

const HotelSearchScreen = () => {
  const navigation = useNavigation();
  const [searchParams, setSearchParams] = useState<HotelSearchParams>({
    location: '',
    checkIn: new Date(),
    checkOut: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
    guests: {
      adults: 2,
      children: 0,
      rooms: 1,
    },
  });

  const [showDatePicker, setShowDatePicker] = useState(false);
  const [datePickerType, setDatePickerType] = useState<'checkIn' | 'checkOut'>('checkIn');
  const [showGuestModal, setShowGuestModal] = useState(false);
  const [isSearching, setIsSearching] = useState(false);

  const handleSearch = async () => {
    if (!searchParams.location.trim()) {
      Alert.alert('Error', 'Please enter a destination');
      return;
    }

    setIsSearching(true);
    try {
      const hotels = await HotelService.searchHotels(searchParams);
      (navigation as any).navigate('HotelResults', {searchParams});
    } catch (error) {
      Alert.alert('Error', 'Failed to search hotels. Please try again.');
    } finally {
      setIsSearching(false);
    }
  };

  const updateGuests = (type: 'adults' | 'children' | 'rooms', delta: number) => {
    setSearchParams(prev => ({
      ...prev,
      guests: {
        ...prev.guests,
        [type]: Math.max(type === 'rooms' ? 1 : 0, prev.guests[type] + delta),
      },
    }));
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Search Hotels</Text>
      </View>

      <View style={styles.form}>
        {/* Location Input */}
        <View style={styles.inputContainer}>
          <Text style={styles.inputLabel}>Destination</Text>
          <TextInput
            style={styles.textInput}
            value={searchParams.location}
            onChangeText={text =>
              setSearchParams(prev => ({...prev, location: text}))
            }
            placeholder="Enter city or hotel name"
            placeholderTextColor="#999"
          />
        </View>

        {/* Date Selection */}
        <View style={styles.dateContainer}>
          <TouchableOpacity
            style={styles.dateInput}
            onPress={() => {
              setDatePickerType('checkIn');
              setShowDatePicker(true);
            }}>
            <Text style={styles.inputLabel}>Check In</Text>
            <Text style={styles.dateText}>
              {searchParams.checkIn.toLocaleDateString()}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.dateInput}
            onPress={() => {
              setDatePickerType('checkOut');
              setShowDatePicker(true);
            }}>
            <Text style={styles.inputLabel}>Check Out</Text>
            <Text style={styles.dateText}>
              {searchParams.checkOut.toLocaleDateString()}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Guests Selection */}
        <TouchableOpacity
          style={styles.guestInput}
          onPress={() => setShowGuestModal(true)}>
          <Text style={styles.inputLabel}>Guests & Rooms</Text>
          <Text style={styles.guestText}>
            {searchParams.guests.adults + searchParams.guests.children} Guests,{' '}
            {searchParams.guests.rooms} Room(s)
          </Text>
        </TouchableOpacity>

        {/* Search Button */}
        <TouchableOpacity
          style={[styles.searchButton, isSearching && styles.searchButtonDisabled]}
          onPress={handleSearch}
          disabled={isSearching}>
          <Text style={styles.searchButtonText}>
            {isSearching ? 'Searching...' : 'Search Hotels'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Date Picker */}
      {showDatePicker && (
        <DateTimePicker
          value={
            datePickerType === 'checkIn'
              ? searchParams.checkIn
              : searchParams.checkOut
          }
          mode="date"
          display="default"
          minimumDate={new Date()}
          onChange={(event, selectedDate) => {
            setShowDatePicker(false);
            if (selectedDate) {
              if (datePickerType === 'checkIn') {
                setSearchParams(prev => ({...prev, checkIn: selectedDate}));
              } else {
                setSearchParams(prev => ({...prev, checkOut: selectedDate}));
              }
            }
          }}
        />
      )}

      {/* Guest Modal */}
      <Modal isVisible={showGuestModal}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>Guests & Rooms</Text>

          <View style={styles.guestRow}>
            <Text style={styles.guestLabel}>Adults</Text>
            <View style={styles.guestControls}>
              <TouchableOpacity
                style={styles.guestButton}
                onPress={() => updateGuests('adults', -1)}>
                <Text style={styles.guestButtonText}>-</Text>
              </TouchableOpacity>
              <Text style={styles.guestCount}>{searchParams.guests.adults}</Text>
              <TouchableOpacity
                style={styles.guestButton}
                onPress={() => updateGuests('adults', 1)}>
                <Text style={styles.guestButtonText}>+</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.guestRow}>
            <Text style={styles.guestLabel}>Children</Text>
            <View style={styles.guestControls}>
              <TouchableOpacity
                style={styles.guestButton}
                onPress={() => updateGuests('children', -1)}>
                <Text style={styles.guestButtonText}>-</Text>
              </TouchableOpacity>
              <Text style={styles.guestCount}>{searchParams.guests.children}</Text>
              <TouchableOpacity
                style={styles.guestButton}
                onPress={() => updateGuests('children', 1)}>
                <Text style={styles.guestButtonText}>+</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.guestRow}>
            <Text style={styles.guestLabel}>Rooms</Text>
            <View style={styles.guestControls}>
              <TouchableOpacity
                style={styles.guestButton}
                onPress={() => updateGuests('rooms', -1)}>
                <Text style={styles.guestButtonText}>-</Text>
              </TouchableOpacity>
              <Text style={styles.guestCount}>{searchParams.guests.rooms}</Text>
              <TouchableOpacity
                style={styles.guestButton}
                onPress={() => updateGuests('rooms', 1)}>
                <Text style={styles.guestButtonText}>+</Text>
              </TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity
            style={styles.modalButton}
            onPress={() => setShowGuestModal(false)}>
            <Text style={styles.modalButtonText}>Done</Text>
          </TouchableOpacity>
        </View>
      </Modal>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    padding: 20,
    paddingTop: 60,
    backgroundColor: '#FF5722',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
  },
  form: {
    padding: 20,
  },
  inputContainer: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 8,
  },
  textInput: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    fontSize: 16,
    color: '#333',
  },
  dateContainer: {
    flexDirection: 'row',
    marginBottom: 20,
    gap: 10,
  },
  dateInput: {
    flex: 1,
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  dateText: {
    fontSize: 16,
    color: '#333',
  },
  guestInput: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    marginBottom: 30,
  },
  guestText: {
    fontSize: 16,
    color: '#333',
  },
  searchButton: {
    backgroundColor: '#FF5722',
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  searchButtonDisabled: {
    backgroundColor: '#ccc',
  },
  searchButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
  },
  modalContent: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#333',
  },
  modalButton: {
    backgroundColor: '#FF5722',
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 20,
  },
  modalButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  guestRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    marginBottom: 15,
  },
  guestLabel: {
    fontSize: 16,
    color: '#333',
  },
  guestControls: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  guestButton: {
    width: 40,
    height: 40,
    backgroundColor: '#FF5722',
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  guestButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  guestCount: {
    fontSize: 16,
    fontWeight: 'bold',
    marginHorizontal: 20,
    color: '#333',
  },
});

export default HotelSearchScreen;