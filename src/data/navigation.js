export const SITE_CONFIG = {
  brandName: 'Instant Injury Doctors',
  shortName: 'Instant Injury Doctor',
  domain: 'https://instantinjurydoctors.com',
  phoneDisplay: '1-888-669-1947',
  phoneHref: 'tel:1-888-669-1947',
  email: 'info@instantinjurydoctors.com',
  hours: 'Mon–Fri: 8:30AM–6PM',
  logo: '/assets/logo/instant-injury-doctor-2.webp',
  footerLogo: '/assets/specialties/instant-injury-doctors-white.png',
  socials: {
    facebook: 'https://www.facebook.com/Instantinjurydoctors',
    instagram: 'https://www.instagram.com/instantinjurydoctors',
  },
};

export const HEADER_NAV = [
  { label: 'Home', to: '/' },
  { label: 'About Us', to: '/about-us/' },
  {
    label: 'Specialty',
    to: '/specialty/',
    children: [
      { label: 'Pain Management Specialists', to: '/pain-management-specialists/' },
      { label: 'Physical Performance Therapy', to: '/physical-performance-therapy/' },
      { label: 'Orthopedic Treatment', to: '/orthopedic-treatment/' },
      { label: 'Chiropractic Care New York NY', to: '/chiropractic-care-new-york-ny/' },
    ],
  },
  { label: 'Providers', to: '/providers/' },
  { label: 'Locations', to: '/locations/' },
  {
    label: 'Insurance',
    to: '/no-fault-doctor/',
    children: [
      { label: "Workers' Compensation", to: '/workers-compensation-doctors-new-york/' },
      { label: 'No-Fault / Auto', to: '/no-fault-doctor/' },
    ],
  },
  { label: 'Contact Us', to: '/contact-us/' },
];

export const FOOTER_NAV = {
  navigation: [
    { label: 'Home', to: '/' },
    { label: 'About Us', to: '/about-us/' },
    { label: 'Providers', to: '/providers/' },
    { label: 'Blogs', to: '/blogs/' },
    { label: 'Contact Us', to: '/contact-us/' },
  ],
  specialties: [
    { label: 'Pain Management', to: '/pain-management-specialists/' },
    { label: 'Chiropractic Care', to: '/chiropractic-care-new-york-ny/' },
    { label: 'Orthopedics', to: '/orthopedic-treatment/' },
    { label: 'Physical Therapy', to: '/physical-performance-therapy/' },
  ],
  insurance: [
    { label: "Workers' Compensation", to: '/workers-compensation-doctors-new-york/' },
    { label: 'No-Fault / Auto', to: '/no-fault-doctor/' },
    { label: 'Car Accident Doctor', to: '/car-accident-doctor/' },
  ],
};
