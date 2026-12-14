import React from 'react';
import type { CustomScoopFlavor, IceCreamFlavor } from '../data/menuData';

interface FlavorCupSvgProps {
  flavor: IceCreamFlavor;
  className?: string;
}

export const FlavorCupSvg: React.FC<FlavorCupSvgProps> = ({ flavor, className = 'w-full h-full' }) => {
  const isChoco = flavor.visualType === 'chocolate';
  const isBerry = flavor.visualType === 'strawberry';
  const isCookies = flavor.visualType === 'cookies';
  const isMatcha = flavor.visualType === 'matcha';
  const isThaiTea = flavor.visualType === 'thaitea';

  return (
    <svg
      viewBox="0 0 320 240"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label={`ภาพประกอบไอศกรีมรส${flavor.name}`}
    >
      {/* Subtle ground shadow */}
      <ellipse cx="160" cy="212" rx="74" ry="12" fill="#2B1B17" fillOpacity="0.09" />

      {/* Wafer Rolls tucked behind scoops */}
      <g transform="translate(194, 34) rotate(22)">
        <rect x="0" y="0" width="14" height="68" rx="6" fill="#E6A962" stroke="#9A5B1F" strokeWidth="1.5" />
        <path d="M2 14L12 20M2 28L12 34M2 42L12 48M2 56L12 62" stroke="#854D17" strokeWidth="2.5" strokeLinecap="round" />
      </g>
      <g transform="translate(212, 42) rotate(32)">
        <rect x="0" y="0" width="13" height="62" rx="6" fill="#DDA059" stroke="#9A5B1F" strokeWidth="1.5" />
        <path d="M2 14L11 20M2 28L11 34M2 42L11 48" stroke="#854D17" strokeWidth="2.5" strokeLinecap="round" />
      </g>

      {/* Main Ice Cream Scoops */}
      {/* Left Base Scoop */}
      <circle cx="122" cy="112" r="38" fill={flavor.scoopColor} />
      <path d="M94 96C101 84 114 80 126 82" stroke={flavor.scoopHighlight} strokeWidth="5" strokeLinecap="round" opacity="0.65" />

      {/* Right Base Scoop */}
      <circle cx="196" cy="112" r="38" fill={flavor.scoopColor} />
      <path d="M180 86C192 80 206 84 214 94" stroke={flavor.scoopHighlight} strokeWidth="5" strokeLinecap="round" opacity="0.55" />

      {/* Top Hero Scoop */}
      <circle cx="160" cy="88" r="46" fill={flavor.scoopColor} />
      <path d="M130 68C140 53 160 49 178 55" stroke={flavor.scoopHighlight} strokeWidth="6" strokeLinecap="round" opacity="0.7" />

      {/* Cookies specks for Cookies & Cream */}
      {isCookies && (
        <g fill="#291D18">
          <circle cx="140" cy="76" r="4.5" />
          <circle cx="174" cy="68" r="3.5" />
          <circle cx="156" cy="96" r="5" />
          <circle cx="120" cy="110" r="4" />
          <circle cx="195" cy="108" r="4.5" />
          <circle cx="136" cy="115" r="3" />
          <circle cx="178" cy="112" r="3.5" />
        </g>
      )}

      {/* Strawberry seeds/bits for Strawberry */}
      {isBerry && (
        <g fill="#E11D48" opacity="0.55">
          <circle cx="138" cy="82" r="2.5" />
          <circle cx="168" cy="74" r="3" />
          <circle cx="150" cy="102" r="2.5" />
          <circle cx="116" cy="106" r="2.5" />
          <circle cx="196" cy="112" r="3" />
        </g>
      )}

      {/* Glossy Drizzle / Sauce */}
      <path
        d="M122 66C134 56 150 52 166 53C182 54 196 66 196 76C196 86 188 86 184 78C180 70 175 76 175 90C175 102 166 104 164 90C162 76 155 74 152 86C149 98 140 96 140 84C140 72 131 74 126 84C122 92 114 82 122 66Z"
        fill={flavor.drizzleColor}
        opacity="0.92"
      />
      <path d="M148 58C158 55 170 57 178 62" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" opacity="0.4" />

      {/* Flavor-specific Hero Toppings */}
      {isChoco && (
        <g>
          {/* Brownie Cubes */}
          <rect x="128" y="42" width="22" height="19" rx="3" transform="rotate(-12 128 42)" fill="#4A2511" stroke="#2D1508" strokeWidth="1.5" />
          <rect x="166" y="46" width="20" height="18" rx="3" transform="rotate(14 166 46)" fill="#582D16" stroke="#2D1508" strokeWidth="1.5" />
          <rect x="148" y="64" width="18" height="16" rx="3" transform="rotate(6 148 64)" fill="#3F1E0D" stroke="#2D1508" strokeWidth="1.5" />
        </g>
      )}

      {isBerry && (
        <g>
          {/* Fresh Whole Strawberry on top */}
          <path d="M160 32C149 32 142 42 146 53C149 61 155 66 160 66C165 66 171 61 174 53C178 42 171 32 160 32Z" fill="#E11D48" />
          <path d="M153 42L154 44M162 40L163 42M158 50L159 52M166 49L167 51" stroke="#FDE047" strokeWidth="1.6" strokeLinecap="round" />
          {/* Strawberry leaves */}
          <path d="M148 34C154 36 158 32 160 27C162 32 166 36 172 34C167 39 163 40 160 38C157 40 153 39 148 34Z" fill="#16A34A" />
        </g>
      )}

      {isCookies && (
        <g>
          {/* Oreo Cookie Discs */}
          <g transform="translate(132, 46) rotate(-18)">
            <ellipse cx="14" cy="14" rx="14" ry="11" fill="#1F1815" stroke="#0F0B0A" strokeWidth="1.5" />
            <ellipse cx="14" cy="14" rx="10" ry="7.5" stroke="#3E322C" strokeWidth="1.2" strokeDasharray="2 2" />
          </g>
          <g transform="translate(168, 52) rotate(22)">
            <ellipse cx="12" cy="12" rx="12" ry="9.5" fill="#1F1815" stroke="#0F0B0A" strokeWidth="1.5" />
            <ellipse cx="12" cy="12" rx="8.5" ry="6.5" stroke="#3E322C" strokeWidth="1.2" strokeDasharray="2 2" />
          </g>
        </g>
      )}

      {(isThaiTea || isMatcha || flavor.visualType === 'vanilla') && (
        <g>
          {/* Decorative Crisp Cookie & Pearl Garnish */}
          <circle cx="146" cy="54" r="7" fill={isMatcha ? '#DC2626' : '#FDE68A'} opacity="0.9" />
          <circle cx="160" cy="48" r="8" fill={isMatcha ? '#991B1B' : '#F59E0B'} opacity="0.95" />
          <circle cx="174" cy="56" r="6.5" fill={isMatcha ? '#B91C1C' : '#D97706'} opacity="0.9" />
        </g>
      )}

      {/* Paper Ice Cream Cup Body */}
      <path d="M84 126H236L214 206C212 212 206 215 200 215H120C114 215 108 212 106 206L84 126Z" fill={flavor.cupColor} />
      {/* Cup Shading */}
      <path d="M188 126H236L214 206C212 212 206 215 200 215H174L188 126Z" fill="#000000" fillOpacity="0.12" />
      {/* Cup Rim */}
      <rect x="78" y="118" width="164" height="14" rx="7" fill={flavor.cupRimColor} />
      <rect x="82" y="120" width="156" height="4" rx="2" fill="#FFFFFF" fillOpacity="0.3" />

      {/* Happy Scoop Emblem on Cup */}
      <rect x="122" y="148" width="76" height="36" rx="18" fill="#FFFFFF" fillOpacity="0.95" />
      {/* Tiny Gold Crown above Cup Label */}
      <path d="M150 145L154 137L160 142L166 137L170 145H150Z" fill="#FBBF24" stroke="#B45309" strokeWidth="1" />
      <text
        x="160"
        y="165"
        textAnchor="middle"
        fill="#BE1250"
        fontSize="11"
        fontWeight="700"
        fontFamily="Kanit, sans-serif"
      >
        Happy
      </text>
      <text
        x="160"
        y="177"
        textAnchor="middle"
        fill="#1E3A8A"
        fontSize="11"
        fontWeight="700"
        fontFamily="Kanit, sans-serif"
      >
        Scoop
      </text>
    </svg>
  );
};

