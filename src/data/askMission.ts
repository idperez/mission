import { church } from './church';

const [saturday, sunday] = church.schedule;

export const visitorQuestions = [
  {
    id: 'service-times',
    topic: 'Service times',
    question: 'When are weekend services?',
    answer: `The regular service times in Gilbert are Saturday at ${saturday.times} and Sunday at ${sunday.times}. Both Sunday services stream online. Check Church Center for special service schedules.`,
    links: [
      { label: 'Plan your visit', href: church.links.visit },
      { label: 'Upcoming events', href: church.links.events },
    ],
  },
  {
    id: 'parking',
    topic: 'Parking',
    question: 'Where do I park?',
    answer: `The campus is at ${church.street} in Gilbert. Look for guest parking and the “New Here? Start Here” tent. The welcome team can point you to the right place.`,
    links: [
      { label: 'Get directions', href: church.directions },
      { label: 'Visitor guide', href: church.links.visit },
    ],
  },
  {
    id: 'kids',
    topic: 'Kids',
    question: 'What’s available for kids?',
    answer: 'MISSION Kids has programs for children from birth through sixth grade during regular weekend services. Stop at the welcome tent if you need help finding your child’s room.',
    links: [{ label: 'Explore MISSION Kids', href: church.links.kids }],
  },
  {
    id: 'created-kids',
    topic: 'Created Kids',
    question: 'Can my child get extra support?',
    answer: 'Created Kids works with families to plan for accommodations and extra support. The team asks families to complete a plan of care before their first visit so they can prepare.',
    links: [{ label: 'Created Kids and plan of care', href: church.links.createdKids }],
  },
  {
    id: 'what-to-expect',
    topic: 'What to expect',
    question: 'What is a service like?',
    answer: 'You can expect Bible teaching, worship, and a chance to meet people. If you’re new, the welcome team can help you find guest seating. You can also watch a message before you come.',
    links: [
      { label: 'What to expect', href: church.links.visit },
      { label: 'Watch a message', href: church.links.messages },
    ],
  },
] as const;

const questionPatterns: ReadonlyArray<readonly [typeof visitorQuestions[number]['id'], RegExp]> = [
  ['created-kids', /\b(created kids|special needs|plan of care|sensory|disabilit\w*|accommodat\w*|extra support)\b/i],
  ['parking', /\b(park(?:ing)?|directions|address|e\.?\s*elliot|where (is|are) (the church|mission|the campus|you)|how (do i|to) get there)\b/i],
  ['service-times', /\b(service times?|weekend schedule|when.*\b(services?|church|worship|visit)|what time.*\b(services?|church|worship|start|saturday|sunday)|(?:saturday|sunday).*\b(times?|schedule)|(?:times?|schedule).*\b(saturday|sunday))\b/i],
  ['kids', /\b(kids?|child(?:ren|care)?|nursery|preschool|elementary|preteen|check[ -]?in)\b/i],
  ['what-to-expect', /\b(what to expect|what.*\b(services?|church|visit).*\blike|bible teaching|what.*\bhappens.*\b(services?|church|visit))\b/i],
];

export function findVisitorAnswer(question: string) {
  const match = questionPatterns.find(([, pattern]) => pattern.test(question));
  return match && visitorQuestions.find(topic => topic.id === match[0]);
}
