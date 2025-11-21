import { generateObject, generateText } from 'ai';
import { z } from 'zod';
import { openai } from '@ai-sdk/openai'; // Assuming OpenAI is configured, or I might need to mock it if no keys are present.

// I will use a mock model if I can't verify keys, but for now I'll assume standard AI SDK usage.
// To be safe and runnable without keys, I will wrap the AI calls in try/catch or provide a fallback/mock mode if env var is missing.

const model = openai('gpt-4o');

export async function generateCurriculum(interest: string) {
  "use step";
  console.log(`Generating curriculum for interest: ${interest}`);

  // Mock implementation if no API key (prevent runtime failure in this env)
  if (!process.env.OPENAI_API_KEY) {
    await new Promise(r => setTimeout(r, 1000));
    return [
      `Introduction to ${interest}`,
      `Intermediate ${interest} concepts`,
      `Advanced ${interest} techniques`,
    ];
  }

  const { object } = await generateObject({
    model,
    schema: z.object({
      topics: z.array(z.string()).describe('A list of 3 learning topics based on the user interest'),
    }),
    prompt: `Create a 3-step learning curriculum for someone interested in "${interest}".`,
  });

  return object.topics;
}

export async function generateContent(topic: string, feedback?: string) {
  "use step";
  console.log(`Generating content for topic: ${topic}. Feedback was: ${feedback || 'None'}`);

  if (!process.env.OPENAI_API_KEY) {
    await new Promise(r => setTimeout(r, 1000));
    return `Here is some simulated content for ${topic}. \n\n(Feedback consideration: ${feedback || 'None'})`;
  }

  const { text } = await generateText({
    model,
    prompt: `Write a short, engaging email tutorial about "${topic}".
    ${feedback === 'negative' ? 'The user found the previous lesson confusing, so make this one simpler and more foundational.' : ''}
    Keep it under 200 words.`,
  });

  return text;
}

export async function sendEmail(email: string, subject: string, content: string, feedbackUrl: string) {
  "use step";
  console.log(`[MOCK EMAIL] To: ${email} | Subject: ${subject}`);
  console.log(`[MOCK EMAIL] Content Preview: ${content.substring(0, 50)}...`);
  console.log(`[MOCK EMAIL] Feedback Link: ${feedbackUrl}`);

  // In a real app, use Resend/SendGrid here.
  // return { id: 'mock-email-id' };
  return { sentAt: new Date().toISOString() };
}

export async function analyzeFeedback(feedback: string) {
  "use step";
  console.log(`Analyzing feedback: ${feedback}`);
  // Simple logic for now, but could use AI to classify unstructured feedback
  return feedback;
}
