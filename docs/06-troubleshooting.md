# Troubleshooting Guide

**トラブルシューティングガイド**

よくある問題と解決方法を紹介します。

---

## Overview

This guide covers common issues partners encounter during Gappy API integration and provides solutions.

**何か問題が発生した場合は、まずこのガイドを確認してください。**

---

## Quick Diagnostic Checklist

When something isn't working, check these first:

- [ ] API key is correct and not expired
- [ ] Using correct base URL (sandbox vs production)
- [ ] Using correct environment's API key with matching base URL
- [ ] Request headers are properly formatted
- [ ] Request body is valid JSON
- [ ] Internet connection is stable
- [ ] No corporate firewall blocking requests

---

## Authentication Issues

### Error: 401 Unauthorized - "Invalid or missing API key"

**Symptoms:**
```json
{
  "error": {
    "code": "unauthorized",
    "message": "Invalid or missing API key"
  }
}
```

**Common Causes:**

1. **API key is missing from request**
   ```bash
   # Wrong - no Authorization header
   curl "https://sandbox-api.gappy.example.com/v1/activities"

   # Correct - include Authorization header
   curl "https://sandbox-api.gappy.example.com/v1/activities" \
     -H "Authorization: Bearer gsk_sandbox_your_key_here"
   ```

2. **Incorrect header format**
   ```javascript
   // Wrong
   headers: {
     'Authorization': 'gsk_sandbox_your_key_here'
   }

   // Correct - must include "Bearer " prefix
   headers: {
     'Authorization': 'Bearer gsk_sandbox_your_key_here'
   }
   ```

3. **Extra spaces or line breaks in API key**
   ```bash
   # Check for extra spaces
   echo -n "$GAPPY_API_KEY" | wc -c  # Should be 40-50 chars

   # Trim whitespace
   export GAPPY_API_KEY=$(echo "$GAPPY_API_KEY" | xargs)
   ```

4. **API key is expired or revoked**
   - Contact Gappy support to verify key status
   - Request new key if necessary

**Solution:**
- Verify header format: `Authorization: Bearer {key}`
- Check key has no extra spaces
- Ensure key is not expired
- Verify you're using the correct environment's key

---

### Error: 403 Forbidden - "Invalid API key for environment"

**Symptoms:**
```json
{
  "error": {
    "code": "forbidden",
    "message": "Production API key cannot be used with sandbox environment"
  }
}
```

**Cause:**
Using a production key with sandbox URL (or vice versa).

**Solution:**
```bash
# Sandbox key (gsk_) with sandbox URL
GAPPY_API_KEY=gsk_sandbox_...
GAPPY_BASE_URL=https://sandbox-api.gappy.example.com

# Production key (gpk_) with production URL
GAPPY_API_KEY=gpk_production_...
GAPPY_BASE_URL=https://api.gappy.example.com
```

**Quick Check:**
```javascript
const key = process.env.GAPPY_API_KEY;
const url = process.env.GAPPY_BASE_URL;

if (key.startsWith('gsk_') && !url.includes('sandbox')) {
  console.error('❌ Mismatch: sandbox key with production URL');
}

if (key.startsWith('gpk_') && url.includes('sandbox')) {
  console.error('❌ Mismatch: production key with sandbox URL');
}
```

---

## Request Validation Errors

### Error: 400 Bad Request - "Missing required field"

**Symptoms:**
```json
{
  "error": {
    "code": "validation_error",
    "message": "Missing required field: guestEmail",
    "field": "guestEmail"
  }
}
```

**Solution:**
Ensure all required fields are present:

```javascript
// For bookings, these fields are required:
const requiredFields = [
  'activityId',
  'guestName',
  'guestEmail',
  'partySize',
  'startTime'
];

// Validate before sending
function validateBookingData(data) {
  const missing = requiredFields.filter(field => !data[field]);

  if (missing.length > 0) {
    throw new Error(`Missing required fields: ${missing.join(', ')}`);
  }

  return true;
}
```

---

### Error: 400 Bad Request - "Invalid email format"

**Symptoms:**
```json
{
  "error": {
    "code": "validation_error",
    "message": "Invalid email format",
    "field": "guestEmail"
  }
}
```

**Solution:**
Validate email format before sending:

```javascript
function validateEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    throw new Error('Invalid email format');
  }
  return true;
}
```

---

### Error: 400 Bad Request - "Invalid datetime format"

**Symptoms:**
```json
{
  "error": {
    "code": "validation_error",
    "message": "Invalid datetime format. Use ISO 8601 with timezone",
    "field": "startTime"
  }
}
```

**Common Issues:**

❌ **Wrong formats:**
```javascript
"startTime": "2026-03-15 10:00:00"          // Missing timezone
"startTime": "03/15/2026 10:00 AM"          // Not ISO 8601
"startTime": "2026-03-15T10:00:00"          // Missing timezone
```

