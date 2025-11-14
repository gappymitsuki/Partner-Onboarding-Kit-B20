"""
Gappy API - Booking Example (Python)

This example demonstrates how to create and manage bookings via the Gappy API.

Prerequisites:
- Python 3.7+
- requests: pip install requests
- python-dotenv: pip install python-dotenv

Setup:
1. Create a .env file with GAPPY_API_BASE_URL_SANDBOX and GAPPY_API_KEY_SANDBOX
2. Run: python snippets/python/booking.py
"""

import os
import re
import requests
from typing import Dict, List, Optional
from datetime import datetime, timezone, timedelta
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Configuration
BASE_URL = os.environ.get('GAPPY_API_BASE_URL_SANDBOX')
API_KEY = os.environ.get('GAPPY_API_KEY_SANDBOX')


def create_booking(booking_data: Dict) -> Dict:
    """
    Create a booking

    Args:
        booking_data: Dictionary containing booking information
            - activityId: str (required)
            - guestName: str (required)
            - guestEmail: str (required)
            - guestPhone: str (optional)
            - partySize: int (required)
            - startTime: str (required, ISO 8601 with timezone)
            - language: str (optional)
            - notes: str (optional)
            - specialRequirements: List[str] (optional)
            - referenceId: str (optional)

    Returns:
        Dictionary containing created booking
    """
    url = f"{BASE_URL}/v1/bookings"

    headers = {
        'Authorization': f'Bearer {API_KEY}',
        'Content-Type': 'application/json',
        'Accept': 'application/json'
    }

    print('📝 Creating booking...')
    print(f"Guest: {booking_data['guestName']}")
    print(f"Activity: {booking_data['activityId']}")
    print(f"Party Size: {booking_data['partySize']}")
    print(f"Start Time: {booking_data['startTime']}")
    print()

    try:
        response = requests.post(url, json=booking_data, headers=headers)
        response.raise_for_status()

        booking = response.json()

        print('✅ Booking created successfully!')
        print(f"   Booking ID: {booking['id']}")
        print(f"   Status: {booking['status']}")
        print(f"   Confirmation Code: {booking['confirmationCode']}")
        print(f"   Total Amount: ¥{booking['totalAmount']:,}")
        print(f"   Meeting Point: {booking['meetingPoint']}")
        print()

        return booking

    except requests.exceptions.HTTPError as e:
        print(f"❌ Booking failed: {e}")
        if e.response is not None:
            error_detail = e.response.json()
            print(f"   {error_detail.get('error', {}).get('message', 'Unknown error')}")
        raise
    except requests.exceptions.RequestException as e:
        print(f"❌ Error creating booking: {e}")
        raise


def get_booking(booking_id: str) -> Dict:
    """
    Get booking details

    Args:
        booking_id: Booking ID

    Returns:
        Dictionary containing booking details
    """
    url = f"{BASE_URL}/v1/bookings/{booking_id}"

    headers = {
        'Authorization': f'Bearer {API_KEY}',
        'Accept': 'application/json'
    }

    print(f"🔍 Fetching booking {booking_id}...")

    try:
        response = requests.get(url, headers=headers)

        if response.status_code == 404:
            raise ValueError(f"Booking not found: {booking_id}")

        response.raise_for_status()

        booking = response.json()

        print('✅ Booking Details:')
        print(f"   Activity: {booking['activityTitle']}")
        print(f"   Guest: {booking['guestName']}")
        print(f"   Status: {booking['status']}")
        print(f"   Start Time: {booking['startTime']}")
        print()

        return booking

    except requests.exceptions.RequestException as e:
        print(f"❌ Error fetching booking: {e}")
        raise


