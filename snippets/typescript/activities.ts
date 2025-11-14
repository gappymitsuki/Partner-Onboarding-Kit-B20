/**
 * Gappy API - Activities Example (TypeScript)
 *
 * This example demonstrates how to fetch activities from the Gappy API with TypeScript.
 *
 * Prerequisites:
 * - Node.js 18+
 * - TypeScript: npm install -D typescript @types/node
 * - dotenv: npm install dotenv
 * - ts-node (for running): npm install -D ts-node
 *
 * Setup:
 * 1. Create a .env file with GAPPY_API_BASE_URL_SANDBOX and GAPPY_API_KEY_SANDBOX
 * 2. Run: npx ts-node snippets/typescript/activities.ts
 */

import dotenv from 'dotenv';
dotenv.config();

// ============================================
// Type Definitions
// ============================================

interface Activity {
  id: string;
  title: string;
  description: string;
  area: string;
  category: string;
  duration: number;
  price: number;
  currency: string;
  images: string[];
  availableSlots: number;
  rating: number;
  reviewCount: number;
  meetingPoint: string;
  includedItems: string[];
}

interface ActivitiesResponse {
  data: Activity[];
  meta: {
    total: number;
    limit: number;
    offset: number;
    hasMore: boolean;
  };
}

interface SearchFilters {
  area?: string;
  category?: string;
  minDuration?: number;
  maxDuration?: number;
  minPrice?: number;
  maxPrice?: number;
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
 * Fetch activities from Gappy API
 */
async function getActivities(
  area: string = 'Shibuya',
  limit: number = 10
): Promise<ActivitiesResponse> {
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

    const data: ActivitiesResponse = await response.json();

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
    console.error('❌ Error fetching activities:', (error as Error).message);
    throw error;
  }
}

/**
 * Get a single activity by ID
 */
async function getActivityById(activityId: string): Promise<Activity> {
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

    const activity: Activity = await response.json();

    console.log(`✅ ${activity.title}`);
    console.log(`   ${activity.description}`);
    console.log(`   Meeting Point: ${activity.meetingPoint}`);
    console.log('');

    return activity;

  } catch (error) {
    console.error('❌ Error fetching activity:', (error as Error).message);
    throw error;
  }
}

/**
 * Search activities with multiple filters
 */
async function searchActivities(filters: SearchFilters = {}): Promise<ActivitiesResponse> {
  const params = new URLSearchParams();

  if (filters.area) params.append('area', filters.area);
  if (filters.category) params.append('category', filters.category);
  if (filters.minDuration) params.append('minDuration', filters.minDuration.toString());
  if (filters.maxDuration) params.append('maxDuration', filters.maxDuration.toString());
  if (filters.minPrice) params.append('minPrice', filters.minPrice.toString());
  if (filters.maxPrice) params.append('maxPrice', filters.maxPrice.toString());
  if (filters.limit) params.append('limit', filters.limit.toString());
  if (filters.offset) params.append('offset', filters.offset.toString());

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

    const data: ActivitiesResponse = await response.json();

    console.log(`✅ Found ${data.meta.total} matching activities\n`);

    return data;

  } catch (error) {
    console.error('❌ Error searching activities:', (error as Error).message);
    throw error;
  }
}

/**
 * Fetch all activities with pagination
 */
async function getAllActivities(area: string = 'Shibuya'): Promise<Activity[]> {
  const allActivities: Activity[] = [];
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

    const data: ActivitiesResponse = await response.json();
    allActivities.push(...data.data);

    hasMore = data.meta.hasMore;
    offset += limit;

    console.log(`   Fetched ${allActivities.length} of ${data.meta.total}...`);
  }

  console.log(`✅ Fetched all ${allActivities.length} activities\n`);

  return allActivities;
}

// ============================================
// Helper Functions
// ============================================

/**
 * Format activity for display
 */
function formatActivity(activity: Activity): string {
  return `
Activity: ${activity.title}
ID: ${activity.id}
Area: ${activity.area} | Category: ${activity.category}
Duration: ${activity.duration} minutes
Price: ¥${activity.price.toLocaleString()}
Rating: ${activity.rating} ⭐ (${activity.reviewCount} reviews)
Meeting Point: ${activity.meetingPoint}
`;
}

/**
 * Filter activities by price range
 */
function filterByPrice(activities: Activity[], minPrice: number, maxPrice: number): Activity[] {
  return activities.filter(a => a.price >= minPrice && a.price <= maxPrice);
}

/**
 * Sort activities by rating
 */
function sortByRating(activities: Activity[], descending: boolean = true): Activity[] {
  return [...activities].sort((a, b) =>
    descending ? b.rating - a.rating : a.rating - b.rating
  );
}

// ============================================
// Main execution
// ============================================

async function main(): Promise<void> {
  try {
    // Example 1: Get basic activities list
    console.log('Example 1: Basic Activities List');
    console.log('='.repeat(50));
    const activities = await getActivities('Shibuya', 5);

    // Example 2: Search with filters
    console.log('\nExample 2: Filtered Search');
    console.log('='.repeat(50));
    const filtered = await searchActivities({
      area: 'Shibuya',
      category: 'culture',
      maxPrice: 5000,
      limit: 5
    });

    // Example 3: Process results with helper functions
    console.log('\nExample 3: Process Results');
    console.log('='.repeat(50));
    const topRated = sortByRating(activities.data).slice(0, 3);
    console.log('Top 3 highest rated activities:');
    topRated.forEach((activity, index) => {
      console.log(`${index + 1}. ${activity.title} - ${activity.rating} ⭐`);
    });
    console.log('');

    // Example 4: Get single activity (uncomment and replace ID)
    // console.log('\nExample 4: Single Activity');
    // console.log('='.repeat(50));
    // const activity = await getActivityById('act_sb_123456');
    // console.log(formatActivity(activity));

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
  Activity,
  ActivitiesResponse,
  SearchFilters,
  getActivities,
  getActivityById,
  searchActivities,
  getAllActivities,
  formatActivity,
  filterByPrice,
  sortByRating
};
