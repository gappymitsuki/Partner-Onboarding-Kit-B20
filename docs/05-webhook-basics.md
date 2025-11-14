# Webhook Basics

**Webhook基礎**

このステップでは、Gappyからのリアルタイム通知を受信するためのWebhookエンドポイントを設定します。

---

## Overview

Webhooks allow Gappy to notify your system about booking updates in real-time, rather than requiring you to poll for changes.

**Time required:** 30-40 minutes

**What you'll learn:**
- What webhooks are and why they're useful
- How to create a webhook endpoint
- How to verify webhook signatures
- How to process common webhook events

**Note:** Webhooks are **optional** for initial integration but **recommended** for production.

---

## What Are Webhooks?

Webhooks are HTTP callbacks that Gappy sends to your server when important events occur.

### How They Work

```
┌─────────────┐                           ┌──────────────────┐
│   Gappy     │                           │  Your Backend    │
│   System    │                           │                  │
└──────┬──────┘                           └────────┬─────────┘
       │                                           │
       │  1. Event occurs                          │
       │     (booking confirmed)                   │
       │                                           │
       │  2. POST /webhooks/gappy                  │
       ├──────────────────────────────────────────►│
       │     {                                     │
       │       "type": "booking.confirmed",        │
       │       "data": {...}                       │
       │     }                                     │
       │                                           │
       │  3. HTTP 200 OK                          │
       │◄──────────────────────────────────────────┤
       │                                           │
       │                                           │  4. Process event
       │                                           │     (update DB, notify user)
       │                                           │
```

### Benefits

✅ **Real-time updates** - Know immediately when bookings change
✅ **Reduced API calls** - No need to poll for updates
✅ **Better user experience** - Instant notifications to customers
✅ **Event-driven architecture** - Decouple systems

---

## Webhook Events

Gappy sends webhooks for these event types:

### Booking Events

| Event Type | Description | When It's Sent |
|------------|-------------|----------------|
| `booking.created` | New booking created | Immediately after booking |
| `booking.confirmed` | Booking confirmed by provider | When provider accepts |
| `booking.cancelled` | Booking cancelled | When customer or provider cancels |
| `booking.updated` | Booking details changed | When time/details modified |
| `booking.completed` | Activity completed | After activity end time |
| `booking.expired` | Booking expired without confirmation | When confirmation deadline passes |

### Activity Events (Optional)

| Event Type | Description |
|------------|-------------|
| `activity.updated` | Activity details changed |
| `activity.unavailable` | Activity temporarily unavailable |

---

## Webhook Payload Format

All webhook requests have this structure:

```json
{
  "id": "evt_abc123xyz",
  "type": "booking.confirmed",
  "createdAt": "2025-11-14T15:45:00+09:00",
  "data": {
    "bookingId": "bk_sb_abc123",
    "status": "confirmed",
    "activityId": "act_sb_123456",
    "activityTitle": "Shibuya Photo Walk Experience",
    "guestName": "Jane Doe",
    "guestEmail": "jane.doe@example.com",
    "partySize": 2,
    "startTime": "2026-03-15T10:00:00+09:00",
    "confirmationCode": "GAPPY-SB123",
    "confirmedAt": "2025-11-14T15:45:00+09:00"
  }
}
```

### Top-Level Fields

- `id`: Unique event identifier (for deduplication)
- `type`: Event type (see table above)
- `createdAt`: When the event was created (ISO 8601)
- `data`: Event-specific data (varies by type)

---

## Step 1: Create a Webhook Endpoint

Your webhook endpoint must:
1. Accept POST requests
2. Verify the webhook signature (security)
3. Return HTTP 200 within 5 seconds
4. Process events asynchronously

### Basic Endpoint Structure

**Node.js/Express:**

```javascript
const express = require('express');
const crypto = require('crypto');

const app = express();

// Important: Use raw body for signature verification
app.use('/webhooks/gappy', express.raw({ type: 'application/json' }));

app.post('/webhooks/gappy', async (req, res) => {
  const signature = req.headers['x-gappy-signature'];
  const timestamp = req.headers['x-gappy-timestamp'];
  const rawBody = req.body.toString('utf8');

  try {
    // 1. Verify signature (see next section)
    if (!verifySignature(rawBody, signature, timestamp)) {
      return res.status(401).json({ error: 'Invalid signature' });
    }

    // 2. Parse event
    const event = JSON.parse(rawBody);

    // 3. Return 200 immediately (process async)
    res.status(200).json({ received: true });

    // 4. Process event asynchronously
    await processWebhookEvent(event);

  } catch (error) {
    console.error('Webhook error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.listen(3000, () => {
  console.log('Webhook endpoint listening on port 3000');
});
```

