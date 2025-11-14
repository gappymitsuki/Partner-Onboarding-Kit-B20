# First Booking API Call

**最初の予約API呼び出し**

このステップでは、Gappy APIを通じて最初の予約を作成します。

---

## Overview

Now that you can retrieve activities, let's create a booking! This is the core functionality that allows travelers to reserve activities through your platform.

**Time required:** 20-25 minutes

**What you'll learn:**
- How to construct booking requests
- Required and optional booking fields
- How to handle booking responses
- Safe testing practices in sandbox

---

## The Bookings Endpoint

### Endpoint Details

**POST** `/v1/bookings`

Creates a new booking for an activity.

**Base URL:**
- Sandbox: `https://sandbox-api.gappy.example.com`
- Production: `https://api.gappy.example.com`

**Authentication:** Bearer token (your API key)

### Request Body

```json
{
  "activityId": "act_sb_123456",
  "guestName": "Jane Doe",
  "guestEmail": "jane.doe@example.com",
  "guestPhone": "+81-90-1234-5678",
  "partySize": 2,
  "startTime": "2026-03-15T10:00:00+09:00",
  "language": "en",
  "notes": "We have two large suitcases. Is storage available?",
  "specialRequirements": [
    "wheelchair_accessible",
    "vegetarian_options"
  ]
}
```

### Required Fields

| Field | Type | Description | Example |
|-------|------|-------------|---------|
| `activityId` | string | Activity ID from `/v1/activities` | `act_sb_123456` |
| `guestName` | string | Full name of primary guest | `Jane Doe` |
| `guestEmail` | string | Email for confirmation | `jane@example.com` |
| `partySize` | integer | Number of people (min: 1) | `2` |
| `startTime` | string | ISO 8601 datetime with timezone | `2026-03-15T10:00:00+09:00` |

### Optional Fields

| Field | Type | Description |
|-------|------|-------------|
| `guestPhone` | string | Contact phone number |
| `language` | string | Preferred language (`en`, `ja`, `zh`, etc.) |
| `notes` | string | Special requests or questions |
| `specialRequirements` | array | Accessibility or dietary needs |
| `referenceId` | string | Your internal booking reference |

### Response Format

```json
{
  "id": "bk_sb_abc123",
  "status": "pending",
  "activityId": "act_sb_123456",
  "activityTitle": "Shibuya Photo Walk Experience",
  "guestName": "Jane Doe",
  "guestEmail": "jane.doe@example.com",
  "partySize": 2,
  "startTime": "2026-03-15T10:00:00+09:00",
  "duration": 90,
  "price": 3000,
  "totalAmount": 6000,
  "currency": "JPY",
  "meetingPoint": "Shibuya Station Hachiko Exit",
  "confirmationCode": "GAPPY-SB123",
  "createdAt": "2025-11-14T15:30:00+09:00",
  "expiresAt": "2025-11-14T16:00:00+09:00"
}
```

---

## Method 1: Using curl

### Basic Booking Request

```bash
curl -X POST \
  "https://sandbox-api.gappy.example.com/v1/bookings" \
  -H "Authorization: Bearer gsk_sandbox_your_actual_key_here" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{
    "activityId": "act_sb_123456",
    "guestName": "Jane Doe",
    "guestEmail": "jane.doe@example.com",
    "partySize": 2,
    "startTime": "2026-03-15T10:00:00+09:00"
  }'
```

### With Environment Variables

```bash
export GAPPY_API_KEY_SANDBOX="gsk_sandbox_your_actual_key_here"
export GAPPY_BASE_URL="https://sandbox-api.gappy.example.com"

curl -X POST \
  "${GAPPY_BASE_URL}/v1/bookings" \
  -H "Authorization: Bearer ${GAPPY_API_KEY_SANDBOX}" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{
    "activityId": "act_sb_123456",
    "guestName": "Jane Doe",
    "guestEmail": "jane.doe@example.com",
    "guestPhone": "+81-90-1234-5678",
    "partySize": 2,
    "startTime": "2026-03-15T10:00:00+09:00",
    "language": "en",
    "notes": "We have luggage with us"
  }' | jq '.'
```

### With File Input

Create `test-booking.json`:
```json
{
  "activityId": "act_sb_123456",
  "guestName": "Test User",
  "guestEmail": "test@example.com",
  "partySize": 1,
  "startTime": "2026-03-15T14:00:00+09:00"
}
```

