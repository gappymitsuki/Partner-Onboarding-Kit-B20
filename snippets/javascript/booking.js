/**
 * Gappy API - Booking Example (JavaScript/Node.js)
 *
 * This example demonstrates how to create and manage bookings via the Gappy API.
 *
 * Prerequisites:
 * - Node.js 18+ (or use node-fetch for older versions)
 * - dotenv package: npm install dotenv
 *
 * Setup:
 * 1. Create a .env file with GAPPY_API_BASE_URL_SANDBOX and GAPPY_API_KEY_SANDBOX
 * 2. Run: node snippets/javascript/booking.js
 */

require('dotenv').config();

// Configuration
const baseUrl = process.env.GAPPY_API_BASE_URL_SANDBOX;
const apiKey = process.env.GAPPY_API_KEY_SANDBOX;

/**
 * Create a booking
 * @param {Object} bookingData - Booking information
 * @returns {Promise<Object>} Created booking
 */
async function createBooking(bookingData) {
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

    const booking = await response.json();

    console.log('✅ Booking created successfully!');
    console.log('   Booking ID:', booking.id);
    console.log('   Status:', booking.status);
    console.log('   Confirmation Code:', booking.confirmationCode);
    console.log('   Total Amount: ¥' + booking.totalAmount.toLocaleString());
    console.log('   Meeting Point:', booking.meetingPoint);
    console.log('');

    return booking;

  } catch (error) {
    console.error('❌ Error creating booking:', error.message);
    throw error;
  }
}

/**
 * Get booking details
 * @param {string} bookingId - Booking ID
 * @returns {Promise<Object>} Booking details
 */
async function getBooking(bookingId) {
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

    const booking = await response.json();

    console.log('✅ Booking Details:');
    console.log('   Activity:', booking.activityTitle);
    console.log('   Guest:', booking.guestName);
    console.log('   Status:', booking.status);
    console.log('   Start Time:', booking.startTime);
    console.log('');

    return booking;

  } catch (error) {
    console.error('❌ Error fetching booking:', error.message);
    throw error;
  }
}

/**
 * List all bookings
 * @param {Object} filters - Filter options
 * @returns {Promise<Object>} Bookings list
 */
async function listBookings(filters = {}) {
  const params = new URLSearchParams();

  if (filters.status) params.append('status', filters.status);
  if (filters.limit) params.append('limit', filters.limit);
  if (filters.offset) params.append('offset', filters.offset);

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

    const data = await response.json();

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
    console.error('❌ Error fetching bookings:', error.message);
    throw error;
  }
}

/**
 * Cancel a booking
 * @param {string} bookingId - Booking ID
 * @param {string} reason - Cancellation reason
 * @returns {Promise<Object>} Cancelled booking
 */
async function cancelBooking(bookingId, reason = 'Customer requested cancellation') {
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

    const booking = await response.json();

    console.log('✅ Booking cancelled successfully');
    console.log('   Status:', booking.status);
    console.log('   Cancelled At:', booking.cancelledAt);
    console.log('');

    return booking;

  } catch (error) {
    console.error('❌ Error cancelling booking:', error.message);
    throw error;
  }
}

/**
 * Validate booking data before submission
 * @param {Object} bookingData - Booking data to validate
 * @returns {boolean} True if valid
 * @throws {Error} If validation fails
 */
function validateBookingData(bookingData) {
  const required = ['activityId', 'guestName', 'guestEmail', 'partySize', 'startTime'];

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
    throw new Error('Invalid startTime format. Use ISO 8601 with timezone (e.g., 2026-03-15T10:00:00+09:00)');
  }

  return true;
}

/**
 * Create a booking with validation and error handling
 * @param {Object} bookingData - Booking information
 * @returns {Promise<Object>} Created booking
 */
async function createBookingSafe(bookingData) {
  try {
    // Validate data
    validateBookingData(bookingData);

    // Create booking
    const booking = await createBooking(bookingData);

    return booking;

  } catch (error) {
    // Handle specific error cases
    if (error.message.includes('no_availability')) {
      console.error('⚠️  No availability for this time slot');
      console.error('   Please try a different time');
    } else if (error.message.includes('validation_error')) {
      console.error('⚠️  Validation error:', error.message);
    } else if (error.message.includes('not_found')) {
      console.error('⚠️  Activity not found');
    } else {
      console.error('⚠️  Unexpected error:', error.message);
    }

    throw error;
  }
}

// ============================================
// Example usage
// ============================================

async function main() {
  try {
    // Example 1: Create a basic booking
    console.log('Example 1: Create Booking');
    console.log('='.repeat(50));

    const testBooking = {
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
    await getBooking(booking.id);

    // Example 3: List all bookings
    console.log('\nExample 3: List Bookings');
    console.log('='.repeat(50));
    await listBookings({ limit: 5 });

    // Example 4: Cancel booking (uncomment to test)
    // console.log('\nExample 4: Cancel Booking');
    // console.log('='.repeat(50));
    // await cancelBooking(booking.id, 'Testing cancellation flow');

    console.log('✅ All examples completed successfully!');

  } catch (error) {
    console.error('❌ Main execution failed:', error.message);
    process.exit(1);
  }
}

// Run if executed directly
if (require.main === module) {
  main();
}

// Export functions for use in other modules
module.exports = {
  createBooking,
  createBookingSafe,
  getBooking,
  listBookings,
  cancelBooking,
  validateBookingData
};