def list_bookings(filters: Optional[Dict] = None) -> Dict:
    """
    List all bookings

    Args:
        filters: Dictionary of filter options
            - status: str (pending, confirmed, cancelled, completed)
            - limit: int
            - offset: int

    Returns:
        Dictionary containing bookings list
    """
    if filters is None:
        filters = {}

    url = f"{BASE_URL}/v1/bookings"

    headers = {
        'Authorization': f'Bearer {API_KEY}',
        'Accept': 'application/json'
    }

    print('📋 Fetching bookings...')

    try:
        response = requests.get(url, headers=headers, params=filters)
        response.raise_for_status()

        data = response.json()

        print(f"✅ Found {data['meta']['total']} bookings")
        print(f"   Showing {len(data['data'])} results\n")

        for index, booking in enumerate(data['data'], 1):
            print(f"{index}. {booking['activityTitle']}")
            print(f"   Booking ID: {booking['id']}")
            print(f"   Guest: {booking['guestName']}")
            print(f"   Status: {booking['status']}")
            print(f"   Date: {datetime.fromisoformat(booking['startTime']).strftime('%Y-%m-%d')}")
            print()

        return data

    except requests.exceptions.RequestException as e:
        print(f"❌ Error fetching bookings: {e}")
        raise


def cancel_booking(booking_id: str, reason: str = 'Customer requested cancellation') -> Dict:
    """
    Cancel a booking

    Args:
        booking_id: Booking ID
        reason: Cancellation reason

    Returns:
        Dictionary containing cancelled booking
    """
    url = f"{BASE_URL}/v1/bookings/{booking_id}/cancel"

    headers = {
        'Authorization': f'Bearer {API_KEY}',
        'Content-Type': 'application/json',
        'Accept': 'application/json'
    }

    payload = {'reason': reason}

    print(f"🚫 Cancelling booking {booking_id}...")

    try:
        response = requests.post(url, json=payload, headers=headers)
        response.raise_for_status()

        booking = response.json()

        print('✅ Booking cancelled successfully')
        print(f"   Status: {booking['status']}")
        print(f"   Cancelled At: {booking.get('cancelledAt', 'N/A')}")
        print()

        return booking

    except requests.exceptions.RequestException as e:
        print(f"❌ Error cancelling booking: {e}")
        raise


# ============================================
# Validation Functions
# ============================================

def validate_booking_data(booking_data: Dict) -> None:
    """
    Validate booking data before submission

    Args:
        booking_data: Booking data to validate

    Raises:
        ValueError: If validation fails
    """
    required = ['activityId', 'guestName', 'guestEmail', 'partySize', 'startTime']

    # Check required fields
    for field in required:
        if field not in booking_data or not booking_data[field]:
            raise ValueError(f"Missing required field: {field}")

    # Validate email format
    email_regex = r'^[^\s@]+@[^\s@]+\.[^\s@]+$'
    if not re.match(email_regex, booking_data['guestEmail']):
        raise ValueError('Invalid email format')

    # Validate party size
    if booking_data['partySize'] < 1:
        raise ValueError('Party size must be at least 1')

    # Validate start time format (ISO 8601)
    try:
        datetime.fromisoformat(booking_data['startTime'])
    except ValueError:
        raise ValueError(
            'Invalid startTime format. Use ISO 8601 with timezone '
            '(e.g., 2026-03-15T10:00:00+09:00)'
        )


def create_booking_safe(booking_data: Dict) -> Dict:
    """
    Create a booking with validation and error handling

    Args:
        booking_data: Booking information

    Returns:
        Dictionary containing created booking
    """
    try:
        # Validate data
        validate_booking_data(booking_data)

        # Create booking
        booking = create_booking(booking_data)

        return booking

    except ValueError as e:
        print(f"⚠️  Validation error: {e}")
        raise
    except requests.exceptions.HTTPError as e:
        # Handle specific error cases
        if e.response is not None:
            error = e.response.json().get('error', {})
            error_code = error.get('code', '')

            if error_code == 'no_availability':
                print('⚠️  No availability for this time slot')
                print('   Please try a different time')
            elif error_code == 'validation_error':
                print(f"⚠️  Validation error: {error.get('message')}")
            elif error_code == 'not_found':
                print('⚠️  Activity not found')
            else:
                print(f"⚠️  API error: {error.get('message')}")

        raise


# ============================================
# Helper Functions
# ============================================