✅ **Correct formats:**
```javascript
"startTime": "2026-03-15T10:00:00+09:00"    // With JST timezone
"startTime": "2026-03-15T01:00:00Z"         // UTC format
```

**Solution:**
```javascript
// JavaScript
const date = new Date('2026-03-15T10:00:00+09:00');
const isoString = date.toISOString();  // Converts to UTC

// Or preserve timezone
const jstDate = '2026-03-15T10:00:00+09:00';  // Already correct format
```

```python
# Python
from datetime import datetime, timezone, timedelta

jst = timezone(timedelta(hours=9))
dt = datetime(2026, 3, 15, 10, 0, 0, tzinfo=jst)
iso_string = dt.isoformat()  # "2026-03-15T10:00:00+09:00"
```

---

## Resource Not Found Errors

### Error: 404 Not Found - "Activity not found"

**Symptoms:**
```json
{
  "error": {
    "code": "not_found",
    "message": "Activity not found: act_invalid_123"
  }
}
```

**Causes:**
1. Activity ID doesn't exist
2. Activity ID is from different environment (sandbox vs production)
3. Typo in activity ID

**Solution:**
```javascript
// Always fetch activities first to get valid IDs
async function validateActivity(activityId) {
  try {
    const response = await fetch(
      `${baseUrl}/v1/activities/${activityId}`,
      {
        headers: {
          'Authorization': `Bearer ${apiKey}`
        }
      }
    );

    if (response.status === 404) {
      throw new Error(`Activity ${activityId} not found`);
    }

    return await response.json();
  } catch (error) {
    console.error('Activity validation failed:', error);
    throw error;
  }
}
```

---

### Error: 404 Not Found - "Endpoint not found"

**Symptoms:**
```
404 Not Found
Cannot GET /v1/activity  (missing 's')
```

**Causes:**
- Typo in endpoint path
- Wrong API version
- Trailing slash issues

**Solution:**
```bash
# Wrong
GET /v1/activity          # Missing 's'
GET /v1/activities/       # Extra trailing slash

# Correct
GET /v1/activities
GET /v1/activities/act_123
```

---

## Availability and Booking Errors

### Error: 409 Conflict - "No availability"

**Symptoms:**
```json
{
  "error": {
    "code": "no_availability",
    "message": "No availability for selected time slot",
    "availableSlots": []
  }
}
```

**Causes:**
- Selected time slot is fully booked
- Activity not available on selected date
- Party size exceeds capacity

**Solution:**
```javascript
async function createBookingWithAvailabilityCheck(bookingData) {
  try {
    // First, check activity availability
    const activity = await fetch(
      `${baseUrl}/v1/activities/${bookingData.activityId}`,
      {
        headers: { 'Authorization': `Bearer ${apiKey}` }
      }
    ).then(r => r.json());

    if (activity.availableSlots === 0) {
      throw new Error('No availability for this activity');
    }

    // Attempt booking
    return await createBooking(bookingData);

  } catch (error) {
    if (error.message.includes('no_availability')) {
      // Suggest alternative times
      console.log('Try these alternative times:', error.availableSlots);
    }
    throw error;
  }
}
```

---

## Rate Limiting

### Error: 429 Too Many Requests

**Symptoms:**
```json
{
  "error": {
    "code": "rate_limit_exceeded",
    "message": "Too many requests. Please retry after 60 seconds",
    "retryAfter": 60
  }
}
```

**Rate Limits:**
- Sandbox: 100 requests per minute
- Production: 60 requests per minute

**Solution - Implement Rate Limiting:**

```javascript
const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
  windowMs: 60 * 1000,  // 1 minute
  max: 50,  // Lower than API limit for safety
  message: 'Too many requests, please try again later'
});

app.use('/api/gappy', limiter);
```

**Solution - Implement Retry with Backoff:**

```javascript
async function fetchWithRetry(url, options, maxRetries = 3) {
  for (let i = 0; i < maxRetries; i++) {
    try {
      const response = await fetch(url, options);

      if (response.status === 429) {
        const retryAfter = response.headers.get('Retry-After') || 60;
        console.log(`Rate limited. Retrying after ${retryAfter}s`);
        await sleep(retryAfter * 1000);
        continue;
      }

      return response;

    } catch (error) {
      if (i === maxRetries - 1) throw error;
      await sleep(Math.pow(2, i) * 1000);  // Exponential backoff
    }
  }
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}
```

---

## Network and Connection Issues

### Error: "Network request failed" / "ECONNREFUSED"

**Causes:**
1. No internet connection
2. Corporate firewall blocking requests
3. DNS issues
4. Proxy configuration needed

**Solutions:**

