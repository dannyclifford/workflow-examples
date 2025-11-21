export type DripCampaignState = {
  userId: string;
  email: string;
  interest: string;
  currentTopicIndex: number;
  topics: string[];
  completed: boolean;
  history: {
    topic: string;
    content: string;
    feedback?: 'positive' | 'negative' | 'neutral';
  }[];
};

export type UserFeedback = {
  workflowId: string;
  feedback: 'positive' | 'negative' | 'neutral';
};
