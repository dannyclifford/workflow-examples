"use client";

import { useState } from 'react';

export default function DripCampaignPage() {
  const [email, setEmail] = useState('');
  const [interest, setInterest] = useState('');
  const [workflowId, setWorkflowId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [logs, setLogs] = useState<string[]>([]);

  const startCampaign = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/start-drip', {
        method: 'POST',
        body: JSON.stringify({ email, interest }),
      });
      const data = await res.json();
      if (data.workflowId) {
        setWorkflowId(data.workflowId);
        setLogs(prev => [...prev, `Workflow started: ${data.workflowId}`]);
        setLogs(prev => [...prev, `Check server logs for mock emails and webhook URLs.`]);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 max-w-2xl mx-auto font-sans">
      <h1 className="text-2xl font-bold mb-4">AI Content Drip Campaign</h1>

      <div className="space-y-4 border p-4 rounded shadow-sm">
        <div>
          <label className="block text-sm font-medium">Email</label>
          <input
            className="border p-2 w-full rounded"
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="user@example.com"
          />
        </div>
        <div>
          <label className="block text-sm font-medium">Interest</label>
          <input
            className="border p-2 w-full rounded"
            value={interest}
            onChange={e => setInterest(e.target.value)}
            placeholder="e.g. Python, Gardening, Quantum Physics"
          />
        </div>
        <button
          onClick={startCampaign}
          disabled={loading || !email || !interest}
          className="bg-black text-white px-4 py-2 rounded disabled:opacity-50"
        >
          {loading ? 'Starting...' : 'Start Campaign'}
        </button>
      </div>

      {workflowId && (
        <div className="mt-8 p-4 bg-gray-100 rounded">
          <h3 className="font-bold">Campaign Status</h3>
          <p>Workflow ID: {workflowId}</p>
          <p className="text-sm text-gray-600 mt-2">
            Open your terminal to see the "Mock Email" logs.
            Locate the `Feedback Link` in the logs and curl it to simulate user feedback.
          </p>
          <div className="mt-4 bg-black text-green-400 p-4 rounded font-mono text-xs overflow-x-auto">
            {logs.map((l, i) => <div key={i}>{l}</div>)}
          </div>
        </div>
      )}
    </div>
  );
}
