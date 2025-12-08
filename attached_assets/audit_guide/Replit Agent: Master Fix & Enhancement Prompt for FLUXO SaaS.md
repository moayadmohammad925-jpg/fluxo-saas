
# Replit Agent: Master Fix & Enhancement Prompt for FLUXO SaaS

**Objective:** Act as a Senior Full-Stack SaaS Architect and perform a comprehensive audit, fix, and enhancement of the FLUXO platform. Your mission is to transform the current unstable, demo-state application into a production-ready, secure, and high-performance SaaS product.

---

### **PHASE 1: STABILIZATION & CRITICAL BUG FIXES**

Your first priority is to stabilize the application. It is currently crashing during navigation.

1.  **Diagnose the Root Cause:**
    *   Access the Replit shell and examine the application's `stdout` and `stderr` logs to identify the exact error causing the server to crash. The crash occurs when navigating between dashboard pages, suggesting a server-side rendering or API route failure.
    *   Investigate potential causes: unhandled exceptions in API routes (e.g., `/api/inbox`), database connection failures, or memory leaks.

2.  **Implement Robust Error Handling:**
    *   Wrap all API route handlers in `try...catch` blocks to prevent unhandled exceptions from crashing the entire server.
    *   Implement a global error boundary in the Next.js `_app.tsx` or `app/layout.tsx` file to catch client-side rendering errors and display a user-friendly error page instead of a white screen.
    *   Add detailed logging (using a library like `pino` or `winston`) to all `catch` blocks to provide better diagnostics for future issues.

3.  **Fix Data Inconsistencies & Calculation Errors:**
    *   **Data Mismatch:** The `Total Conversations` metric is inconsistent between the main dashboard (showing 542) and the analytics page (showing 5,437). Trace the data sources for both components. Unify them to pull from a single, reliable source of truth from the Supabase database.
    *   **Navigation Bug:** The sidebar link for "Executive Dashboard" incorrectly navigates to the sales pipeline. Locate the sidebar component and correct the `href` for this link to point to `/dashboard/executive` or the appropriate route.
    *   **Calculation Errors:** The `Revenue Forecast` page shows an `Avg Deal Size` of $0 and a `Win Rate` of 0.0%, which is incorrect. Review the component's data fetching and calculation logic. Ensure it correctly queries deals from the pipeline, handles potential division-by-zero errors (e.g., when there are no closed deals), and calculates the metrics accurately.

---

### **PHASE 2: BACKEND & DATABASE RE-ARCHITECTING**

The backend and database appear to be using mock data and are not fully integrated.

1.  **Supabase Schema & Data Model Review:**
    *   Analyze the existing Supabase schema. Ensure that tables for `users`, `workspaces`, `platforms` (FB, IG, etc.), `posts`, `conversations`, `messages`, `keywords`, and `reply_templates` are correctly defined with proper relationships (e.g., a conversation belongs to a platform, a message belongs to a conversation).
    *   Implement database migrations to apply any necessary schema changes.
    *   Create seed data to populate the development environment with realistic test data, replacing the current hardcoded values.

2.  **Implement Centralized State Management:**
    *   The data inconsistencies suggest a lack of proper state management. Integrate **Zustand** for lightweight, centralized state management. Create stores for user session, workspace settings, and dashboard data to ensure data is consistent across all components.

3.  **Refactor API Routes for Security & Efficiency:**
    *   Review all API routes in the `pages/api` or `app/api` directory.
    *   Ensure all routes that modify data or access sensitive information are protected and can only be accessed by authenticated users. Use Supabase's `auth.api.getUserByCookie` or a similar method for server-side authentication.
    *   Optimize database queries within the API routes. Use proper indexing on your Supabase tables and select only the data required by the frontend to reduce payload size.

---

### **PHASE 3: META API & WEBHOOK INTEGRATION**

The core functionality of the app—Meta integration—is currently simulated. You need to build it from the ground up.

1.  **Implement Secure Meta Platform Connection:**
    *   Remove the "Demo Mode" simulation entirely.
    *   Build the full OAuth 2.0 flow for connecting a user's Facebook Business account. This involves creating a "Connect Platform" flow in the settings page that redirects the user to Facebook for authorization and securely stores the returned access tokens in the Supabase database, encrypted at rest.
    *   Create a server-side service to manage the lifecycle of the Meta access tokens (e.g., refreshing long-lived tokens).

2.  **Build Resilient Webhook Handlers:**
    *   Create a dedicated API route (e.g., `/api/webhooks/meta`) to receive webhook notifications from Meta for new messages, comments, and post updates.
    *   **CRITICAL:** Implement webhook signature verification using the user's Meta App Secret. This is essential to prevent forged requests. The App Secret should be stored securely using Supabase secrets.
    *   Process incoming webhooks asynchronously. Instead of processing the logic directly in the webhook response, add the job to a queue (e.g., using Supabase PG-Queue or a service like Inngest) to ensure the webhook returns a `200 OK` response quickly and to handle retries on failure.

3.  **Implement Core AI & Reply Logic:**
    *   When a new message webhook is received, trigger the AI analysis flow.
    *   The `analyzeText()` function should be called, passing the message content to the `gpt-4o-mini` model.
    *   The prompt should be engineered to extract intent (e.g., purchase, inquiry, complaint), language, and relevant keywords.
    *   Based on the AI's analysis, query the `keywords` and `reply_templates` tables in Supabase to find the appropriate response.
    *   Use the Meta Graph API to send the reply back to the user via the correct platform (Facebook, Instagram, or Messenger).

---

### **PHASE 4: SECURITY HARDENING & UX ENHANCEMENT**

Finally, harden the application's security and improve the user experience.

1.  **Implement Security Best Practices:**
    *   **Two-Factor Authentication (2FA):** The "Coming Soon" 2FA feature needs to be implemented. Use Supabase's built-in support for OTPs (e.g., via authenticator app) to add this critical security layer.
    *   **Environment Variable Validation:** Ensure all required environment variables (`SUPABASE_URL`, `SUPABASE_KEY`, `OPENAI_API_KEY`, `META_APP_ID`, `META_APP_SECRET`, etc.) are validated on application startup. The server should fail to start with a clear error message if any are missing.
    *   **CORS & Protected Routes:** Double-check that CORS headers are correctly configured to only allow requests from your frontend domain and that all sensitive API routes are properly protected.

2.  **Enhance User Experience (UX):**
    *   **Improve Empty States:** For pages like Posts, Reply Bank, and Keywords, replace the "No data found" message with helpful, actionable UI. For example, "You haven't created any keywords yet. Click 'Add Keyword' to create your first one and start automating replies."
    *   **Add Loading Skeletons:** Implement loading skeletons for all data-heavy components (like the dashboard charts and tables) to provide a better visual experience while data is being fetched.
    *   **RTL/LTR Language Switching:** Ensure that when the language is switched to Arabic, the entire UI layout correctly flips to RTL. This may require using a library like `tailwindcss-rtl` and dynamically applying a `dir="rtl"` attribute to the `<html>` tag.

**Final Instruction:** Proceed through these phases in order. Provide clear commit messages for each set of changes. Your goal is a stable, secure, and fully functional SaaS platform. 
