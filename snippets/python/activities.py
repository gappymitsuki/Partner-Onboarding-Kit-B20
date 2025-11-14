"""
Gappy API - Activities Example (Python)

This example demonstrates how to fetch activities from the Gappy API.

Prerequisites:
- Python 3.7+
- requests: pip install requests
- python-dotenv: pip install python-dotenv

Setup:
1. Create a .env file with GAPPY_API_BASE_URL_SANDBOX and GAPPY_API_KEY_SANDBOX
2. Run: python snippets/python/activities.py
"""

import os
import requests
from typing import Dict, List, Optional
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Configuration
BASE_URL = os.environ.get('GAPPY_API_BASE_URL_SANDBOX')
API_KEY = os.environ.get('GAPPY_API_KEY_SANDBOX')


def get_activities(area: str = 'Shibuya', limit: int = 10) -> Dict:
    """
    Fetch activities from Gappy API

    Args:
        area: Area to search (e.g., "Shibuya")
        limit: Maximum number of results

    Returns:
        Dictionary containing activities data
    """
    url = f"{BASE_URL}/v1/activities"

    headers = {
        'Authorization': f'Bearer {API_KEY}',
        'Accept': 'application/json'
    }

    params = {
        'area': area,
        'limit': limit
    }

    print(f"🔍 Fetching activities in {area}...")

    try:
        response = requests.get(url, headers=headers, params=params)
        response.raise_for_status()

        data = response.json()

        print(f"✅ Found {data['meta']['total']} activities in {area}")
        print(f"📄 Showing {len(data['data'])} results\n")

        # Display activities
        for index, activity in enumerate(data['data'], 1):
            print(f"{index}. {activity['title']}")
            print(f"   ID: {activity['id']}")
            print(f"   Duration: {activity['duration']} minutes")
            print(f"   Price: ¥{activity['price']:,}")
            print(f"   Area: {activity['area']}")
            print(f"   Rating: {activity['rating']} ⭐ ({activity['reviewCount']} reviews)")
            print()

        return data

    except requests.exceptions.HTTPError as e:
        print(f"❌ HTTP error: {e}")
        if e.response is not None:
            error_detail = e.response.json()
            print(f"   {error_detail.get('error', {}).get('message', 'Unknown error')}")
        raise
    except requests.exceptions.RequestException as e:
        print(f"❌ Error fetching activities: {e}")
        raise


def get_activity_by_id(activity_id: str) -> Dict:
    """
    Get a single activity by ID

    Args:
        activity_id: Activity ID

    Returns:
        Dictionary containing activity details
    """
    url = f"{BASE_URL}/v1/activities/{activity_id}"

    headers = {
        'Authorization': f'Bearer {API_KEY}',
        'Accept': 'application/json'
    }

    print(f"🔍 Fetching activity {activity_id}...")

    try:
        response = requests.get(url, headers=headers)

        if response.status_code == 404:
            raise ValueError(f"Activity not found: {activity_id}")

        response.raise_for_status()

        activity = response.json()

        print(f"✅ {activity['title']}")
        print(f"   {activity['description']}")
        print(f"   Meeting Point: {activity['meetingPoint']}")
        print()

        return activity

    except requests.exceptions.RequestException as e:
        print(f"❌ Error fetching activity: {e}")
        raise


def search_activities(filters: Optional[Dict] = None) -> Dict:
    """
    Search activities with multiple filters

    Args:
        filters: Dictionary of search filters
            - area: str
            - category: str
            - minDuration: int
            - maxDuration: int
            - minPrice: int
            - maxPrice: int
            - limit: int
            - offset: int

    Returns:
        Dictionary containing filtered activities
    """
    if filters is None:
        filters = {}

    url = f"{BASE_URL}/v1/activities"

    headers = {
        'Authorization': f'Bearer {API_KEY}',
        'Accept': 'application/json'
    }

    print(f"🔍 Searching with filters: {filters}")

    try:
        response = requests.get(url, headers=headers, params=filters)
        response.raise_for_status()

        data = response.json()

        print(f"✅ Found {data['meta']['total']} matching activities\n")

        return data

    except requests.exceptions.RequestException as e:
        print(f"❌ Error searching activities: {e}")
        raise


