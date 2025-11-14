# Setup Environment & Configuration

**環境設定とコンフィギュレーション**

このステップでは、ローカル開発環境をGappy API統合用に設定します。

---

## Overview

This guide walks you through setting up your local development environment with the proper configuration files and environment variables for Gappy API integration.

**Time required:** 10-15 minutes

---

## Step 1: Clone This Repository

If you haven't already, clone the Gappy Partner Onboarding Kit:

```bash
git clone https://github.com/gappy/partner-onboarding-kit.git
cd partner-onboarding-kit
```

Or download as ZIP from the repository page.

---

## Step 2: Set Up Environment Variables

Environment variables are the **recommended way** to store API keys and configuration.

### Create Your `.env` File

1. Copy the example file:
   ```bash
   cp sample-config/.env.example .env
   ```

2. Open `.env` in your text editor

3. Replace placeholder values with your actual API key

### `.env` File Format

```env
# ============================================
# Gappy API Configuration
# ============================================

# Sandbox Environment (for testing)
GAPPY_API_BASE_URL_SANDBOX=https://sandbox-api.gappy.example.com
GAPPY_API_KEY_SANDBOX=gsk_sandbox_your_actual_key_here

# Production Environment (only after testing)
GAPPY_API_BASE_URL_PRODUCTION=https://api.gappy.example.com
GAPPY_API_KEY_PRODUCTION=gpk_production_add_when_ready

# ============================================
# Partner Configuration
# ============================================

# Your partner ID (provided by Gappy)
GAPPY_PARTNER_ID=partner_demo_123

# Default search area for activities
GAPPY_DEFAULT_AREA=Shibuya

# Default number of activities to fetch
GAPPY_DEFAULT_LIMIT=10

# ============================================
# Webhook Configuration (optional)
# ============================================

# Your webhook endpoint URL
GAPPY_WEBHOOK_URL=https://your-domain.com/webhooks/gappy

# Webhook secret for signature verification
GAPPY_WEBHOOK_SECRET=your_webhook_secret_here

# ============================================
# Application Settings
# ============================================

# Which environment to use (sandbox or production)
GAPPY_ENV=sandbox

# Enable debug logging
GAPPY_DEBUG=true

# Request timeout in milliseconds
GAPPY_TIMEOUT=30000
```

### Environment Variable Naming Conventions

- Use `SCREAMING_SNAKE_CASE`
- Prefix all Gappy variables with `GAPPY_`
- Separate sandbox and production values
- Include comments for clarity

---

## Step 3: Configure with YAML (Alternative)

Some teams prefer YAML configuration files. We provide an example configuration.

### Create Your Config File

1. Copy the example:
   ```bash
   cp sample-config/gappy.config.example.yaml gappy.config.yaml
   ```

2. Edit `gappy.config.yaml`:

```yaml
# ============================================
# Gappy API Configuration
# ============================================

# Current environment: sandbox or production
env: sandbox

# Gappy API settings
gappy:
  # Base URL for API calls
  baseUrl: "https://sandbox-api.gappy.example.com"

  # API key (can reference environment variable)
  # Recommended: Use env var instead of hardcoding
  apiKeyEnvVar: "GAPPY_API_KEY_SANDBOX"

  # Your partner identifier
  partnerId: "partner_demo_123"

  # Default search parameters
  defaultArea: "Shibuya"
  defaultLimit: 10

  # Request timeout (milliseconds)
  timeout: 30000

  # Retry configuration
  retry:
    maxAttempts: 3
    backoffMs: 1000
    backoffMultiplier: 2

# Webhook configuration (optional)
webhooks:
  enabled: true
  endpoint: "/webhooks/gappy"
  secret: "${GAPPY_WEBHOOK_SECRET}"

# Logging configuration
logging:
  level: "debug"  # debug, info, warn, error
  format: "json"
  includeHeaders: true  # Include request/response headers in logs

# Feature flags
features:
  enableCaching: true
  cacheTTL: 300  # seconds
  enableWebhooks: false
```

### Loading YAML in Your Application

**Node.js example:**
```javascript
const yaml = require('js-yaml');
const fs = require('fs');

const config = yaml.load(fs.readFileSync('./gappy.config.yaml', 'utf8'));
```

**Python example:**
```python
import yaml

with open('gappy.config.yaml', 'r') as f:
    config = yaml.safe_load(f)
```

