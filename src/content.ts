export const photo = (id: string, width = 900) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=85`;
export const heroPhoto = photo('photo-1529156069898-49953e39b3ac', 1400);
export const occasions = [
  { id: 'wedding-plus-one', name: 'Wedding Plus-One', image: 'photo-1519741497674-611481863552', caption: 'For the RSVP that says “plus one.”', guide: 'For a mehndi, baraat, or reception, share the venue entrance, dress code, guest arrival time, and any family introductions you expect.' },
  { id: 'coffee', name: 'Coffee & Conversation', image: 'photo-1521017432531-fbd92d768814', caption: 'Make time for a good conversation.', guide: 'Choose a public café with seating, share any accessibility needs, and leave time to order before the busy part of the day.' },
  { id: 'dinner', name: 'Dinner Companion', image: 'photo-1517248135467-4c7edcad34c4', caption: 'A good meal is better shared.', guide: 'Share the restaurant name, reservation time, and dietary considerations. Restaurant bills are separate from the estimated companion fare.' },
  { id: 'movies', name: 'Movie & Cinema', image: 'photo-1489599849927-2ee91cede3ba', caption: 'Company for the next screening.', guide: 'Pick the cinema branch and screening time, and plan to meet by the box office. Cinema tickets are not part of the companion fare.' },
  { id: 'shopping', name: 'Shopping Outing', image: 'photo-1441986300917-64674bd600d8', caption: 'An extra opinion on your next outing.', guide: 'Choose a mall entrance, list the shops you want to visit, and note whether you need breaks or an accessible route.' },
  { id: 'city-tour', name: 'City Sightseeing', image: 'photo-1477959858617-67f85cf4f1df', caption: 'See familiar streets with fresh eyes.', guide: 'Choose one or two public stops, check opening hours, and leave time for traffic. A social companion is not a licensed tour guide.' },
  { id: 'public-events', name: 'Public Events', image: 'photo-1511795409834-ef04bbd61622', caption: 'Someone to join you at the event.', guide: 'For an exhibition, concert, or networking event, share ticket requirements, the event schedule, and a public meeting point.' },
];
export const cities = [
  ['lahore', 'Lahore', 'Punjab', 'Gulberg cafés, Packages Mall, and the Lahore Museum', 'For wedding venues with multiple halls, include the hall name and entrance.'],
  ['islamabad', 'Islamabad', 'Capital Territory', 'F-7 Markaz cafés, Lok Virsa Museum, and the Pakistan Monument', 'Include the sector and markaz in the meetup details.'],
  ['karachi', 'Karachi', 'Sindh', 'Clifton restaurants, Frere Hall, and Dolmen Mall', 'Allow extra travel time between neighbourhoods, particularly in the evening.'],
  ['rawalpindi', 'Rawalpindi', 'Punjab', 'Ayub National Park, Saddar, and Bahria Town cafés', 'Name the phase and public gate when meeting in Bahria Town.'],
  ['faisalabad', 'Faisalabad', 'Punjab', 'D Ground cafés, Lyallpur Museum, and the Clock Tower bazaars', 'Pick a visible landmark outside the bazaars for an easier meeting point.'],
  ['multan', 'Multan', 'Punjab', 'Cantt cafés, Multan Arts Council, and the old city markets', 'Check visitor hours and dress guidance before planning a heritage visit.'],
  ['peshawar', 'Peshawar', 'Khyber Pakhtunkhwa', 'University Town cafés, Peshawar Museum, and Qissa Khwani Bazaar', 'Pick one landmark near the bazaar entrance if you are meeting in the old city.'],
  ['sialkot', 'Sialkot', 'Punjab', 'Cantonment cafés, Iqbal Manzil, and shopping on Paris Road', 'Check visiting hours in advance if you plan to visit Iqbal Manzil.'],
  ['gujranwala', 'Gujranwala', 'Punjab', 'Model Town restaurants and Satellite Town cafés', 'For a dinner outing, specify the branch as well as the restaurant name.'],
  ['bahawalpur', 'Bahawalpur', 'Punjab', 'Bahawalpur Museum, Model Town cafés, and Farid Gate', 'Check visiting hours for heritage stops and plan outdoor walks for cooler hours.'],
  ['quetta', 'Quetta', 'Balochistan', 'Jinnah Road cafés, Liaquat Bazaar, and the Quetta Museum', 'Plan an easy-to-find daytime meeting point and check venue hours before leaving.'],
  ['hyderabad', 'Hyderabad', 'Sindh', 'Latifabad cafés, Sindh Museum, and Resham Gali', 'Confirm the venue branch or Latifabad unit number in your meetup plan.'],
].map(([id, name, region, venues, tip]) => ({ id, name, region, venues, tip }));
export const faqs = [
  ['Is this a dating service?', 'No. Rent a Partner is designed for platonic company at public outings and events. There are no profiles to browse, swipes, or dating features.'],
  ['Can I make a real booking right now?', 'No. This release is an interactive demo. You can try the entire process, but no real account, payment, or booking is created.'],
  ['How is the fare calculated?', 'The demo starts at Rs. 2,000 per hour and adds a sample fuel charge of Rs. 25 per kilometre. Distances are illustrative and do not use live mapping.'],
  ['What do I need for identity verification?', 'Nothing personal for this demo. Use the provided sample selfie and ID to see how submission and review would work. Never upload or enter a real identity document here.'],
  ['How do local payments work in the demo?', 'Select JazzCash, EasyPaisa, or bank transfer, then review a generated sample reference. No bank or wallet details are displayed, and no money moves.'],
];
export const money = (amount: number) => `Rs. ${amount.toLocaleString('en-PK')}`;
export const demoQuery = (city?: string, occasion?: string) => {
  const params = new URLSearchParams();
  if (city) params.set('city', city);
  if (occasion) params.set('occasion', occasion);
  return params.size ? `?${params}` : '';
};
