# Vercel Workflows SDK (WDK) Documentation

## Overview

The Vercel Workflow Development Kit (WDK) is an open-source TypeScript framework that brings durability, reliability, and observability to async JavaScript. It allows developers to build long-running processes (workflows) that can suspend, resume, and maintain state across serverless function invocations, deployments, and failures.

## Core Concepts

### 1. Workflows (`"use workflow"`)

*   **Purpose:** Orchestrate the execution of steps.
*   **Directive:** Must start with `"use workflow"`.
*   **Environment:** Runs in a sandboxed environment. Determinism is enforced (e.g., `Math.random()` and `Date` are stable across replays).
*   **Capabilities:**
    *   Can call **Step Functions**.
    *   Can use control flow (loops, conditionals).
    *   Can use `sleep()` to pause execution for a specific duration without consuming resources.
    *   Can wait for **Webhooks** or **Hooks** to resume based on external events.
*   **Limitations:** Cannot directly access the full Node.js runtime (e.g., no direct DB access, no file system access) because it needs to be replayable. All side effects must happen in **Steps**.

### 2. Steps (`"use step"`)

*   **Purpose:** Perform the actual work (side effects, API calls, DB operations).
*   **Directive:** Must start with `"use step"`.
*   **Environment:** Full Node.js runtime access.
*   **Behavior:**
    *   Executed independently.
    *   **Automatic Retries:** By default, steps retry on failure (default 3 times).
    *   **Persistence:** Inputs and outputs are serialized and stored in the event log. If the workflow replays, it uses the stored result instead of re-running the step.
*   **Best Practices:**
    *   Should be idempotent if possible.
    *   Return JSON-serializable data.
    *   Throw `FatalError` to stop retries.

### 3. Durability & Suspension

*   **`sleep(duration)`:** Pauses the workflow for `1s`, `10m`, `30d`, etc. No compute is used while sleeping.
*   **Webhooks:** `createWebhook()` generates a URL. The workflow awaits a request to that URL.
*   **Hooks:** `createHook()` and `defineHook()` allow waiting for typed events.

## API Reference

### `workflow` Package

*   `sleep(duration: string)`: Pauses execution.
*   `createWebhook()`: Returns a promise that resolves when the webhook URL is called.
*   `createHook(options?)`: Low-level hook creation.
*   `defineHook<Payload>()`: Type-safe hook definition.
*   `getWorkflowMetadata()`: Returns `{ workflowId, parentWorkflowId, ... }`.
*   `getStepMetadata()`: Returns `{ stepId, attempt, ... }`.
*   `FatalError`: Throw this in a step to prevent retries.
*   `RetryableError`: Throw this to force a retry (can specify delay).
*   `getWritable()`: Access the workflow's output stream (useful for AI streaming).

### `workflow/api` Package (Runtime)

*   `start(workflowFn, args)`: Triggers a new workflow execution.
*   `getRun(runId)`: specific workflow run details.
*   `resumeWebhook(request)`: Manually resume a webhook (if not using the automatic URL).

### `@workflow/ai` Package (AI Agents)

*   `DurableAgent`: A class to build AI agents that can maintain state and call tools reliably.
    *   `tools`: Can be mapped to **Step Functions** for retries and durability.
    *   `stream()`: Streams responses to the workflow's output.

## Configuration (Next.js)

1.  **Install:** `npm install workflow`
2.  **Config:** Wrap `next.config.ts` with `withWorkflow`.

```typescript
import { withWorkflow } from 'workflow/next';
const nextConfig = { ... };
export default withWorkflow(nextConfig);
```

## Usage Patterns

### Basic Workflow

```typescript
import { sleep } from 'workflow';
import { sendEmail } from './steps';

export async function onboardingWorkflow(email: string) {
  "use workflow";

  await sendEmail(email, "Welcome");
  await sleep("1d");
  await sendEmail(email, "Day 1 Tips");
}
```

### Human-in-the-loop (Wait for Event)

```typescript
import { createWebhook } from 'workflow';

export async function approvalWorkflow(docId: string) {
  "use workflow";

  const webhook = createWebhook();
  await sendApprovalRequest(docId, webhook.url);

  const { request } = await webhook;
  const body = await request.json();

  if (body.approved) {
    await publishDoc(docId);
  }
}
```

## Important Considerations

*   **Pass-by-value:** Arguments to steps are serialized. Mutations inside steps don't affect the object in the workflow scope. Return modified data instead.
*   **Determinism:** Do not use non-deterministic logic (like `Math.random()` or `Date.now()`) inside the workflow function *unless* it's provided by the workflow sandbox (which handles it) or passed into a step. *Correction: The sandbox makes `Math.random()` and `Date` deterministic, so they are safe to use in the workflow.*
*   **Calling Steps:** Steps must be called inside a workflow to get durability. Calling them directly works but they behave like normal async functions (no retries, no persistence).
