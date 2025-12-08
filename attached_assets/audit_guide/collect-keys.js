#!/usr/bin/env node

/**
 * FLUXO - Interactive API Keys Collection & Validation Script
 * 
 * This script safely collects production API keys from the user,
 * validates them, and stores them securely in Replit Secrets.
 * 
 * Usage: node scripts/collect-keys.js
 */

const readline = require('readline');
const https = require('https');
const { execSync } = require('child_process');

// Color codes for terminal output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  cyan: '\x1b[36m',
  blue: '\x1b[34m'
};

// Create readline interface
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

// Store collected keys
const collectedKeys = {};

/**
 * Print colored message
 */
function print(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

/**
 * Print section header
 */
function printHeader(title) {
  console.log('\n' + '='.repeat(60));
  print(title, 'cyan');
  console.log('='.repeat(60) + '\n');
}

/**
 * Prompt user for input
 */
function prompt(question) {
  return new Promise((resolve) => {
    rl.question(`${colors.bright}${question}${colors.reset} `, (answer) => {
      resolve(answer.trim());
    });
  });
}

/**
 * Validate OpenAI API Key
 */
async function validateOpenAI(apiKey) {
  if (!apiKey.startsWith('sk-')) {
    return { valid: false, error: 'OpenAI API key must start with "sk-"' };
  }

  print('  → Testing OpenAI API connection...', 'yellow');

  return new Promise((resolve) => {
    const options = {
      hostname: 'api.openai.com',
      path: '/v1/models',
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${apiKey}`
      }
    };

    const req = https.request(options, (res) => {
      if (res.statusCode === 200) {
        resolve({ valid: true });
      } else {
        resolve({ valid: false, error: `API returned status ${res.statusCode}` });
      }
    });

    req.on('error', (e) => {
      resolve({ valid: false, error: e.message });
    });

    req.setTimeout(10000, () => {
      req.destroy();
      resolve({ valid: false, error: 'Request timeout' });
    });

    req.end();
  });
}

/**
 * Validate Supabase credentials
 */
async function validateSupabase(url, key) {
  if (!url.startsWith('https://')) {
    return { valid: false, error: 'Supabase URL must start with "https://"' };
  }

  if (!url.includes('supabase.co')) {
    return { valid: false, error: 'Invalid Supabase URL format' };
  }

  print('  → Testing Supabase connection...', 'yellow');

  return new Promise((resolve) => {
    const urlObj = new URL(url);
    const options = {
      hostname: urlObj.hostname,
      path: '/rest/v1/',
      method: 'GET',
      headers: {
        'apikey': key,
        'Authorization': `Bearer ${key}`
      }
    };

    const req = https.request(options, (res) => {
      if (res.statusCode === 200 || res.statusCode === 404) {
        resolve({ valid: true });
      } else {
        resolve({ valid: false, error: `API returned status ${res.statusCode}` });
      }
    });

    req.on('error', (e) => {
      resolve({ valid: false, error: e.message });
    });

    req.setTimeout(10000, () => {
      req.destroy();
      resolve({ valid: false, error: 'Request timeout' });
    });

    req.end();
  });
}

/**
 * Validate Meta App credentials (format check only)
 */
function validateMetaFormat(appId, appSecret) {
  if (!appId || appId.length < 10) {
    return { valid: false, error: 'Meta App ID must be at least 10 characters' };
  }

  if (!appSecret || appSecret.length < 20) {
    return { valid: false, error: 'Meta App Secret must be at least 20 characters' };
  }

  return { valid: true };
}

/**
 * Collect a single key with validation
 */
async function collectKey(keyName, description, validator, optional = false) {
  print(`\n📌 ${keyName}`, 'bright');
  print(`   ${description}`, 'reset');
  
  if (optional) {
    print('   (Optional - press Enter to skip)', 'yellow');
  }

  let attempts = 0;
  const maxAttempts = 3;

  while (attempts < maxAttempts) {
    const value = await prompt(`   Enter ${keyName}:`);

    // Allow skipping optional keys
    if (optional && !value) {
      print('   ⊘ Skipped', 'yellow');
      return null;
    }

    // Validate
    if (validator) {
      const result = await validator(value);
      if (result.valid) {
        print('   ✓ Valid', 'green');
        return value;
      } else {
        attempts++;
        print(`   ✗ Invalid: ${result.error}`, 'red');
        if (attempts < maxAttempts) {
          print(`   Attempts remaining: ${maxAttempts - attempts}`, 'yellow');
        }
      }
    } else {
      return value;
    }
  }

  print(`   ✗ Max attempts reached. Skipping ${keyName}.`, 'red');
  return null;
}

/**
 * Store keys in Replit Secrets
 */
function storeInReplitSecrets(keys) {
  print('\n📦 Storing keys in Replit Secrets...', 'cyan');

  try {
    for (const [key, value] of Object.entries(keys)) {
      if (value) {
        // Use Replit CLI to set secrets
        execSync(`replit secrets set ${key} "${value}"`, { stdio: 'pipe' });
        print(`   ✓ Stored ${key}`, 'green');
      }
    }
    return true;
  } catch (error) {
    print(`   ✗ Error storing secrets: ${error.message}`, 'red');
    return false;
  }
}

/**
 * Store keys in .env.local file (fallback)
 */
function storeInEnvFile(keys) {
  const fs = require('fs');
  const path = require('path');

  print('\n📝 Storing keys in .env.local file...', 'cyan');
  print('   ⚠️  WARNING: Make sure .env.local is in .gitignore!', 'yellow');

  try {
    const envPath = path.join(process.cwd(), '.env.local');
    let envContent = '';

    for (const [key, value] of Object.entries(keys)) {
      if (value) {
        envContent += `${key}="${value}"\n`;
      }
    }

    fs.writeFileSync(envPath, envContent);
    print('   ✓ Keys saved to .env.local', 'green');
    return true;
  } catch (error) {
    print(`   ✗ Error writing .env.local: ${error.message}`, 'red');
    return false;
  }
}

/**
 * Run smoke tests
 */
async function runSmokeTests() {
  printHeader('🧪 Running Smoke Tests');

  const tests = [
    {
      name: 'Server Health Check',
      command: 'curl -s http://localhost:3000/api/health || echo "FAILED"'
    },
    {
      name: 'Environment Variables',
      command: 'node -e "console.log(process.env.OPENAI_API_KEY ? \'✓ OPENAI_API_KEY set\' : \'✗ OPENAI_API_KEY missing\')"'
    }
  ];

  for (const test of tests) {
    print(`\n→ ${test.name}`, 'yellow');
    try {
      const result = execSync(test.command, { encoding: 'utf8' });
      print(`  ${result}`, 'reset');
    } catch (error) {
      print(`  ✗ Test failed: ${error.message}`, 'red');
    }
  }
}

/**
 * Main execution
 */
async function main() {
  print('\n╔════════════════════════════════════════════════════════════╗', 'cyan');
  print('║                                                            ║', 'cyan');
  print('║        FLUXO - API Keys Collection & Validation            ║', 'cyan');
  print('║                                                            ║', 'cyan');
  print('╚════════════════════════════════════════════════════════════╝', 'cyan');

  print('\nThis script will guide you through securely setting up your', 'reset');
  print('production API keys with validation.\n', 'reset');

  // OpenAI
  printHeader('1️⃣  OpenAI Configuration');
  collectedKeys.OPENAI_API_KEY = await collectKey(
    'OPENAI_API_KEY',
    'Your OpenAI API key for AI-powered reply analysis',
    validateOpenAI,
    false
  );

  // Supabase
  printHeader('2️⃣  Supabase Configuration');
  collectedKeys.SUPABASE_URL = await collectKey(
    'SUPABASE_URL',
    'Your Supabase project URL (e.g., https://xxxxx.supabase.co)',
    null,
    false
  );

  collectedKeys.SUPABASE_KEY = await collectKey(
    'SUPABASE_KEY',
    'Your Supabase anon/public API key',
    async (key) => {
      if (collectedKeys.SUPABASE_URL) {
        return await validateSupabase(collectedKeys.SUPABASE_URL, key);
      }
      return { valid: true };
    },
    false
  );

  // Meta/Facebook
  printHeader('3️⃣  Meta/Facebook Configuration');
  collectedKeys.META_APP_ID = await collectKey(
    'META_APP_ID',
    'Your Meta/Facebook App ID from developers.facebook.com',
    null,
    false
  );

  collectedKeys.META_APP_SECRET = await collectKey(
    'META_APP_SECRET',
    'Your Meta/Facebook App Secret',
    (secret) => validateMetaFormat(collectedKeys.META_APP_ID, secret),
    false
  );

  collectedKeys.META_VERIFY_TOKEN = await collectKey(
    'META_VERIFY_TOKEN',
    'Webhook verify token (create a random string)',
    (token) => token.length >= 20 ? { valid: true } : { valid: false, error: 'Must be at least 20 characters' },
    false
  );

  // Webhook Security
  printHeader('4️⃣  Webhook Security');
  collectedKeys.WEBHOOK_SECRET = await collectKey(
    'WEBHOOK_SECRET',
    'Secret for webhook signature verification (create a strong random string)',
    (secret) => secret.length >= 32 ? { valid: true } : { valid: false, error: 'Must be at least 32 characters' },
    false
  );

  // SMTP (Optional)
  printHeader('5️⃣  SMTP Configuration (Optional)');
  print('For email notifications (optional)', 'reset');
  
  collectedKeys.SMTP_HOST = await collectKey(
    'SMTP_HOST',
    'SMTP server hostname',
    null,
    true
  );

  if (collectedKeys.SMTP_HOST) {
    collectedKeys.SMTP_PORT = await collectKey(
      'SMTP_PORT',
      'SMTP port (usually 587 or 465)',
      null,
      true
    );

    collectedKeys.SMTP_USER = await collectKey(
      'SMTP_USER',
      'SMTP username',
      null,
      true
    );

    collectedKeys.SMTP_PASS = await collectKey(
      'SMTP_PASS',
      'SMTP password',
      null,
      true
    );
  }

  // Summary
  printHeader('📋 Summary');
  const validKeys = Object.entries(collectedKeys).filter(([_, v]) => v !== null);
  print(`Total keys collected: ${validKeys.length}`, 'green');
  
  for (const [key, value] of validKeys) {
    const masked = value ? `${value.substring(0, 8)}...` : 'null';
    print(`  ✓ ${key}: ${masked}`, 'reset');
  }

  // Storage method selection
  print('\n\n💾 How would you like to store these keys?', 'bright');
  print('  1) Replit Secrets (Recommended)', 'green');
  print('  2) .env.local file (Less secure)', 'yellow');
  
  const storageMethod = await prompt('\nEnter choice (1 or 2):');

  if (storageMethod === '1') {
    const success = storeInReplitSecrets(collectedKeys);
    if (!success) {
      print('\n⚠️  Replit Secrets failed. Falling back to .env.local', 'yellow');
      storeInEnvFile(collectedKeys);
    }
  } else {
    storeInEnvFile(collectedKeys);
  }

  // Run smoke tests
  const runTests = await prompt('\n\n🧪 Run smoke tests now? (y/n):');
  if (runTests.toLowerCase() === 'y') {
    await runSmokeTests();
  }

  printHeader('✅ Setup Complete!');
  print('Your API keys have been securely stored.', 'green');
  print('You can now run the application with: npm run dev', 'cyan');
  print('\n⚠️  IMPORTANT: Never commit .env.local to git!', 'red');

  rl.close();
}

// Run main function
main().catch((error) => {
  print(`\n❌ Fatal error: ${error.message}`, 'red');
  console.error(error);
  rl.close();
  process.exit(1);
});