**1. Test basic connectivity:**
```bash
# Test DNS resolution
nslookup sandbox-api.gappy.example.com

# Test HTTPS connection
curl -I https://sandbox-api.gappy.example.com
```

**2. Configure proxy (if needed):**
```javascript
// Node.js with proxy
const https = require('https');
const HttpsProxyAgent = require('https-proxy-agent');

const proxyAgent = new HttpsProxyAgent('http://proxy.company.com:8080');

fetch(url, {
  agent: proxyAgent,
  headers: {
    'Authorization': `Bearer ${apiKey}`
  }
});
```

```python
# Python with proxy
import requests

proxies = {
  'https': 'http://proxy.company.com:8080'
}

response = requests.get(url, headers=headers, proxies=proxies)
```

**3. Check firewall:**
- Ensure outbound HTTPS (port 443) is allowed
- Whitelist domains: `*.gappy.example.com`
- Contact IT team if corporate firewall blocks requests

---

### Error: "SSL certificate problem" / "CERT_HAS_EXPIRED"

**Causes:**
- SSL certificate validation issues
- System time is incorrect
- Outdated certificate store

**Solutions:**

**1. Check system time:**
```bash
date
# If incorrect, update system time
```

**2. Update certificate store:**
```bash
# Ubuntu/Debian
sudo apt-get update && sudo apt-get install ca-certificates

# macOS
brew update && brew upgrade
```

**3. Temporary workaround (NOT for production):**
```javascript
// Node.js - ONLY for debugging
process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
```

⚠️ **Never disable SSL verification in production!**

---

## Environment Variable Issues

### Error: "Cannot read property of undefined" when accessing env vars

**Symptoms:**
```javascript
TypeError: Cannot read property 'GAPPY_API_KEY_SANDBOX' of undefined
```

**Causes:**
- `.env` file not loaded
- `dotenv` not configured
- Variable name mismatch

**Solutions:**

**1. Verify `.env` file exists:**
```bash
ls -la .env
cat .env  # Should show your variables
```

**2. Load dotenv correctly:**
```javascript
// Must be at the VERY TOP of your entry file
require('dotenv').config();

// Then access variables
const apiKey = process.env.GAPPY_API_KEY_SANDBOX;
```

**3. Check variable names match:**
```bash
# .env file
GAPPY_API_KEY_SANDBOX=gsk_...

# JavaScript code - must match exactly
process.env.GAPPY_API_KEY_SANDBOX  # ✅ Correct
process.env.GAPPY_API_KEY_SANBOX   # ❌ Typo
```

**4. Debug environment variables:**
```javascript
require('dotenv').config({ debug: true });

console.log('All env vars:', Object.keys(process.env).filter(k => k.startsWith('GAPPY_')));
console.log('API Key:', process.env.GAPPY_API_KEY_SANDBOX ? 'Set' : 'Missing');
```

---

## Webhook Issues

### "Webhooks not being received"

**Checklist:**
- [ ] Webhook URL is correct and publicly accessible
- [ ] Endpoint returns HTTP 200
- [ ] HTTPS certificate is valid (production)
- [ ] No firewall blocking incoming requests
- [ ] Webhook URL configured in Gappy portal

**Test webhook endpoint:**
```bash
# Test from external server (not localhost)
curl -X POST https://your-domain.com/webhooks/gappy \
  -H "Content-Type: application/json" \
  -d '{"test": true}'

# Should return HTTP 200
```

**For local testing:**
```bash
# Use ngrok to expose local server
ngrok http 3000

# Use the HTTPS URL as webhook endpoint
https://abc123.ngrok.io/webhooks/gappy
```

---

### "Webhook signature verification failing"

**Common Causes:**

1. **Using parsed JSON instead of raw body**
   ```javascript
   // Wrong - body is already parsed
   app.use(express.json());
   app.post('/webhooks/gappy', (req, res) => {
     const body = JSON.stringify(req.body);  // Won't match signature
   });

   // Correct - use raw body
   app.use('/webhooks/gappy', express.raw({ type: 'application/json' }));
   app.post('/webhooks/gappy', (req, res) => {
     const rawBody = req.body.toString('utf8');  // Correct
   });
   ```

2. **Incorrect webhook secret**
   ```bash
   # Verify secret is correct
   echo $GAPPY_WEBHOOK_SECRET
   ```

3. **Timestamp validation too strict**
   ```javascript
   // Allow 5-minute window (recommended)
   const timeDiff = currentTime - parseInt(timestamp);
   if (timeDiff > 300) {  // 5 minutes
     return false;
   }
   ```

