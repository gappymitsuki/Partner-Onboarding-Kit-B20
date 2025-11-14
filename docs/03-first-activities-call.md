# First Activities API Call

**最初のアクティビティAPI呼び出し**

このステップでは、Gappy APIからアクティビティリストを取得する最初のAPI呼び出しを行います。

---

## Overview

In this step, you'll make your first successful call to the Gappy API to retrieve a list of activities. This is typically the first integration point for partners.

**Time required:** 15-20 minutes

**What you'll learn:**
- How to construct authenticated API requests
- How to filter activities by area
- How to parse and handle API responses
- How to handle common errors

---

## The Activities Endpoint

### Endpoint Details

**GET** `/v1/activities`

Retrieves a list of available activities that travelers can book.

**Base URL:**
- Sandbox: `https://sandbox-api.gappy.example.com`
- Production: `https://api.gappy.example.com`

**Authentication:** Bearer token (your API key)

### Query Parameters

| Parameter | Type | Required | Description | Example |
|-----------|------|----------|-------------|---------|
| `area` | string | No | Filter by area/neighborhood | `Shibuya` |
| `limit` | integer | No | Max results (default: 10, max: 100) | `20` |
| `offset` | integer | No | Pagination offset | `0` |
| `category` | string | No | Filter by activity category | `food`, `culture`, `shopping` |
| `minDuration` | integer | No | Minimum duration in minutes | `30` |
| `maxDuration` | integer | No | Maximum duration in minutes | `120` |
| `minPrice` | integer | No | Minimum price in JPY | `1000` |
| `maxPrice` | integer | No | Maximum price in JPY | `5000` |

### Response Format

```json
{
  "data": [
    {
      "id": "act_sb_123456",
      "title": "Shibuya Photo Walk Experience",
      "description": "Capture the energy of Shibuya's famous crossing and hidden spots",
      "area": "Shibuya",
      "category": "culture",
      "duration": 90,
      "price": 3000,
      "currency": "JPY",
      "images": [
        "https://cdn.gappy.example.com/activities/shibuya-walk-1.jpg"
      ],
      "availableSlots": 8,
      "rating": 4.8,
      "reviewCount": 124,
      "meetingPoint": "Shibuya Station Hachiko Exit",
      "includedItems": [
        "Professional photographer guide",
        "Photo editing tips"
      ]
    }
  ],
  "meta": {
    "total": 45,
    "limit": 10,
    "offset": 0,
    "hasMore": true
  }
}
```

---

## Method 1: Using curl

The simplest way to test the API is with `curl` from your command line.

### Basic Request

```bash
curl -X GET \
  "https://sandbox-api.gappy.example.com/v1/activities?limit=5" \
  -H "Authorization: Bearer gsk_sandbox_your_actual_key_here" \
  -H "Accept: application/json"
```

### With Environment Variables

```bash
# Set your API key
export GAPPY_API_KEY_SANDBOX="gsk_sandbox_your_actual_key_here"
export GAPPY_BASE_URL="https://sandbox-api.gappy.example.com"

# Make the request
curl -X GET \
  "${GAPPY_BASE_URL}/v1/activities?area=Shibuya&limit=5" \
  -H "Authorization: Bearer ${GAPPY_API_KEY_SANDBOX}" \
  -H "Accept: application/json"
```

### Pretty-Print JSON Response

```bash
curl -X GET \
  "${GAPPY_BASE_URL}/v1/activities?area=Shibuya&limit=5" \
  -H "Authorization: Bearer ${GAPPY_API_KEY_SANDBOX}" \
  -H "Accept: application/json" \
  | jq '.'
```

### With Filters

```bash
# Activities in Shibuya, culture category, 60-120 minutes, under 5000 JPY
curl -X GET \
  "${GAPPY_BASE_URL}/v1/activities?area=Shibuya&category=culture&minDuration=60&maxDuration=120&maxPrice=5000&limit=10" \
  -H "Authorization: Bearer ${GAPPY_API_KEY_SANDBOX}" \
  -H "Accept: application/json" \
  | jq '.'
```

---

## Method 2: Using HTTP Files (VS Code)

If you're using VS Code with the REST Client extension:

### Setup Variables

Create `sample-config/http/variables.http`:

```http
@baseUrl = https://sandbox-api.gappy.example.com
@apiKey = gsk_sandbox_your_actual_key_here
```

### Simple Request

Use the provided file: `sample-config/http/activities-get.http`

```http
### Get Activities - Basic
GET {{baseUrl}}/v1/activities?limit=5
Authorization: Bearer {{apiKey}}
Accept: application/json

###

### Get Activities - Shibuya Area
GET {{baseUrl}}/v1/activities?area=Shibuya&limit=10
Authorization: Bearer {{apiKey}}
Accept: application/json

###

### Get Activities - With Filters
GET {{baseUrl}}/v1/activities?area=Shibuya&category=culture&minDuration=60&maxPrice=5000&limit=10
Authorization: Bearer {{apiKey}}
Accept: application/json

###

### Get Single Activity
GET {{baseUrl}}/v1/activities/act_sb_123456
Authorization: Bearer {{apiKey}}
Accept: application/json
```