**Python/Flask:**

```python
from flask import Flask, request, jsonify
import hmac
import hashlib
import json
import time

app = Flask(__name__)

WEBHOOK_SECRET = os.environ.get('GAPPY_WEBHOOK_SECRET')

@app.route('/webhooks/gappy', methods=['POST'])
def handle_webhook():
    signature = request.headers.get('X-Gappy-Signature')
    timestamp = request.headers.get('X-Gappy-Timestamp')
    raw_body = request.get_data(as_text=True)

    try:
        # 1. Verify signature
        if not verify_signature(raw_body, signature, timestamp):
            return jsonify({'error': 'Invalid signature'}), 401

        # 2. Parse event
        event = json.loads(raw_body)

        # 3. Return 200 immediately
        response = jsonify({'received': True})

        # 4. Process asynchronously (use background job queue)
        process_webhook_event.delay(event)

        return response, 200

    except Exception as e:
        app.logger.error(f'Webhook error: {e}')
        return jsonify({'error': 'Internal server error'}), 500

if __name__ == '__main__':
    app.run(port=3000)
```

---

## Step 2: Verify Webhook Signatures

**⚠️ CRITICAL:** Always verify webhook signatures to ensure requests are from Gappy.

### How Signature Verification Works

1. Gappy creates a signature using HMAC-SHA256
2. Signature is based on: timestamp + request body + your webhook secret
3. You recreate the signature and compare

### Signature Headers

```
X-Gappy-Signature: sha256=abc123def456...
X-Gappy-Timestamp: 1731567890
```

### Verification Implementation

**Node.js:**

```javascript
const crypto = require('crypto');

function verifySignature(rawBody, signature, timestamp) {
  const webhookSecret = process.env.GAPPY_WEBHOOK_SECRET;

  // 1. Check timestamp (prevent replay attacks)
  const currentTime = Math.floor(Date.now() / 1000);
  const timeDiff = currentTime - parseInt(timestamp);

  if (timeDiff > 300) { // 5 minutes
    console.error('Webhook timestamp too old');
    return false;
  }

  // 2. Compute expected signature
  const signaturePayload = `${timestamp}.${rawBody}`;
  const expectedSignature = crypto
    .createHmac('sha256', webhookSecret)
    .update(signaturePayload)
    .digest('hex');

  // 3. Compare signatures (constant-time comparison)
  const expectedBuffer = Buffer.from(`sha256=${expectedSignature}`, 'utf8');
  const signatureBuffer = Buffer.from(signature, 'utf8');

  if (expectedBuffer.length !== signatureBuffer.length) {
    return false;
  }

  return crypto.timingSafeEqual(expectedBuffer, signatureBuffer);
}
```

**Python:**

```python
import hmac
import hashlib
import time

def verify_signature(raw_body, signature, timestamp):
    webhook_secret = os.environ.get('GAPPY_WEBHOOK_SECRET').encode('utf-8')

    # 1. Check timestamp
    current_time = int(time.time())
    time_diff = current_time - int(timestamp)

    if time_diff > 300:  # 5 minutes
        print('Webhook timestamp too old')
        return False

    # 2. Compute expected signature
    signature_payload = f"{timestamp}.{raw_body}".encode('utf-8')
    expected_signature = hmac.new(
        webhook_secret,
        signature_payload,
        hashlib.sha256
    ).hexdigest()

    # 3. Compare signatures (constant-time comparison)
    expected_sig = f"sha256={expected_signature}"
    return hmac.compare_digest(expected_sig, signature)
```

---

## Step 3: Process Webhook Events

### Event Handler Pattern

