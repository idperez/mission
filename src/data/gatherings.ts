interface Gathering {
  title: string;
  start: string;
  end?: string;
  series?: boolean;
  description: string;
  details: string;
  action: string;
  registration: string;
  artwork: string;
}

export const gatherings: Gathering[] = [
  {
    title: 'Christmas at MISSION',
    start: '2026-12-23',
    end: '2026-12-24',
    description: 'Kids in kindergarten through sixth grade join their families in the main room.',
    details: 'Eight services · Gilbert campus',
    action: 'Choose a service',
    registration: '3913293',
    artwork: 'christmas',
  },
  {
    title: 'Immerse: Beginnings',
    start: '2027-01-14',
    end: '2027-05-06',
    series: true,
    description: 'Read and discuss the first five books of the Bible with a group.',
    details: 'Thursdays at 6:30 PM · Conference Room C',
    action: 'Join the study',
    registration: '3822568',
    artwork: 'immerse-beginnings',
  },
  {
    title: 'Meet the Pastors',
    start: '2027-01-16',
    description: 'Meet the people who lead MISSION and bring your questions. Childcare is available.',
    details: '5–6:30 PM · Youth Building',
    action: 'Save your seat',
    registration: '4102171',
    artwork: 'meet-the-pastors',
  },
  {
    title: 'MISSION Men',
    start: '2027-01-20',
    end: '2027-05-05',
    series: true,
    description: 'Gather with other men for teaching and conversation on Wednesday nights.',
    details: 'Wednesdays at 6:30 PM · Men’s Bible study',
    action: 'Join the study',
    registration: '3929435',
    artwork: 'mission-men',
  },
  {
    title: 'The Gospel on the Ground',
    start: '2027-01-20',
    end: '2027-03-04',
    series: true,
    description: 'Join MISSION Women for a Bible study with Wednesday evening and Thursday morning options.',
    details: 'Women’s Bible study',
    action: 'Choose a session',
    registration: '3934700',
    artwork: 'gospel-on-the-ground',
  },
];

export function lastFeaturedDay(event: Gathering) {
  // After kickoff, give later events the homepage spot while the series continues.
  return event.series ? event.start : event.end ?? event.start;
}

export function gilbertDate() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Phoenix', year: 'numeric', month: '2-digit', day: '2-digit',
  }).format(new Date());
}
