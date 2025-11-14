# Basic Flow Sequence Diagrams

This document contains sequence diagrams for the main Gappy integration flows.

---

## 1. Activity Discovery Flow

This flow shows how a user discovers and browses available activities.

```
┌──────┐          ┌──────────┐          ┌──────────┐          ┌──────────┐
│ User │          │ Frontend │          │ Backend  │          │ Gappy    │
│      │          │          │          │          │          │   API    │
└───┬──┘          └────┬─────┘          └────┬─────┘          └────┬─────┘
    │                  │                     │                     │
    │ 1. Browse page   │                     │                     │
    ├─────────────────►│                     │                     │
    │                  │                     │                     │
    │                  │ 2. Request          │                     │
    │                  │    activities       │                     │
    │                  ├────────────────────►│                     │
    │                  │                     │                     │
    │                  │                     │ 3. GET              │
    │                  │                     │    /v1/activities   │
    │                  │                     │    ?area=Shibuya    │
    │                  │                     ├────────────────────►│
    │                  │                     │                     │
    │                  │                     │ Authorization:      │
    │                  │                     │ Bearer {api_key}    │
    │                  │                     │                     │
    │                  │                     │ 4. Activity list    │
    │                  │                     │    (JSON)           │
    │                  │                     │◄────────────────────┤
    │                  │                     │                     │
    │                  │ 5. Return data      │                     │
    │                  │◄────────────────────┤                     │
    │                  │                     │                     │
    │ 6. Display       │                     │                     │
    │    activities    │                     │                     │
    │◄─────────────────┤                     │                     │
    │                  │                     │                     │
    │ 7. View details  │                     │                     │
    ├─────────────────►│                     │                     │
    │                  │                     │                     │
    │                  │ 8. Request details  │                     │
    │                  ├────────────────────►│                     │
    │                  │                     │                     │
    │                  │                     │ 9. GET              │
    │                  │                     │    /v1/activities   │
    │                  │                     │    /{activity_id}   │
    │                  │                     ├────────────────────►│
    │                  │                     │                     │
    │                  │                     │ 10. Activity        │
    │                  │                     │     details         │
    │                  │                     │◄────────────────────┤
    │                  │                     │                     │
    │                  │ 11. Return details  │                     │
    │                  │◄────────────────────┤                     │
    │                  │                     │                     │
    │ 12. Show details │                     │                     │
    │◄─────────────────┤                     │                     │
    │                  │                     │                     │
```

### Steps Explained:

1. User navigates to activities page
2. Frontend requests activities from partner backend
3. Backend makes authenticated GET request to Gappy API
4. Gappy API returns list of activities
5. Backend passes data to frontend (with optional transformation)
6. Frontend displays activities to user
7. User clicks to view activity details
8-12. Similar flow to fetch single activity details

---

## 2. Booking Creation Flow

This flow shows the complete booking creation process.

