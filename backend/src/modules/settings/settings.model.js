import mongoose from 'mongoose';

const siteSettingsSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'global', unique: true },
    siteName: { type: String, default: 'Instant Injury Doctors', trim: true },
    shortName: { type: String, default: 'Instant Injury Doctor', trim: true },
    domain: { type: String, default: '', trim: true },
    phoneDisplay: { type: String, default: '1-888-669-1947', trim: true },
    phoneHref: { type: String, default: 'tel:1-888-669-1947', trim: true },
    email: { type: String, default: 'info@instantinjurydoctors.com', trim: true },
    address: { type: String, default: 'New York, NY', trim: true },
    hours: { type: String, default: 'Mon–Fri: 8:30AM–6PM', trim: true },
    logo: { type: String, default: '/assets/logo/instant-injury-doctor-2.webp', trim: true },
    footerLogo: { type: String, default: '/assets/specialties/instant-injury-doctors-white.png', trim: true },
    socials: {
      facebook: { type: String, default: 'https://www.facebook.com/Instantinjurydoctors', trim: true },
      instagram: { type: String, default: 'https://www.instagram.com/instantinjurydoctors', trim: true },
    },
    footerDescription: {
      type: String,
      default:
        "The leading network for accident & injury care across New York, New Jersey, and Connecticut. Accepting Workers' Comp and No-Fault.",
    },
    disclaimer: {
      type: String,
      default:
        'Information on this website is for educational and scheduling purposes and does not constitute medical advice.',
    },
    defaultSeo: {
      title: { type: String, default: 'Instant Injury Doctors | Find Best Injury Doctors' },
      description: {
        type: String,
        default:
          "Get seen by board-certified injury specialists with same-day appointments across 30+ locations in NY, NJ, and CT. Workers' Compensation and No-Fault accepted.",
      },
      ogImage: { type: String, default: '/assets/specialties/pain-management-1024x683.png' },
    },
    navigation: {
      header: { type: Array, default: [] },
      footer: { type: Object, default: {} },
    },
    notifyEmails: { type: [String], default: [] },
  },
  { timestamps: true }
);

export const SiteSettings = mongoose.model('SiteSettings', siteSettingsSchema);
