import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';

// Import SVG icons
import IconFlight from '../assets/icon-flight.svg';
import IconHotel from '../assets/icon-hotel.svg';
import IconCar from '../assets/icon-car.svg';
import IconTour from '../assets/icon-tour.svg';

const {width} = Dimensions.get('window');

const HomeScreen = () => {
  const navigation = useNavigation();

  const quickActions = [
    {
      title: 'Flights',
      IconComponent: IconFlight,
      color: '#2196F3',
      onPress: () => (navigation as any).navigate('Flights'),
    },
    {
      title: 'Hotels',
      IconComponent: IconHotel,
      color: '#FF5722',
      onPress: () => (navigation as any).navigate('Hotels'),
    },
    {
      title: 'Cars',
      IconComponent: IconCar,
      color: '#4CAF50',
      onPress: () => (navigation as any).navigate('Cars'),
    },
    {
      title: 'Tours',
      IconComponent: IconTour,
      color: '#FF9800',
      onPress: () => (navigation as any).navigate('Tours'),
    },
  ];

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.welcomeText}>Welcome to TravelApp</Text>
        <Text style={styles.subText}>Where would you like to go?</Text>
      </View>

      <View style={styles.quickActions}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.actionGrid}>
          {quickActions.map((action) => {
            const {IconComponent} = action;
            return (
              <TouchableOpacity
                key={action.title}
                style={[styles.actionCard, {backgroundColor: action.color}]}
                onPress={action.onPress}>
                <IconComponent width={30} height={30} fill="white" />
                <Text style={styles.actionText}>{action.title}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <View style={styles.popularDestinations}>
        <Text style={styles.sectionTitle}>Popular Destinations</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {['New York', 'Paris', 'Tokyo', 'London', 'Dubai'].map(
            (destination) => (
              <TouchableOpacity key={destination} style={styles.destinationCard}>
                <Text style={styles.destinationName}>{destination}</Text>
              </TouchableOpacity>
            ),
          )}
        </ScrollView>
      </View>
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
  welcomeText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 5,
  },
  subText: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.8)',
  },
  quickActions: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
  },
  actionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  actionCard: {
    width: (width - 60) / 2,
    height: 100,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },
  actionText: {
    color: 'white',
    fontWeight: 'bold',
    marginTop: 8,
    fontSize: 14,
  },
  popularDestinations: {
    padding: 20,
    paddingTop: 0,
  },
  destinationCard: {
    width: 120,
    height: 80,
    backgroundColor: 'white',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  destinationName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
  },
});

export default HomeScreen;