Execute:
```bash
curl -X POST \
  "${GAPPY_BASE_URL}/v1/bookings" \
  -H "Authorization: Bearer ${GAPPY_API_KEY_SANDBOX}" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d @test-booking.json | jq '.'
```

---

## Method 2: Using HTTP Files (VS Code)

Use the provided file: `sample-config/http/booking-create.http`

```http
### Create Booking - Basic
POST {{baseUrl}}/v1/bookings
Authorization: Bearer {{apiKey}}
Content-Type: application/json
Accept: application/json

{
  "activityId": "act_sb_123456",
  "guestName": "Jane Doe",
  "guestEmail": "jane.doe@example.com",
  "partySize": 2,
  "startTime": "2026-03-15T10:00:00+09:00"
}

###

### Create Booking - With All Fields
POST {{baseUrl}}/v1/bookings
Authorization: Bearer {{apiKey}}
Content-Type: application/json
Accept: application/json

{
  "activityId": "act_sb_123456",
  "guestName": "Jane Doe",
  "guestEmail": "jane.doe@example.com",
  "guestPhone": "+81-90-1234-5678",
  "partySize": 2,
  "startTime": "2026-03-15T10:00:00+09:00",
  "language": "en",
  "notes": "We have two large suitcases. Is storage available?",
  "specialRequirements": ["wheelchair_accessible"],
  "referenceId": "partner-booking-12345"
}

###

### Get Booking Details
GET {{baseUrl}}/v1/bookings/bk_sb_abc123
Authorization: Bearer {{apiKey}}
Accept: application/json

###

### Cancel Booking
POST {{baseUrl}}/v1/bookings/bk_sb_abc123/cancel
Authorization: Bearer {{apiKey}}
Content-Type: application/json
Accept: application/json

{
  "reason": "Customer requested cancellation"
}
```

---

## Method 3: Using Postman

1. Open Postman collection "Gappy Onboarding"
2. Select "Create Booking (Sandbox)"
3. Review the request body
4. Update fields as needed
5. Click "Send"
6. Save booking ID from response for later use

---

## Method 4: Using Code

### JavaScript (Node.js)

See full example in `snippets/javascript/booking.js`:

```javascript
require('dotenv').config();

const baseUrl = process.env.GAPPY_API_BASE_URL_SANDBOX;
const apiKey = process.env.GAPPY_API_KEY_SANDBOX;

async function createBooking(bookingData) {
  const url = `${baseUrl}/v1/bookings`;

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
    console.log(`Booking ID: ${booking.id}`);
    console.log(`Status: ${booking.status}`);
    console.log(`Confirmation Code: ${booking.confirmationCode}`);
    console.log(`Total Amount: ¥${booking.totalAmount}`);

    return booking;
  } catch (error) {
    console.error('❌ Error creating booking:', error);
    throw error;
  }
}

// Example usage
const testBooking = {
  activityId: 'act_sb_123456',
  guestName: 'Jane Doe',
  guestEmail: 'jane.doe@example.com',
  guestPhone: '+81-90-1234-5678',
  partySize: 2,
  startTime: '2026-03-15T10:00:00+09:00',
  language: 'en',
  notes: 'We have luggage with us'
};

createBooking(testBooking)
  .then(booking => console.log('Done!'))
  .catch(error => console.error('Failed:', error));
```

### TypeScript

See `snippets/typescript/booking.ts`:

```typescript
import dotenv from 'dotenv';
dotenv.config();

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

interface BookingResponse {
  id: string;
  status: 'pending' | 'confirmed' | 'cancelled';
  activityId: string;
  activityTitle: string;
  guestName: string;
  guestEmail: string;
  partySize: number;
  startTime: string;
  duration: number;
  price: number;
  totalAmount: number;
  currency: string;
  confirmationCode: string;
  createdAt: string;
  expiresAt: string;
}

const baseUrl = process.env.GAPPY_API_BASE_URL_SANDBOX!;
const apiKey = process.env.GAPPY_API_KEY_SANDBOX!;

async function createBooking(
  bookingData: BookingRequest
): Promise<BookingResponse> {
  const url = `${baseUrl}/v1/bookings`;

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

  return await response.json();
}

// Usage
const booking: BookingRequest = {
  activityId: 'act_sb_123456',
  guestName: 'Jane Doe',
  guestEmail: 'jane.doe@example.com',
  partySize: 2,
  startTime: '2026-03-15T10:00:00+09:00'
};

createBooking(booking)
  .then(result => {
    console.log(`✅ Booking ${result.id} created`);
    console.log(`Confirmation: ${result.confirmationCode}`);
  })
  .catch(error => {
    console.error('❌ Error:', error);
  });
```