---

## Step 4: Verify Your Configuration

Let's verify everything is set up correctly.

### Check Environment Variables

**Unix/macOS/Linux:**
```bash
# Source your .env file (if using direnv or similar)
source .env

# Verify variables are set
echo $GAPPY_API_KEY_SANDBOX
echo $GAPPY_API_BASE_URL_SANDBOX
```

**Windows (PowerShell):**
```powershell
# Load .env variables
Get-Content .env | ForEach-Object {
    if ($_ -match '^([^=]+)=(.*)$') {
        [Environment]::SetEnvironmentVariable($matches[1], $matches[2])
    }
}

# Verify
$env:GAPPY_API_KEY_SANDBOX
$env:GAPPY_API_BASE_URL_SANDBOX
```

### Quick Verification Script

Create a file `verify-config.js`:

```javascript
require('dotenv').config();

console.log('🔍 Verifying Gappy Configuration...\n');

const required = [
  'GAPPY_API_KEY_SANDBOX',
  'GAPPY_API_BASE_URL_SANDBOX',
  'GAPPY_PARTNER_ID'
];

let allSet = true;

required.forEach(varName => {
  const value = process.env[varName];
  if (value && value !== 'your_actual_key_here' && !value.includes('placeholder')) {
    console.log(`✅ ${varName}: Set`);
  } else {
    console.log(`❌ ${varName}: Missing or not configured`);
    allSet = false;
  }
});

if (allSet) {
  console.log('\n✅ Configuration looks good!');
} else {
  console.log('\n❌ Please update your .env file with actual values');
}
```

Run it:
```bash
node verify-config.js
```

---

## Step 5: HTTP Client Configuration

For testing API calls directly, configure your HTTP client.

### VS Code REST Client

If using VS Code with the REST Client extension:

1. Create `.vscode/settings.json`:
```json
{
  "rest-client.environmentVariables": {
    "sandbox": {
      "baseUrl": "https://sandbox-api.gappy.example.com",
      "apiKey": "gsk_sandbox_your_actual_key_here"
    },
    "production": {
      "baseUrl": "https://api.gappy.example.com",
      "apiKey": "gpk_production_add_when_ready"
    }
  }
}
```

2. Use `.http` files (see `sample-config/http/`)

3. Select environment in VS Code (bottom right corner)

### Postman Configuration

1. Import collection: `sample-config/postman/Gappy-Onboarding.postman_collection.json`

2. Create environment "Gappy Sandbox":
   - Variable: `baseUrl` = `https://sandbox-api.gappy.example.com`
   - Variable: `apiKey` = `gsk_sandbox_your_actual_key_here`

3. Create environment "Gappy Production":
   - Variable: `baseUrl` = `https://api.gappy.example.com`
   - Variable: `apiKey` = `gpk_production_add_when_ready`

4. Select "Gappy Sandbox" environment before testing

### HTTPie Configuration

Create `~/.httpie/config.json`:

```json
{
  "default_options": [
    "--print=hbHB"
  ]
}
```

Save API key in environment variable:
```bash
export GAPPY_API_KEY_SANDBOX="gsk_sandbox_your_actual_key_here"
```

Test with:
```bash
http GET https://sandbox-api.gappy.example.com/v1/activities \
  Authorization:"Bearer $GAPPY_API_KEY_SANDBOX"
```

---

## Step 6: Framework-Specific Setup

Depending on your stack, here are specific setup instructions:

### Node.js / Express

1. Install dotenv:
   ```bash
   npm install dotenv
   ```

2. Load at app startup:
   ```javascript
   // At the very top of your main file
   require('dotenv').config();

   const express = require('express');
   const app = express();

   // Access config
   const gappyBaseUrl = process.env.GAPPY_API_BASE_URL_SANDBOX;
   const gappyApiKey = process.env.GAPPY_API_KEY_SANDBOX;
   ```

### Python / Flask

1. Install python-dotenv:
   ```bash
   pip install python-dotenv
   ```

2. Load in your app:
   ```python
   from dotenv import load_dotenv
   import os

   load_dotenv()

   GAPPY_BASE_URL = os.environ.get('GAPPY_API_BASE_URL_SANDBOX')
   GAPPY_API_KEY = os.environ.get('GAPPY_API_KEY_SANDBOX')
   ```