```
┌──────┐     ┌──────────┐     ┌──────────┐     ┌──────────┐     ┌──────────┐
│ User │     │ Frontend │     │ Backend  │     │   DB     │     │ Gappy    │
│      │     │          │     │          │     │          │     │   API    │
└───┬──┘     └────┬─────┘     └────┬─────┘     └────┬─────┘     └────┬─────┘
    │             │                │                │                │
    │ 1. Select   │                │                │                │
    │    activity │                │                │                │
    ├────────────►│                │                │                │
    │             │                │                │                │
    │ 2. Fill     │                │                │                │
    │    booking  │                │                │                │
    │    form     │                │                │                │
    ├────────────►│                │                │                │
    │             │                │                │                │
    │             │ 3. Submit      │                │                │
    │             │    booking     │                │                │
    │             ├───────────────►│                │                │
    │             │                │                │                │
    │             │                │ 4. Validate    │                │
    │             │                │    input       │                │
    │             │                │                │                │
    │             │                │ 5. POST        │                │
    │             │                │    /v1/bookings│                │
    │             │                ├────────────────────────────────►│
    │             │                │                │                │
    │             │                │ Request body:  │                │
    │             │                │ {              │                │
    │             │                │   activityId,  │                │
    │             │                │   guestName,   │                │
    │             │                │   guestEmail,  │                │
    │             │                │   partySize,   │                │
    │             │                │   startTime    │                │
    │             │                │ }              │                │
    │             │                │                │                │
    │             │                │ 6. Create      │                │
    │             │                │    booking     │                │
    │             │                │                │                │
    │             │                │ 7. Return      │                │
    │             │                │    booking     │                │
    │             │                │◄────────────────────────────────┤
    │             │                │                │                │
    │             │                │ Response:      │                │
    │             │                │ {              │                │
    │             │                │   id,          │                │
    │             │                │   status,      │                │
    │             │                │   confirmation │                │
    │             │                │   Code,        │                │
    │             │                │   totalAmount  │                │
    │             │                │ }              │                │
    │             │                │                │                │
    │             │                │ 8. Store       │                │
    │             │                │    booking     │                │
    │             │                ├───────────────►│                │
    │             │                │                │                │
    │             │                │ 9. Saved       │                │
    │             │                │◄───────────────┤                │
    │             │                │                │                │
    │             │ 10. Return     │                │                │
    │             │     booking    │                │                │
    │             │     details    │                │                │
    │             │◄───────────────┤                │                │
    │             │                │                │                │
    │ 11. Show    │                │                │                │
    │     confirm │                │                │                │
    │     ation   │                │                │                │
    │◄────────────┤                │                │                │
    │             │                │                │                │
```

### Steps Explained:

1. User selects an activity to book
2. User fills out booking form with details
3. Frontend submits booking data to backend
4. Backend validates input (email format, required fields, etc.)
5. Backend makes POST request to Gappy API
6. Gappy creates booking and reserves slot
7. Gappy returns booking confirmation
8. Backend stores booking in database
9. Database confirms save
10. Backend returns booking details to frontend
11. Frontend shows confirmation to user

---

## 3. Webhook Event Flow

This flow shows how Gappy notifies partners of booking status changes.

```
┌──────────┐     ┌──────────┐     ┌──────────┐     ┌──────────┐     ┌──────┐
│  Gappy   │     │ Webhook  │     │ Partner  │     │   DB     │     │ User │
│  System  │     │Dispatcher│     │ Backend  │     │          │     │      │
└────┬─────┘     └────┬─────┘     └────┬─────┘     └────┬─────┘     └───┬──┘
     │                │                │                │                │
     │ 1. Event       │                │                │                │
     │    occurs      │                │                │                │
     │ (booking       │                │                │                │
     │  confirmed)    │                │                │                │
     ├───────────────►│                │                │                │
     │                │                │                │                │
     │                │ 2. Generate    │                │                │
     │                │    HMAC        │                │                │
     │                │    signature   │                │                │
     │                │                │                │                │
     │                │ 3. POST        │                │                │
     │                │    /webhooks   │                │                │
     │                │    /gappy      │                │                │
     │                ├───────────────►│                │                │
     │                │                │                │                │
     │                │ Headers:       │                │                │
     │                │ X-Gappy-       │                │                │
     │                │ Signature      │                │                │
     │                │ X-Gappy-       │                │                │
     │                │ Timestamp      │                │                │
     │                │                │                │                │
     │                │ Body:          │                │                │
     │                │ {              │                │                │
     │                │   id,          │                │                │
     │                │   type:        │                │                │
     │                │   "booking.    │                │                │
     │                │    confirmed", │                │                │
     │                │   data: {...}  │                │                │
     │                │ }              │                │                │
     │                │                │                │                │
     │                │                │ 4. Verify      │                │
     │                │                │    signature   │                │
     │                │                │                │                │
     │                │                │ 5. Verify      │                │
     │                │                │    timestamp   │                │
     │                │                │                │                │
     │                │ 6. 200 OK      │                │                │
     │                │◄───────────────┤                │                │
     │                │                │                │                │
     │                │                │ 7. Process     │                │
     │                │                │    event       │                │
     │                │                │    async       │                │
     │                │                │                │                │
     │                │                │ 8. Update      │                │
     │                │                │    booking     │                │
     │                │                │    status      │                │
     │                │                ├───────────────►│                │
     │                │                │                │                │
     │                │                │ 9. Updated     │                │
     │                │                │◄───────────────┤                │
     │                │                │                │                │
     │                │                │ 10. Send email │                │
     │                │                │     to guest   │                │
     │                │                ├────────────────────────────────►│
     │                │                │                │                │
     │                │                │ 11. Email      │                │
     │                │                │     received   │                │
     │                │                │◄────────────────────────────────┤
     │                │                │                │                │
```

