import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  FlatList,
} from 'react-native';
import {useRoute, useNavigation} from '@react-navigation/native';
import {Flight, FlightSearchParams} from '../types';
import {formatDateShort} from '../utils/dateUtils';

interface RouteParams {
  searchParams: FlightSearchParams;
  flights: Flight[];
}

const FlightResultsScreen = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const {searchParams, flights} = route.params as RouteParams;

  const formatTime = (dateTime: string) => {
    const date = new Date(dateTime);
    return date.toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'});
  };

  const formatFlightDate = (dateTime: string) => {
    const date = new Date(dateTime);
    return formatDateShort(date);
  };

  const renderFlightCard = ({item: flight}: {item: Flight}) => (
    <TouchableOpacity style={styles.flightCard}>
      <View style={styles.flightHeader}>
        <Text style={styles.flightNumber}>{flight.flightNumber}</Text>
        {flight.airline && <Text style={styles.airline}>{flight.airline}</Text>}
      </View>

      <View style={styles.flightRoute}>
        <View style={styles.routeSection}>
          <Text style={styles.airportCode}>{flight.departure.iata}</Text>
          <Text style={styles.cityName}>{flight.departure.city}</Text>
          <Text style={styles.timeText}>{formatTime(flight.departure.dateTime)}</Text>
          <Text style={styles.dateText}>{formatFlightDate(flight.departure.dateTime)}</Text>
        </View>

        <View style={styles.routeArrow}>
          <Text style={styles.arrowText}>→</Text>
          {flight.duration && (
            <Text style={styles.durationText}>{flight.duration}h</Text>
          )}
        </View>

        <View style={styles.routeSection}>
          <Text style={styles.airportCode}>{flight.arrival.iata}</Text>
          <Text style={styles.cityName}>{flight.arrival.city}</Text>
          <Text style={styles.timeText}>{formatTime(flight.arrival.dateTime)}</Text>
          <Text style={styles.dateText}>{formatFlightDate(flight.arrival.dateTime)}</Text>
        </View>
      </View>

      {flight.price && (
        <View style={styles.priceSection}>
          <Text style={styles.priceText}>
            {flight.currency || '$'}{flight.price}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}>
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Flight Results</Text>
      </View>

      <View style={styles.searchSummary}>
        <Text style={styles.routeSummary}>
          {searchParams.origin?.iata} → {searchParams.destination?.iata}
        </Text>
        <Text style={styles.dateSummary}>
          {searchParams.departureDate
            ? formatDateShort(searchParams.departureDate)
            : 'Any date'
          }
          {searchParams.returnDate && ` - ${formatDateShort(searchParams.returnDate)}`}
          {!searchParams.departureDate && !searchParams.returnDate && ' (flexible dates)'}
        </Text>
        <Text style={styles.resultCount}>
          {flights.length} flight{flights.length !== 1 ? 's' : ''} found
        </Text>
      </View>

      {flights.length === 0 ? (
        <View style={styles.noResultsContainer}>
          <Text style={styles.noResultsText}>
            No flights found for your search criteria.
          </Text>
          <Text style={styles.noResultsSubtext}>
            Try adjusting your dates or destinations.
          </Text>
        </View>
      ) : (
        <FlatList
          data={flights}
          renderItem={renderFlightCard}
          keyExtractor={(item) => item.id || item.flightNumber}
          contentContainerStyle={styles.flightsList}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 20,
    backgroundColor: '#2196F3',
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    marginRight: 15,
  },
  backButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
  },
  searchSummary: {
    backgroundColor: 'white',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  routeSummary: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  dateSummary: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  resultCount: {
    fontSize: 12,
    color: '#2196F3',
    fontWeight: '600',
  },
  flightsList: {
    padding: 16,
  },
  flightCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  flightHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  flightNumber: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2196F3',
  },
  airline: {
    fontSize: 14,
    color: '#666',
  },
  flightRoute: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  routeSection: {
    flex: 1,
    alignItems: 'center',
  },
  airportCode: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  cityName: {
    fontSize: 12,
    color: '#666',
    marginBottom: 8,
  },
  timeText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  dateText: {
    fontSize: 12,
    color: '#666',
  },
  routeArrow: {
    flex: 0.5,
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  arrowText: {
    fontSize: 24,
    color: '#2196F3',
    marginBottom: 4,
  },
  durationText: {
    fontSize: 12,
    color: '#666',
  },
  priceSection: {
    alignItems: 'flex-end',
  },
  priceText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  noResultsContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  noResultsText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 8,
  },
  noResultsSubtext: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
});

export default FlightResultsScreen;