Click "Send Request" above any `GET` line to execute.

---

## Method 3: Using Postman

### Import Collection

1. Open Postman
2. Click "Import"
3. Select `sample-config/postman/Gappy-Onboarding.postman_collection.json`
4. Collection loads with pre-configured requests

### Configure Environment

1. Click "Environments" (left sidebar)
2. Click "+" to create new environment
3. Name it "Gappy Sandbox"
4. Add variables:
   - `baseUrl` = `https://sandbox-api.gappy.example.com`
   - `apiKey` = `gsk_sandbox_your_actual_key_here`
5. Save and select this environment

### Run Request

1. Open collection "Gappy Onboarding"
2. Select "List Activities (Sandbox)"
3. Click "Send"
4. View response in bottom panel

---

## Method 4: Using Code

Now let's integrate this into your application code.

### JavaScript (Node.js)

See full example in `snippets/javascript/activities.js`:

```javascript
require('dotenv').config();

const baseUrl = process.env.GAPPY_API_BASE_URL_SANDBOX;
const apiKey = process.env.GAPPY_API_KEY_SANDBOX;

async function getActivities(area = 'Shibuya', limit = 10) {
  const url = `${baseUrl}/v1/activities?area=${area}&limit=${limit}`;

  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Accept': 'application/json'
      }
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    console.log(`Found ${data.meta.total} activities in ${area}`);

    data.data.forEach(activity => {
      console.log(`- ${activity.title} (${activity.duration}min, ¥${activity.price})`);
    });

    return data;
  } catch (error) {
    console.error('Error fetching activities:', error);
    throw error;
  }
}

// Run it
getActivities('Shibuya', 5)
  .then(data => console.log('Success!'))
  .catch(err => console.error('Failed:', err));
```

Run it:
```bash
node snippets/javascript/activities.js
```

### TypeScript

See `snippets/typescript/activities.ts`:

```typescript
import dotenv from 'dotenv';
dotenv.config();

interface Activity {
  id: string;
  title: string;
  description: string;
  area: string;
  category: string;
  duration: number;
  price: number;
  currency: string;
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

const baseUrl = process.env.GAPPY_API_BASE_URL_SANDBOX!;
const apiKey = process.env.GAPPY_API_KEY_SANDBOX!;

async function getActivities(
  area: string = 'Shibuya',
  limit: number = 10
): Promise<ActivitiesResponse> {
  const url = `${baseUrl}/v1/activities?area=${area}&limit=${limit}`;

  const response = await fetch(url, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Accept': 'application/json'
    }
  });

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  return await response.json();
}

// Usage
getActivities('Shibuya', 5)
  .then(data => {
    console.log(`Found ${data.meta.total} activities`);
    data.data.forEach(activity => {
      console.log(`- ${activity.title}`);
    });
  })
  .catch(error => {
    console.error('Error:', error);
  });
```

### Python

See `snippets/python/activities.py`:

```python
import os
import requests
from dotenv import load_dotenv

load_dotenv()

BASE_URL = os.environ.get('GAPPY_API_BASE_URL_SANDBOX')
API_KEY = os.environ.get('GAPPY_API_KEY_SANDBOX')

def get_activities(area='Shibuya', limit=10):
    """Fetch activities from Gappy API"""
    url = f"{BASE_URL}/v1/activities"

    headers = {
        'Authorization': f'Bearer {API_KEY}',
        'Accept': 'application/json'
    }

    params = {
        'area': area,
        'limit': limit
    }

    try:
        response = requests.get(url, headers=headers, params=params)
        response.raise_for_status()

        data = response.json()
        print(f"Found {data['meta']['total']} activities in {area}")

        for activity in data['data']:
            print(f"- {activity['title']} ({activity['duration']}min, ¥{activity['price']})")

        return data

    except requests.exceptions.RequestException as e:
        print(f"Error fetching activities: {e}")
        raise

if __name__ == '__main__':
    get_activities('Shibuya', 5)
```

Run it:
```bash
python snippets/python/activities.py
```

---

## Understanding the Response

### Success Response (HTTP 200)

```json
{
  "data": [...],
  "meta": {
    "total": 45,
    "limit": 10,
    "offset": 0,
    "hasMore": true
  }
}
```

**Key fields:**
- `data`: Array of activity objects
- `meta.total`: Total number of matching activities
- `meta.hasMore`: Whether more results exist (for pagination)

### Activity Object Structure