### Steps Explained:

1. Event occurs in Gappy system (e.g., provider confirms booking)
2. Webhook dispatcher generates HMAC signature
3. POST request sent to partner webhook endpoint with signature
4. Partner backend verifies HMAC signature
5. Partner backend verifies timestamp (prevent replay attacks)
6. Partner immediately returns 200 OK (within 5 seconds)
7. Partner processes event asynchronously in background
8. Partner updates booking status in database
9. Database confirms update
10. Partner sends confirmation email to guest
11. Guest receives email notification

---

## 4. Error Handling Flow

This flow shows how to handle API errors gracefully.

```
┌──────┐          ┌──────────┐          ┌──────────┐          ┌──────────┐
│ User │          │ Frontend │          │ Backend  │          │ Gappy    │
│      │          │          │          │          │          │   API    │
└───┬──┘          └────┬─────┘          └────┬─────┘          └────┬─────┘
    │                  │                     │                     │
    │ 1. Submit        │                     │                     │
    │    booking       │                     │                     │
    ├─────────────────►│                     │                     │
    │                  │                     │                     │
    │                  │ 2. Submit data      │                     │
    │                  ├────────────────────►│                     │
    │                  │                     │                     │
    │                  │                     │ 3. POST /bookings   │
    │                  │                     ├────────────────────►│
    │                  │                     │                     │
    │                  │                     │ 4. ERROR:           │
    │                  │                     │    No availability  │
    │                  │                     │    (409 Conflict)   │
    │                  │                     │◄────────────────────┤
    │                  │                     │                     │
    │                  │                     │ Response:           │
    │                  │                     │ {                   │
    │                  │                     │   error: {          │
    │                  │                     │     code:           │
    │                  │                     │     "no_           │
    │                  │                     │      availability", │
    │                  │                     │     message: "..."  │
    │                  │                     │   }                 │
    │                  │                     │ }                   │
    │                  │                     │                     │
    │                  │                     │ 5. Handle error     │
    │                  │                     │    Log details      │
    │                  │                     │                     │
    │                  │                     │ 6. Retry?           │
    │                  │                     │    (Check if        │
    │                  │                     │     retryable)      │
    │                  │                     │                     │
    │                  │                     │ NO (409 not         │
    │                  │                     │     retryable)      │
    │                  │                     │                     │
    │                  │ 7. Return           │                     │
    │                  │    user-friendly    │                     │
    │                  │    error            │                     │
    │                  │◄────────────────────┤                     │
    │                  │                     │                     │
    │ 8. Display       │                     │                     │
    │    error &       │                     │                     │
    │    alternatives  │                     │                     │
    │◄─────────────────┤                     │                     │
    │                  │                     │                     │
    │ "Sorry, this     │                     │                     │
    │  time is full.   │                     │                     │
    │  Try these       │                     │                     │
    │  times..."       │                     │                     │
    │                  │                     │                     │
```

### Steps Explained:

