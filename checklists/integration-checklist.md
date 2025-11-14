# Integration Checklist

**統合チェックリスト**

このチェックリストを使用して、Gappy API統合の進捗を追跡してください。

---

## Phase 1: Setup and Authentication

### Account Setup
- [ ] Contacted Gappy for partnership inquiry
- [ ] Received partnership confirmation
- [ ] Signed partnership agreement (if required)

### API Access
- [ ] Requested sandbox API key
- [ ] Received sandbox API key via email
- [ ] Confirmed sandbox API key format (starts with `gsk_sandbox_`)
- [ ] Stored API key securely (not in code)

### Development Environment
- [ ] Cloned or downloaded Partner Onboarding Kit repository
- [ ] Created `.env` file from `.env.example`
- [ ] Added sandbox API key to `.env` file
- [ ] Confirmed `.env` is in `.gitignore`
- [ ] Installed required dependencies (dotenv, etc.)

---

## Phase 2: First API Call

### Configuration
- [ ] Set `GAPPY_API_BASE_URL_SANDBOX` in environment variables
- [ ] Set `GAPPY_API_KEY_SANDBOX` in environment variables
- [ ] Verified environment variables load correctly
- [ ] Configured HTTP client (curl/Postman/Insomnia)

### Test Activities Endpoint
- [ ] Made first `GET /v1/activities` call via curl
- [ ] Received HTTP 200 response
- [ ] Successfully parsed JSON response
- [ ] Confirmed activity data structure
- [ ] Tested with `area` parameter (e.g., Shibuya)
- [ ] Tested with `limit` parameter
- [ ] Tested pagination with `offset` parameter

### Error Handling
- [ ] Tested with invalid API key (received 401)
- [ ] Tested with wrong base URL
- [ ] Implemented basic error handling in code
- [ ] Can display user-friendly error messages

---

## Phase 3: Activities Integration

### Backend Implementation
- [ ] Created server-side function to fetch activities
- [ ] Implemented authentication with API key
- [ ] Added error handling for network failures
- [ ] Added error handling for API errors
- [ ] Implemented request timeout handling
- [ ] Added logging for debugging

### Frontend Display
- [ ] Created UI to display activity list
- [ ] Displayed activity title
- [ ] Displayed activity description
- [ ] Displayed price and currency
- [ ] Displayed duration
- [ ] Displayed area/location
- [ ] Displayed images (if applicable)
- [ ] Displayed rating and reviews

### Filtering and Search
- [ ] Implemented area filter
- [ ] Implemented category filter (optional)
- [ ] Implemented price range filter (optional)
- [ ] Implemented duration filter (optional)
- [ ] Tested with various filter combinations

### Performance
- [ ] Implemented caching for activity list (optional)
- [ ] Set appropriate cache TTL
- [ ] Optimized image loading
- [ ] Tested with slow network conditions

---

## Phase 4: Booking Integration

### Booking Creation
- [ ] Created server-side function to create bookings
- [ ] Implemented all required fields:
  - [ ] activityId
  - [ ] guestName
  - [ ] guestEmail
  - [ ] partySize
  - [ ] startTime (ISO 8601 with timezone)
- [ ] Implemented optional fields as needed:
  - [ ] guestPhone
  - [ ] language
  - [ ] notes
  - [ ] specialRequirements
  - [ ] referenceId

### Input Validation
- [ ] Validated email format
- [ ] Validated party size (minimum 1)
- [ ] Validated date/time format (ISO 8601)
- [ ] Validated date is in the future
- [ ] Sanitized user input
- [ ] Prevented injection attacks

### Booking Flow
- [ ] Created booking form UI
- [ ] Collected all required information
- [ ] Displayed activity details before booking
- [ ] Implemented booking submission
- [ ] Handled successful booking response
- [ ] Displayed confirmation code to user
- [ ] Stored booking ID in database
- [ ] Sent confirmation email to guest (optional)

### Error Handling
- [ ] Handled validation errors
- [ ] Handled "no availability" errors
- [ ] Handled "activity not found" errors
- [ ] Displayed appropriate error messages
- [ ] Allowed users to retry after errors

---

## Phase 5: Booking Management

### View Bookings
- [ ] Implemented endpoint to list bookings
- [ ] Displayed booking status
- [ ] Displayed booking details
- [ ] Filtered by status (optional)
- [ ] Implemented pagination for large lists

### Booking Details
- [ ] Created booking detail page
- [ ] Displayed all booking information
- [ ] Displayed activity details
- [ ] Displayed guest information
- [ ] Displayed meeting point
- [ ] Displayed confirmation code

### Cancellation
- [ ] Implemented booking cancellation
- [ ] Added cancellation reason field
- [ ] Confirmed cancellation with user
- [ ] Updated booking status in database
- [ ] Notified guest of cancellation (optional)
- [ ] Handled refund process (if applicable)

---

## Phase 6: Webhooks (Optional but Recommended)

