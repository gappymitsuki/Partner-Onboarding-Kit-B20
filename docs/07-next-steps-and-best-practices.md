# Next Steps and Best Practices

**次のステップとベストプラクティス**

本番環境への移行と、プロダクション品質の統合のためのベストプラクティス。

---

## Overview

Congratulations on completing the basic integration! This document guides you from sandbox testing to production deployment and beyond.

**Time to read:** 20-30 minutes

---

## Production Readiness Checklist

Before going live, ensure you've completed:

### Technical Requirements

- [ ] All sandbox integration tests passing
- [ ] Error handling implemented for all API calls
- [ ] Webhook endpoint verified and tested
- [ ] API keys stored securely (not in code)
- [ ] Rate limiting implemented
- [ ] Timeout handling configured
- [ ] Logging and monitoring in place
- [ ] SSL/TLS certificates valid

### Business Requirements

- [ ] Terms of service accepted
- [ ] Production API key obtained
- [ ] Webhook URLs configured
- [ ] Support contacts established
- [ ] Go-live date communicated to Gappy
- [ ] User acceptance testing completed

---

## Transitioning to Production

### Step 1: Request Production Access

See [01-get-api-key.md](01-get-api-key.md) for details.

**Timeline:** Allow 3-5 business days for approval.

### Step 2: Update Configuration

```javascript
// Before (sandbox)
const baseUrl = 'https://sandbox-api.gappy.example.com';
const apiKey = process.env.GAPPY_API_KEY_SANDBOX;

// After (production)
const baseUrl = 'https://api.gappy.example.com';
const apiKey = process.env.GAPPY_API_KEY_PRODUCTION;
```

**Use environment-based configuration:**

```javascript
const config = {
  development: {
    baseUrl: 'https://sandbox-api.gappy.example.com',
    apiKey: process.env.GAPPY_API_KEY_SANDBOX
  },
  production: {
    baseUrl: 'https://api.gappy.example.com',
    apiKey: process.env.GAPPY_API_KEY_PRODUCTION
  }
};

const env = process.env.NODE_ENV || 'development';
const gappyConfig = config[env];
```

### Step 3: Phased Rollout

Don't switch everything at once. Consider:

**Option A: Percentage Rollout**
```javascript
function shouldUseProduction() {
  // Send 10% of traffic to production initially
  return Math.random() < 0.10;
}

const config = shouldUseProduction()
  ? productionConfig
  : sandboxConfig;
```

**Option B: User Segment Testing**
```javascript
function shouldUseProduction(user) {
  // Beta users get production
  return user.isBetaTester || user.isEmployee;
}
```

**Option C: Feature Flag**
```javascript
const useProduction = featureFlags.get('gappy_production_api');
```

### Step 4: Monitor Closely

For the first 48 hours:
- Monitor error rates
- Check response times
- Verify bookings are created successfully
- Confirm webhooks are received
- Watch for any unexpected behavior

---

## Best Practices

### Security

#### 1. Never Expose API Keys

❌ **Bad:**
```html
<!-- NEVER do this! -->
<script>
  const GAPPY_API_KEY = 'gsk_sandbox_abc123';
</script>
```

✅ **Good:**
```javascript
// Backend only
const apiKey = process.env.GAPPY_API_KEY_PRODUCTION;
```

#### 2. Use Secrets Management

**AWS Secrets Manager:**
```javascript
const AWS = require('aws-sdk');
const secretsManager = new AWS.SecretsManager();

async function getApiKey() {
  const secret = await secretsManager.getSecretValue({
    SecretId: 'gappy/production/api-key'
  }).promise();

  return JSON.parse(secret.SecretString).apiKey;
}
```

**Azure Key Vault:**
```javascript
const { SecretClient } = require('@azure/keyvault-secrets');

const client = new SecretClient(vaultUrl, credential);
const secret = await client.getSecret('gappy-api-key');
const apiKey = secret.value;
```

#### 3. Rotate Keys Regularly

```javascript
// Implement graceful key rotation
const primaryKey = process.env.GAPPY_API_KEY_PRIMARY;
const secondaryKey = process.env.GAPPY_API_KEY_SECONDARY;

async function fetchWithKeyRotation(url, options) {
  try {
    // Try primary key first
    return await fetch(url, {
      ...options,
      headers: {
        ...options.headers,
        'Authorization': `Bearer ${primaryKey}`
      }
    });
  } catch (error) {
    if (error.status === 401) {
      // Fallback to secondary key
      console.warn('Primary key failed, using secondary');
      return await fetch(url, {
        ...options,
        headers: {
          ...options.headers,
          'Authorization': `Bearer ${secondaryKey}`
        }
      });
    }
    throw error;
  }
}
```