def get_all_activities(area: str = 'Shibuya') -> List[Dict]:
    """
    Fetch all activities with pagination

    Args:
        area: Area to search

    Returns:
        List of all activities
    """
    all_activities = []
    offset = 0
    limit = 20
    has_more = True

    print(f"🔄 Fetching all activities in {area}...")

    while has_more:
        url = f"{BASE_URL}/v1/activities"

        headers = {
            'Authorization': f'Bearer {API_KEY}',
            'Accept': 'application/json'
        }

        params = {
            'area': area,
            'limit': limit,
            'offset': offset
        }

        response = requests.get(url, headers=headers, params=params)
        response.raise_for_status()

        data = response.json()
        all_activities.extend(data['data'])

        has_more = data['meta']['hasMore']
        offset += limit

        print(f"   Fetched {len(all_activities)} of {data['meta']['total']}...")

    print(f"✅ Fetched all {len(all_activities)} activities\n")

    return all_activities


# ============================================
# Helper Functions
# ============================================

def format_activity(activity: Dict) -> str:
    """Format activity for display"""
    return f"""
Activity: {activity['title']}
ID: {activity['id']}
Area: {activity['area']} | Category: {activity['category']}
Duration: {activity['duration']} minutes
Price: ¥{activity['price']:,}
Rating: {activity['rating']} ⭐ ({activity['reviewCount']} reviews)
Meeting Point: {activity['meetingPoint']}
"""


def filter_by_price(activities: List[Dict], min_price: int, max_price: int) -> List[Dict]:
    """Filter activities by price range"""
    return [
        a for a in activities
        if min_price <= a['price'] <= max_price
    ]


def sort_by_rating(activities: List[Dict], descending: bool = True) -> List[Dict]:
    """Sort activities by rating"""
    return sorted(
        activities,
        key=lambda a: a['rating'],
        reverse=descending
    )


def get_top_rated(activities: List[Dict], count: int = 5) -> List[Dict]:
    """Get top-rated activities"""
    return sort_by_rating(activities)[:count]


def group_by_area(activities: List[Dict]) -> Dict[str, List[Dict]]:
    """Group activities by area"""
    grouped = {}
    for activity in activities:
        area = activity['area']
        if area not in grouped:
            grouped[area] = []
        grouped[area].append(activity)
    return grouped


# ============================================
# Main execution
# ============================================

def main():
    """Main execution function"""
    try:
        # Example 1: Get basic activities list
        print('Example 1: Basic Activities List')
        print('=' * 50)
        activities_data = get_activities('Shibuya', 5)

        # Example 2: Search with filters
        print('\nExample 2: Filtered Search')
        print('=' * 50)
        filtered_data = search_activities({
            'area': 'Shibuya',
            'category': 'culture',
            'maxPrice': 5000,
            'limit': 5
        })

        # Example 3: Process results with helper functions
        print('\nExample 3: Process Results')
        print('=' * 50)
        activities = activities_data['data']
        top_rated = get_top_rated(activities, 3)
        print('Top 3 highest rated activities:')
        for index, activity in enumerate(top_rated, 1):
            print(f"{index}. {activity['title']} - {activity['rating']} ⭐")
        print()

        # Example 4: Filter by price
        print('\nExample 4: Filter by Price')
        print('=' * 50)
        affordable = filter_by_price(activities, 0, 3000)
        print(f'Found {len(affordable)} activities under ¥3,000')
        for activity in affordable:
            print(f"- {activity['title']}: ¥{activity['price']:,}")
        print()

        # Example 5: Get single activity (uncomment and replace ID)
        # print('\nExample 5: Single Activity')
        # print('=' * 50)
        # activity = get_activity_by_id('act_sb_123456')
        # print(format_activity(activity))

        print('✅ All examples completed successfully!')

    except Exception as e:
        print(f'❌ Main execution failed: {e}')
        raise


if __name__ == '__main__':
    main()
