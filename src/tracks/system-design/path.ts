import type { Station } from '@/lib/path'

/** Each design comes after the videos about its ideas. The mock interviews of Chakde are about nearly the same products. */
export default [
  { title: 'The interview itself', steps: ['frontend-system-design/31', 'frontend-system-design/1', 'frontend-system-design/33', 'chakde-system-design/2', 'design-interview'] },
  { title: 'A box that asks the server', steps: ['frontend-system-design/16', 'frontend-system-design/41', 'chakde-system-design/7', 'design-search'] },
  { title: 'A page that is there at once', steps: ['frontend-system-design/3-4', 'frontend-system-design/6-7', 'frontend-system-design/10', 'frontend-system-design/15', 'design-product'] },
  { title: 'Long lists, and where state lives', steps: ['frontend-system-design/18-19', 'frontend-system-design/26', 'design-feed'] },
  { title: 'Answers that arrive by themselves', steps: ['frontend-system-design/17', 'frontend-system-design/42', 'chakde-system-design/18', 'design-chat', 'design-ai-answer'] },
  { title: 'Without a network', steps: ['frontend-system-design/12-14', 'design-offline'] },
  { title: 'Everybody in the same second', steps: ['frontend-system-design/36-37', 'chakde-system-design/17', 'design-tickets'] },
  { title: 'Many hands on one page', steps: ['chakde-system-design/12', 'design-editor'] },
  { title: 'A million people watch', steps: ['frontend-system-design/39', 'frontend-system-design/34', 'chakde-system-design/6', 'design-match'] },
  { title: 'Many teams, one product', steps: ['frontend-system-design/9', 'frontend-system-design/11', 'frontend-system-design/28-30', 'design-teams'] },
] satisfies Station[]
