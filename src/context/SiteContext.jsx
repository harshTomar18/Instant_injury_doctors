import { useEffect, useState } from 'react';
import { FOOTER_NAV, HEADER_NAV, SITE_CONFIG } from '../data/navigation';
import { publicApi } from '../services/publicApi';
import { SiteContext } from './siteHook';

export function SiteProvider({ children }) {
  const [settings, setSettings] = useState({
    siteName: SITE_CONFIG.brandName,
    shortName: SITE_CONFIG.shortName,
    domain: typeof window !== 'undefined' ? window.location.origin : '',
    phoneDisplay: SITE_CONFIG.phoneDisplay,
    phoneHref: SITE_CONFIG.phoneHref,
    email: SITE_CONFIG.email,
    hours: SITE_CONFIG.hours,
    logo: SITE_CONFIG.logo,
    footerLogo: SITE_CONFIG.footerLogo,
    socials: SITE_CONFIG.socials,
    navigation: { header: HEADER_NAV, footer: FOOTER_NAV },
  });
  const [master, setMaster] = useState([]);

  useEffect(() => {
    let active = true;
    Promise.allSettled([publicApi.getSettings(), publicApi.getMaster()]).then(([sRes, mRes]) => {
      if (!active) return;
      if (sRes.status === 'fulfilled' && sRes.value) {
        setSettings((prev) => ({
          ...prev,
          ...sRes.value,
          navigation: {
            header: sRes.value.navigation?.header?.length ? sRes.value.navigation.header : prev.navigation.header,
            footer: sRes.value.navigation?.footer?.navigation ? sRes.value.navigation.footer : prev.navigation.footer,
          },
        }));
      }
      if (mRes.status === 'fulfilled' && Array.isArray(mRes.value)) {
        setMaster(mRes.value);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  return <SiteContext.Provider value={{ settings, master }}>{children}</SiteContext.Provider>;
}
