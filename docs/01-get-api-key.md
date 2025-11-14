# Get Your API Key

**APIキーの取得**

このステップでは、Gappy APIにアクセスするための認証キーを取得します。

---

## Overview

Before you can integrate with Gappy, you need an **API key** to authenticate your requests. This document explains how to obtain sandbox and production API keys.

**Time required:** 5-10 minutes (plus approval wait time)

---

## Step 1: Request Sandbox Access

Sandbox access is typically granted quickly for testing and development.

### How to Request

**Option A: Partner Portal (Recommended)**

1. Visit the Gappy Developer Portal: `https://developers.gappy.example.com`
2. Click "Sign Up" or "Log In" if you already have an account
3. Navigate to "API Keys" section
4. Click "Request Sandbox Key"
5. Fill out the request form:
   - Company/Organization name
   - Your email address
   - Integration purpose
   - Expected integration timeline

**Option B: Direct Request**

If you don't have portal access yet:

1. Email `dev-support@gappy.example.com` with:
   ```
   Subject: Sandbox API Key Request - [Your Company Name]

   Hello Gappy Team,

   We would like to request a sandbox API key for integration testing.

   - Company/Organization: [Your Company]
   - Contact Person: [Your Name]
   - Email: [Your Email]
   - Integration Purpose: [Brief description]
   - Expected Timeline: [When you plan to go live]

   Thank you!
   ```

2. Wait for confirmation email (usually within 1-2 business days)

### What You'll Receive

You'll receive an email containing:

- **Sandbox API Key**: A string like `gsk_sandbox_abc123def456...`
- **Sandbox Base URL**: `https://sandbox-api.gappy.example.com`
- **Documentation links**
- **Support contact information**

---

## Step 2: Understand API Key Format

Gappy API keys follow a specific format for easy identification:

### Sandbox Keys
```
gsk_sandbox_[random_characters]
```
- Prefix: `gsk_` (Gappy Sandbox Key)
- Environment: `sandbox_`
- Example: `gsk_sandbox_a1b2c3d4e5f6g7h8i9j0`

### Production Keys
```
gpk_production_[random_characters]
```
- Prefix: `gpk_` (Gappy Production Key)
- Environment: `production_`
- Example: `gpk_production_x9y8z7w6v5u4t3s2r1q0`

**Key Properties:**
- Length: Approximately 40-50 characters
- Character set: Alphanumeric (a-z, 0-9)
- Case-sensitive: Always lowercase
- Format: Prefix + environment + random string

---

## Step 3: Store Your Key Securely

⚠️ **Security is critical!** Your API key is like a password.

**重要：APIキーは必ずサーバー側で安全に管理し、フロントエンドに直接埋め込まないでください。**

### Best Practices

✅ **DO:**
- Store in environment variables (`.env` files)
- Use secrets management services (AWS Secrets Manager, Azure Key Vault, etc.)
- Keep keys separate per environment (dev, staging, production)
- Restrict access to authorized team members only
- Rotate keys periodically (every 90 days recommended)

❌ **DON'T:**
- Hard-code in source code
- Commit to Git repositories
- Include in frontend JavaScript/HTML
- Share via email, Slack, or other unsecure channels
- Use the same key across multiple environments
- Log API keys in application logs

### Example: Environment Variable Setup

Create a `.env` file in your project root:

```env
# Gappy API Configuration
GAPPY_API_KEY_SANDBOX=gsk_sandbox_your_actual_key_here
GAPPY_API_BASE_URL_SANDBOX=https://sandbox-api.gappy.example.com
```

Add to your `.gitignore`:
```gitignore
.env
.env.local
*.env
```

---

## Step 4: Request Production Access (When Ready)

**Only request production access after:**
- Completing integration testing in sandbox
- Testing all key workflows (activity listing, booking creation)
- Confirming error handling works correctly
- Reviewing security implementation
- Completing the integration checklist

### Production Key Request Process

1. **Via Partner Portal:**
   - Log in to `https://developers.gappy.example.com`
   - Navigate to "API Keys" → "Request Production Key"
   - Provide:
     - Sandbox testing completion confirmation
     - Production domain/URLs
     - Expected booking volume
     - Go-live date
     - Production webhook URL

