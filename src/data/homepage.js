export const HERO_STATS = [
  { value: '30+', label: 'Locations' },
  { value: '98%', label: 'Satisfaction Rate' },
  { value: '15K+', label: 'Patients Treated' },
];

export const ACCEPTED_INSURANCES = [
  {
    title: "Workers' Compensation",
    to: '/workers-compensation-doctors-new-york/',
  },
  {
    title: 'No-Fault / Auto',
    to: '/no-fault-doctor/',
  },
  {
    title: 'Slip & Fall',
    to: '/car-accident-doctor/',
  },
];

export const INJURIES_BY_BODY_AREA = [
  {
    id: 'neck-back',
    title: 'Neck & Back',
    description: 'Care for neck pain, herniated discs, sciatica, cervical pain, and spinal strain.',
    conditions: ['Neck Pain', 'Herniated Disc', 'Sciatica', 'Cervical Pain'],
    image: '/assets/injuries/ljablcjsfd-ca-1-scaled.png',
    to: '/whiplash-injury-treatment/',
  },
  {
    id: 'shoulder-elbow',
    title: 'Shoulder & Elbow',
    description: 'Treatment for rotator cuff injuries, frozen shoulder, joint pain, and tennis elbow.',
    conditions: ['Rotator Cuff', 'Frozen Shoulder', 'Joint Pain', 'Tennis Elbow'],
    image: '/assets/injuries/ljablcjsfd-ca-2-scaled.png',
    to: '/orthopedic-treatment/',
  },
  {
    id: 'hand-wrist',
    title: 'Hand & Wrist',
    description: 'Specialized care for wrist sprains, fractures, tendons, and repetitive strain.',
    conditions: ['Carpal Tunnel', 'Wrist Sprain', 'Hand Fracture', 'Tendon Injury'],
    image: '/assets/injuries/ljablcjsfd-ca-3-scaled.png',
    to: '/orthopedic-treatment/',
  },
  {
    id: 'hip-knee',
    title: 'Hip & Knee',
    description: 'Treatment for hip pain, ACL injuries, knee pain, arthritis, and meniscus tears.',
    conditions: ['Hip Pain', 'ACL Injury', 'Knee Arthritis', 'Meniscus Tear'],
    image: '/assets/injuries/ljablcjsfd-ca-4-scaled.png',
    to: '/physical-performance-therapy/',
  },
  {
    id: 'foot-ankle',
    title: 'Foot & Ankle',
    description: 'Care for ankle sprains, heel, Achilles injuries, and other accident-related problems.',
    conditions: ['Plantar Fasciitis', 'Ankle Sprain', 'Heel Pain', 'Achilles Injury'],
    image: '/assets/injuries/ljablcjsfd-ca-5-scaled.png',
    to: '/physical-performance-therapy/',
  },
  {
    id: 'muscle-soft-tissue',
    title: 'Muscle & Soft Tissue',
    description: 'Recovery focused care for muscle strains, soft tissue, ligament, and accident related pain.',
    conditions: ['Muscle Strain', 'Soft Tissue Pain', 'Sports Injury', 'Ligament Tear'],
    image: '/assets/injuries/ljablcjsfd-ca-8-scaled.png',
    to: '/pain-management-specialists/',
  },
];

export const WHY_CHOOSE_US = [
  {
    id: 'same-day',
    title: 'Same-Day Appointments',
    description: 'When you need an Accident Doctor, you can get started quickly.',
  },
  {
    id: 'workers-no-fault',
    title: "Workers' Comp & No-Fault",
    description: "Expert providers who treat workers' compensation & no-fault patients.",
  },
  {
    id: 'board-certified',
    title: 'Board-Certified Specialists',
    description: 'Get expert care for accident injuries, pain, and orthopedic conditions.',
  },
  {
    id: 'locations',
    title: '30+ Convenient Locations',
    description: 'Find care close to home across New York, New Jersey, and Connecticut.',
  },
  {
    id: 'multilingual',
    title: 'Multilingual Staff',
    description: 'Get help communicating clearly throughout your care.',
  },
  {
    id: 'coordinated',
    title: 'Coordinated Care',
    description: 'Pain management, chiropractic, orthopedics, and physical therapy work together under one network.',
  },
];

export const TESTIMONIALS = [
  {
    id: 't-1',
    quote:
      'After my car accident, I did not know where to turn. I got seen the same day and the team made the whole process much easier.',
    author: 'Maria L.',
    location: 'Newark, NJ',
  },
  {
    id: 't-2',
    quote:
      'I needed a Car Accident Clinic close to home. They helped me get treatment and guided me through my No Fault insurance.',
    author: 'David K.',
    location: 'Stamford, CT',
  },
  {
    id: 't-3',
    quote:
      "I injured my back at work and was worried about workers' comp. The staff explained what came next and helped me stay focused on recovery.",
    author: 'Carlos R.',
    location: 'Queens, NY',
  },
];