### PHP

1. Install vlucas/phpdotenv:
   ```bash
   composer require vlucas/phpdotenv
   ```

2. Load in your app:
   ```php
   <?php
   require 'vendor/autoload.php';

   $dotenv = Dotenv\Dotenv::createImmutable(__DIR__);
   $dotenv->load();

   $gappyBaseUrl = $_ENV['GAPPY_API_BASE_URL_SANDBOX'];
   $gappyApiKey = $_ENV['GAPPY_API_KEY_SANDBOX'];
   ```

### Ruby / Rails

1. Add to Gemfile:
   ```ruby
   gem 'dotenv-rails', groups: [:development, :test]
   ```

2. Run:
   ```bash
   bundle install
   ```

3. Rails automatically loads `.env` files

4. Access via:
   ```ruby
   ENV['GAPPY_API_BASE_URL_SANDBOX']
   ENV['GAPPY_API_KEY_SANDBOX']
   ```

---

## Configuration Best Practices

### Security

✅ **DO:**
- Use environment variables for secrets
- Add `.env` to `.gitignore`
- Use different keys per environment
- Encrypt config files if committed
- Use secrets management in production

❌ **DON'T:**
- Commit `.env` files
- Hard-code API keys
- Share `.env` files via email
- Use production keys in development

### Organization

**Recommended file structure:**
```
your-project/
├── .env                      # Local secrets (gitignored)
├── .env.example              # Template (committed)
├── config/
│   ├── gappy.yaml           # App config (gitignored if has secrets)
│   └── gappy.example.yaml   # Template (committed)
├── src/
│   └── config/
│       └── gappy.js         # Config loader
```

### Multiple Environments

For staging, production, etc.:

```env
# .env.development
GAPPY_ENV=sandbox
GAPPY_API_KEY=gsk_sandbox_...

# .env.staging
GAPPY_ENV=sandbox
GAPPY_API_KEY=gsk_sandbox_staging_...

# .env.production
GAPPY_ENV=production
GAPPY_API_KEY=gpk_production_...
```

Load conditionally:
```javascript
require('dotenv').config({
  path: `.env.${process.env.NODE_ENV}`
});
```

---

## Troubleshooting

### "Environment variables not loading"

**Check:**
- `.env` file is in project root
- Dotenv is loaded before accessing variables
- No typos in variable names
- File encoding is UTF-8

**Debug:**
```javascript
require('dotenv').config({ debug: true });
```

### "Config file not found"

**Check:**
- File path is correct (relative vs absolute)
- File permissions (readable)
- Current working directory

**Debug:**
```javascript
console.log('Current directory:', process.cwd());
console.log('Config path:', path.resolve('./gappy.config.yaml'));
```

### "API key seems invalid"

**Check:**
- No extra spaces or newlines
- Copied entire key
- Using sandbox key with sandbox URL
- Key is still active (not revoked)

**Test:**
```bash
# Print key length (should be 40-50 chars)
echo -n "$GAPPY_API_KEY_SANDBOX" | wc -c
```

---

## Configuration Checklist

Before proceeding, verify:

- [ ] `.env` file created from `.env.example`
- [ ] Sandbox API key added to `.env`
- [ ] `.env` added to `.gitignore`
- [ ] Environment variables load correctly
- [ ] HTTP client configured (Postman or VS Code)
- [ ] Test values replaced with actual values
- [ ] Configuration verified with test script

---

## What's Next?

Your environment is configured! Let's make your first API call:

**Next step:** [03-first-activities-call.md](03-first-activities-call.md) - Fetch activities from Gappy

---

## Quick Reference

### Essential Variables

```env
GAPPY_API_BASE_URL_SANDBOX=https://sandbox-api.gappy.example.com
GAPPY_API_KEY_SANDBOX=gsk_sandbox_[your_key]
GAPPY_ENV=sandbox
```

### Loading in Code

```javascript
// Node.js
require('dotenv').config();
const key = process.env.GAPPY_API_KEY_SANDBOX;
```

```python
# Python
from dotenv import load_dotenv
import os
load_dotenv()
key = os.environ.get('GAPPY_API_KEY_SANDBOX')
```

---

**Environment ready? Let's make your first API call! →** [03-first-activities-call.md](03-first-activities-call.md)
