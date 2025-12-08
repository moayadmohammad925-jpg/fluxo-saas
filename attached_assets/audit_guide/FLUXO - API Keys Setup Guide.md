# FLUXO - API Keys Setup Guide

## Overview

This guide explains how to securely provide production API keys to the FLUXO platform during the Replit Agent fix process.

## Prerequisites

Before running the key collection script, ensure you have:

1. **OpenAI Account** with API access
   - Sign up at: https://platform.openai.com/
   - Generate API key: https://platform.openai.com/api-keys
   - Required format: `sk-...`

2. **Supabase Project**
   - Create project at: https://supabase.com/
   - Get URL and anon key from project settings
   - URL format: `https://xxxxx.supabase.co`

3. **Meta/Facebook Developer Account**
   - Create app at: https://developers.facebook.com/
   - Get App ID and App Secret
   - Configure webhook settings

4. **Generate Security Tokens**
   - `META_VERIFY_TOKEN`: Random string (20+ characters)
   - `WEBHOOK_SECRET`: Strong random string (32+ characters)

## How to Run the Interactive Key Collector

### Step 1: Make the Script Executable

```bash
chmod +x scripts/collect-keys.js
```

### Step 2: Run the Script

```bash
node scripts/collect-keys.js
```

### Step 3: Follow the Interactive Prompts

The script will guide you through entering each key:

1. **OpenAI API Key**
   - The script will test the connection
   - If invalid, you'll get 3 attempts

2. **Supabase Credentials**
   - URL and Key will be validated
   - Connection test will be performed

3. **Meta/Facebook Credentials**
   - App ID and Secret format will be checked
   - Verify token will be validated for length

4. **Webhook Secret**
   - Must be at least 32 characters
   - Use a strong random generator

5. **SMTP Settings (Optional)**
   - Can be skipped if not using email notifications

### Step 4: Choose Storage Method

You'll be asked how to store the keys:

**Option 1: Replit Secrets (Recommended)**
- Most secure
- Keys stored in Replit's secure vault
- Not visible in code or git

**Option 2: .env.local File**
- Stored in project root
- Must ensure `.env.local` is in `.gitignore`
- Less secure but works if Replit Secrets unavailable

### Step 5: Run Smoke Tests

The script offers to run basic smoke tests:
- Server health check
- Environment variable verification
- Basic API connectivity tests

## Manual Setup (Alternative)

If you prefer to set keys manually:

### Using Replit Secrets

1. Open your Replit project
2. Click on "Secrets" (lock icon) in the left sidebar
3. Add each key-value pair:

```
OPENAI_API_KEY=sk-...
SUPABASE_URL=https://...
SUPABASE_KEY=...
META_APP_ID=...
META_APP_SECRET=...
META_VERIFY_TOKEN=...
WEBHOOK_SECRET=...
```

### Using .env.local File

1. Create `.env.local` in project root
2. Add your keys:

```bash
OPENAI_API_KEY="sk-..."
SUPABASE_URL="https://..."
SUPABASE_KEY="..."
META_APP_ID="..."
META_APP_SECRET="..."
META_VERIFY_TOKEN="..."
WEBHOOK_SECRET="..."

# Optional SMTP
SMTP_HOST="smtp.gmail.com"
SMTP_PORT="587"
SMTP_USER="your-email@gmail.com"
SMTP_PASS="your-app-password"
```

3. Ensure `.env.local` is in `.gitignore`:

```bash
echo ".env.local" >> .gitignore
```

## Security Best Practices

### ✅ DO:
- Use Replit Secrets when possible
- Generate strong random tokens (use tools like `openssl rand -hex 32`)
- Keep keys confi
