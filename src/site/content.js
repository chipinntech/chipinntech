import { LINKS } from './shared';

export const PLAN = [
  { stage: 'Now', title: 'Give every home a fair meter', text: 'Unity Meters show each room what it uses, so everyone pays their own share.' },
  { stage: 'Next', title: 'Help homes waste less power', text: 'Once people can see their power, we can help them find where it is being lost.' },
  { stage: 'In research', title: 'Help the grid lose less power', text: 'Power that never reaches a paying customer makes electricity cost more for everyone.' },
  { stage: 'The goal', title: 'Make clean energy abundant', text: 'Power from the sun and from waste, made close to the homes that use it.' },
];

export const SOFTWARE = [
  {
    id: 'base16',
    name: 'Base16',
    line: 'Run your whole school from one place.',
    text: 'Teachers enter scores once, and Base16 works out the totals, positions and report cards. Fees, feeding money and messages to parents sit in the same app.',
    points: ['Ask baseAI about fees, results and attendance (add-on)', 'Report cards with GES grading', 'Fees by cash, Mobile Money and bank', 'Keeps working through dumsor'],
    url: LINKS.base16,
    image: 'base16-app',
    alt: 'Base16 analytics page showing monthly fee collection and fee payment status',
  },
  {
    id: 'base12',
    name: 'Base 12',
    line: 'From topic to defence.',
    text: 'The AI in Base 12 helps final-year students draft a proposal, build a questionnaire, run their analysis and write up results from their own numbers.',
    points: ['Questionnaires and SPSS analysis', 'Real references you can look up', 'The student approves every word'],
    url: LINKS.base12,
    image: 'base12-app',
    alt: 'Base 12 dashboard with tools for forms, statistics and thesis drafting',
  },
  {
    id: 'base8',
    name: 'Base 8',
    status: 'Coming soon',
    line: 'Marketing for Ghanaian businesses.',
    text: 'Most owners are not marketers. Base 8 is being built to make the ads, follow up with people who stop halfway, and show which ad brought the sale.',
    points: ['AI that writes ads for what you sell', 'Follow-ups to people who did not finish', 'Results in orders and cedis'],
    image: 'base8-app',
    alt: 'Preview of the Base 8 dashboard, filled with sample data',
  },
];