### Python

See `snippets/python/booking.py`:

```python
import os
import requests
from datetime import datetime, timezone, timedelta
from dotenv import load_dotenv

load_dotenv()

BASE_URL = os.environ.get('GAPPY_API_BASE_URL_SANDBOX')
API_KEY = os.environ.get('GAPPY_API_KEY_SANDBOX')

def create_booking(booking_data):
    """Create a booking via Gappy API"""
    url = f"{BASE_URL}/v1/bookings"

    headers = {
        'Authorization': f'Bearer {API_KEY}',
        'Content-Type': 'application/json',
        'Accept': 'application/json'
    }

    try:
        response = requests.post(url, json=booking_data, headers=headers)
        response.raise_for_status()

        booking = response.json()
        print(f"✅ Booking created successfully!")
        print(f"Booking ID: {booking['id']}")
        print(f"Status: {booking['status']}")
        print(f"Confirmation Code: {booking['confirmationCode']}")
        print(f"Total Amount: ¥{booking['totalAmount']}")

        return booking

    except requests.exceptions.RequestException as e:
        print(f"❌ Error creating booking: {e}")
        if hasattr(e.response, 'json'):
            error_detail = e.response.json()
            print(f"Error detail: {error_detail}")
        raise

if __name__ == '__main__':
    # Example booking
    test_booking = {
        'activityId': 'act_sb_123456',
        'guestName': 'Jane Doe',
        'guestEmail': 'jane.doe@example.com',
        'guestPhone': '+81-90-1234-5678',
        'partySize': 2,
        'startTime': '2026-03-15T10:00:00+09:00',
        'language': 'en',
        'notes': 'We have luggage with us'
    }

    create_booking(test_booking)
```

---

## Understanding the Response

### Success Response (HTTP 201 Created)

```json
{
  "id": "bk_sb_abc123",
  "status": "pending",
  "activityId": "act_sb_123456",
  "activityTitle": "Shibuya Photo Walk Experience",
  "guestName": "Jane Doe",
  "guestEmail": "jane.doe@example.com",
  "partySize": 2,
  "startTime": "2026-03-15T10:00:00+09:00",
  "duration": 90,
  "price": 3000,
  "totalAmount": 6000,
  "currency": "JPY",
  "meetingPoint": "Shibuya Station Hachiko Exit",
  "confirmationCode": "GAPPY-SB123",
  "createdAt": "2025-11-14T15:30:00+09:00",
  "expiresAt": "2025-11-14T16:00:00+09:00"
}
```

### Booking Status Values

| Status | Description | Next Action |
|--------|-------------|-------------|
| `pending` | Awaiting confirmation | Wait for webhook or poll status |
| `confirmed` | Booking confirmed | Notify customer, provide details |
| `cancelled` | Booking cancelled | Process refund if applicable |
| `completed` | Activity completed | Request review |
| `expired` | Booking expired (not confirmed in time) | Create new booking if needed |

---

## Date and Time Handling

### Timezone Requirements

All `startTime` values **must** include timezone information in ISO 8601 format.

**Japan Standard Time (JST) is UTC+09:00**

### Correct Formats

✅ **Good:**
```json
"startTime": "2026-03-15T10:00:00+09:00"
"startTime": "2026-03-15T10:00:00.000+09:00"
"startTime": "2026-03-15T10:00:00Z"  // If converting to UTC
```

❌ **Bad:**
```json
"startTime": "2026-03-15T10:00:00"      // Missing timezone
"startTime": "2026-03-15 10:00:00"      // Wrong format
"startTime": "03/15/2026 10:00 AM"      // Not ISO 8601
```

### Generating Timestamps

**JavaScript:**
```javascript
const startTime = new Date('2026-03-15T10:00:00+09:00').toISOString();
// or
const jst = new Date().toLocaleString('en-US', { timeZone: 'Asia/Tokyo' });
```

**Python:**
```python
from datetime import datetime, timezone, timedelta

# Create JST timezone
jst = timezone(timedelta(hours=9))
start_time = datetime(2026, 3, 15, 10, 0, 0, tzinfo=jst)
iso_string = start_time.isoformat()  # "2026-03-15T10:00:00+09:00"
```

---

## Safe Testing Practices

### In Sandbox Environment