#### 4. Implement Request Signing (Advanced)

For extra security, sign requests:

```javascript
const crypto = require('crypto');

function signRequest(body, apiKey) {
  const timestamp = Date.now();
  const signature = crypto
    .createHmac('sha256', apiKey)
    .update(`${timestamp}.${JSON.stringify(body)}`)
    .digest('hex');

  return {
    timestamp,
    signature
  };
}

// Include in headers
headers: {
  'Authorization': `Bearer ${apiKey}`,
  'X-Request-Timestamp': timestamp,
  'X-Request-Signature': signature
}
```

---

### Performance

#### 1. Implement Caching

**Cache activity listings:**

```javascript
const NodeCache = require('node-cache');
const cache = new NodeCache({ stdTTL: 300 }); // 5 minutes

async function getActivitiesCached(area) {
  const cacheKey = `activities:${area}`;

  // Check cache first
  const cached = cache.get(cacheKey);
  if (cached) {
    console.log('Cache hit');
    return cached;
  }

  // Fetch from API
  const activities = await fetchActivitiesFromAPI(area);

  // Store in cache
  cache.set(cacheKey, activities);

  return activities;
}
```

**Cache invalidation:**
```javascript
// Clear cache when webhook indicates activity updated
app.post('/webhooks/gappy', async (req, res) => {
  const event = req.body;

  if (event.type === 'activity.updated') {
    const area = event.data.area;
    cache.del(`activities:${area}`);
    console.log(`Cache invalidated for ${area}`);
  }

  res.status(200).json({ received: true });
});
```

#### 2. Implement Connection Pooling

```javascript
const https = require('https');

const agent = new https.Agent({
  keepAlive: true,
  maxSockets: 50,
  maxFreeSockets: 10,
  timeout: 30000
});

// Use agent for all requests
fetch(url, {
  agent,
  headers: { ... }
});
```

#### 3. Batch Requests When Possible

```javascript
// Instead of multiple individual requests
async function getMultipleActivitiesBad(ids) {
  const promises = ids.map(id =>
    fetch(`${baseUrl}/v1/activities/${id}`)
  );
  return await Promise.all(promises);
}

// Use list endpoint with filters
async function getMultipleActivitiesGood(ids) {
  // If API supports it
  return await fetch(
    `${baseUrl}/v1/activities?ids=${ids.join(',')}`,
    { headers: { 'Authorization': `Bearer ${apiKey}` } }
  );
}
```

#### 4. Implement Timeouts

```javascript
function fetchWithTimeout(url, options, timeout = 30000) {
  return Promise.race([
    fetch(url, options),
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error('Request timeout')), timeout)
    )
  ]);
}
```

---

### Reliability

#### 1. Implement Retry Logic

```javascript
async function fetchWithRetry(url, options, maxRetries = 3) {
  let lastError;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const response = await fetch(url, options);

      // Retry on 5xx errors and 429
      if (response.status >= 500 || response.status === 429) {
        throw new Error(`HTTP ${response.status}`);
      }

      return response;

    } catch (error) {
      lastError = error;
      console.log(`Attempt ${attempt} failed: ${error.message}`);

      if (attempt < maxRetries) {
        // Exponential backoff: 1s, 2s, 4s
        const delay = Math.pow(2, attempt - 1) * 1000;
        await sleep(delay);
      }
    }
  }

  throw lastError;
}
```

#### 2. Implement Circuit Breaker

```javascript
class CircuitBreaker {
  constructor(threshold = 5, timeout = 60000) {
    this.failureCount = 0;
    this.threshold = threshold;
    this.timeout = timeout;
    this.state = 'CLOSED'; // CLOSED, OPEN, HALF_OPEN
    this.nextAttempt = Date.now();
  }

  async execute(fn) {
    if (this.state === 'OPEN') {
      if (Date.now() < this.nextAttempt) {
        throw new Error('Circuit breaker is OPEN');
      }
      this.state = 'HALF_OPEN';
    }

    try {
      const result = await fn();
      this.onSuccess();
      return result;
    } catch (error) {
      this.onFailure();
      throw error;
    }
  }

  onSuccess() {
    this.failureCount = 0;
    this.state = 'CLOSED';
  }

  onFailure() {
    this.failureCount++;
    if (this.failureCount >= this.threshold) {
      this.state = 'OPEN';
      this.nextAttempt = Date.now() + this.timeout;
      console.error('Circuit breaker opened');
    }
  }
}

// Usage
const breaker = new CircuitBreaker();

async function getActivities() {
  return await breaker.execute(async () => {
    return await fetch(`${baseUrl}/v1/activities`, { ... });
  });
}
```

