import { weekendSchedule } from './weekendSchedule';

const site = 'https://missionaz.org';

export const church = {
  name: 'MISSION Community Church',
  city: 'Gilbert, Arizona',
  street: '4450 E Elliot Road',
  location: 'Gilbert, AZ 85234',
  phone: '480-545-4024',
  phoneHref: 'tel:+14805454024',
  email: 'info@missionaz.org',
  officeHours: 'Mon–Thu, 9 AM–4 PM',
  directions: 'https://www.google.com/maps/dir/?api=1&destination=4450+E+Elliot+Road%2C+Gilbert%2C+AZ+85234',
  schedule: weekendSchedule,
  social: {
    instagram: 'https://www.instagram.com/mission_az/',
    facebook: 'https://facebook.com/missionaz',
    youtube: 'https://youtube.com/missionaz',
    podcast: 'https://podcasts.apple.com/us/podcast/mission-podcast/id1435325689',
  },
  links: {
    about: site + '/about',
    staff: site + '/staff',
    visit: site + '/visit',
    kids: site + '/kids',
    createdKids: site + '/kids/special-needs',
    youth: site + '/youth',
    groups: site + '/find-community/find-a-group',
    care: site + '/find-community/care',
    volunteer: site + '/find-community/volunteer',
    messages: site + '/messages',
    watchLive: 'https://www.youtube.com/@MISSIONAZ/streams',
    events: 'https://missionaz.churchcenter.com/registrations',
    give: site + '/give',
    contact: site + '/contact',
    privacy: site + '/terms',
  },
} as const;

export const featuredMessage = {
  title: 'Emmanuel',
  series: 'Names of God in the Bible',
  description: 'What does it mean that God is with us?',
  speaker: 'Pastor Landon MacDonald',
  speakerRole: 'Lead Teaching Pastor',
  date: '2026-12-13',
  displayDate: 'December 13, 2026',
  link: site + '/message/names-of-god-in-the-bible-emmanuel',
  videoId: 'Pzuuqq6J6T8',
} as const;
