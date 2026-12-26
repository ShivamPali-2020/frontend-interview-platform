import type { Station } from '@/lib/path'

/** Each design comes after the videos about its ideas. The mock interviews of Chakde are about nearly the same products. */
export default [
  { title: 'The interview itself', steps: ['frontend-system-design/31', 'frontend-system-design/1', 'frontend-system-design/33', 'chakde-system-design/2', 'design-interview'] },
  { title: 'A box that asks the server', steps: ['frontend-system-design/16', 'concept-data', 'frontend-system-design/41', 'chakde-system-design/7', 'design-search'] },
  { title: 'From an address to a picture', steps: ['frontend-system-design/3-4', 'concept-pixels', 'concept-rendering'] },
  { title: 'A page that is there at once', steps: ['frontend-system-design/6-7', 'concept-vitals', 'concept-weight', 'frontend-system-design/10', 'frontend-system-design/15', 'concept-cache', 'design-product'] },
  { title: 'Long lists, and where state lives', steps: ['frontend-system-design/18-19', 'frontend-system-design/26', 'concept-state', 'design-feed'] },
  { title: 'Answers that arrive by themselves', steps: ['frontend-system-design/17', 'concept-live', 'frontend-system-design/42', 'chakde-system-design/18', 'design-chat', 'design-ai-answer'] },
  { title: 'Without a network', steps: ['frontend-system-design/12-14', 'concept-storage', 'design-offline'] },
  { title: 'Who may come in', steps: ['frontend-system-design/23-25', 'concept-attacks', 'frontend-system-design/29', 'frontend-system-design/32', 'concept-login'] },
  { title: 'Everybody in the same second', steps: ['frontend-system-design/36-37', 'chakde-system-design/17', 'design-tickets'] },
  { title: 'Many hands on one page', steps: ['chakde-system-design/12', 'design-editor'] },
  { title: 'A million people watch', steps: ['frontend-system-design/39', 'frontend-system-design/34', 'chakde-system-design/6', 'design-match'] },
  { title: 'Many teams, one product', steps: ['frontend-system-design/9', 'frontend-system-design/11', 'concept-shipping', 'frontend-system-design/28', 'frontend-system-design/30', 'design-teams'] },
] satisfies Station[]
