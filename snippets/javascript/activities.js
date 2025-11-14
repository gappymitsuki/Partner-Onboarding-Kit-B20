/**
 * Gappy API - Activities Example (JavaScript/Node.js)
 *
 * This example demonstrates how to fetch activities from the Gappy API.
 *
 * Prerequisites:
 * - Node.js 18+ (or use node-fetch for older versions)
 * - dotenv package: npm install dotenv
 *
 * Setup:
 * 1. Create a .env file with GAPPY_API_BASE_URL_SANDBOX and GAPPY_API_KEY_SANDBOX
 * 2. Run: node snippets/javascript/activities.js
 */

require('dotenv').config();

// Configuration
const baseUrl = process.env.GAPPY_API_BASE_URL_SANDBOX;
const apiKey = process.env.GAPPY_API_KEY_SANDBOX;

/**
 * Fetch activities from Gappy API
 * @param {string} area - Area to search (e.g., "Shibuya")
 * @param {number} limit - Maximum number of results
 * @returns {Promise<Object>} Activities data
 */
async function getActivities(area = 'Shibuya', limit = 10) {
  const url = `${baseUrl}/v1/activities?area=${encodeURIComponent(area)}&limit=${limit}`;

  console.log(`🔍 Fetching activities in ${area}...`);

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

    console.log(`✅ Found ${data.meta.total} activities in ${area}`);
    console.log(`📄 Showing ${data.data.length} results\n`);

    // Display activities
    data.data.forEach((activity, index) => {
      console.log(`${index + 1}. ${activity.title}`);
      console.log(`   ID: ${activity.id}`);
      console.log(`   Duration: ${activity.duration} minutes`);
      console.log(`   Price: ¥${activity.price.toLocaleString()}`);
      console.log(`   Area: ${activity.area}`);
      console.log(`   Rating: ${activity.rating} ⭐ (${activity.reviewCount} reviews)`);
      console.log('');
    });

    return data;

  } catch (error) {
    console.error('❌ Error fetching activities:', error.message);
    throw error;
  }
}

/**
 * Get a single activity by ID
 * @param {string} activityId - Activity ID
 * @returns {Promise<Object>} Activity details
 */
async function getActivityById(activityId) {
  const url = `${baseUrl}/v1/activities/${activityId}`;

  console.log(`🔍 Fetching activity ${activityId}...`);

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
        throw new Error(`Activity not found: ${activityId}`);
      }
      const error = await response.json();
      throw new Error(`API error: ${error.error.message}`);
    }

    const activity = await response.json();

    console.log(`✅ ${activity.title}`);
    console.log(`   ${activity.description}`);
    console.log(`   Meeting Point: ${activity.meetingPoint}`);
    console.log('');

    return activity;

  } catch (error) {
    console.error('❌ Error fetching activity:', error.message);
    throw error;
  }
}

/**
 * Search activities with multiple filters
 * @param {Object} filters - Search filters
 * @returns {Promise<Object>} Filtered activities
 */
async function searchActivities(filters = {}) {
  const params = new URLSearchParams();

  if (filters.area) params.append('area', filters.area);
  if (filters.category) params.append('category', filters.category);
  if (filters.minDuration) params.append('minDuration', filters.minDuration);
  if (filters.maxDuration) params.append('maxDuration', filters.maxDuration);
  if (filters.minPrice) params.append('minPrice', filters.minPrice);
  if (filters.maxPrice) params.append('maxPrice', filters.maxPrice);
  if (filters.limit) params.append('limit', filters.limit);
  if (filters.offset) params.append('offset', filters.offset);

  const url = `${baseUrl}/v1/activities?${params.toString()}`;

  console.log('🔍 Searching with filters:', filters);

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

    console.log(`✅ Found ${data.meta.total} matching activities\n`);

    return data;

  } catch (error) {
    console.error('❌ Error searching activities:', error.message);
    throw error;
  }
}

/**
 * Fetch all activities with pagination
 * @param {string} area - Area to search
 * @returns {Promise<Array>} All activities
 */
async function getAllActivities(area = 'Shibuya') {
  const allActivities = [];
  let offset = 0;
  const limit = 20;
  let hasMore = true;

  console.log(`🔄 Fetching all activities in ${area}...`);

  while (hasMore) {
    const url = `${baseUrl}/v1/activities?area=${encodeURIComponent(area)}&limit=${limit}&offset=${offset}`;

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Accept': 'application/json'
      }
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch activities at offset ${offset}`);
    }

    const data = await response.json();
    allActivities.push(...data.data);

    hasMore = data.meta.hasMore;
    offset += limit;

    console.log(`   Fetched ${allActivities.length} of ${data.meta.total}...`);
  }

  console.log(`✅ Fetched all ${allActivities.length} activities\n`);

  return allActivities;
}

// ============================================
// Main execution
// ============================================

async function main() {
  try {
    // Example 1: Get basic activities list
    console.log('Example 1: Basic Activities List');
    console.log('='.repeat(50));
    await getActivities('Shibuya', 5);

    // Example 2: Search with filters
    console.log('\nExample 2: Filtered Search');
    console.log('='.repeat(50));
    await searchActivities({
      area: 'Shibuya',
      category: 'culture',
      maxPrice: 5000,
      limit: 5
    });

    // Example 3: Get single activity (uncomment and replace ID)
    // console.log('\nExample 3: Single Activity');
    // console.log('='.repeat(50));
    // await getActivityById('act_sb_123456');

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
  getActivities,
  getActivityById,
  searchActivities,
  getAllActivities
};
