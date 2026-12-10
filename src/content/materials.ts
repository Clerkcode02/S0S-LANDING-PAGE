// Content definition for the Materials Module (Video Tutorials).
// See CLAUDE.md ("Architecture rules") — all section copy lives in src/content/*.

export interface TutorialVideo {
  id: string;
  stepNumber: number;
  title: string;
  subtitle: string;
  description: string;
  youtubeUrl: string;
  videoId: string;
  duration: string;
  badge: string;
  keyPoints: string[];
}

export interface MaterialsSection {
  eyebrow: string;
  headline: string;
  intro: string;
  helperNotice: string;
  videos: TutorialVideo[];
}

/**
 * Extracts the 11-character YouTube video ID from any YouTube URL (watch, embed,
 * short URL, shorts) or raw video ID.
 */
export function getYoutubeVideoId(input: string): string | null {
  if (!input) return null;

  if (input.includes("/embed/")) {
    const id = input.split("/embed/")[1]?.split(/[?&]/)[0];
    if (id && /^[a-zA-Z0-9_-]{11}$/.test(id)) return id;
  }

  const shortMatch = input.match(/youtu\.be\/([a-zA-Z0-9_-]{11})/);
  if (shortMatch?.[1]) return shortMatch[1];

  const shortsMatch = input.match(/youtube\.com\/shorts\/([a-zA-Z0-9_-]{11})/);
  if (shortsMatch?.[1]) return shortsMatch[1];

  const watchMatch = input.match(/[?&]v=([a-zA-Z0-9_-]{11})/);
  if (watchMatch?.[1]) return watchMatch[1];

  const clean = input.trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(clean)) return clean;

  return null;
}

/**
 * Normalizes any YouTube URL (watch, embed, short URL, or ID) into a clean,
 * privacy-preserving embed URL that plays directly inside the website without redirecting.
 */
export function getYoutubeEmbedUrl(input: string): string {
  if (!input) return "";

  const id = getYoutubeVideoId(input);
  if (id) {
    return `https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1&iv_load_policy=3&playsinline=1`;
  }

  // Fallback to input
  return input;
}

export const materialsSection: MaterialsSection = {
  eyebrow: "MATERIALS MODULE",
  headline: "Video Tutorials & Guides.",
  intro:
    "Explore step-by-step video tutorials for SOS: COMMUNITY APP. Learn how the platform connects citizens and responders, discover community features like Lost and Found, and follow the registration guide.",
  helperNotice:
    "Videos play directly within the website. Use the built-in player controls or fullscreen button for an expanded view.",
  videos: [
    {
      id: "sos-community-app",
      stepNumber: 1,
      title: "SOS: Community App",
      subtitle: "Platform Overview & Coordinated Response",
      description:
        "An introduction to the SOS: COMMUNITY APP platform. Discover how citizens report emergency incidents, how operations centers review submissions, and how responders coordinate in real time.",
      youtubeUrl: "https://www.youtube.com/watch?v=wXaUXW2WgYs",
      videoId: "wXaUXW2WgYs",
      duration: "Overview",
      badge: "Platform Overview",
      keyPoints: [
        "Citizen incident reporting workflow and location pinning",
        "Operations center intake, assessment, and alert notifications",
        "Direct coordination with local emergency response units",
      ],
    },
    {
      id: "lost-and-found",
      stepNumber: 2,
      title: "Lost and Found Feature",
      subtitle: "Community Property & Recovery Guide",
      description:
        "A practical walkthrough of the built-in Lost and Found module. Learn how to submit missing items with descriptions and photos, browse recovered community listings, and coordinate safe retrieval.",
      youtubeUrl: "https://www.youtube.com/watch?v=43YeWboy8CM",
      videoId: "43YeWboy8CM",
      duration: "Feature Walkthrough",
      badge: "Core Feature",
      keyPoints: [
        "Posting lost or found item details and attaching photos",
        "Browsing and filtering active community recovery listings",
        "Verification and coordination through the designated support desk",
      ],
    },
    {
      id: "pre-register-and-register",
      stepNumber: 3,
      title: "How to Pre-Register and Register",
      subtitle: "Account Onboarding & Identity Setup",
      description:
        "A step-by-step tutorial on completing pre-registration and registration for the SOS: COMMUNITY APP. Follow along to set up your profile, verify your mobile number, and access app features.",
      youtubeUrl: "https://www.youtube.com/watch?v=Vzm30irWgk4",
      videoId: "Vzm30irWgk4",
      duration: "Step-by-Step",
      badge: "Onboarding",
      keyPoints: [
        "Filling out required personal and residence details accurately",
        "Mobile number verification via One-Time Password (OTP)",
        "Finalizing login credentials and securing your community profile",
      ],
    },
  ],
};
