import React, {useState, useEffect} from 'react';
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
import CalendarPicker from 'react-native-calendar-picker';
import Modal from 'react-native-modal';
import Icon from 'react-native-vector-icons/MaterialIcons';
import moment from 'moment';
import {FlightSearchParams, Airport} from '../types';
import {FirebaseAirportService, FirebaseFlightService} from '../services/firebaseService';
import {formatDateShort} from '../utils/dateUtils';

// Force moment to use English locale and Gregorian calendar
moment.locale('en');

// Create custom date formatter that bypasses moment.js
const formatGregorianDate = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${month}/${day}/${year}`;
};

// Custom Gregorian date display
const formatGregorianDateLong = (date: Date): string => {
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  const month = months[date.getMonth()];
  const day = date.getDate();
  const year = date.getFullYear();
  return `${month} ${day}, ${year}`;
};

const FlightSearchScreen = () => {
  const navigation = useNavigation();
  const [searchParams, setSearchParams] = useState<FlightSearchParams>({
    tripType: 'round-trip',
    origin: null,
    destination: null,
    departureDate: undefined, // Start with no date selected
    returnDate: undefined,
    passengers: {
      adults: 1,
      children: 0,
      infants: 0,
    },
    cabin: 'economy',
  });
  const [useSpecificDates, setUseSpecificDates] = useState(false);

  const [showDatePicker, setShowDatePicker] = useState(false);
  const [datePickerType, setDatePickerType] = useState<'departure' | 'return'>('departure');
  const [showPassengerModal, setShowPassengerModal] = useState(false);
  const [showCabinModal, setShowCabinModal] = useState(false);
  const [showAirportModal, setShowAirportModal] = useState(false);
  const [airportSelectionType, setAirportSelectionType] = useState<'origin' | 'destination'>('origin');
  const [isSearching, setIsSearching] = useState(false);
  const [airports, setAirports] = useState<Airport[]>([]);
  const [loadingAirports, setLoadingAirports] = useState(true);
  const [filteredAirports, setFilteredAirports] = useState<Airport[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCountry, setSelectedCountry] = useState('');

  const tripTypes = [
    {key: 'one-way', label: 'One Way'},
    {key: 'round-trip', label: 'Round Trip'},
    {key: 'multi-city', label: 'Multi City'},
  ];

  const cabinClasses = [
    {key: 'economy', label: 'Economy'},
    {key: 'premium', label: 'Premium Economy'},
    {key: 'business', label: 'Business'},
    {key: 'first', label: 'First Class'},
  ];

  // Load airports from Firebase on component mount
  useEffect(() => {
    const loadAirports = async () => {
      try {
        setLoadingAirports(true);
        const firebaseAirports = await FirebaseAirportService.getAirports();
        setAirports(firebaseAirports);
        setFilteredAirports(firebaseAirports);
      } catch (error) {
        console.error('Error loading airports:', error);
        Alert.alert('Error', 'Unable to load airports. Please try again later.');
      } finally {
        setLoadingAirports(false);
      }
    };

    loadAirports();
  }, []);

  // Filter airports based on search query and selected country
  useEffect(() => {
    let filtered = airports;

    // Filter by search query (IATA code, city, or airport name)
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      filtered = filtered.filter(airport => {
        const iata = airport.iata?.toLowerCase() || '';
        const city = airport.city?.toLowerCase() || '';
        const name = airport.name?.toLowerCase() || '';

        return iata.includes(query) ||
               city.includes(query) ||
               name.includes(query);
      });
    }

    // Filter by country
    if (selectedCountry) {
      filtered = filtered.filter(airport => airport.country === selectedCountry);
    }

    setFilteredAirports(filtered);
  }, [airports, searchQuery, selectedCountry]);

  // Get unique countries from airports
  const getUniqueCountries = () => {
    const countries = airports
      .map(airport => airport.country)
      .filter(country => country && country.trim()) // Filter out undefined/empty countries
      .filter((country, index, array) => array.indexOf(country) === index) // Remove duplicates
      .sort();
    return countries;
  };

  // Reset search filters when modal opens
  const openAirportModal = (type: 'origin' | 'destination') => {
    setSearchQuery('');
    setSelectedCountry('');
    setAirportSelectionType(type);
    setShowAirportModal(true);
  };

  const handleSearch = async () => {
    if (!searchParams.origin || !searchParams.destination) {
      Alert.alert('Error', 'Please select origin and destination airports');
      return;
    }

    // If user wants specific dates but hasn't selected them, show error
    if (useSpecificDates) {
      if (!searchParams.departureDate) {
        Alert.alert('Error', 'Please select a departure date or turn off specific date filtering');
        return;
      }
      if (searchParams.tripType === 'round-trip' && !searchParams.returnDate) {
        Alert.alert('Error', 'Please select a return date for round-trip flights');
        return;
      }
    }

    setIsSearching(true);
    try {
      const flights = await FirebaseFlightService.searchFlights(searchParams);
      (navigation as any).navigate('FlightResults', {searchParams, flights});
    } catch (error) {
      Alert.alert('Error', 'Failed to search flights. Please try again.');
    } finally {
      setIsSearching(false);
    }
  };

  const updatePassengers = (type: 'adults' | 'children' | 'infants', delta: number) => {
    setSearchParams(prev => ({
      ...prev,
      passengers: {
        ...prev.passengers,
        [type]: Math.max(0, prev.passengers[type] + delta),
      },
    }));
  };

  const swapAirports = () => {
    setSearchParams(prev => ({
      ...prev,
      origin: prev.destination,
      destination: prev.origin,
    }));
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Search Flights</Text>
      </View>

      <View style={styles.form}>
        {/* Trip Type Selector */}
        <View style={styles.tripTypeContainer}>
          {tripTypes.map(type => (
            <TouchableOpacity
              key={type.key}
              style={[
                styles.tripTypeButton,
                searchParams.tripType === type.key && styles.tripTypeButtonActive,
              ]}
              onPress={() =>
                setSearchParams(prev => ({
                  ...prev,
                  tripType: type.key as any,
                }))
              }>
              <Text
                style={[
                  styles.tripTypeText,
                  searchParams.tripType === type.key && styles.tripTypeTextActive,
                ]}>
                {type.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Airport Selection */}
        <View style={styles.airportContainer}>
          <View style={styles.airportRow}>
            <TouchableOpacity
              style={styles.airportInput}
              onPress={() => openAirportModal('origin')}>
              <Text style={styles.inputLabel}>From</Text>
              <Text style={styles.airportText}>
                {searchParams.origin
                  ? `${searchParams.origin.iata} - ${searchParams.origin.city}`
                  : 'Select Origin'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.swapButton} onPress={swapAirports}>
              <Icon name="swap-horiz" size={24} color="#2196F3" />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.airportInput}
              onPress={() => openAirportModal('destination')}>
              <Text style={styles.inputLabel}>To</Text>
              <Text style={styles.airportText}>
                {searchParams.destination
                  ? `${searchParams.destination.iata} - ${searchParams.destination.city}`
                  : 'Select Destination'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Date Selection Toggle */}
        <View style={styles.dateToggleContainer}>
          <TouchableOpacity
            style={styles.dateToggle}
            onPress={() => {
              setUseSpecificDates(!useSpecificDates);
              if (useSpecificDates) {
                // If turning off, clear dates
                setSearchParams(prev => ({
                  ...prev,
                  departureDate: undefined,
                  returnDate: undefined
                }));
              } else {
                // If turning on, set default dates
                setSearchParams(prev => ({
                  ...prev,
                  departureDate: new Date(),
                  returnDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
                }));
              }
            }}>
            <View style={styles.toggleRow}>
              <Text style={styles.toggleLabel}>Search specific dates</Text>
              <View style={[styles.toggleSwitch, useSpecificDates && styles.toggleSwitchActive]}>
                <View style={[styles.toggleKnob, useSpecificDates && styles.toggleKnobActive]} />
              </View>
            </View>
            <Text style={styles.toggleSubtext}>
              {useSpecificDates ? 'Filter flights by departure/return dates' : 'Show all flights regardless of dates'}
            </Text>
          </TouchableOpacity>
        </View>


        {/* Date Selection */}
        {useSpecificDates && (
          <View style={styles.dateContainer}>
            <TouchableOpacity
              style={styles.dateInput}
              onPress={() => {
                setDatePickerType('departure');
                setShowDatePicker(true);
              }}>
              <Text style={styles.inputLabel}>Departure</Text>
              <View style={styles.dateTextContainer}>
                <Text style={styles.dateText}>
                  {searchParams.departureDate
                    ? formatGregorianDate(searchParams.departureDate)
                    : 'Tap to select date'
                  }
                </Text>
                <Text style={styles.dateHint}>📅</Text>
              </View>
            </TouchableOpacity>

            {searchParams.tripType === 'round-trip' && (
              <TouchableOpacity
                style={styles.dateInput}
                onPress={() => {
                  setDatePickerType('return');
                  setShowDatePicker(true);
                }}>
                <Text style={styles.inputLabel}>Return</Text>
                <View style={styles.dateTextContainer}>
                  <Text style={styles.dateText}>
                    {searchParams.returnDate
                      ? formatGregorianDate(searchParams.returnDate)
                      : 'Tap to select date'
                    }
                  </Text>
                  <Text style={styles.dateHint}>📅</Text>
                </View>
              </TouchableOpacity>
            )}
          </View>
        )}

        {/* Passengers and Cabin */}
        <View style={styles.optionsContainer}>
          <TouchableOpacity
            style={styles.optionInput}
            onPress={() => setShowPassengerModal(true)}>
            <Text style={styles.inputLabel}>Passengers</Text>
            <Text style={styles.optionText}>
              {searchParams.passengers.adults +
                searchParams.passengers.children +
                searchParams.passengers.infants}{' '}
              Passenger(s)
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.optionInput}
            onPress={() => setShowCabinModal(true)}>
            <Text style={styles.inputLabel}>Cabin</Text>
            <Text style={styles.optionText}>
              {cabinClasses.find(c => c.key === searchParams.cabin)?.label}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Search Button */}
        <TouchableOpacity
          style={[styles.searchButton, isSearching && styles.searchButtonDisabled]}
          onPress={handleSearch}
          disabled={isSearching}>
          <Text style={styles.searchButtonText}>
            {isSearching ? 'Searching...' : 'Search Flights'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Calendar Picker Modal */}
      <Modal isVisible={showDatePicker}>
        <View style={styles.calendarModalContent}>
          <Text style={styles.calendarModalTitle}>
            Select {datePickerType === 'departure' ? 'Departure' : 'Return'} Date
          </Text>

          <CalendarPicker
            startFromMonday={true}
            allowRangeSelection={false}
            restrictMonthNavigation={true}
            nextTitle="Next"
            previousTitle="Previous"
            weekdays={['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']}
            months={[
              'January', 'February', 'March', 'April', 'May', 'June',
              'July', 'August', 'September', 'October', 'November', 'December'
            ]}
            selectedStartDate={
              datePickerType === 'departure'
                ? searchParams.departureDate
                : searchParams.returnDate
            }
            minDate={
              datePickerType === 'return' && searchParams.departureDate
                ? searchParams.departureDate
                : new Date()
            }
            maxDate={new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)} // 1 year from now
            selectedDayColor="#2196F3"
            selectedDayTextColor="#FFFFFF"
            todayBackgroundColor="#E3F2FD"
            width={320}
            height={400}
            textStyle={{
              fontFamily: 'System',
              color: '#333333',
            }}
            monthYearHeaderWrapperStyle={{
              backgroundColor: 'white',
              paddingVertical: 10,
            }}
            headerWrapperStyle={{
              backgroundColor: 'white',
              paddingVertical: 10,
              borderBottomWidth: 1,
              borderBottomColor: '#e0e0e0',
            }}
            monthTitleStyle={{
              color: '#333333',
              fontWeight: 'bold',
              fontSize: 16,
            }}
            yearTitleStyle={{
              color: '#333333',
              fontWeight: 'bold',
              fontSize: 16,
            }}
            dayLabelsWrapper={{
              borderTopWidth: 0,
              borderBottomWidth: 0,
            }}
            onDateChange={(date) => {
              try {
                console.log('Calendar date selected:', date);

                // Convert to pure JavaScript Date object, bypassing moment.js
                let selectedDate;

                if (date instanceof Date) {
                  // Already a native Date object
                  selectedDate = new Date(date);
                } else if (date && typeof date === 'object') {
                  // Try different moment.js conversion methods
                  if (typeof date.toDate === 'function') {
                    selectedDate = date.toDate();
                  } else if (date._d && date._d instanceof Date) {
                    selectedDate = new Date(date._d);
                  } else if (date.year && date.month !== undefined && date.date) {
                    // Create date from moment.js components
                    selectedDate = new Date(date.year, date.month, date.date);
                  } else {
                    // Fallback: convert to string then to Date
                    selectedDate = new Date(date.toString());
                  }
                } else {
                  // String or number
                  selectedDate = new Date(date);
                }

                // Ensure we have a valid Gregorian date
                if (isNaN(selectedDate.getTime())) {
                  console.error('Invalid date created:', selectedDate);
                  setShowDatePicker(false);
                  return;
                }

                // Normalize to start of day to avoid timezone issues
                selectedDate = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate());

                console.log('Final Gregorian date:', selectedDate);
                console.log('Formatted date:', formatGregorianDate(selectedDate));

                if (datePickerType === 'departure') {
                  setSearchParams(prev => {
                    const newParams = {
                      ...prev,
                      departureDate: selectedDate,
                      // Reset return date if it's before the new departure date
                      returnDate: prev.returnDate && prev.returnDate < selectedDate ? undefined : prev.returnDate
                    };
                    console.log('Updated departure params:', newParams);
                    return newParams;
                  });
                } else {
                  setSearchParams(prev => {
                    const newParams = {...prev, returnDate: selectedDate};
                    console.log('Updated return params:', newParams);
                    return newParams;
                  });
                }

                setShowDatePicker(false);
              } catch (error) {
                console.error('Calendar picker error:', error);
                setShowDatePicker(false);
              }
            }}
          />

          <TouchableOpacity
            style={styles.calendarCancelButton}
            onPress={() => setShowDatePicker(false)}>
            <Text style={styles.calendarCancelButtonText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </Modal>

      {/* Passenger Modal */}
      <Modal isVisible={showPassengerModal}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>Passengers</Text>

          <View style={styles.passengerRow}>
            <Text style={styles.passengerLabel}>Adults</Text>
            <View style={styles.passengerControls}>
              <TouchableOpacity
                style={styles.passengerButton}
                onPress={() => updatePassengers('adults', -1)}>
                <Text style={styles.passengerButtonText}>-</Text>
              </TouchableOpacity>
              <Text style={styles.passengerCount}>
                {searchParams.passengers.adults}
              </Text>
              <TouchableOpacity
                style={styles.passengerButton}
                onPress={() => updatePassengers('adults', 1)}>
                <Text style={styles.passengerButtonText}>+</Text>
              </TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity
            style={styles.modalButton}
            onPress={() => setShowPassengerModal(false)}>
            <Text style={styles.modalButtonText}>Done</Text>
          </TouchableOpacity>
        </View>
      </Modal>

      {/* Cabin Class Modal */}
      <Modal isVisible={showCabinModal}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>Cabin Class</Text>
          {cabinClasses.map(cabin => (
            <TouchableOpacity
              key={cabin.key}
              style={styles.cabinOption}
              onPress={() => {
                setSearchParams(prev => ({...prev, cabin: cabin.key as any}));
                setShowCabinModal(false);
              }}>
              <Text
                style={[
                  styles.cabinOptionText,
                  searchParams.cabin === cabin.key && styles.cabinOptionTextActive,
                ]}>
                {cabin.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </Modal>

      {/* Airport Selection Modal */}
      <Modal isVisible={showAirportModal}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>
            Select {airportSelectionType === 'origin' ? 'Origin' : 'Destination'}
          </Text>

          {/* Search Input */}
          <TextInput
            style={styles.searchInput}
            placeholder="Search by IATA code, city, or airport name"
            value={searchQuery}
            onChangeText={setSearchQuery}
            autoCapitalize="characters"
          />

          {/* Country Filter */}
          <View style={styles.filterContainer}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <TouchableOpacity
                style={[
                  styles.countryChip,
                  !selectedCountry && styles.countryChipActive
                ]}
                onPress={() => setSelectedCountry('')}>
                <Text style={[
                  styles.countryChipText,
                  !selectedCountry && styles.countryChipTextActive
                ]}>
                  All Countries
                </Text>
              </TouchableOpacity>

              {getUniqueCountries().map(country => (
                <TouchableOpacity
                  key={country}
                  style={[
                    styles.countryChip,
                    selectedCountry === country && styles.countryChipActive
                  ]}
                  onPress={() => setSelectedCountry(country)}>
                  <Text style={[
                    styles.countryChipText,
                    selectedCountry === country && styles.countryChipTextActive
                  ]}>
                    {country}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* Results count */}
          <Text style={styles.resultsCount}>
            {filteredAirports.length} airport{filteredAirports.length !== 1 ? 's' : ''} found
          </Text>

          <ScrollView style={styles.airportList} showsVerticalScrollIndicator={false}>
            {loadingAirports ? (
              <Text style={styles.loadingText}>Loading airports...</Text>
            ) : filteredAirports.length === 0 ? (
              <Text style={styles.noResultsText}>
                No airports found. Try adjusting your search.
              </Text>
            ) : (
              filteredAirports.map(airport => (
                <TouchableOpacity
                  key={airport.iata}
                  style={styles.airportOption}
                  onPress={() => {
                    if (airportSelectionType === 'origin') {
                      setSearchParams(prev => ({...prev, origin: airport}));
                    } else {
                      setSearchParams(prev => ({...prev, destination: airport}));
                    }
                    setShowAirportModal(false);
                  }}>
                  <View style={styles.airportInfo}>
                    <Text style={styles.airportCode}>{airport.iata}</Text>
                    <View style={styles.airportDetails}>
                      <Text style={styles.airportName}>{airport.name || airport.city}</Text>
                      <Text style={styles.airportLocation}>
                        {airport.city}, {airport.country}
                      </Text>
                    </View>
                  </View>
                </TouchableOpacity>
              ))
            )}
          </ScrollView>
          <TouchableOpacity
            style={styles.modalButton}
            onPress={() => setShowAirportModal(false)}>
            <Text style={styles.modalButtonText}>Cancel</Text>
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
    backgroundColor: '#2196F3',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
  },
  form: {
    padding: 20,
  },
  tripTypeContainer: {
    flexDirection: 'row',
    marginBottom: 20,
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 4,
  },
  tripTypeButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 6,
  },
  tripTypeButtonActive: {
    backgroundColor: '#2196F3',
  },
  tripTypeText: {
    fontSize: 14,
    color: '#666',
  },
  tripTypeTextActive: {
    color: 'white',
    fontWeight: 'bold',
  },
  airportContainer: {
    marginBottom: 20,
  },
  airportRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  airportInput: {
    flex: 1,
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  swapButton: {
    marginHorizontal: 10,
    padding: 8,
  },
  inputLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  airportText: {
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
    borderWidth: 2,
    borderColor: '#2196F3',
    shadowColor: '#2196F3',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  dateText: {
    fontSize: 16,
    color: '#333',
  },
  optionsContainer: {
    flexDirection: 'row',
    marginBottom: 30,
    gap: 10,
  },
  optionInput: {
    flex: 1,
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  optionText: {
    fontSize: 16,
    color: '#333',
  },
  searchButton: {
    backgroundColor: '#2196F3',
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
    backgroundColor: '#2196F3',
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
  passengerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    marginBottom: 15,
  },
  passengerLabel: {
    fontSize: 16,
    color: '#333',
  },
  passengerControls: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  passengerButton: {
    width: 40,
    height: 40,
    backgroundColor: '#2196F3',
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  passengerButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  passengerCount: {
    fontSize: 16,
    fontWeight: 'bold',
    marginHorizontal: 20,
    color: '#333',
  },
  cabinOption: {
    paddingVertical: 15,
    width: '100%',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  cabinOptionText: {
    fontSize: 16,
    color: '#333',
  },
  cabinOptionTextActive: {
    color: '#2196F3',
    fontWeight: 'bold',
  },
  airportList: {
    maxHeight: 400,
    width: '100%',
    marginBottom: 10,
  },
  airportOption: {
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    width: '100%',
  },
  airportInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  airportCode: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2196F3',
    width: 50,
    marginRight: 16,
  },
  airportDetails: {
    flex: 1,
  },
  airportName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  airportLocation: {
    fontSize: 14,
    color: '#666',
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    paddingVertical: 20,
  },
  searchInput: {
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    marginBottom: 16,
    width: '100%',
    backgroundColor: '#f8f9fa',
  },
  filterContainer: {
    marginBottom: 16,
    width: '100%',
  },
  countryChip: {
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  countryChipActive: {
    backgroundColor: '#2196F3',
    borderColor: '#2196F3',
  },
  countryChipText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  countryChipTextActive: {
    color: 'white',
    fontWeight: 'bold',
  },
  resultsCount: {
    fontSize: 12,
    color: '#666',
    marginBottom: 12,
    textAlign: 'center',
  },
  noResultsText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    paddingVertical: 40,
    fontStyle: 'italic',
  },
  dateToggleContainer: {
    marginBottom: 20,
  },
  dateToggle: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  toggleLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  toggleSwitch: {
    width: 50,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#e0e0e0',
    padding: 2,
    justifyContent: 'center',
  },
  toggleSwitchActive: {
    backgroundColor: '#2196F3',
  },
  toggleKnob: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: 'white',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  toggleKnobActive: {
    transform: [{translateX: 24}],
  },
  toggleSubtext: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  dateTextContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flex: 1,
  },
  dateHint: {
    fontSize: 18,
    color: '#2196F3',
  },
  calendarModalContent: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
    maxHeight: '80%',
  },
  calendarModalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#333',
    textAlign: 'center',
  },
  calendarCancelButton: {
    backgroundColor: '#666',
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 20,
  },
  calendarCancelButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
});

export default FlightSearchScreen;