1. User submits booking
2. Frontend sends to backend
3. Backend posts to Gappy API
4. Gappy returns error (no availability)
5. Backend logs error details
6. Backend checks if error is retryable (409 is not)
7. Backend returns user-friendly error message
8. Frontend displays error and suggests alternatives

---

## 5. Retry Logic Flow (For 5xx Errors)

```
┌──────────┐          ┌──────────┐
│ Backend  │          │ Gappy    │
│          │          │   API    │
└────┬─────┘          └────┬─────┘
     │                     │
     │ 1. POST /bookings   │
     ├────────────────────►│
     │                     │
     │ 2. 503 Service      │
     │    Unavailable      │
     │◄────────────────────┤
     │                     │
     │ 3. Log error        │
     │    Wait 1 second    │
     │                     │
     │ 4. Retry #1         │
     ├────────────────────►│
     │                     │
     │ 5. 503 Service      │
     │    Unavailable      │
     │◄────────────────────┤
     │                     │
     │ 6. Wait 2 seconds   │
     │    (exponential)    │
     │                     │
     │ 7. Retry #2         │
     ├────────────────────►│
     │                     │
     │ 8. 200 OK           │
     │    Booking created  │
     │◄────────────────────┤
     │                     │
     │ 9. Success!         │
     │    Process booking  │
     │                     │
```

### Steps Explained:

1. Initial API request
2. Server error (5xx) received
3. Log error, wait 1 second
4. First retry attempt
5. Still failing
6. Wait 2 seconds (exponential backoff)
7. Second retry attempt
8. Success!
9. Process booking normally

---

## 6. Cache-Aside Pattern (Optional)

```
┌──────────┐     ┌──────────┐     ┌──────────┐     ┌──────────┐
│ Frontend │     │ Backend  │     │  Cache   │     │ Gappy    │
│          │     │          │     │  (Redis) │     │   API    │
└────┬─────┘     └────┬─────┘     └────┬─────┘     └────┬─────┘
     │                │                │                │
     │ 1. Request     │                │                │
     │    activities  │                │                │
     ├───────────────►│                │                │
     │                │                │                │
     │                │ 2. Check cache │                │
     │                ├───────────────►│                │
     │                │                │                │
     │                │ 3. MISS        │                │
     │                │◄───────────────┤                │
     │                │                │                │
     │                │ 4. GET /v1/activities           │
     │                ├────────────────────────────────►│
     │                │                │                │
     │                │ 5. Activities  │                │
     │                │◄────────────────────────────────┤
     │                │                │                │
     │                │ 6. Store in    │                │
     │                │    cache       │                │
     │                │    (TTL: 5min) │                │
     │                ├───────────────►│                │
     │                │                │                │
     │                │ 7. Stored      │                │
     │                │◄───────────────┤                │
     │                │                │                │
     │ 8. Return data │                │                │
     │◄───────────────┤                │                │
     │                │                │                │
     │ 9. Request     │                │                │
     │    activities  │                │                │
     │    again       │                │                │
     ├───────────────►│                │                │
     │                │                │                │
     │                │ 10. Check      │                │
     │                │     cache      │                │
     │                ├───────────────►│                │
     │                │                │                │
     │                │ 11. HIT!       │                │
     │                │     (cached    │                │
     │                │      data)     │                │
     │                │◄───────────────┤                │
     │                │                │                │
     │ 12. Return     │                │                │
     │     from cache │                │                │
     │◄───────────────┤                │                │
     │                │                │                │
     │ (No API call   │                │                │
     │  needed!)      │                │                │
     │                │                │                │
```

---

## Notes

- All sequence diagrams are simplified for clarity
- Error handling should be implemented at every step
- Timeouts should be configured appropriately
- Always log important events for debugging
- Monitor API performance and error rates
- Implement retry logic with exponential backoff for transient errors
- Use webhooks for real-time updates when possible

---

## References

- Full documentation: `/docs/`
- Integration checklist: `/checklists/integration-checklist.md`
- Architecture overview: `/diagrams/architecture-overview.drawio.txt`