interface CustomCupSvgProps {
  scoops: CustomScoopFlavor[];
  cupColor: string;
  toppings: string[];
}

export const CustomCupSvg: React.FC<CustomCupSvgProps> = ({ scoops, cupColor, toppings }) => {
  const hasWafer = toppings.includes('wafer');
  const hasBrownie = toppings.includes('brownie');
  const hasStrawberry = toppings.includes('strawberry-fresh');
  const hasOreo = toppings.includes('oreo');
  const hasFudge = toppings.includes('fudge');

  return (
    <svg
      viewBox="0 0 320 280"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-full max-w-[320px] mx-auto"
      role="img"
      aria-label="ภาพจำลองถ้วยไอศกรีมที่จัดเซ็ตเอง"
    >
      <ellipse cx="160" cy="256" rx="76" ry="12" fill="#2B1B17" fillOpacity="0.09" />

      {/* Wafer Roll */}
      {hasWafer && (
        <g transform="translate(200, 56) rotate(24)">
          <rect x="0" y="0" width="14" height="72" rx="6" fill="#E6A962" stroke="#9A5B1F" strokeWidth="1.5" />
          <path d="M2 14L12 20M2 28L12 34M2 42L12 48M2 56L12 62" stroke="#854D17" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      )}

      {/* Render Scoops based on count (1, 2, or 3) */}
      {scoops.length >= 1 && (
        <g>
          <circle cx={scoops.length === 1 ? 160 : 128} cy={148} r={42} fill={scoops[0].color} />
          <path
            d={scoops.length === 1 ? 'M132 130C142 115 162 112 178 118' : 'M100 130C110 116 126 112 142 118'}
            stroke={scoops[0].highlight}
            strokeWidth="5"
            strokeLinecap="round"
            opacity="0.7"
          />
        </g>
      )}

      {scoops.length >= 2 && (
        <g>
          <circle cx={192} cy={148} r={42} fill={scoops[1].color} />
          <path
            d="M174 118C188 112 204 118 212 130"
            stroke={scoops[1].highlight}
            strokeWidth="5"
            strokeLinecap="round"
            opacity="0.65"
          />
        </g>
      )}

      {scoops.length === 3 && (
        <g>
          <circle cx={160} cy={100} r={44} fill={scoops[2].color} />
          <path
            d="M132 82C142 66 164 62 180 70"
            stroke={scoops[2].highlight}
            strokeWidth="5.5"
            strokeLinecap="round"
            opacity="0.75"
          />
        </g>
      )}

      {/* Fudge Drizzle */}
      {hasFudge && (
        <path
          d={
            scoops.length === 3
              ? 'M126 78C140 64 164 60 184 72C196 80 192 94 182 88C174 82 170 94 166 104C162 112 154 108 152 94C150 82 140 88 134 96C128 104 118 90 126 78Z'
              : 'M122 126C140 112 174 110 196 124C204 132 198 144 188 138C180 132 176 146 170 154C164 160 156 150 154 140C152 130 142 138 136 146C130 154 116 138 122 126Z'
          }
          fill="#3B180C"
          opacity="0.92"
        />
      )}

      {/* Brownie Cubes */}
      {hasBrownie && (
        <g transform={scoops.length === 3 ? 'translate(0, 0)' : 'translate(0, 44)'}>
          <rect x="128" y="54" width="20" height="18" rx="3" transform="rotate(-14 128 54)" fill="#4A2511" stroke="#2D1508" strokeWidth="1.5" />
          <rect x="172" y="58" width="18" height="17" rx="3" transform="rotate(16 172 58)" fill="#582D16" stroke="#2D1508" strokeWidth="1.5" />
        </g>
      )}

      {/* Fresh Strawberry */}
      {hasStrawberry && (
        <g transform={scoops.length === 3 ? 'translate(0, 0)' : 'translate(0, 44)'}>
          <path d="M160 36C150 36 144 45 147 56C150 63 155 68 160 68C165 68 170 63 173 56C176 45 170 36 160 36Z" fill="#E11D48" />
          <path d="M150 38C155 40 158 36 160 31C162 36 165 40 170 38C166 43 162 44 160 42C158 44 154 43 150 38Z" fill="#16A34A" />
        </g>
      )}

      {/* Oreo Crumble */}
      {hasOreo && (
        <g fill="#1F1815" transform={scoops.length === 3 ? 'translate(0, 0)' : 'translate(0, 42)'}>
          <circle cx="138" cy="84" r="5" />
          <circle cx="164" cy="78" r="6" />
          <circle cx="184" cy="92" r="4.5" />
          <circle cx="146" cy="102" r="4" />
        </g>
      )}

      {/* Paper Cup */}
      <path d="M84 166H236L214 248C212 254 206 257 200 257H120C114 257 108 254 106 248L84 166Z" fill={cupColor} />
      <path d="M188 166H236L214 248C212 254 206 257 200 257H174L188 166Z" fill="#000000" fillOpacity="0.12" />
      <rect x="78" y="158" width="164" height="14" rx="7" fill="#FFFFFF" fillOpacity="0.35" />
      <rect x="78" y="158" width="164" height="14" rx="7" fill={cupColor} fillOpacity="0.85" />

      {/* Cup Badge */}
      <rect x="122" y="190" width="76" height="36" rx="18" fill="#FFFFFF" fillOpacity="0.96" />
      <path d="M150 187L154 179L160 184L166 179L170 187H150Z" fill="#FBBF24" stroke="#B45309" strokeWidth="1" />
      <text x="160" y="207" textAnchor="middle" fill="#BE1250" fontSize="11" fontWeight="700" fontFamily="Kanit, sans-serif">
        Happy
      </text>
      <text x="160" y="219" textAnchor="middle" fill="#1E3A8A" fontSize="11" fontWeight="700" fontFamily="Kanit, sans-serif">
        Scoop
      </text>
    </svg>
  );
};
