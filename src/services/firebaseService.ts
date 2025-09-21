import axios from 'axios';
import { firestoreConfig } from '../config/firebase';
import { Airport, Flight, Hotel, Car, Tour, FlightSearchParams, HotelSearchParams, CarRentalParams } from '../types';

const { apiKey, baseUrl } = firestoreConfig;

// Helper function to transform Firestore document to our format
const transformFirestoreDoc = (doc: any) => {
  if (!doc.fields) return null;

  const data: any = {};
  Object.keys(doc.fields).forEach(key => {
    const field = doc.fields[key];
    if (field.stringValue !== undefined) data[key] = field.stringValue;
    else if (field.integerValue !== undefined) data[key] = parseInt(field.integerValue, 10);
    else if (field.doubleValue !== undefined) data[key] = parseFloat(field.doubleValue);
    else if (field.booleanValue !== undefined) data[key] = field.booleanValue;
    else if (field.arrayValue) data[key] = field.arrayValue.values?.map((v: any) => transformFirestoreDoc({ fields: { value: v } }).value) || [];
    else if (field.mapValue) data[key] = transformFirestoreDoc(field.mapValue);
    else if (field.timestampValue) data[key] = new Date(field.timestampValue);
  });

  return data;
};

// Helper function to transform our data to Firestore format
const transformToFirestoreDoc = (data: any) => {
  const fields: any = {};

  Object.keys(data).forEach(key => {
    const value = data[key];
    if (typeof value === 'string') fields[key] = { stringValue: value };
    else if (typeof value === 'number') {
      if (Number.isInteger(value)) fields[key] = { integerValue: value.toString() };
      else fields[key] = { doubleValue: value };
    }
    else if (typeof value === 'boolean') fields[key] = { booleanValue: value };
    else if (Array.isArray(value)) {
      fields[key] = {
        arrayValue: {
          values: value.map(item =>
            typeof item === 'string' ? { stringValue: item } :
            typeof item === 'number' ? { doubleValue: item } :
            { mapValue: transformToFirestoreDoc(item) }
          )
        }
      };
    }
    else if (value instanceof Date) fields[key] = { timestampValue: value.toISOString() };
    else if (typeof value === 'object' && value !== null) {
      fields[key] = { mapValue: transformToFirestoreDoc(value) };
    }
  });

  return { fields };
};

export class FirebaseAirportService {
  // Get all airports
  static async getAirports(): Promise<Airport[]> {
    try {
      const response = await axios.get(`${baseUrl}/airports?key=${apiKey}`);

      if (!response.data.documents) {
        return [];
      }

      return response.data.documents.map((doc: any) => {
        const data = transformFirestoreDoc(doc);
        return {
          id: doc.name.split('/').pop(),
          ...data
        };
      });
    } catch (error) {
      console.error('Error fetching airports:', error);
      throw new Error('Unable to fetch airports. Please try again later.');
    }
  }
}

export class FirebaseFlightService {
  // Get all flights
  static async getFlights(): Promise<Flight[]> {
    try {
      const response = await axios.get(`${baseUrl}/flights?key=${apiKey}`);

      if (!response.data.documents) {
        return [];
      }

      return response.data.documents.map((doc: any) => {
        const data = transformFirestoreDoc(doc);
        return {
          id: doc.name.split('/').pop(),
          ...data
        };
      });
    } catch (error) {
      console.error('Error fetching flights:', error);
      throw new Error('Unable to fetch flights. Please try again later.');
    }
  }

