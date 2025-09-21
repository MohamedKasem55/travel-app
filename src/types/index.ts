// Airport interface
export interface Airport {
  iata: string;
  city: string;
  country: string;
  dateTime?: string;
}

// Flight search parameters
export interface FlightSearchParams {
  origin: Airport | null;
  destination: Airport | null;
  departureDate?: Date; // Made optional for flexible searching
  returnDate?: Date;
  tripType: 'one-way' | 'round-trip';
  passengers: {
    adults: number;
    children: number;
    infants: number;
  };
  cabin: 'economy' | 'business' | 'first';
}

// Flight interface - updated to match Firebase structure
export interface Flight {
  id?: string;
  flightNumber: string;
  departure: {
    iata: string;
    city: string;
    country: string;
    dateTime: string;
  };
  arrival: {
    iata: string;
    city: string;
    country: string;
    dateTime: string;
  };
  price?: number;
  currency?: string;
  airline?: string;
  duration?: number;
  // Additional fields for enhanced filtering
  availableSeats?: number;
  availableClasses?: string[];
  flightType?: 'outbound' | 'return';
}

// Hotel search parameters
export interface HotelSearchParams {
  location: string;
  checkIn: Date;
  checkOut: Date;
  guests: {
    adults: number;
    children: number;
  };
  rooms: number;
}

// Hotel interface
export interface Hotel {
  id: string;
  name: string;
  address: string;
  city: string;
  country: string;
  rating: number;
  price: number;
  currency: string;
  images: string[];
  amenities: string[];
  coordinates: {
    latitude: number;
    longitude: number;
  };
  description: string;
}

// Car rental parameters
export interface CarRentalParams {
  location: string;
  pickupDate: Date;
  dropoffDate: Date;
  pickupTime: string;
  dropoffTime: string;
  driverAge: number;
}

// Car interface
export interface Car {
  id: string;
  name: string;
  category: string;
  pricePerDay: number;
  currency: string;
  features: string[];
  supplier: string;
  image: string;
  transmission: 'manual' | 'automatic';
  fuelType: string;
  seats: number;
}

// Tour interface
export interface Tour {
  id: string;
  title: string;
  description: string;
  location: string;
  duration: string;
  price: number;
  currency: string;
  rating: number;
  images: string[];
  includes: string[];
  coordinates: {
    latitude: number;
    longitude: number;
  };
}

// Package deal interface
export interface PackageDeal {
  id: string;
  title: string;
  description: string;
  totalPrice: number;
  savings: number;
  currency: string;
  validUntil: Date;
}