```json
{
  "id": "act_sb_123456",           // Unique activity ID
  "title": "Activity Name",         // Display name
  "description": "...",             // Full description
  "area": "Shibuya",                // Neighborhood/area
  "category": "culture",            // Activity category
  "duration": 90,                   // Duration in minutes
  "price": 3000,                    // Price in JPY
  "currency": "JPY",                // Currency code
  "images": ["url1", "url2"],       // Image URLs
  "availableSlots": 8,              // Current availability
  "rating": 4.8,                    // Average rating (0-5)
  "reviewCount": 124,               // Number of reviews
  "meetingPoint": "...",            // Where to meet
  "includedItems": [...]            // What's included
}
```

---

## Common Scenarios

### Scenario 1: Display Activities on Homepage

```javascript
async function displayHomepageActivities() {
  const response = await fetch(
    `${baseUrl}/v1/activities?limit=6`,
    {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Accept': 'application/json'
      }
    }
  );

  const { data } = await response.json();

  // Render in your UI framework
  return data.map(activity => ({
    id: activity.id,
    title: activity.title,
    image: activity.images[0],
    price: activity.price,
    duration: activity.duration
  }));
}
```

### Scenario 2: Search by Area

```javascript
async function searchByArea(area) {
  const response = await fetch(
    `${baseUrl}/v1/activities?area=${encodeURIComponent(area)}&limit=20`,
    {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Accept': 'application/json'
      }
    }
  );

  return await response.json();
}

// Usage
searchByArea('Shibuya');
searchByArea('Shinjuku');
```

### Scenario 3: Paginated Results

```javascript
async function getAllActivities(area) {
  let allActivities = [];
  let offset = 0;
  const limit = 20;
  let hasMore = true;

  while (hasMore) {
    const response = await fetch(
      `${baseUrl}/v1/activities?area=${area}&limit=${limit}&offset=${offset}`,
      {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Accept': 'application/json'
        }
      }
    );

    const data = await response.json();
    allActivities = allActivities.concat(data.data);
    hasMore = data.meta.hasMore;
    offset += limit;
  }

  return allActivities;
}
```

---

## Error Handling

### Common Error Responses

#### 401 Unauthorized
```json
{
  "error": {
    "code": "unauthorized",
    "message": "Invalid or missing API key"
  }
}
```

**Fix:** Check your API key is correct and properly formatted.

#### 400 Bad Request
```json
{
  "error": {
    "code": "invalid_parameter",
    "message": "Invalid value for parameter 'limit': must be between 1 and 100",
    "param": "limit"
  }
}
```

**Fix:** Validate query parameters before sending.

#### 404 Not Found
```json
{
  "error": {
    "code": "not_found",
    "message": "No activities found matching criteria"
  }
}
```

**Fix:** Try broader search criteria or check if area name is correct.

#### 429 Too Many Requests
```json
{
  "error": {
    "code": "rate_limit_exceeded",
    "message": "Too many requests. Please retry after 60 seconds"
  }
}
```

**Fix:** Implement rate limiting and retry logic.

### Error Handling Example

```javascript
async function getActivitiesWithErrorHandling(area, limit) {
  try {
    const response = await fetch(
      `${baseUrl}/v1/activities?area=${area}&limit=${limit}`,
      {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Accept': 'application/json'
        }
      }
    );

    if (!response.ok) {
      const error = await response.json();

      switch (response.status) {
        case 401:
          throw new Error('Authentication failed. Check API key.');
        case 400:
          throw new Error(`Invalid request: ${error.error.message}`);
        case 404:
          return { data: [], meta: { total: 0 } }; // Empty result
        case 429:
          throw new Error('Rate limit exceeded. Please try again later.');
        default:
          throw new Error(`API error: ${error.error.message}`);
      }
    }

    return await response.json();
  } catch (error) {
    console.error('Error fetching activities:', error);
    throw error;
  }
}
```

---

## Testing Checklist

Before moving to the next step, verify:

- [ ] Successfully received HTTP 200 response
- [ ] Response contains `data` array with activities
- [ ] Can filter by area (e.g., Shibuya)
- [ ] Can limit results (e.g., limit=5)
- [ ] Understand activity object structure
- [ ] Can handle error responses
- [ ] Can integrate into your application code

---

## What's Next?

Great! You've successfully retrieved activities from Gappy. Now let's create a booking:

**Next step:** [04-first-booking-call.md](04-first-booking-call.md) - Create your first booking

---

## Quick Reference

### Endpoint
```
GET /v1/activities
```

### Required Headers
```
Authorization: Bearer {your-api-key}
Accept: application/json
```

### Example Request
```bash
curl "${GAPPY_BASE_URL}/v1/activities?area=Shibuya&limit=5" \
  -H "Authorization: Bearer ${GAPPY_API_KEY}"
```

---

**Ready to create bookings? Let's go! →** [04-first-booking-call.md](04-first-booking-call.md)
