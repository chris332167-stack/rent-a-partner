import { supportEmail } from './policies';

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
  { id: 'concert', name: 'Concert & Live Show', image: 'photo-1501386761578-eac5c94b800a', caption: 'Share the energy of a live crowd.', guide: 'Pick a public box office or gate, check the show time, and allow time for ticket and security checks.' },
  { id: 'airport', name: 'Airport / Travel Companion', image: 'photo-1569154941061-e231b4725ef1', caption: 'Company at the start of your journey.', guide: 'Specify the terminal and a public landside meeting point. Flight tickets, airline assistance, and restricted-area access are not included.' },
  { id: 'fitness', name: 'Gym & Fitness Partner', image: 'photo-1534438327276-14e5300c3a48', caption: 'Someone to join your active plans.', guide: 'Choose a public walking track or a gym that allows guests. This does not include personal training or health advice.' },
  { id: 'culture', name: 'Art, Museum & Cultural Visit', image: 'photo-1531058020387-3be344556be6', caption: 'Explore history and art together.', guide: 'Check exhibition hours, ticket prices, and photography rules before you set a time.' },
  { id: 'gaming', name: 'Gaming & Hangout', image: 'photo-1511512578047-dfb367046420', caption: 'A friendly match or a relaxed hangout.', guide: 'Choose a public gaming café, arcade, or board-game venue. Include the branch, session length and favourite games.' },
  { id: 'corporate', name: 'Corporate / Networking Event', image: 'photo-1511578314322-379afb476865', caption: 'A plus-one for professional events.', guide: 'Share the dress code, check guest and registration rules, and agree on a public meetup point outside the event.' },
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
  ['Is WeekendBuddyPK a dating app?', 'No. WeekendBuddyPK is a managed, strictly platonic social companionship service for public outings. There are no dating profiles, swipes, matchmaking, or escort services.'],
  ['How does WeekendBuddyPK work?', 'Create an account, confirm you are 18 or older, and complete private identity verification. Send your public outing plan; our team checks availability, reviews the route, and assigns an approved team companion. You review the quote and pay through your private checkout.'],
  ['Are companions selected from a public marketplace?', 'No. WeekendBuddyPK is a managed service, not an open marketplace. Our team reviews each request and coordinates an approved internal team member.'],
  ['How do I book a companion in Lahore, Islamabad, or Karachi?', 'Choose a city, activity, public venue, date, start time, and duration. After your identity check, submit the plan for a route and fare review. Checkout becomes available when the team quotes your booking.'],
  ['How is the fare calculated?', 'Companion time costs Rs. 2,000 per hour. Fuel is Rs. 25 per kilometre based on the route reviewed by our team. Your checkout shows the itemized total before payment.'],
  ['How does JazzCash payment work at checkout?', 'Once your active booking is quoted, its private checkout displays the merchant QR and transfer instructions. Choose a 50% advance or full payment, then provide the transaction ID or upload a receipt. The team reviews transfers before confirming bookings.'],
  ['What do I need for identity verification?', 'Confirm that you are at least 18, then upload a current selfie and a valid CNIC, passport, or driving license. The files are stored privately and reviewed by the team.'],
  ['How does the first-two-meetups offer work?', 'New accounts may receive 50% off their first two eligible bookings within 30 days of signup. Checkout checks eligibility and shows any reserved discount in the fare breakdown.'],
  ['Is WeekendBuddyPK affiliated with The Perfect Date?', 'No. The service was inspired in part by The Perfect Date, but WeekendBuddyPK is independent and is not affiliated with, endorsed by, or sponsored by the film or its creators.'],
  ['How do I get booking help?', `Email ${supportEmail} with your booking reference. Do not email identity documents or payment receipts.`],
];
export const money = (amount: number) => `Rs. ${amount.toLocaleString('en-PK')}`;
export const bookingQuery = (city?: string, occasion?: string, category?: string) => {
  const params = new URLSearchParams();
  if (city) params.set('city', city);
  if (occasion) params.set('occasion', occasion);
  if (category) params.set('category', category);
  return params.size ? `?${params}` : '';
};