✅ **DO:**
- Use clearly fake guest details (e.g., "Test User", "test@example.com")
- Use future dates for startTime
- Test with small party sizes (1-2 people)
- Test edge cases (special requirements, long notes)
- Test cancellation flow

❌ **DON'T:**
- Use real customer data
- Use past dates
- Create hundreds of test bookings
- Test with production API keys

### Recommended Test Data

```javascript
const testGuests = [
  { name: 'Test User', email: 'test@example.com' },
  { name: 'Jane Doe', email: 'jane.doe@example.com' },
  { name: 'John Smith', email: 'john.smith@example.com' }
];

const testActivity = 'act_sb_123456'; // Use valid sandbox activity ID

const futureDate = new Date();
futureDate.setDate(futureDate.getDate() + 30); // 30 days from now
```

---

## Error Handling

### Common Errors

#### 400 Bad Request - Missing Field
```json
{
  "error": {
    "code": "validation_error",
    "message": "Missing required field: guestEmail",
    "field": "guestEmail"
  }
}
```

**Fix:** Ensure all required fields are present.

#### 400 Bad Request - Invalid Data
```json
{
  "error": {
    "code": "validation_error",
    "message": "Invalid email format",
    "field": "guestEmail"
  }
}
```

**Fix:** Validate input data before sending.

#### 404 Not Found - Invalid Activity
```json
{
  "error": {
    "code": "not_found",
    "message": "Activity not found: act_invalid_123"
  }
}
```

**Fix:** Verify activity ID exists using `/v1/activities` first.

#### 409 Conflict - No Availability
```json
{
  "error": {
    "code": "no_availability",
    "message": "No availability for selected time slot",
    "availableSlots": []
  }
}
```

**Fix:** Check activity availability before booking or suggest alternative times.

### Complete Error Handling Example

```javascript
async function createBookingWithHandling(bookingData) {
  try {
    // Validate required fields
    const required = ['activityId', 'guestName', 'guestEmail', 'partySize', 'startTime'];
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

    // Make API call
    const response = await fetch(`${baseUrl}/v1/bookings`, {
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

      switch (response.status) {
        case 400:
          throw new Error(`Validation error: ${error.error.message}`);
        case 404:
          throw new Error('Activity not found. Please check the activity ID.');
        case 409:
          throw new Error('No availability for this time slot.');
        case 429:
          throw new Error('Too many requests. Please try again later.');
        default:
          throw new Error(`Booking failed: ${error.error.message}`);
      }
    }

    return await response.json();
  } catch (error) {
    console.error('Booking error:', error);
    throw error;
  }
}
```

---

## Next Steps After Booking

### 1. Store the Booking

Save to your database:
```javascript
await db.bookings.create({
  gappyBookingId: booking.id,
  confirmationCode: booking.confirmationCode,
  status: booking.status,
  userId: currentUser.id,
  // ... other fields
});
```

### 2. Send Confirmation Email

```javascript
await sendEmail({
  to: booking.guestEmail,
  subject: `Booking Confirmation - ${booking.activityTitle}`,
  body: `
    Your booking is confirmed!

    Activity: ${booking.activityTitle}
    Date: ${booking.startTime}
    Party Size: ${booking.partySize}
    Meeting Point: ${booking.meetingPoint}
    Confirmation Code: ${booking.confirmationCode}
  `
});
```

### 3. Handle Webhook Updates

Set up webhook handler (see next document) to receive status updates.

---

## Testing Checklist

Before moving to the next step:

- [ ] Successfully created a test booking (HTTP 201)
- [ ] Received booking ID and confirmation code
- [ ] Understand all required fields
- [ ] Can handle validation errors
- [ ] Can handle availability errors
- [ ] Dates are in correct timezone format (ISO 8601)
- [ ] Tested with your application code

---

## What's Next?

Excellent! You've created your first booking. Now let's set up webhooks to receive real-time updates:

**Next step:** [05-webhook-basics.md](05-webhook-basics.md) - Receive booking updates

---

## Quick Reference

### Endpoint
```
POST /v1/bookings
```

### Required Headers
```
Authorization: Bearer {your-api-key}
Content-Type: application/json
Accept: application/json
```

### Minimum Request Body
```json
{
  "activityId": "act_sb_123456",
  "guestName": "Jane Doe",
  "guestEmail": "jane@example.com",
  "partySize": 2,
  "startTime": "2026-03-15T10:00:00+09:00"
}
```

---

**Ready to handle webhooks? →** [05-webhook-basics.md](05-webhook-basics.md)
