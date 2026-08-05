export type QuestionStatus = 'Unanswered' | 'In Discussion' | 'Proposed Answer' | 'Finalized';

export interface Reply {
  id: string;
  author: string;
  avatar: string;
  content: string;
  timestamp: string;
  upvotes: number;
  isProposedAnswer: boolean;
  isFinalAnswer: boolean;
}

export interface Question {
  id: string;
  text: string;
  status: QuestionStatus;
  replies: Reply[];
}

export interface Subtopic {
  id: string;
  title: string;
  isCompleted: boolean;
  isUnlocked: boolean;
  questions: Question[];
}

export interface DiscussionGroup {
  id: string;
  title: string;
  topic: string;
  deadline: string; // ISO date string
  dailySessionTime: string; // e.g., "18:00 - 19:00"
  membersCount: number;
  maxMembers: number;
  status: 'Active' | 'Archived';
  progress: number;
  subtopics: Subtopic[];
}

export const mockDiscussions: DiscussionGroup[] = [
  {
    id: "g1",
    title: "Photosynthesis Deep Dive",
    topic: "Biology - Plant Nutrition",
    deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    dailySessionTime: "17:00 - 18:00",
    membersCount: 4,
    maxMembers: 5,
    status: 'Active',
    progress: 35,
    subtopics: [
      {
        id: "s1",
        title: "The Light-Dependent Reactions",
        isCompleted: true,
        isUnlocked: true,
        questions: [
          {
            id: "q1",
            text: "Explain the role of photosystem II in the light-dependent reactions.",
            status: "Finalized",
            replies: [
              {
                id: "r1",
                author: "Sarah M.",
                avatar: "https://i.pravatar.cc/150?u=sarah",
                content: "Photosystem II absorbs light energy which excites electrons. It also splits water molecules to replace these electrons, releasing oxygen as a byproduct.",
                timestamp: "2 hours ago",
                upvotes: 4,
                isProposedAnswer: true,
                isFinalAnswer: true
              }
            ]
          }
        ]
      },
      {
        id: "s2",
        title: "The Calvin Cycle (Light-Independent)",
        isCompleted: false,
        isUnlocked: true,
        questions: [
          {
            id: "q2",
            text: "Why is the Calvin cycle dependent on the light reactions even though it doesn't require light directly?",
            status: "In Discussion",
            replies: [
              {
                id: "r2",
                author: "John D.",
                avatar: "https://i.pravatar.cc/150?u=john",
                content: "I think it needs the ATP from the light reactions.",
                timestamp: "1 hour ago",
                upvotes: 1,
                isProposedAnswer: false,
                isFinalAnswer: false
              },
              {
                id: "r3",
                author: "Alice W.",
                avatar: "https://i.pravatar.cc/150?u=alice",
                content: "Yes, it needs both ATP and NADPH produced during the light-dependent reactions to reduce CO2 into sugar.",
                timestamp: "45 mins ago",
                upvotes: 3,
                isProposedAnswer: true,
                isFinalAnswer: false
              }
            ]
          },
          {
            id: "q3",
            text: "Describe the three main phases of the Calvin cycle.",
            status: "Unanswered",
            replies: []
          }
        ]
      },
      {
        id: "s3",
        title: "Factors Affecting Photosynthesis Rate",
        isCompleted: false,
        isUnlocked: false,
        questions: [
          {
            id: "q4",
            text: "How does temperature affect the rate of photosynthesis?",
            status: "Unanswered",
            replies: []
          }
        ]
      }
    ]
  },
  {
    id: "g2",
    title: "Newton's Laws of Motion",
    topic: "Physics - Dynamics",
    deadline: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    dailySessionTime: "16:00 - 17:00",
    membersCount: 5,
    maxMembers: 5,
    status: 'Archived',
    progress: 100,
    subtopics: [
      {
        id: "s4",
        title: "First Law: Inertia",
        isCompleted: true,
        isUnlocked: true,
        questions: [
          {
            id: "q5",
            text: "Give a real-world example of inertia.",
            status: "Finalized",
            replies: [
              {
                id: "r4",
                author: "Mike T.",
                avatar: "https://i.pravatar.cc/150?u=mike",
                content: "When a car suddenly stops, the passengers lurch forward because their bodies want to keep moving at the car's original speed.",
                timestamp: "3 days ago",
                upvotes: 5,
                isProposedAnswer: true,
                isFinalAnswer: true
              }
            ]
          }
        ]
      }
    ]
  }
];
