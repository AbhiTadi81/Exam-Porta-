export const LANDING_HERO_CONTENT = {
  badgeText: 'Dual-Power Platform • Speed Math & SSC CGL',
  accentLabel: 'Cognitive Pacing • Analytical Rigor',
  supportingText:
    'Master mental mathematics with Speed Math and prepare confidently for SSC CGL through focused practice, mock tests, and smart learning.',
  domainChips: [
    {
      id: 'speed-math',
      label: 'Speed Math • Mental Agility',
      icon: 'calculate' as const,
      tone: 'primary' as const,
    },
    {
      id: 'ssc-cgl',
      label: 'SSC CGL • Exam Mastery',
      icon: 'book' as const,
      tone: 'tertiary' as const,
    },
  ],
  actions: {
    loginLabel: 'Login',
    signUpLabel: 'Sign Up',
  },
  socialProof: {
    highlight: '45,000+',
    description: 'daily practice drills • Official PYQ & Mock Test series',
  },
} as const;

export const LANDING_CONTACT_CONTENT = {
  badge: 'Contact Desk',
  heading: 'Academic & Portal Support',
  description:
    'Reach our team for guidance on Speed Math drills, SSC CGL preparation tracks, or upcoming stage releases.',
  email: 'support@examportal.edu',
  hours: 'Mon – Sat • 9:00 AM – 6:00 PM IST',
} as const;
