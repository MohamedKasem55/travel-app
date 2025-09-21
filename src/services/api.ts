import axios from 'axios';
import {
  FlightSearchParams,
  Flight,
  HotelSearchParams,
  Hotel,
  CarRentalParams,
  Car,
  Tour,
  PackageDeal,
} from '../types';

// Base configuration for API calls - configure this to point to your backend
const API_BASE_URL = process.env.API_BASE_URL || 'http://localhost:3000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for adding auth tokens if needed
api.interceptors.request.use(
  config => {
    // Add auth token if available
    // const token = getAuthToken();
    // if (token) {
    //   config.headers.Authorization = `Bearer ${token}`;
    // }
    return config;
  },
  error => {
    return Promise.reject(error);
  },
);

// Response interceptor for error handling
api.interceptors.response.use(
  response => response,
  error => {
    console.error('API Error:', error.response?.data || error.message);
    return Promise.reject(error);
  },
);

export class FlightService {
  static async searchFlights(params: FlightSearchParams): Promise<Flight[]> {
    try {
      const response = await api.post('/flights/search', params);
      return response.data.flights || [];
    } catch (error) {
      console.error('Flight search error:', error);
      throw new Error('Unable to search flights. Please try again later.');
    }
  }

  static async getFlexibleDates(
    origin: string,
    destination: string,
    month: number,
    year: number,
  ): Promise<{date: string; price: number}[]> {
    try {
      const response = await api.get('/flights/flexible-dates', {
        params: { origin, destination, month, year },
      });
      return response.data.dates || [];
    } catch (error) {
      console.error('Flexible dates error:', error);
      throw new Error('Unable to get flexible dates. Please try again later.');
    }
  }
}

export class HotelService {
  static async searchHotels(params: HotelSearchParams): Promise<Hotel[]> {
    try {
      const response = await api.post('/hotels/search', params);
      return response.data.hotels || [];
    } catch (error) {
      console.error('Hotel search error:', error);
      throw new Error('Unable to search hotels. Please try again later.');
    }
  }
}

export class CarRentalService {
  static async searchCars(params: CarRentalParams): Promise<Car[]> {
    try {
      const response = await api.post('/cars/search', params);
      return response.data.cars || [];
    } catch (error) {
      console.error('Car search error:', error);
      throw new Error('Unable to search cars. Please try again later.');
    }
  }
}

export class TourService {
  static async searchTours(location: string): Promise<Tour[]> {
    try {
      const response = await api.get('/tours/search', {
        params: { location },
      });
      return response.data.tours || [];
    } catch (error) {
      console.error('Tour search error:', error);
      throw new Error('Unable to search tours. Please try again later.');
    }
  }
}

export class PackageService {
  static async getPackageDeals(): Promise<PackageDeal[]> {
    try {
      const response = await api.get('/packages');
      return response.data.packages || [];
    } catch (error) {
      console.error('Package deals error:', error);
      throw new Error('Unable to get package deals. Please try again later.');
    }
  }
}