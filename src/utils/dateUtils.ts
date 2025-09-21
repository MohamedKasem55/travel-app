// Date utility functions for Gregorian calendar only

// Format date for display - ALWAYS use Gregorian calendar
export const formatDate = (date: Date): string => {
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    calendar: 'gregory'
  });
};

// Get short format for display - ALWAYS use Gregorian calendar
export const formatDateShort = (date: Date): string => {
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    calendar: 'gregory'
  });
};

// Alternative short format for consistency
export const formatDateShortNumeric = (date: Date): string => {
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    calendar: 'gregory'
  });
};

// Format time - ALWAYS use English locale
export const formatTime = (dateTime: string): string => {
  const date = new Date(dateTime);
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  });
};

// Format date from datetime string - ALWAYS use Gregorian calendar
export const formatDateFromString = (dateTime: string): string => {
  const date = new Date(dateTime);
  return formatDateShort(date);
};

// Get day of week in English
export const getDayOfWeek = (date: Date): string => {
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    calendar: 'gregory'
  });
};

// Get month name in English
export const getMonthName = (date: Date): string => {
  return date.toLocaleDateString('en-US', {
    month: 'long',
    calendar: 'gregory'
  });
};