#### 3. Implement Graceful Degradation

```javascript
async function getActivitiesWithFallback(area) {
  try {
    // Try primary API
    return await getActivitiesFromGappy(area);
  } catch (error) {
    console.error('Primary API failed:', error);

    // Fallback to cached data
    const cached = cache.get(`activities:${area}`);
    if (cached) {
      console.log('Using cached data');
      return cached;
    }

    // Fallback to default data
    console.log('Using default activities');
    return getDefaultActivities(area);
  }
}
```

---

### Monitoring and Observability

#### 1. Structured Logging

```javascript
const winston = require('winston');

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  defaultMeta: { service: 'gappy-integration' },
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' })
  ]
});

// Log API calls
async function loggedFetch(url, options) {
  const startTime = Date.now();
  const requestId = generateRequestId();

  logger.info('API request', {
    requestId,
    method: options.method,
    url,
    timestamp: new Date().toISOString()
  });

  try {
    const response = await fetch(url, options);
    const duration = Date.now() - startTime;

    logger.info('API response', {
      requestId,
      status: response.status,
      duration,
      timestamp: new Date().toISOString()
    });

    return response;

  } catch (error) {
    const duration = Date.now() - startTime;

    logger.error('API error', {
      requestId,
      error: error.message,
      duration,
      timestamp: new Date().toISOString()
    });

    throw error;
  }
}
```

#### 2. Metrics Collection

```javascript
const promClient = require('prom-client');

// Create metrics
const apiCallCounter = new promClient.Counter({
  name: 'gappy_api_calls_total',
  help: 'Total number of Gappy API calls',
  labelNames: ['endpoint', 'status']
});

const apiCallDuration = new promClient.Histogram({
  name: 'gappy_api_call_duration_seconds',
  help: 'Duration of Gappy API calls',
  labelNames: ['endpoint']
});

// Track metrics
async function fetchWithMetrics(url, options) {
  const endpoint = new URL(url).pathname;
  const timer = apiCallDuration.startTimer({ endpoint });

  try {
    const response = await fetch(url, options);

    apiCallCounter.inc({
      endpoint,
      status: response.status
    });

    return response;

  } finally {
    timer();
  }
}
```

#### 3. Error Tracking

```javascript
const Sentry = require('@sentry/node');

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV
});

// Capture API errors
try {
  await createBooking(bookingData);
} catch (error) {
  Sentry.captureException(error, {
    tags: {
      component: 'gappy-api',
      operation: 'create-booking'
    },
    extra: {
      bookingData: {
        activityId: bookingData.activityId,
        partySize: bookingData.partySize
        // Don't log PII!
      }
    }
  });
  throw error;
}
```

---

### Data Handling

#### 1. Input Validation

```javascript
const Joi = require('joi');

const bookingSchema = Joi.object({
  activityId: Joi.string().pattern(/^act_/).required(),
  guestName: Joi.string().min(2).max(100).required(),
  guestEmail: Joi.string().email().required(),
  guestPhone: Joi.string().pattern(/^\+?[1-9]\d{1,14}$/),
  partySize: Joi.number().integer().min(1).max(50).required(),
  startTime: Joi.string().isoDate().required(),
  notes: Joi.string().max(500)
});

function validateBookingData(data) {
  const { error, value } = bookingSchema.validate(data);
  if (error) {
    throw new Error(`Validation error: ${error.message}`);
  }
  return value;
}
```

#### 2. Data Sanitization

```javascript
const validator = require('validator');

function sanitizeBookingData(data) {
  return {
    ...data,
    guestName: validator.escape(data.guestName),
    guestEmail: validator.normalizeEmail(data.guestEmail),
    notes: validator.escape(data.notes || '')
  };
}
```

#### 3. PII Handling

**Never log sensitive information:**

```javascript
// ❌ Bad - logs PII
logger.info('Booking created', { booking });

// ✅ Good - sanitized logging
logger.info('Booking created', {
  bookingId: booking.id,
  activityId: booking.activityId,
  partySize: booking.partySize
  // No email, phone, or name
});
```

---

## Advanced Integration Patterns

### 1. Webhook Retry Queue

```javascript
const Queue = require('bull');

const webhookQueue = new Queue('webhook-processing', {
  redis: { host: 'localhost', port: 6379 }
});

// Add webhook to queue
app.post('/webhooks/gappy', async (req, res) => {
  const event = req.body;

  // Return 200 immediately
  res.status(200).json({ received: true });

  // Add to queue for processing
  await webhookQueue.add(event, {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 2000
    }
  });
});

// Process webhooks from queue
webhookQueue.process(async (job) => {
  await processWebhookEvent(job.data);
});
```

