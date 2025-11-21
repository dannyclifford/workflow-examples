import { sleep, createWebhook, getWorkflowMetadata } from 'workflow';
import { generateCurriculum, generateContent, sendEmail } from './steps';
import type { DripCampaignState } from '@/lib/types';

export async function contentDripWorkflow(email: string, interest: string) {
  "use workflow";

  // 1. Initialize State
  const topics = await generateCurriculum(interest);

  const state: DripCampaignState = {
    userId: 'user-' + email, // simplified
    email,
    interest,
    currentTopicIndex: 0,
    topics,
    completed: false,
    history: [],
  };

  // 2. Loop through topics
  for (const topic of topics) {
    // 2a. Generate Content (adapt based on previous feedback)
    const previousFeedback = state.history.length > 0 ? state.history[state.history.length - 1].feedback : undefined;
    const content = await generateContent(topic, previousFeedback);

    // 2b. Create a webhook to wait for user feedback
    const feedbackWebhook = createWebhook();

    // The webhook URL needs to be known to the user.
    // In a real app, you'd wrap this URL in a "Click here to give feedback" link in the email.
    // We also need to map the webhook ID or URL back to this workflow execution if we were building a generic handler,
    // but `createWebhook` returns a unique URL specific to this point in the workflow.
    // Note: In Vercel Workflows, `createWebhook` returns a `url` that resumes *this specific await*.

    // 2c. Send Email with content and feedback link
    await sendEmail(email, `Learn ${interest}: ${topic}`, content, feedbackWebhook.url);

    // 2d. Update History
    state.history.push({ topic, content });

    // 2e. Wait for feedback OR timeout after some time (e.g., 1 day)
    // We use Promise.race to simulate "Wait for feedback OR timeout"
    // However, `sleep` in workflows suspends execution.
    // To do "wait for webhook OR sleep", we can use `Promise.race([feedbackWebhook, sleep("1d")])`.

    const userInteraction = await Promise.race([
      feedbackWebhook.then(res => ({ type: 'feedback' as const, request: res.request })),
      sleep("10s").then(() => ({ type: 'timeout' as const })) // Short timeout for demo purposes. Real: "1d"
    ]);

    if (userInteraction.type === 'feedback') {
        const body = await userInteraction.request.json();
        // feedback is expected to be { feedback: 'positive' | 'negative' }
        const feedbackVal = body.feedback;
        state.history[state.history.length - 1].feedback = feedbackVal;

        if (feedbackVal === 'negative') {
            // Adaptation: Wait a bit longer before next lesson, or maybe the next iteration will pick up the negative flag
            // and simplify the content (as implemented in generateContent step).
            await sleep("5s"); // simulated "thinking/replanning" pause
        }
    } else {
        console.log("User did not provide feedback in time. Proceeding.");
    }

    state.currentTopicIndex++;
  }

  state.completed = true;
  return state;
}
