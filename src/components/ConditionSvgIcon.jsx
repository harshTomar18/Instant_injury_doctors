const SPECIALIZE_ICONS = [
  { test: /whiplash/i, src: '/assets/specialize-icons/whiplash.png' },
  { test: /sciatica|nerve|pain management/i, src: '/assets/specialize-icons/sciatica.png' },
  { test: /neck|cervical/i, src: '/assets/specialize-icons/Neck pain.png' },
  { test: /car accident|orthopedic/i, src: '/assets/specialize-icons/Car Accident Injury.png' },
  { test: /auto|soft tissue/i, src: '/assets/specialize-icons/Auto & Accident care.png' },
  { test: /spinal|back|disc|surgical/i, src: '/assets/specialize-icons/Post Accident spinal care.png' },
  { test: /family|chiro|physical therapy|rehab/i, src: '/assets/specialize-icons/family chiropratic care.png' },
  { test: /insurance|covered|coordination|no-fault|workers|comp/i, src: '/assets/specialize-icons/Insurance covered care.png' },
];

export default function ConditionSvgIcon({ title = '', index = 0 }) {
  const matched = SPECIALIZE_ICONS.find((item) => item.test.test(title));
  const src = matched ? matched.src : SPECIALIZE_ICONS[index % SPECIALIZE_ICONS.length].src;

  return (
    <img
      src={encodeURI(src)}
      alt=""
      aria-hidden="true"
      width="84"
      height="84"
      style={{ width: 84, height: 84, objectFit: 'contain', borderRadius: 12 }}
      loading="lazy"
    />
  );
}