### Webhook Setup
- [ ] Created webhook endpoint URL
- [ ] Endpoint is publicly accessible via HTTPS
- [ ] Configured webhook URL in Gappy portal
- [ ] Received webhook secret from Gappy

### Webhook Implementation
- [ ] Created POST endpoint for webhooks
- [ ] Implemented signature verification
- [ ] Implemented timestamp validation
- [ ] Returns HTTP 200 within 5 seconds
- [ ] Processes events asynchronously

### Event Handling
- [ ] Handles `booking.created` events
- [ ] Handles `booking.confirmed` events
- [ ] Handles `booking.cancelled` events
- [ ] Handles `booking.updated` events
- [ ] Handles `booking.completed` events
- [ ] Updates database based on webhook events
- [ ] Logs all webhook events

### Webhook Testing
- [ ] Tested webhook locally with ngrok
- [ ] Verified signature validation works
- [ ] Tested with sample webhook payloads
- [ ] Confirmed events are processed correctly
- [ ] Implemented idempotency (handles duplicates)

---

## Phase 7: Security

### API Key Security
- [ ] API keys stored in environment variables
- [ ] No API keys in source code
- [ ] No API keys in version control
- [ ] API keys not exposed in frontend
- [ ] Using secrets management in production (optional)

### Data Security
- [ ] All API calls over HTTPS
- [ ] Input sanitization implemented
- [ ] SQL injection prevention
- [ ] XSS prevention
- [ ] CSRF protection (if applicable)

### PII Handling
- [ ] Not logging sensitive data (emails, phones)
- [ ] Guest data encrypted in database (optional)
- [ ] Compliance with data protection regulations
- [ ] Privacy policy updated

---

## Phase 8: Testing

### Unit Tests
- [ ] Tests for activity fetching
- [ ] Tests for booking creation
- [ ] Tests for input validation
- [ ] Tests for error handling
- [ ] All tests passing

### Integration Tests
- [ ] End-to-end test: browse → book → confirm
- [ ] Test with various scenarios
- [ ] Test error conditions
- [ ] Test edge cases

### User Acceptance Testing
- [ ] Tested with real users (internal team)
- [ ] Collected feedback
- [ ] Fixed reported issues
- [ ] Verified user experience

---

## Phase 9: Documentation

### Internal Documentation
- [ ] Documented API integration approach
- [ ] Documented environment setup
- [ ] Documented deployment process
- [ ] Documented troubleshooting steps

### User Documentation
- [ ] Updated user-facing documentation
- [ ] Created help/FAQ pages (optional)
- [ ] Added booking instructions

---

## Phase 10: Monitoring and Logging

### Logging
- [ ] Implemented structured logging
- [ ] Logging API requests and responses
- [ ] Logging errors and exceptions
- [ ] Log retention policy defined

### Monitoring
- [ ] Set up error tracking (Sentry, etc.)
- [ ] Monitoring API success rate
- [ ] Monitoring response times
- [ ] Set up alerts for critical errors

### Metrics
- [ ] Tracking successful bookings
- [ ] Tracking failed bookings
- [ ] Tracking API errors
- [ ] Dashboard created (optional)

---

## Phase 11: Pre-Production Checklist

### Code Review
- [ ] Code reviewed by team
- [ ] Security review completed
- [ ] Performance review completed
- [ ] No hard-coded credentials

### Testing
- [ ] All sandbox tests passing
- [ ] Load testing completed (optional)
- [ ] Security testing completed
- [ ] Browser compatibility tested

### Deployment Preparation
- [ ] Deployment runbook created
- [ ] Rollback plan documented
- [ ] Team trained on new features
- [ ] Support team briefed

---

## Phase 12: Production Readiness

### Production API Key
- [ ] Requested production API key
- [ ] Received production API key
- [ ] Production key stored securely
- [ ] Production webhook URL configured

### Configuration
- [ ] Production base URL configured
- [ ] Production environment variables set
- [ ] SSL certificates valid
- [ ] DNS configured correctly

### Final Verification
- [ ] Tested with production key in staging
- [ ] Verified all integrations work
- [ ] Backup and recovery tested
- [ ] Go-live date confirmed with Gappy

---

## Completion Criteria

Integration is complete when:

✅ Can fetch and display activities
✅ Can create bookings successfully
✅ Can view and manage bookings
✅ Error handling works correctly
✅ Webhooks processing (if implemented)
✅ Security requirements met
✅ All tests passing
✅ Monitoring in place
✅ Ready for production deployment

---

## Next Steps

Once this checklist is complete:

1. Review [Go-Live Checklist](go-live-checklist.md)
2. Schedule go-live with Gappy team
3. Plan phased rollout
4. Prepare support team

---

**Questions?** Contact Gappy Developer Support at `dev-support@gappy.example.com`

**Ready for production?** → [go-live-checklist.md](go-live-checklist.md)