**Debug signature verification:**
```javascript
function verifySignatureDebug(rawBody, signature, timestamp) {
  console.log('Raw body:', rawBody);
  console.log('Received signature:', signature);
  console.log('Timestamp:', timestamp);
  console.log('Webhook secret:', webhookSecret);

  const signaturePayload = `${timestamp}.${rawBody}`;
  console.log('Signature payload:', signaturePayload);

  const expectedSignature = crypto
    .createHmac('sha256', webhookSecret)
    .update(signaturePayload)
    .digest('hex');

  console.log('Expected signature:', `sha256=${expectedSignature}`);

  return signature === `sha256=${expectedSignature}`;
}
```

---

## Data Issues

### "Dates in wrong timezone"

**Problem:**
Times displaying incorrectly in user's timezone.

**Solution:**
Always parse with timezone awareness:

```javascript
// JavaScript
const startTime = '2026-03-15T10:00:00+09:00';
const date = new Date(startTime);

// Display in user's timezone
console.log(date.toLocaleString('en-US', {
  timeZone: 'Asia/Tokyo',
  dateStyle: 'full',
  timeStyle: 'short'
}));
// "Wednesday, March 15, 2026 at 10:00 AM"
```

```python
# Python
from datetime import datetime
import pytz

start_time = '2026-03-15T10:00:00+09:00'
dt = datetime.fromisoformat(start_time)

# Convert to user's timezone
jst = pytz.timezone('Asia/Tokyo')
local_time = dt.astimezone(jst)
```

---

## Getting Help

### Before Contacting Support

Gather this information:

1. **Request details:**
   - HTTP method and endpoint
   - Request headers (hide API key!)
   - Request body
   - Response status code
   - Response body

2. **Environment:**
   - Sandbox or production
   - Programming language and version
   - Library versions (e.g., Node.js, requests)
   - Operating system

3. **Error details:**
   - Full error message
   - Stack trace (if applicable)
   - When error started occurring

### Contact Information

**Technical Support:**
- Email: `dev-support@gappy.example.com`
- Response time: 1-2 business days

**Emergency Issues (Production Down):**
- Email: `emergency@gappy.example.com`
- Include: "URGENT" in subject line

**Bug Reports:**
- Include: All information from "Before Contacting Support"
- Reproducible test case if possible

---

## Debugging Tools

### Request Logging

```javascript
const winston = require('winston');

const logger = winston.createLogger({
  level: 'debug',
  format: winston.format.json(),
  transports: [
    new winston.transports.File({ filename: 'gappy-api.log' })
  ]
});

async function fetchWithLogging(url, options) {
  logger.debug('API Request', {
    url,
    method: options.method,
    headers: {
      ...options.headers,
      Authorization: '[REDACTED]'  // Never log API keys!
    }
  });

  const response = await fetch(url, options);

  logger.debug('API Response', {
    url,
    status: response.status,
    headers: Object.fromEntries(response.headers)
  });

  return response;
}
```

### Testing in Isolation

```javascript
// Test authentication only
async function testAuth() {
  const response = await fetch(
    `${baseUrl}/v1/activities?limit=1`,
    {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Accept': 'application/json'
      }
    }
  );

  console.log('Status:', response.status);
  console.log('Body:', await response.text());
}

testAuth();
```

---

## Common Integration Mistakes

### 1. Calling API from Frontend

❌ **Wrong:**
```javascript
// In browser JavaScript - EXPOSES API KEY!
fetch('https://api.gappy.example.com/v1/activities', {
  headers: {
    'Authorization': 'Bearer gsk_sandbox_...'  // EXPOSED!
  }
});
```

✅ **Correct:**
```javascript
// Frontend calls your backend
fetch('/api/activities');

// Your backend calls Gappy API
app.get('/api/activities', async (req, res) => {
  const response = await fetch(gappyUrl, {
    headers: {
      'Authorization': `Bearer ${process.env.GAPPY_API_KEY}`
    }
  });
  res.json(await response.json());
});
```

### 2. Not Handling Errors

❌ **Wrong:**
```javascript
const response = await fetch(url);
const data = await response.json();
// Assumes success
```

✅ **Correct:**
```javascript
const response = await fetch(url);
if (!response.ok) {
  const error = await response.json();
  throw new Error(error.error.message);
}
const data = await response.json();
```

### 3. Committing API Keys

❌ **Wrong:**
```javascript
const API_KEY = 'gsk_sandbox_abc123...';  // In committed code
```

✅ **Correct:**
```javascript
const API_KEY = process.env.GAPPY_API_KEY_SANDBOX;
// Key in .env file (gitignored)
```

---

## What's Next?

You should now be able to troubleshoot most common issues. Let's look at best practices for production:

**Next step:** [07-next-steps-and-best-practices.md](07-next-steps-and-best-practices.md)

---

**Ready for production best practices? →** [07-next-steps-and-best-practices.md](07-next-steps-and-best-practices.md)