2. **Via Email:**
   ```
   Subject: Production API Key Request - [Your Company Name]

   Hello Gappy Team,

   We have completed sandbox testing and are ready for production access.

   - Company: [Your Company]
   - Sandbox Key ID: gsk_sandbox_... (last 8 chars)
   - Completed Testing: [List main features tested]
   - Production Domain: https://your-site.com
   - Expected Volume: [Bookings per month]
   - Go-Live Date: [Target date]
   - Webhook URL: https://your-site.com/webhooks/gappy

   Thank you!
   ```

### Production Approval Timeline

- **Review time**: 2-5 business days
- **May require**: Technical review call
- **Includes**: Production key, onboarding support, go-live checklist

---

## Step 5: Verify Your API Key

Once you have your sandbox key, verify it works:

### Quick Test with curl

```bash
# Replace with your actual sandbox key
export GAPPY_API_KEY="gsk_sandbox_your_actual_key_here"

# Test authentication
curl -X GET \
  "https://sandbox-api.gappy.example.com/v1/activities?limit=1" \
  -H "Authorization: Bearer $GAPPY_API_KEY" \
  -H "Accept: application/json"
```

### Expected Response

**Success (HTTP 200):**
```json
{
  "data": [
    {
      "id": "act_12345",
      "title": "Shibuya Photo Walk",
      "area": "Shibuya",
      "duration": 90,
      "price": 3000
    }
  ],
  "meta": {
    "total": 1,
    "limit": 1,
    "offset": 0
  }
}
```

**Authentication Error (HTTP 401):**
```json
{
  "error": {
    "code": "unauthorized",
    "message": "Invalid or missing API key"
  }
}
```

If you see the success response, your key is working! ✅

If you see an error, double-check:
- Key is copied correctly (no extra spaces)
- Using the correct base URL for sandbox
- Header format: `Authorization: Bearer [your-key]`

---

## API Key Management

### Rotating Keys

**When to rotate:**
- Every 90 days (recommended)
- If a team member with key access leaves
- If you suspect a key has been compromised
- Before major security audits

**How to rotate:**
1. Request new key via partner portal
2. Test new key in staging environment
3. Update production environment variables
4. Monitor for errors
5. Revoke old key after 24-48 hours

### Revoking Keys

If a key is compromised:

1. **Immediately** notify Gappy: `security@gappy.example.com`
2. Request emergency key revocation
3. Generate new key
4. Update all systems
5. Audit access logs

---

## Key Differences: Sandbox vs Production

| Feature | Sandbox | Production |
|---------|---------|------------|
| **Purpose** | Testing | Live bookings |
| **Base URL** | `sandbox-api.gappy.example.com` | `api.gappy.example.com` |
| **Key Prefix** | `gsk_sandbox_` | `gpk_production_` |
| **Data** | Test data only | Real customer data |
| **Rate Limits** | 100 req/min | 60 req/min |
| **Approval** | Automatic | Manual review |
| **Webhooks** | Optional | Required |
| **SLA** | Best effort | 99.9% uptime |

---

## Troubleshooting

### "I haven't received my API key"

- Check spam/junk folder
- Verify email address in request
- Wait 24-48 hours for initial response
- Contact `dev-support@gappy.example.com`

### "My key doesn't work"

- Verify you're using the correct environment URL
- Check for typos in the key
- Ensure no extra spaces or line breaks
- Confirm key format: `gsk_sandbox_` or `gpk_production_`

### "I accidentally committed my key to Git"

1. **Immediately** rotate the key
2. Contact Gappy security team
3. Remove key from Git history:
   ```bash
   # Use git filter-branch or BFG Repo-Cleaner
   # https://rtyley.github.io/bfg-repo-cleaner/
   ```

---

## What's Next?

Now that you have your API key, let's set up your development environment:

**Next step:** [02-setup-env-and-config.md](02-setup-env-and-config.md) - Configure your local environment

---

## Quick Reference

### Sandbox
- **Base URL**: `https://sandbox-api.gappy.example.com`
- **Key format**: `gsk_sandbox_[random]`
- **Request**: Via portal or email to `dev-support@gappy.example.com`

### Production
- **Base URL**: `https://api.gappy.example.com`
- **Key format**: `gpk_production_[random]`
- **Request**: After sandbox testing complete

---

**Got your key? Great! Let's configure your environment →** [02-setup-env-and-config.md](02-setup-env-and-config.md)