### 2. Activity Sync Service

```javascript
class ActivitySyncService {
  constructor() {
    this.syncInterval = 3600000; // 1 hour
  }

  async start() {
    // Initial sync
    await this.syncActivities();

    // Periodic sync
    setInterval(() => this.syncActivities(), this.syncInterval);
  }

  async syncActivities() {
    console.log('Starting activity sync...');

    let offset = 0;
    const limit = 100;
    let hasMore = true;

    while (hasMore) {
      const response = await fetch(
        `${baseUrl}/v1/activities?limit=${limit}&offset=${offset}`,
        {
          headers: { 'Authorization': `Bearer ${apiKey}` }
        }
      );

      const data = await response.json();

      // Update local database
      await this.updateActivitiesInDB(data.data);

      hasMore = data.meta.hasMore;
      offset += limit;
    }

    console.log('Activity sync complete');
  }

  async updateActivitiesInDB(activities) {
    for (const activity of activities) {
      await db.activities.upsert({
        where: { gappyActivityId: activity.id },
        update: activity,
        create: activity
      });
    }
  }
}

// Usage
const syncService = new ActivitySyncService();
syncService.start();
```

---

## Testing Strategy

### Unit Tests

```javascript
const nock = require('nock');

describe('Gappy API Client', () => {
  beforeEach(() => {
    nock('https://sandbox-api.gappy.example.com')
      .get('/v1/activities')
      .query({ area: 'Shibuya', limit: 5 })
      .reply(200, {
        data: [
          { id: 'act_123', title: 'Test Activity' }
        ],
        meta: { total: 1 }
      });
  });

  it('should fetch activities', async () => {
    const activities = await getActivities('Shibuya', 5);
    expect(activities.data).toHaveLength(1);
    expect(activities.data[0].title).toBe('Test Activity');
  });
});
```

### Integration Tests

```javascript
describe('Booking Flow Integration', () => {
  it('should complete full booking flow', async () => {
    // 1. Get activities
    const activities = await getActivities('Shibuya');
    expect(activities.data.length).toBeGreaterThan(0);

    // 2. Create booking
    const booking = await createBooking({
      activityId: activities.data[0].id,
      guestName: 'Test User',
      guestEmail: 'test@example.com',
      partySize: 2,
      startTime: '2026-03-15T10:00:00+09:00'
    });
    expect(booking.status).toBe('pending');

    // 3. Verify in database
    const saved = await db.bookings.findOne({
      gappyBookingId: booking.id
    });
    expect(saved).toBeDefined();
  });
});
```

---

## Going Live Checklist

Use [checklists/go-live-checklist.md](../checklists/go-live-checklist.md) for complete details.

**Quick checklist:**
- [ ] Production API key configured
- [ ] All tests passing
- [ ] Error handling complete
- [ ] Logging and monitoring enabled
- [ ] Security review completed
- [ ] Performance tested
- [ ] Rollback plan documented
- [ ] Team trained
- [ ] Support contacts confirmed

---

## Continuous Improvement

### Monitor Key Metrics

Track these metrics ongoing:

- **API success rate** (target: >99.5%)
- **Average response time** (target: <500ms)
- **Booking conversion rate**
- **Error rates by type**
- **Webhook delivery success rate**

### Regular Maintenance

**Weekly:**
- Review error logs
- Check API performance metrics
- Verify webhook delivery rates

**Monthly:**
- Review and update dependencies
- Audit security practices
- Check for API updates from Gappy

**Quarterly:**
- Rotate API keys
- Review caching strategy
- Performance optimization review

---

## Resources

### Documentation
- **Gappy API Reference**: `https://docs.gappy.example.com/api`
- **Developer Portal**: `https://developers.gappy.example.com`
- **Status Page**: `https://status.gappy.example.com`

### Support
- **Technical Support**: `dev-support@gappy.example.com`
- **Partnerships**: `partnerships@gappy.example.com`
- **Emergency**: `emergency@gappy.example.com`

### Community
- **Developer Forum**: `https://forum.gappy.example.com`
- **GitHub Issues**: Report bugs and feature requests
- **Newsletter**: Subscribe for API updates

---

## Conclusion

You've completed the Gappy Partner Onboarding Kit! You now have:

✅ Working integration with Gappy API
✅ Understanding of best practices
✅ Production-ready patterns
✅ Tools for monitoring and maintenance

**What's next:**
1. Complete your production integration
2. Use [checklists/go-live-checklist.md](../checklists/go-live-checklist.md)
3. Join the partner community
4. Build amazing experiences for travelers!

---

**Questions? Contact us at dev-support@gappy.example.com**

**Happy building! 🚀 良い統合を！🎌**
