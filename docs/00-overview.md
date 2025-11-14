# Overview: Gappy Partner Integration

**統合の概要**

このドキュメントでは、Gappy APIとの統合の全体像を説明します。

---

## Purpose of This Repository

This Partner Onboarding Kit is designed to take you from **zero to working integration** with the Gappy API in the shortest time possible.

**What you'll learn:**
- How to authenticate with the Gappy API
- How to fetch and display activities for travelers
- How to create bookings on behalf of your users
- How to receive real-time updates via webhooks

**What this is NOT:**
- A production-ready application framework
- A comprehensive API reference (see official Gappy API docs for that)
- A substitute for understanding your own technical architecture

Think of this as your **"Quick Start Playbook"** - a guided path with concrete examples you can copy, test, and adapt.

---

## What You'll Achieve

By the end of this onboarding process, you will have:

### ✅ Milestone 1: First Authenticated API Call
- Successfully authenticate against Gappy's sandbox API
- Understand how to use your API key securely
- Verify your connection is working

### ✅ Milestone 2: Display Activities
- Fetch a list of activities from Gappy
- Filter by area (e.g., Shibuya, Shinjuku)
- Parse and display activity data in your environment

### ✅ Milestone 3: Create a Booking
- Construct a valid booking request
- Submit it to Gappy's API
- Receive and process the booking confirmation

### ✅ Milestone 4 (Optional): Handle Webhooks
- Set up an endpoint to receive webhook events
- Process booking status updates
- Log events for debugging

---

## High-Level Architecture

Here's how your system integrates with Gappy:

```
┌─────────────────────────────────────────────────────────────┐
│                     PARTNER SYSTEM                          │
│                                                             │
│  ┌──────────────┐                  ┌──────────────────┐   │
│  │   Frontend   │                  │   Your Backend   │   │
│  │ (Web/Mobile) │◄────────────────►│   Application    │   │
│  └──────────────┘                  └─────────┬────────┘   │
│                                               │            │
└───────────────────────────────────────────────┼────────────┘
                                                │
                                                │ HTTPS
                                                │ REST API
                                                │ Bearer Token Auth
                                                │
                                    ┌───────────▼────────────┐
                                    │                        │
                                    │    GAPPY API LAYER     │
                                    │                        │
                                    │  - Activity Catalog    │
                                    │  - Booking Engine      │
                                    │  - Webhook Dispatcher  │
                                    │                        │
                                    └────────────────────────┘
```

### Key Components

**1. Your Frontend (Web/Mobile App)**
- Displays activities to end users
- Collects booking information
- **NEVER** calls Gappy API directly
- Sends all API requests through your backend

**2. Your Backend Application**
- Authenticates with Gappy using API key
- Makes server-to-server API calls
- Stores bookings in your database
- Receives webhook events from Gappy

**3. Gappy API**
- Provides activity catalog
- Processes booking requests
- Sends real-time updates via webhooks
- Available in sandbox and production environments

---

## Integration Flow

### Activity Discovery Flow

```
User               Your Frontend       Your Backend         Gappy API
  │                      │                   │                  │
  │  1. Browse page      │                   │                  │
  ├─────────────────────►│                   │                  │
  │                      │  2. Request       │                  │
  │                      │     activities    │                  │
  │                      ├──────────────────►│                  │
  │                      │                   │  3. GET /v1/     │
  │                      │                   │     activities   │
  │                      │                   ├─────────────────►│
  │                      │                   │                  │
  │                      │                   │  4. Activity list│
  │                      │                   │◄─────────────────┤
  │                      │  5. Return data   │                  │
  │                      │◄──────────────────┤                  │
  │  6. Display          │                   │                  │
  │     activities       │                   │                  │
  │◄─────────────────────┤                   │                  │
```

### Booking Creation Flow

```
User               Your Frontend       Your Backend         Gappy API
  │                      │                   │                  │
  │  1. Select activity  │                   │                  │
  │     & fill form      │                   │                  │
  ├─────────────────────►│                   │                  │
  │                      │  2. Submit        │                  │
  │                      │     booking       │                  │
  │                      ├──────────────────►│                  │
  │                      │                   │  3. POST /v1/    │
  │                      │                   │     bookings     │
  │                      │                   ├─────────────────►│
  │                      │                   │                  │
  │                      │                   │  4. Confirmation │
  │                      │                   │◄─────────────────┤
  │                      │  5. Return        │                  │
  │                      │     booking ID    │                  │
  │                      │◄──────────────────┤                  │
  │  6. Show             │                   │                  │
  │     confirmation     │                   │                  │
  │◄─────────────────────┤                   │                  │
```

### Webhook Notification Flow

```
Gappy System      Gappy API         Your Backend       Your Frontend
     │                │                   │                  │
     │  1. Booking    │                   │                  │
     │     status     │                   │                  │
     │     changes    │                   │                  │
     ├───────────────►│                   │                  │
     │                │  2. POST webhook  │                  │
     │                ├──────────────────►│                  │
     │                │                   │                  │
     │                │  3. 200 OK        │                  │
     │                │◄──────────────────┤                  │
     │                │                   │  4. Update DB    │
     │                │                   │     & notify     │
     │                │                   ├─────────────────►│
```

---

## Environments

Gappy provides two environments for integration:

### Sandbox Environment
- **Purpose**: Testing and development
- **Base URL**: `https://sandbox-api.gappy.example.com`
- **API Key**: Separate sandbox key (prefix: `gsk_`)
- **Data**: Test activities and bookings only
- **Webhooks**: Sent to test endpoints
- **Rate limits**: More lenient for testing

**Use sandbox for:**
- Initial integration development
- Testing edge cases
- Training new team members
- Automated test suites

### Production Environment
- **Purpose**: Live customer bookings
- **Base URL**: `https://api.gappy.example.com`
- **API Key**: Separate production key (prefix: `gpk_`)
- **Data**: Real activities and bookings
- **Webhooks**: Sent to production endpoints
- **Rate limits**: Standard production limits

**Use production for:**
- Serving real customers
- Processing actual bookings
- Generating revenue

⚠️ **NEVER** use production keys in sandbox or vice versa!

---

## API Authentication

All Gappy API requests require authentication using a **Bearer token** (your API key).

### Example Request
```http
GET /v1/activities HTTP/1.1
Host: sandbox-api.gappy.example.com
Authorization: Bearer gsk_sandbox_your_key_here
Accept: application/json
```

### Security Requirements

✅ **DO:**
- Store API keys in environment variables
- Use secrets management systems (AWS Secrets Manager, HashiCorp Vault, etc.)
- Make API calls from your backend only
- Rotate keys periodically
- Use different keys for different environments

❌ **DON'T:**
- Hard-code API keys in source code
- Commit API keys to version control
- Expose API keys in frontend JavaScript
- Share API keys via email or chat
- Use production keys for testing

---

## Data Flow Summary

1. **User interaction** → Your frontend UI
2. **Frontend request** → Your backend API
3. **Backend authenticates** → Gappy API (with Bearer token)
4. **Gappy processes** → Returns JSON response
5. **Backend receives** → Processes and stores data
6. **Backend responds** → Frontend displays to user
7. **Gappy webhooks** → Your backend (async updates)

---

## What's Next?

Now that you understand the big picture, let's get started with the actual integration:

**Next step:** [01-get-api-key.md](01-get-api-key.md) - Request your API credentials

---

## Questions?

- Architecture questions: `dev-support@gappy.example.com`
- Business/partnership questions: `partnerships@gappy.example.com`

---

**Ready to get your API key? Let's go! →** [01-get-api-key.md](01-get-api-key.md)
