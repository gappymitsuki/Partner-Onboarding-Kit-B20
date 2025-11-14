/**
 * Gappy API - Booking Example (TypeScript)
 *
 * This example demonstrates how to create and manage bookings via the Gappy API with TypeScript.
 *
 * Prerequisites:
 * - Node.js 18+
 * - TypeScript: npm install -D typescript @types/node
 * - dotenv: npm install dotenv
 * - ts-node (for running): npm install -D ts-node
 *
 * Setup:
 * 1. Create a .env file with GAPPY_API_BASE_URL_SANDBOX and GAPPY_API_KEY_SANDBOX
 * 2. Run: npx ts-node snippets/typescript/booking.ts
 */

import dotenv from 'dotenv';
dotenv.config();

// ============================================
// Type Definitions
// ============================================

type BookingStatus = 'pending' | 'confirmed' | 'cancelled' | 'completed' | 'expired';

interface BookingRequest {
  activityId: string;
  guestName: string;
  guestEmail: string;
  guestPhone?: string;
  partySize: number;
  startTime: string;
  language?: string;
  notes?: string;
  specialRequirements?: string[];
  referenceId?: string;
}

interface Booking {
  id: string;
  status: BookingStatus;
  activityId: string;
  activityTitle: string;
  guestName: string;
  guestEmail: string;
  guestPhone?: string;
  partySize: number;
  startTime: string;
  duration: number;
  price: number;
  totalAmount: number;
  currency: string;
  meetingPoint: string;
  confirmationCode: string;
  createdAt: string;
  expiresAt?: string;
  confirmedAt?: string;
  cancelledAt?: string;
}

interface BookingsResponse {
  data: Booking[];
  meta: {
    total: number;
    limit: number;
    offset: number;
    hasMore: boolean;
  };
}

interface ListBookingsFilters {
  status?: BookingStatus;
  limit?: number;
  offset?: number;
}

// Configuration
const baseUrl = process.env.GAPPY_API_BASE_URL_SANDBOX!;
const apiKey = process.env.GAPPY_API_KEY_SANDBOX!;

// ============================================
// API Functions
// ============================================

/**
 * Create a booking
 */
async function createBooking(bookingData: BookingRequest): Promise<Booking> {
  const url = `${baseUrl}/v1/bookings`;

  console.log('📝 Creating booking...');
  console.log('Guest:', bookingData.guestName);
  console.log('Activity:', bookingData.activityId);
  console.log('Party Size:', bookingData.partySize);
  console.log('Start Time:', bookingData.startTime);
  console.log('');

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify(bookingData)
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(`Booking failed: ${error.error.message}`);
    }

    const booking: Booking = await response.json();

    console.log('✅ Booking created successfully!');
    console.log('   Booking ID:', booking.id);
    console.log('   Status:', booking.status);
    console.log('   Confirmation Code:', booking.confirmationCode);
    console.log('   Total Amount: ¥' + booking.totalAmount.toLocaleString());
    console.log('   Meeting Point:', booking.meetingPoint);
    console.log('');

    return booking;

  } catch (error) {
    console.error('❌ Error creating booking:', (error as Error).message);
    throw error;
  }
}

/**
 * Get booking details
 */
async function getBooking(bookingId: string): Promise<Booking> {
  const url = `${baseUrl}/v1/bookings/${bookingId}`;

  console.log(`🔍 Fetching booking ${bookingId}...`);

  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Accept': 'application/json'
      }
    });

    if (!response.ok) {
      if (response.status === 404) {
        throw new Error(`Booking not found: ${bookingId}`);
      }
      const error = await response.json();
      throw new Error(`API error: ${error.error.message}`);
    }

    const booking: Booking = await response.json();

    console.log('✅ Booking Details:');
    console.log('   Activity:', booking.activityTitle);
    console.log('   Guest:', booking.guestName);
    console.log('   Status:', booking.status);
    console.log('   Start Time:', booking.startTime);
    console.log('');

    return booking;

  } catch (error) {
    console.error('❌ Error fetching booking:', (error as Error).message);
    throw error;
  }
}

/**
 * List all bookings
 */
async function listBookings(filters: ListBookingsFilters = {}): Promise<BookingsResponse> {
  const params = new URLSearchParams();

  if (filters.status) params.append('status', filters.status);
  if (filters.limit) params.append('limit', filters.limit.toString());
  if (filters.offset) params.append('offset', filters.offset.toString());

  const url = `${baseUrl}/v1/bookings?${params.toString()}`;

  console.log('📋 Fetching bookings...');

  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Accept': 'application/json'
      }
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(`API error: ${error.error.message}`);
    }

    const data: BookingsResponse = await response.json();

    console.log(`✅ Found ${data.meta.total} bookings`);
    console.log(`   Showing ${data.data.length} results\n`);

    data.data.forEach((booking, index) => {
      console.log(`${index + 1}. ${booking.activityTitle}`);
      console.log(`   Booking ID: ${booking.id}`);
      console.log(`   Guest: ${booking.guestName}`);
      console.log(`   Status: ${booking.status}`);
      console.log(`   Date: ${new Date(booking.startTime).toLocaleDateString()}`);
      console.log('');
    });

    return data;

  } catch (error) {
    console.error('❌ Error fetching bookings:', (error as Error).message);
    throw error;
  }
}

/**
 * Cancel a booking
 */
