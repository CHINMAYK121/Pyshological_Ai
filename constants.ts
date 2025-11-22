import { Message, AssessmentQuestion } from './types';

export const MOCK_INITIAL_HISTORY: Message[] = [
  { id: '1', role: 'model', text: "Hello. I'm here to listen. How have you been feeling lately?", timestamp: Date.now() - 10000 }
];

// Mock alerts to demonstrate the logic: > 5 alerts in 3 days triggers specific counselor
const ONE_HOUR = 1000 * 60 * 60;
const NOW = Date.now();

export const MOCK_ALERT_HISTORY: number[] = [
  NOW - ONE_HOUR * 2,
  NOW - ONE_HOUR * 5,
  NOW - ONE_HOUR * 24,
  NOW - ONE_HOUR * 26,
  NOW - ONE_HOUR * 48,
  NOW - ONE_HOUR * 50,
];

export const TERMS_CONTENT = `
1. **Acceptance of Terms**: By accessing and using MindSight AI, you accept and agree to be bound by the terms and provision of this agreement.
2. **Not Medical Advice**: This application provides linguistic analysis and AI-driven conversation. It is NOT a substitute for professional medical advice, diagnosis, or treatment.
3. **Data Privacy**: Your chat data is processed to provide analytics. We prioritize your privacy, but please do not share sensitive financial or identifying information.
4. **Emergency Situations**: If you are in immediate danger, please contact your local emergency services immediately.
`;

export const LIWC_EXPLAINER = `
**Linguistic Inquiry and Word Count (LIWC)** is a text analysis method that counts words in psychologically meaningful categories.

*   **Analytical Thinking:** Measures formal, logical, and hierarchical thinking patterns.
*   **Clout:** Reflects relative social status, confidence, or leadership.
*   **Authenticity:** Reveals when people are being more honest, personal, and vulnerable.
*   **Emotional Tone:** A high number suggests a more positive, upbeat style; a low number reveals anxiety, sadness, or hostility.

MindSight AI uses these metrics along with advanced Generative AI to help you understand your mental well-being trends.
`;

export const ASSESSMENT_QUESTIONS: AssessmentQuestion[] = [
  {
    id: 1,
    question: "How are you feeling right now?",
    options: [
      "Happy and relaxed",
      "Neutral or okay",
      "A bit anxious or tense",
      "Sad or down",
      "Angry or frustrated"
    ]
  },
  {
    id: 2,
    question: "If your mood were the weather, what would it be?",
    options: [
      "Sunny",
      "Cloudy",
      "Rainy",
      "Stormy",
      "Windy"
    ]
  },
  {
    id: 3,
    question: "Have you been feeling anxious or stressed today?",
    options: [
      "Not at all",
      "A little",
      "Quite a bit",
      "Extremely"
    ]
  },
  {
    id: 4,
    question: "Are you feeling lonely or disconnected from others?",
    options: [
      "Not at all",
      "A little",
      "Yes",
      "I prefer to be alone"
    ]
  },
  {
    id: 5,
    question: "How would you rate your energy today?",
    options: [
      "High energy",
      "Moderate",
      "Low",
      "Very low"
    ]
  },
  {
    id: 6,
    question: "What best describes your emotional resilience right now?",
    options: [
      "I feel emotionally strong",
      "I can manage but need support",
      "I feel fragile",
      "I’m at a breaking point"
    ]
  },
  {
    id: 7,
    question: "When was the last time you laughed or smiled?",
    options: [
      "Within the last hour",
      "Today",
      "Yesterday",
      "I can't remember"
    ]
  },
  {
    id: 8,
    question: "Are there thoughts that keep repeating in your mind today?",
    options: [
      "No",
      "Occasionally",
      "Frequently",
      "Constantly"
    ]
  },
  {
    id: 9,
    question: "Do you feel connected or distant from people around you?",
    options: [
      "Very connected",
      "Somewhat connected",
      "Distant",
      "Isolated"
    ]
  },
  {
    id: 10,
    question: "What do you feel you need the most right now?",
    options: [
      "Fun or distraction",
      "Someone to talk to",
      "Time alone",
      "Advice",
      "Not sure"
    ]
  }
];