  // Search flights with parameters
  static async searchFlights(params: FlightSearchParams): Promise<Flight[]> {
    try {
      // For now, get all flights and filter client-side
      // In production, you'd use Firestore queries or Cloud Functions
      const allFlights = await this.getFlights();

      // Filter flights based on search parameters
      return allFlights.filter(flight => {
        // Filter by origin (only if specified)
        if (params.origin && flight.departure?.iata !== params.origin.iata) {
          return false;
        }

        // Filter by destination (only if specified)
        if (params.destination && flight.arrival?.iata !== params.destination.iata) {
          return false;
        }

        // Enhanced departure date filtering
        if (params.departureDate && this.shouldApplyDateFilter(params.departureDate)) {
          if (!this.isFlightDateMatch(flight.departure.dateTime, params.departureDate)) {
            return false;
          }
        }

        // Enhanced return date filtering for round-trip flights
        if (params.tripType === 'round-trip' && params.returnDate && this.shouldApplyDateFilter(params.returnDate)) {
          // For round-trip flights, check if this is a return flight matching the return date
          // This assumes you have return flights in your data structure
          if (flight.flightType === 'return' && !this.isFlightDateMatch(flight.departure.dateTime, params.returnDate)) {
            return false;
          }
        }

        // Filter by passenger count (if your flights have capacity constraints)
        const totalPassengers = params.passengers.adults + params.passengers.children + params.passengers.infants;
        if (flight.availableSeats && flight.availableSeats < totalPassengers) {
          return false;
        }

        // Filter by class preferences (if specified)
        if (params.cabin && flight.availableClasses && !flight.availableClasses.includes(params.cabin)) {
          return false;
        }

        return true;
      });
    } catch (error) {
      console.error('Error searching flights:', error);
      throw new Error('Unable to search flights. Please try again later.');
    }
  }

  // Enhanced helper method to determine if date filtering should be applied
  private static shouldApplyDateFilter(date: Date): boolean {
    if (!date) return false;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const searchDate = new Date(date);
    searchDate.setHours(0, 0, 0, 0);

    // Apply filtering for any date that's different from today
    // This ensures proper date filtering for all user selections
    return searchDate.getTime() !== today.getTime();
  }

  // Enhanced helper method for precise date matching
  private static isFlightDateMatch(flightDateTime: string, searchDate: Date): boolean {
    if (!flightDateTime || !searchDate) return false;

    try {
      const flightDate = new Date(flightDateTime);
      flightDate.setHours(0, 0, 0, 0);

      const targetDate = new Date(searchDate);
      targetDate.setHours(0, 0, 0, 0);

      return flightDate.getTime() === targetDate.getTime();
    } catch (error) {
      console.error('Error comparing flight dates:', error);
      return false;
    }
  }

  // Helper method for date range filtering (for flexible date searches)
  private static isFlightDateInRange(flightDateTime: string, startDate: Date, endDate?: Date): boolean {
    if (!flightDateTime || !startDate) return false;

    try {
      const flightDate = new Date(flightDateTime);
      flightDate.setHours(0, 0, 0, 0);

      const start = new Date(startDate);
      start.setHours(0, 0, 0, 0);

      if (!endDate) {
        // If no end date, check for exact match
        return flightDate.getTime() === start.getTime();
      }

      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);

      return flightDate.getTime() >= start.getTime() && flightDate.getTime() <= end.getTime();
    } catch (error) {
      console.error('Error checking flight date range:', error);
      return false;
    }
  }

  // Alternative search method with flexible date range support
  static async searchFlightsWithDateRange(
    params: FlightSearchParams,
    dateRangeStart?: Date,
    dateRangeEnd?: Date
  ): Promise<Flight[]> {
    try {
      const allFlights = await this.getFlights();

      return allFlights.filter(flight => {
        // Standard filters
        if (params.origin && flight.departure?.iata !== params.origin.iata) {
          return false;
        }

        if (params.destination && flight.arrival?.iata !== params.destination.iata) {
          return false;
        }

        // Flexible date range filtering
        if (dateRangeStart || dateRangeEnd) {
          if (!this.isFlightDateInRange(flight.departure.dateTime, dateRangeStart!, dateRangeEnd)) {
            return false;
          }
        } else if (params.departureDate && this.shouldApplyDateFilter(params.departureDate)) {
          // Fallback to exact date matching
          if (!this.isFlightDateMatch(flight.departure.dateTime, params.departureDate)) {
            return false;
          }
        }

        // Other filters
        const totalPassengers = params.passengers.adults + params.passengers.children + params.passengers.infants;
        if (flight.availableSeats && flight.availableSeats < totalPassengers) {
          return false;
        }

        if (params.cabin && flight.availableClasses && !flight.availableClasses.includes(params.cabin)) {
          return false;
        }

        return true;
      });
    } catch (error) {
      console.error('Error searching flights with date range:', error);
      throw new Error('Unable to search flights. Please try again later.');
    }
  }

  // Add a new flight
  static async addFlight(flight: Omit<Flight, 'id'>): Promise<string> {
    try {
      const doc = transformToFirestoreDoc(flight);
      const response = await axios.post(`${baseUrl}/flights?key=${apiKey}`, doc);
      return response.data.name.split('/').pop();
    } catch (error) {
      console.error('Error adding flight:', error);
      throw new Error('Unable to add flight. Please try again later.');
    }
  }

  // Update a flight
  static async updateFlight(id: string, flight: Partial<Flight>): Promise<void> {
    try {
      const doc = transformToFirestoreDoc(flight);
      await axios.patch(`${baseUrl}/flights/${id}?key=${apiKey}`, doc);
    } catch (error) {
      console.error('Error updating flight:', error);
      throw new Error('Unable to update flight. Please try again later.');
    }
  }

  // Delete a flight
  static async deleteFlight(id: string): Promise<void> {
    try {
      await axios.delete(`${baseUrl}/flights/${id}?key=${apiKey}`);
    } catch (error) {
      console.error('Error deleting flight:', error);
      throw new Error('Unable to delete flight. Please try again later.');
    }
  }
}