async function cancelBooking(
  bookingId: string,
  reason: string = 'Customer requested cancellation'
): Promise<Booking> {
  const url = `${baseUrl}/v1/bookings/${bookingId}/cancel`;

  console.log(`🚫 Cancelling booking ${bookingId}...`);

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({ reason })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(`Cancellation failed: ${error.error.message}`);
    }

    const booking: Booking = await response.json();

    console.log('✅ Booking cancelled successfully');
    console.log('   Status:', booking.status);
    console.log('   Cancelled At:', booking.cancelledAt);
    console.log('');

    return booking;

  } catch (error) {
    console.error('❌ Error cancelling booking:', (error as Error).message);
    throw error;
  }
}

// ============================================
// Validation Functions
// ============================================

/**
 * Validate booking data before submission
 */
function validateBookingData(bookingData: BookingRequest): void {
  const required: (keyof BookingRequest)[] = [
    'activityId',
    'guestName',
    'guestEmail',
    'partySize',
    'startTime'
  ];

  // Check required fields
  for (const field of required) {
    if (!bookingData[field]) {
      throw new Error(`Missing required field: ${field}`);
    }
  }

  // Validate email format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(bookingData.guestEmail)) {
    throw new Error('Invalid email format');
  }

  // Validate party size
  if (bookingData.partySize < 1) {
    throw new Error('Party size must be at least 1');
  }

  // Validate start time format (ISO 8601)
  try {
    new Date(bookingData.startTime).toISOString();
  } catch (e) {
    throw new Error(
      'Invalid startTime format. Use ISO 8601 with timezone (e.g., 2026-03-15T10:00:00+09:00)'
    );
  }
}

/**
 * Create a booking with validation and error handling
 */
async function createBookingSafe(bookingData: BookingRequest): Promise<Booking> {
  try {
    // Validate data
    validateBookingData(bookingData);

    // Create booking
    const booking = await createBooking(bookingData);

    return booking;

  } catch (error) {
    const errorMessage = (error as Error).message;

    // Handle specific error cases
    if (errorMessage.includes('no_availability')) {
      console.error('⚠️  No availability for this time slot');
      console.error('   Please try a different time');
    } else if (errorMessage.includes('validation_error')) {
      console.error('⚠️  Validation error:', errorMessage);
    } else if (errorMessage.includes('not_found')) {
      console.error('⚠️  Activity not found');
    } else {
      console.error('⚠️  Unexpected error:', errorMessage);
    }

    throw error;
  }
}

// ============================================
// Helper Functions
// ============================================

/**
 * Format booking for display
 */
function formatBooking(booking: Booking): string {
  return `
Booking: ${booking.id}
Activity: ${booking.activityTitle}
Guest: ${booking.guestName} (${booking.guestEmail})
Status: ${booking.status}
Party Size: ${booking.partySize}
Start Time: ${new Date(booking.startTime).toLocaleString()}
Meeting Point: ${booking.meetingPoint}
Confirmation Code: ${booking.confirmationCode}
Total Amount: ¥${booking.totalAmount.toLocaleString()}
`;
}

/**
 * Check if booking can be cancelled
 */
function canBeCancelled(booking: Booking): boolean {
  return booking.status === 'pending' || booking.status === 'confirmed';
}

/**
 * Get bookings by status
 */
function filterByStatus(bookings: Booking[], status: BookingStatus): Booking[] {
  return bookings.filter(b => b.status === status);
}

/**
 * Calculate total revenue from bookings
 */
function calculateTotalRevenue(bookings: Booking[]): number {
  return bookings.reduce((sum, booking) => sum + booking.totalAmount, 0);
}

// ============================================
// Main execution
// ============================================

async function main(): Promise<void> {
  try {
    // Example 1: Create a basic booking
    console.log('Example 1: Create Booking');
    console.log('='.repeat(50));

    const testBooking: BookingRequest = {
      activityId: 'act_sb_123456',
      guestName: 'Jane Doe',
      guestEmail: 'jane.doe@example.com',
      guestPhone: '+81-90-1234-5678',
      partySize: 2,
      startTime: '2026-03-15T10:00:00+09:00',
      language: 'en',
      notes: 'We have luggage with us. Is storage available?'
    };

    const booking = await createBookingSafe(testBooking);

    // Example 2: Get booking details
    console.log('\nExample 2: Get Booking Details');
    console.log('='.repeat(50));
    const retrievedBooking = await getBooking(booking.id);
    console.log(formatBooking(retrievedBooking));

    // Example 3: List all bookings
    console.log('\nExample 3: List Bookings');
    console.log('='.repeat(50));
    const bookings = await listBookings({ limit: 5 });

    // Example 4: Calculate statistics
    console.log('\nExample 4: Booking Statistics');
    console.log('='.repeat(50));
    const confirmedBookings = filterByStatus(bookings.data, 'confirmed');
    const totalRevenue = calculateTotalRevenue(confirmedBookings);
    console.log(`Confirmed bookings: ${confirmedBookings.length}`);
    console.log(`Total revenue: ¥${totalRevenue.toLocaleString()}\n`);

    // Example 5: Cancel booking (uncomment to test)
    // console.log('\nExample 5: Cancel Booking');
    // console.log('='.repeat(50));
    // if (canBeCancelled(booking)) {
    //   await cancelBooking(booking.id, 'Testing cancellation flow');
    // }

    console.log('✅ All examples completed successfully!');

  } catch (error) {
    console.error('❌ Main execution failed:', (error as Error).message);
    process.exit(1);
  }
}

// Run if executed directly
if (require.main === module) {
  main();
}

// Export functions and types
export {
  BookingStatus,
  BookingRequest,
  Booking,
  BookingsResponse,
  ListBookingsFilters,
  createBooking,
  createBookingSafe,
  getBooking,
  listBookings,
  cancelBooking,
  validateBookingData,
  formatBooking,
  canBeCancelled,
  filterByStatus,
  calculateTotalRevenue
};
