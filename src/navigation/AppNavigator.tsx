import React from 'react';
import {NavigationContainer} from '@react-navigation/native';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import TabIcon from '../components/TabIcon';
import IconHome from "../assets/icon-home.svg"
import IconFlight from "../assets/icon-flight.svg"
import IconHotel from "../assets/icon-hotel.svg"
import IconCar from "../assets/icon-car.svg"
import IconTour from "../assets/icon-tour.svg"
import IconProfile from "../assets/icon-profile.svg"

import HomeScreen from '../screens/HomeScreen';
import FlightSearchScreen from '../screens/FlightSearchScreen';
import HotelSearchScreen from '../screens/HotelSearchScreen';
import CarRentalScreen from '../screens/CarRentalScreen';
import ToursScreen from '../screens/ToursScreen';
import ProfileScreen from '../screens/ProfileScreen';
import FlightResultsScreen from '../screens/FlightResultsScreen';
import HotelResultsScreen from '../screens/HotelResultsScreen';
import MapViewScreen from '../screens/MapViewScreen';

export type RootStackParamList = {
  MainTabs: undefined;
  FlightResults: {
    searchParams: any;
  };
  HotelResults: {
    searchParams: any;
  };
  MapView: {
    items: any[];
    type: 'hotels' | 'attractions';
  };
};

export type TabParamList = {
  Home: undefined;
  Flights: undefined;
  Hotels: undefined;
  Cars: undefined;
  Tours: undefined;
  Profile: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<TabParamList>();

const MainTabs = () => {
  return (
    <Tab.Navigator
      screenOptions={({route}) => ({
        tabBarIcon: ({focused, color, size}) => {
          let SvgXml;

          switch (route.name) {
            case 'Home':
              SvgXml = IconHome;
              break;
            case 'Flights':
              SvgXml = IconFlight;
              break;
            case 'Hotels':
              SvgXml = IconHotel;
              break;
            case 'Cars':
              SvgXml = IconCar;
              break;
            case 'Tours':
              SvgXml = IconTour;
              break;
            case 'Profile':
              SvgXml = IconProfile;
              break;
            default:
              SvgXml = IconHome;
          }

          return (
            <TabIcon
              SvgXml={SvgXml}
              size={size}
              color={color}
              focused={focused}
            />
          );
        },
        tabBarActiveTintColor: '#2196F3',
        tabBarInactiveTintColor: '#9E9E9E',
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopWidth: 0,
          paddingBottom: 8,
          paddingTop: 8,
          height: 70,
          shadowColor: '#000',
          shadowOffset: {
            width: 0,
            height: -2,
          },
          shadowOpacity: 0.1,
          shadowRadius: 4,
          elevation: 8,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
          marginTop: 2,
        },
        headerShown: false,
      })}>
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarLabel: 'Home',
        }}
      />
      <Tab.Screen
        name="Flights"
        component={FlightSearchScreen}
        options={{
          tabBarLabel: 'Flights',
        }}
      />
      <Tab.Screen
        name="Hotels"
        component={HotelSearchScreen}
        options={{
          tabBarLabel: 'Hotels',
        }}
      />
      <Tab.Screen
        name="Cars"
        component={CarRentalScreen}
        options={{
          tabBarLabel: 'Cars',
        }}
      />
      <Tab.Screen
        name="Tours"
        component={ToursScreen}
        options={{
          tabBarLabel: 'Tours',
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarLabel: 'Profile',
        }}
      />
    </Tab.Navigator>
  );
};

const AppNavigator = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{headerShown: false}}>
        <Stack.Screen name="MainTabs" component={MainTabs} />
        <Stack.Screen
          name="FlightResults"
          component={FlightResultsScreen}
          options={{headerShown: true, title: 'Flight Results'}}
        />
        <Stack.Screen
          name="HotelResults"
          component={HotelResultsScreen}
          options={{headerShown: true, title: 'Hotel Results'}}
        />
        <Stack.Screen
          name="MapView"
          component={MapViewScreen}
          options={{headerShown: true, title: 'Map View'}}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;