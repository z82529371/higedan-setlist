/**
 * ArchivalIcons — Uniform monochrome ink-stroke SVG icon set.
 * Replaces OS emojis in UI chrome to maintain consistent physical print aesthetics
 * across all platforms (DESIGN.md: Domain Symbol vs. UI Chrome Rule).
 */

const ICON_PROPS = {
  viewBox: "0 0 20 20",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: "1.75",
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": "true",
};

export function TicketIcon({ className = "w-4 h-4" }) {
  return (
    <svg {...ICON_PROPS} className={className}>
      <path d="M3 6.5a1.5 1.5 0 0 1 1.5-1.5h11A1.5 1.5 0 0 1 17 6.5v2a1.5 1.5 0 0 0 0 3v2a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 3 13.5v-2a1.5 1.5 0 0 0 0-3v-2Z" />
      <path d="M11.5 5v10" strokeDasharray="2 2" />
    </svg>
  );
}

export function MusicNoteIcon({ className = "w-4 h-4" }) {
  return (
    <svg {...ICON_PROPS} className={className}>
      <path d="M8 14.5a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z" />
      <path d="M16 12.5a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z" />
      <path d="M8 14.5V5.5l8-2v9" />
    </svg>
  );
}

export function VenuePinIcon({ className = "w-4 h-4" }) {
  return (
    <svg {...ICON_PROPS} className={className}>
      <path d="M10 17s5-4.4 5-8.5a5 5 0 1 0-10 0C5 12.6 10 17 10 17Z" />
      <circle cx="10" cy="8.5" r="1.8" />
    </svg>
  );
}

export function RouteIcon({ className = "w-4 h-4" }) {
  return (
    <svg {...ICON_PROPS} className={className}>
      <circle cx="5" cy="14.5" r="2" />
      <circle cx="15" cy="5.5" r="2" />
      <path d="M7 14.5h3.5a2.5 2.5 0 0 0 0-5h-1a2.5 2.5 0 0 1 0-5H13" />
    </svg>
  );
}

export function ChartBarsIcon({ className = "w-4 h-4" }) {
  return (
    <svg {...ICON_PROPS} className={className}>
      <path d="M3.5 16.5h13" />
      <rect x="4.5" y="10" width="3" height="6.5" />
      <rect x="8.5" y="5.5" width="3" height="11" />
      <rect x="12.5" y="8" width="3" height="8.5" />
    </svg>
  );
}

export function DiscIcon({ className = "w-4 h-4" }) {
  return (
    <svg {...ICON_PROPS} className={className}>
      <circle cx="10" cy="10" r="7" />
      <circle cx="10" cy="10" r="2.2" />
      <path d="M10 5.2a4.8 4.8 0 0 1 4.2 2.5" />
    </svg>
  );
}

export function SearchIcon({ className = "w-4 h-4" }) {
  return (
    <svg {...ICON_PROPS} className={className}>
      <circle cx="9" cy="9" r="5.5" />
      <path d="m13.2 13.2 3.3 3.3" />
    </svg>
  );
}

export function HomeIcon({ className = "w-4 h-4" }) {
  return (
    <svg {...ICON_PROPS} className={className}>
      <path d="M3.5 9.5 10 4l6.5 5.5" />
      <path d="M5.5 8.5V16h9V8.5" />
    </svg>
  );
}

export function ArchiveBoxIcon({ className = "w-4 h-4" }) {
  return (
    <svg {...ICON_PROPS} className={className}>
      <rect x="3" y="4" width="14" height="3.5" rx="0.5" />
      <path d="M4.5 7.5v8.5h11V7.5" />
      <path d="M8.5 10.5h3" />
    </svg>
  );
}

export function FilterIcon({ className = "w-4 h-4" }) {
  return (
    <svg {...ICON_PROPS} className={className}>
      <path d="M3.5 5.5h13M6 10h8M8.5 14.5h3" />
    </svg>
  );
}

export function CalendarIcon({ className = "w-4 h-4" }) {
  return (
    <svg {...ICON_PROPS} className={className}>
      <rect x="3.5" y="4.5" width="13" height="12" rx="1.5" />
      <path d="M3.5 8.5h13M7 3v3M13 3v3" />
    </svg>
  );
}

export function CopyIcon({ className = "w-4 h-4" }) {
  return (
    <svg {...ICON_PROPS} className={className}>
      <rect x="7" y="7" width="9.5" height="9.5" rx="1.2" />
      <path d="M13 7V4.7A1.2 1.2 0 0 0 11.8 3.5H4.7A1.2 1.2 0 0 0 3.5 4.7v7.1A1.2 1.2 0 0 0 4.7 13H7" />
    </svg>
  );
}

export function CameraIcon({ className = "w-4 h-4" }) {
  return (
    <svg {...ICON_PROPS} className={className}>
      <path d="M3.5 7.5A1.5 1.5 0 0 1 5 6h2l1.2-1.8h3.6L13 6h2a1.5 1.5 0 0 1 1.5 1.5v7A1.5 1.5 0 0 1 15 16H5a1.5 1.5 0 0 1-1.5-1.5v-7Z" />
      <circle cx="10" cy="11" r="2.5" />
    </svg>
  );
}

export function ScrollIcon({ className = "w-4 h-4" }) {
  return (
    <svg {...ICON_PROPS} className={className}>
      <path d="M5 4.5h9.5a1.5 1.5 0 0 1 1.5 1.5v9.5a1.5 1.5 0 0 1-1.5 1.5H5a1.5 1.5 0 0 1-1.5-1.5V6A1.5 1.5 0 0 1 5 4.5Z" />
      <path d="M6.5 8h7M6.5 11h7M6.5 14h4.5" />
    </svg>
  );
}

export function StageIcon({ className = "w-4 h-4" }) {
  return (
    <svg {...ICON_PROPS} className={className}>
      <path d="M3.5 15.5h13" />
      <path d="M5 15.5V7l5-3 5 3v8.5" />
      <path d="M8.5 15.5V11h3v4.5" />
    </svg>
  );
}

export function ExternalLinkIcon({ className = "w-4 h-4" }) {
  return (
    <svg {...ICON_PROPS} className={className}>
      <path d="M11 4.5h4.5V9M15.5 4.5 9.5 10.5M14.5 12v2.5a1 1 0 0 1-1 1h-8a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1H8" />
    </svg>
  );
}

export function CheckIcon({ className = "w-4 h-4" }) {
  return (
    <svg {...ICON_PROPS} className={className}>
      <path d="m4.5 10.5 3.5 3.5 7.5-8" />
    </svg>
  );
}

export function FilmIcon({ className = "w-4 h-4" }) {
  return (
    <svg {...ICON_PROPS} className={className}>
      <rect x="3" y="4.5" width="14" height="11" rx="1.5" />
      <path d="M8.5 8v4l3.5-2-3.5-2Z" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function ClockIcon({ className = "w-4 h-4" }) {
  return (
    <svg {...ICON_PROPS} className={className}>
      <circle cx="10" cy="10" r="7" />
      <path d="M10 6v4l2.5 1.5" />
    </svg>
  );
}
