import { start } from 'workflow/api';
import { contentDripWorkflow } from '@/workflows/content-drip/workflow';

export async function POST(req: Request) {
  const { email, interest } = await req.json();

  if (!email || !interest) {
    return Response.json({ error: 'Email and interest are required' }, { status: 400 });
  }

  const { workflowId } = await start(contentDripWorkflow, [email, interest]);

  return Response.json({ workflowId, message: 'Drip campaign started' });
}