def format_booking(booking: Dict) -> str:
    """Format booking for display"""
    start_time = datetime.fromisoformat(booking['startTime'])

    return f"""
Booking: {booking['id']}
Activity: {booking['activityTitle']}
Guest: {booking['guestName']} ({booking['guestEmail']})
Status: {booking['status']}
Party Size: {booking['partySize']}
Start Time: {start_time.strftime('%Y-%m-%d %H:%M %Z')}
Meeting Point: {booking['meetingPoint']}
Confirmation Code: {booking['confirmationCode']}
Total Amount: ¥{booking['totalAmount']:,}
"""


def can_be_cancelled(booking: Dict) -> bool:
    """Check if booking can be cancelled"""
    return booking['status'] in ['pending', 'confirmed']


def filter_by_status(bookings: List[Dict], status: str) -> List[Dict]:
    """Get bookings by status"""
    return [b for b in bookings if b['status'] == status]


def calculate_total_revenue(bookings: List[Dict]) -> int:
    """Calculate total revenue from bookings"""
    return sum(booking['totalAmount'] for booking in bookings)


def get_upcoming_bookings(bookings: List[Dict]) -> List[Dict]:
    """Get upcoming bookings (future start time)"""
    now = datetime.now(timezone.utc)
    return [
        b for b in bookings
        if datetime.fromisoformat(b['startTime']) > now
    ]


def generate_iso_time(year: int, month: int, day: int, hour: int, minute: int = 0) -> str:
    """
    Generate ISO 8601 timestamp with JST timezone

    Args:
        year: Year
        month: Month (1-12)
        day: Day (1-31)
        hour: Hour (0-23)
        minute: Minute (0-59)

    Returns:
        ISO 8601 formatted string with JST timezone
    """
    jst = timezone(timedelta(hours=9))
    dt = datetime(year, month, day, hour, minute, tzinfo=jst)
    return dt.isoformat()


# ============================================
# Main execution
# ============================================

def main():
    """Main execution function"""
    try:
        # Example 1: Create a basic booking
        print('Example 1: Create Booking')
        print('=' * 50)

        test_booking = {
            'activityId': 'act_sb_123456',
            'guestName': 'Jane Doe',
            'guestEmail': 'jane.doe@example.com',
            'guestPhone': '+81-90-1234-5678',
            'partySize': 2,
            'startTime': generate_iso_time(2026, 3, 15, 10, 0),
            'language': 'en',
            'notes': 'We have luggage with us. Is storage available?'
        }

        booking = create_booking_safe(test_booking)

        # Example 2: Get booking details
        print('\nExample 2: Get Booking Details')
        print('=' * 50)
        retrieved_booking = get_booking(booking['id'])
        print(format_booking(retrieved_booking))

        # Example 3: List all bookings
        print('\nExample 3: List Bookings')
        print('=' * 50)
        bookings_data = list_bookings({'limit': 5})

        # Example 4: Calculate statistics
        print('\nExample 4: Booking Statistics')
        print('=' * 50)
        all_bookings = bookings_data['data']
        confirmed_bookings = filter_by_status(all_bookings, 'confirmed')
        total_revenue = calculate_total_revenue(confirmed_bookings)
        print(f'Confirmed bookings: {len(confirmed_bookings)}')
        print(f'Total revenue: ¥{total_revenue:,}\n')

        # Example 5: Check cancellable bookings
        print('\nExample 5: Cancellable Bookings')
        print('=' * 50)
        cancellable = [b for b in all_bookings if can_be_cancelled(b)]
        print(f'Found {len(cancellable)} cancellable bookings')
        for booking_item in cancellable:
            print(f"- {booking_item['id']}: {booking_item['activityTitle']}")
        print()

        # Example 6: Cancel booking (uncomment to test)
        # print('\nExample 6: Cancel Booking')
        # print('=' * 50)
        # if can_be_cancelled(booking):
        #     cancel_booking(booking['id'], 'Testing cancellation flow')

        print('✅ All examples completed successfully!')

    except Exception as e:
        print(f'❌ Main execution failed: {e}')
        raise


if __name__ == '__main__':
    main()