export class FirebaseHotelService {
  // Get all hotels
  static async getHotels(): Promise<Hotel[]> {
    try {
      const response = await axios.get(`${baseUrl}/hotels?key=${apiKey}`);

      if (!response.data.documents) {
        return [];
      }

      return response.data.documents.map((doc: any) => {
        const data = transformFirestoreDoc(doc);
        return {
          id: doc.name.split('/').pop(),
          ...data
        };
      });
    } catch (error) {
      console.error('Error fetching hotels:', error);
      throw new Error('Unable to fetch hotels. Please try again later.');
    }
  }

  // Search hotels with parameters
  static async searchHotels(params: HotelSearchParams): Promise<Hotel[]> {
    try {
      const allHotels = await this.getHotels();

      return allHotels.filter(hotel => {
        // Filter by location
        if (params.location && !hotel.city.toLowerCase().includes(params.location.toLowerCase())) {
          return false;
        }
        return true;
      });
    } catch (error) {
      console.error('Error searching hotels:', error);
      throw new Error('Unable to search hotels. Please try again later.');
    }
  }
}

export class FirebaseCarService {
  // Get all cars
  static async getCars(): Promise<Car[]> {
    try {
      const response = await axios.get(`${baseUrl}/cars?key=${apiKey}`);

      if (!response.data.documents) {
        return [];
      }

      return response.data.documents.map((doc: any) => {
        const data = transformFirestoreDoc(doc);
        return {
          id: doc.name.split('/').pop(),
          ...data
        };
      });
    } catch (error) {
      console.error('Error fetching cars:', error);
      throw new Error('Unable to fetch cars. Please try again later.');
    }
  }

  // Search cars with parameters
  static async searchCars(params: CarRentalParams): Promise<Car[]> {
    try {
      const allCars = await this.getCars();

      return allCars.filter(car => {
        // Filter by location
        if (params.location && !car.name.toLowerCase().includes(params.location.toLowerCase())) {
          return false;
        }
        return true;
      });
    } catch (error) {
      console.error('Error searching cars:', error);
      throw new Error('Unable to search cars. Please try again later.');
    }
  }
}

export class FirebaseTourService {
  // Get all tours
  static async getTours(): Promise<Tour[]> {
    try {
      const response = await axios.get(`${baseUrl}/tours?key=${apiKey}`);

      if (!response.data.documents) {
        return [];
      }

      return response.data.documents.map((doc: any) => {
        const data = transformFirestoreDoc(doc);
        return {
          id: doc.name.split('/').pop(),
          ...data
        };
      });
    } catch (error) {
      console.error('Error fetching tours:', error);
      throw new Error('Unable to fetch tours. Please try again later.');
    }
  }

  // Search tours by location
  static async searchTours(location: string): Promise<Tour[]> {
    try {
      const allTours = await this.getTours();

      return allTours.filter(tour => {
        return tour.location.toLowerCase().includes(location.toLowerCase());
      });
    } catch (error) {
      console.error('Error searching tours:', error);
      throw new Error('Unable to search tours. Please try again later.');
    }
  }
}