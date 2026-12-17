import { cities, occasions } from './content';

export const activityGroups = ['Companion + Activities', 'Friends + Social'] as const;
const socialOccasions = new Set(['wedding-plus-one', 'coffee', 'dinner', 'public-events', 'gaming', 'corporate']);
const related = [
  { id: 'brunch', title: 'Brunch Companion', occasion: 'dinner', tip: 'Choose a daytime restaurant, confirm weekend opening hours, and book a table if the venue takes reservations.' },
  { id: 'study', title: 'Study Buddy', occasion: 'coffee', tip: 'Choose a café or public study space that permits conversation. Bring your own materials and agree on how much time to spend studying.' },
  { id: 'walking', title: 'Walking Buddy', occasion: 'fitness', tip: 'Pick a busy daylight walking route, agree on a comfortable pace, and name a staffed entrance as the meeting point.' },
  { id: 'bookshop', title: 'Bookshop Companion', occasion: 'shopping', tip: 'Choose a public bookshop or shopping centre and check whether there is space nearby to sit and talk.' },
  { id: 'food-market', title: 'Food Market Companion', occasion: 'city-tour', tip: 'Agree on a visible meeting point outside the market. Check vendor hours and mention dietary needs when making your plan.' },
  { id: 'photography', title: 'Photography Walk Companion', occasion: 'culture', tip: 'Choose public landmarks that permit photography. Ask for consent before photographing people and check whether a permit is required.' },
  { id: 'festival', title: 'Festival Companion', occasion: 'public-events', tip: 'Check ticket and re-entry rules, choose a staffed entrance, and agree on a backup meeting spot inside the venue.' },
];
export const activities = [
  ...occasions.map(o => ({ id: o.id, title: o.name, occasion: o.id, tip: o.guide })),
  ...related,
].map(activity => ({ ...activity, group: activityGroups[socialOccasions.has(activity.occasion) ? 1 : 0] }));

export function findActivityGuide(cityId?: string, activityId?: string) {
  const city = cities.find(item => item.id === cityId);
  const activity = activities.find(item => item.id === activityId);
  return city && activity ? { city, activity } : null;
}