```javascript
async function processWebhookEvent(event) {
  console.log(`Processing event: ${event.type} (${event.id})`);

  // Check for duplicate events
  const exists = await db.webhookEvents.findOne({ eventId: event.id });
  if (exists) {
    console.log('Duplicate event, skipping');
    return;
  }

  // Store event for audit trail
  await db.webhookEvents.create({
    eventId: event.id,
    type: event.type,
    data: event.data,
    processedAt: new Date()
  });

  // Route to specific handler
  switch (event.type) {
    case 'booking.confirmed':
      await handleBookingConfirmed(event.data);
      break;

    case 'booking.cancelled':
      await handleBookingCancelled(event.data);
      break;

    case 'booking.updated':
      await handleBookingUpdated(event.data);
      break;

    case 'booking.completed':
      await handleBookingCompleted(event.data);
      break;

    default:
      console.log(`Unhandled event type: ${event.type}`);
  }
}
```

### Example Event Handlers

```javascript
async function handleBookingConfirmed(data) {
  // 1. Update booking status in database
  await db.bookings.update(
    { gappyBookingId: data.bookingId },
    {
      status: 'confirmed',
      confirmedAt: data.confirmedAt
    }
  );

  // 2. Send confirmation email to guest
  await sendEmail({
    to: data.guestEmail,
    subject: 'Your booking is confirmed!',
    template: 'booking-confirmed',
    data: {
      activityTitle: data.activityTitle,
      startTime: data.startTime,
      meetingPoint: data.meetingPoint,
      confirmationCode: data.confirmationCode
    }
  });

  // 3. Send notification to internal team
  await notifyTeam(`Booking ${data.bookingId} confirmed`);

  console.log(`✅ Booking ${data.bookingId} confirmed and processed`);
}

async function handleBookingCancelled(data) {
  // 1. Update status
  await db.bookings.update(
    { gappyBookingId: data.bookingId },
    {
      status: 'cancelled',
      cancelledAt: data.cancelledAt,
      cancellationReason: data.reason
    }
  );

  // 2. Process refund if applicable
  if (data.refundAmount > 0) {
    await processRefund(data.bookingId, data.refundAmount);
  }

  // 3. Notify guest
  await sendEmail({
    to: data.guestEmail,
    subject: 'Booking cancellation',
    template: 'booking-cancelled',
    data: data
  });

  console.log(`❌ Booking ${data.bookingId} cancelled`);
}

async function handleBookingUpdated(data) {
  // Update booking details
  await db.bookings.update(
    { gappyBookingId: data.bookingId },
    {
      startTime: data.startTime,
      partySize: data.partySize,
      updatedAt: new Date()
    }
  );

  // Notify guest of changes
  await sendEmail({
    to: data.guestEmail,
    subject: 'Booking updated',
    template: 'booking-updated',
    data: data
  });
}
```

---

## Step 4: Testing Webhooks Locally

### Using ngrok for Local Testing

1. **Install ngrok:**
   ```bash
   npm install -g ngrok
   # or download from https://ngrok.com
   ```

2. **Start your local server:**
   ```bash
   node server.js  # Running on port 3000
   ```

3. **Create tunnel:**
   ```bash
   ngrok http 3000
   ```

4. **Copy the HTTPS URL:**
   ```
   Forwarding: https://abc123.ngrok.io -> http://localhost:3000
   ```

5. **Configure webhook URL in Gappy:**
   - Webhook URL: `https://abc123.ngrok.io/webhooks/gappy`

6. **Test by creating a booking**

### Manual Testing with curl

```bash
# Simulate a webhook POST
curl -X POST http://localhost:3000/webhooks/gappy \
  -H "Content-Type: application/json" \
  -H "X-Gappy-Signature: sha256=test_signature" \
  -H "X-Gappy-Timestamp: $(date +%s)" \
  -d '{
    "id": "evt_test_123",
    "type": "booking.confirmed",
    "createdAt": "2025-11-14T15:45:00+09:00",
    "data": {
      "bookingId": "bk_sb_abc123",
      "status": "confirmed"
    }
  }'
```

---

## Best Practices

### Security

✅ **DO:**
- Always verify webhook signatures
- Use HTTPS in production
- Implement timestamp validation (prevent replay attacks)
- Store webhook secret securely (environment variable)
- Rate limit webhook endpoint

❌ **DON'T:**
- Accept webhooks without signature verification
- Use HTTP (unencrypted) in production
- Trust webhook data without validation
- Process untrusted input directly

### Reliability

✅ **DO:**
- Return HTTP 200 quickly (< 5 seconds)
- Process events asynchronously (background jobs)
- Implement idempotency (handle duplicates)
- Log all webhook events for debugging
- Implement retry logic for failures

