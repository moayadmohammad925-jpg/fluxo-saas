# FLUXO - Prioritized Execution Checklist

**Objective:** This document provides the ordered steps you must perform to apply the fixes using the Replit Agent, securely provide your API keys, and verify the platform's stability for production readiness.

---

### **Step 1: Prepare Your Replit Environment**

Before running the agent, ensure your project is ready.

1.  **Open Your Replit Project:** Navigate to your FLUXO project in Replit.
2.  **Access the Shell:** Open a new shell tab.

---

### **Step 2: Execute the Master Fix Prompt with Replit Agent**

This is the main step where the agent will perform the automated fixes.

1.  **Activate the Replit Agent:** Open the Replit Agent interface.
2.  **Paste the Master Prompt:** Copy the entire content from the `final_advanced_fix_prompt.txt` file and paste it directly into the Replit Agent's input field.
3.  **Initiate the Agent Run:** Send the prompt to the agent.

---

### **Step 3: Provide API Keys Interactively (CRITICAL)**

This is the most important manual step you will perform. The agent will pause and wait for you.

1.  **Switch to the Console:** The Replit Agent will execute the `collect-keys.js` script. You will see prompts appear in the **Replit Console**.
2.  **Enter Your Keys:** The script will ask for each required API key one by one. Paste your key and press Enter.
    *   `OPENAI_API_KEY`
    *   `SUPABASE_URL`
    *   `SUPABASE_KEY`
    *   `META_APP_ID`
    *   `META_APP_SECRET`
    *   `META_VERIFY_TOKEN`
    *   `WEBHOOK_SECRET`
3.  **Validation:** The script will validate each key. If a key is invalid, you will be prompted to re-enter it (up to 3 attempts).
4.  **Choose Storage Method:** You will be asked to choose between storing keys in **Replit Secrets (Recommended)** or a `.env.local` file. Type `1` and press Enter.
5.  **Agent Resumes:** Once all keys are successfully collected and stored, the script will finish, and the Replit Agent will automatically resume its work, proceeding with the rest of the fixes.

---

### **Step 4: Monitor the Agent's Progress**

The agent will now proceed through the remaining phases outlined in the master prompt:

*   **Phase 2:** Stabilization & Critical Bug Fixes
*   **Phase 3:** Database & Backend Re-architecting
*   **Phase 4:** Meta API & Webhook Integration
*   **Phase 5:** Feature Implementation & UX Enhancement
*   **Phase 6:** Security & Finalization

Let the agent complete all tasks. It will provide updates and commit messages as it works.

---

### **Step 5: Post-Agent Verification & Deployment**

After the agent confirms completion, you must perform final verification.

1.  **Review Commits:** Check the Git history to see the logical commits made by the agent.
2.  **Run Smoke Tests:** The agent will have created a smoke test script. Run it from the shell:
    ```bash
    node scripts/smoke-test.js
    ```
    Ensure all tests pass.
3.  **Deploy the Application:** Use Replit's built-in deployment feature (`replit deploy`) to push your application to a production URL.
4.  **End-to-End Test:**
    *   Navigate to your newly deployed URL.
    *   Go to **Settings** and connect your live Facebook Page.
    *   Send a test message to your page and verify that the AI replies correctly.
    *   Test the onboarding flow with a new user account.

---

### **Summary of Your Actions**

1.  **Paste** the master prompt into the Replit Agent.
2.  **Interact** with the console to provide your API keys when prompted.
3.  **Wait** for the agent to complete all fixes.
4.  **Deploy** the application and perform final verification.

By following this checklist, you will guide the automated fix process and ensure your FLUXO platform is transformed into a stable, secure, and production-ready application.