❌ **DON'T:**
- Perform long-running operations in webhook handler
- Return errors for duplicate events
- Delete webhook logs immediately
- Assume webhooks arrive in order

### Idempotency Pattern

```javascript
async function processWebhookIdempotent(event) {
  // Use event.id as idempotency key
  const lockKey = `webhook:${event.id}`;

  // Try to acquire lock
  const acquired = await redis.set(lockKey, '1', 'EX', 3600, 'NX');

  if (!acquired) {
    console.log(`Event ${event.id} already processed`);
    return;
  }

  try {
    // Process event
    await processEvent(event);
  } catch (error) {
    // Release lock on failure so it can be retried
    await redis.del(lockKey);
    throw error;
  }
}
```

---

## Troubleshooting

### "Not receiving webhooks"

**Check:**
- Webhook URL is correct and publicly accessible
- Endpoint returns HTTP 200
- No firewall blocking incoming requests
- HTTPS certificate is valid (if production)

**Debug:**
```bash
# Test endpoint is reachable
curl -X POST https://your-domain.com/webhooks/gappy

# Check server logs for incoming requests
tail -f /var/log/app.log
```

### "Signature verification failing"

**Check:**
- Webhook secret is correct
- Using raw request body (not parsed JSON)
- Timestamp is being read correctly
- No middleware modifying the request body

**Debug:**
```javascript
console.log('Raw body:', rawBody);
console.log('Signature:', signature);
console.log('Timestamp:', timestamp);
console.log('Secret:', webhookSecret);
console.log('Expected signature:', expectedSignature);
```

### "Webhooks timing out"

**Problem:** Returning response after 5 seconds

**Solution:** Process asynchronously
```javascript
app.post('/webhooks/gappy', async (req, res) => {
  // Respond immediately
  res.status(200).json({ received: true });

  // Process in background
  processWebhookEvent(event).catch(err => {
    console.error('Background processing error:', err);
  });
});
```

---

## Webhook Configuration

### Register Your Webhook URL

**Via Partner Portal:**
1. Log in to `https://developers.gappy.example.com`
2. Navigate to "Webhooks"
3. Click "Add Endpoint"
4. Enter URL: `https://your-domain.com/webhooks/gappy`
5. Select events to receive
6. Save and receive webhook secret

**Via Email:**
```
To: dev-support@gappy.example.com
Subject: Webhook Configuration

Please configure webhooks for our account:

- Webhook URL: https://your-domain.com/webhooks/gappy
- Events: booking.* (all booking events)
- Environment: sandbox

Thank you!
```

---

## Monitoring

### Log All Events

```javascript
const winston = require('winston');

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  transports: [
    new winston.transports.File({ filename: 'webhooks.log' })
  ]
});

app.post('/webhooks/gappy', async (req, res) => {
  logger.info('Webhook received', {
    eventId: event.id,
    type: event.type,
    timestamp: new Date().toISOString()
  });

  // ... process webhook
});
```

### Alert on Failures

```javascript
async function processWithAlerting(event) {
  try {
    await processWebhookEvent(event);
  } catch (error) {
    logger.error('Webhook processing failed', {
      eventId: event.id,
      type: event.type,
      error: error.message
    });

    // Alert team
    await sendAlert({
      channel: '#tech-alerts',
      message: `⚠️ Webhook processing failed: ${event.type} (${event.id})`
    });

    throw error;
  }
}
```

---

## What's Next?

Great! You now understand webhooks. Let's look at troubleshooting common issues:

**Next step:** [06-troubleshooting.md](06-troubleshooting.md) - Common issues and solutions

---

## Quick Reference

### Webhook Endpoint Requirements

- ✅ Accept POST requests
- ✅ Verify signature
- ✅ Return HTTP 200 within 5 seconds
- ✅ Process asynchronously
- ✅ Handle duplicates (idempotency)

### Event Types

```
booking.created
booking.confirmed
booking.cancelled
booking.updated
booking.completed
booking.expired
```

### Verification Code Snippet

```javascript
const expectedSignature = crypto
  .createHmac('sha256', webhookSecret)
  .update(`${timestamp}.${rawBody}`)
  .digest('hex');
```

---

**Having issues? Check troubleshooting →** [06-troubleshooting.md](06-troubleshooting.md)
