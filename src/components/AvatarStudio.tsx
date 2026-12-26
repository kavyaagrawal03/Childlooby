import { useState } from 'react';
import { motion } from 'motion/react';
import { Save, Sparkles } from 'lucide-react';
import { DEFAULT_AVATAR_CONFIG } from '@/src/lib/db';
import { MASCOT_OPTIONS } from '@/src/data/curriculum';
import { getHeroCharacterSrc } from '@/src/lib/assets';
import { playSuccessChime } from '@/src/lib/audio';
import { GlassCard } from '@/src/components/UI';
import type { AvatarConfig, ChildProfile, GenderOption } from '@/src/types';

const SKIN_TONES = ['#fbdcc4', '#f1c29b', '#d9a074', '#b57b50', '#845435'];
const HAIR_COLORS = ['#2b1e16', '#5a3825', '#a16207', '#7c3aed', '#1e293b'];
const OUTFIT_COLORS = ['#7c6cf0', '#10b981', '#3b82f6', '#ec4899', '#f59e0b', '#182018'];
const BACKPACK_COLORS: Record<AvatarConfig['backpack'], string> = {
  none: 'transparent',
  mint: '#6ee7b7',
  sky: '#93c5fd',
  lavender: '#c4b5fd',
};

export function AvatarStudio({
  profile,
  muted,
  onSaveAvatar,
  onChangeGender,
}: {
  profile: ChildProfile;
  muted: boolean;
  onSaveAvatar: (cfg: AvatarConfig, mascot: string) => void;
  onChangeGender?: (gender: GenderOption) => void;
}) {
  const [cfg, setCfg] = useState<AvatarConfig>(profile.avatarConfig ?? DEFAULT_AVATAR_CONFIG);
  const [mascot, setMascot] = useState(profile.mascot || 'Bloomy');
  const [gender, setGender] = useState<GenderOption>(profile.gender ?? 'girl');
  const [savedMsg, setSavedMsg] = useState('');

  const mascotObj = MASCOT_OPTIONS.find((m) => m.id === mascot) ?? MASCOT_OPTIONS[0];
  const isBoy = gender === 'boy';

  const animProps =
    cfg.animation === 'bounce'
      ? { y: [0, -10, 0] }
      : cfg.animation === 'wave'
        ? { rotate: [-4, 4, -4] }
        : { scale: [1, 1.02, 1] };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-medium text-[var(--ink)]">3D Avatar Studio</h1>
          <p className="text-sm text-[var(--ink-3)]">
            Switch your Girl or Boy character look and customise hair, clothes, glasses, hats, backpacks &amp; pet companion.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            onSaveAvatar(cfg, mascot);
            onChangeGender?.(gender);
            playSuccessChime(muted);
            setSavedMsg('Avatar saved to your profile! ✨');
            setTimeout(() => setSavedMsg(''), 2500);
          }}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#55447c] px-5 py-2.5 text-sm font-bold text-white shadow-md"
        >
          <Save className="h-4 w-4" />
          Save Character
        </button>
      </div>

      {/* Live Welcome & Dashboard Hero Character Switch */}
      <GlassCard className="flex flex-wrap items-center justify-between gap-4 bg-[#fbfaf7]">
        <div className="flex items-center gap-3.5">
          <img
            src={getHeroCharacterSrc(gender)}
            alt={isBoy ? 'Boy hero character' : 'Girl hero character'}
            className="h-16 w-16 rounded-2xl object-cover object-top ring-2 ring-white shadow-md"
            referrerPolicy="no-referrer"
          />
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-[var(--ink-3)]">
              Welcome &amp; Dashboard Character
            </div>
            <div className="font-display text-xl font-medium text-[#182018]">
              {isBoy ? 'Boy Explorer' : 'Girl Explorer'}
            </div>
            <div className="text-xs text-[#636f65]">All subjects, games &amp; colours stay open for everyone</div>
          </div>
        </div>
        <div className="inline-flex rounded-full border border-black/10 bg-white p-1 shadow-sm">
          <button
            type="button"
            onClick={() => {
              setGender('girl');
              onChangeGender?.('girl');
            }}
            className={`rounded-full px-4 py-2 text-xs font-bold transition ${
              !isBoy ? 'bg-[#55447c] text-white' : 'text-[#525252]'
            }`}
          >
            Girl
          </button>
          <button
            type="button"
            onClick={() => {
              setGender('boy');
              onChangeGender?.('boy');
            }}
            className={`rounded-full px-4 py-2 text-xs font-bold transition ${
              isBoy ? 'bg-emerald-600 text-white' : 'text-[#525252]'
            }`}
          >
            Boy
          </button>
        </div>
      </GlassCard>

      {savedMsg && (
        <div className="rounded-2xl border border-emerald-300 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-900">
          {savedMsg}
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Live 3D-Styled Character Stage */}
        <GlassCard
          className="relative flex flex-col items-center justify-center overflow-hidden py-8 lg:col-span-5"
          style={{
            background: `radial-gradient(circle at 50% 24%, #ffffff 0%, ${profile.favoriteColor || '#a78bfa'}24 55%, #dcf8ec 100%)`,
          }}
        >
          <div className="relative flex items-end justify-center gap-3">
            <motion.div
              animate={animProps}
              transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
              className="relative"
            >
              <svg viewBox="0 0 240 296" className="h-72 w-56 drop-shadow-[0_22px_28px_rgba(32,26,56,0.18)]">
                <defs>
                  <radialGradient id="lb-face-grad" cx="42%" cy="32%" r="68%">
                    <stop offset="0%" stopColor="#ffffff" stopOpacity="0.28" />
                    <stop offset="55%" stopColor={cfg.skinTone} stopOpacity="1" />
                    <stop offset="100%" stopColor="#7a4c2d" stopOpacity="0.18" />
                  </radialGradient>
                  <linearGradient id="lb-outfit-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor={cfg.outfit === 'uniform' ? '#ffffff' : cfg.outfitColor} />
                    <stop offset="100%" stopColor={cfg.outfit === 'uniform' ? '#e2e8f0' : '#1e293b'} stopOpacity={cfg.outfit === 'uniform' ? 1 : 0.35} />
                  </linearGradient>
                  <radialGradient id="lb-hair-sheen" cx="35%" cy="22%" r="60%">
                    <stop offset="0%" stopColor="#ffffff" stopOpacity="0.26" />
                    <stop offset="100%" stopColor={cfg.hairColor} stopOpacity="0" />
                  </radialGradient>
                  <radialGradient id="lb-floor-shadow" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#1e293b" stopOpacity="0.22" />
                    <stop offset="100%" stopColor="#1e293b" stopOpacity="0" />
                  </radialGradient>
                </defs>

                {/* Soft Studio Floor Shadow */}
                <ellipse cx="120" cy="276" rx="58" ry="12" fill="url(#lb-floor-shadow)" />

                {/* Backpack behind torso */}
                {cfg.backpack !== 'none' && (
                  <g>
                    <rect
                      x="58"
                      y="142"
                      width="124"
                      height="88"
                      rx="28"
                      fill={BACKPACK_COLORS[cfg.backpack]}
                      stroke="#1e293b"
                      strokeOpacity="0.2"
                      strokeWidth="2.5"
                    />
                    <rect x="74" y="162" width="92" height="10" rx="5" fill="#ffffff" opacity="0.35" />
                  </g>
                )}

                {/* Legs & Rounded Sneakers */}
                <rect x="86" y="218" width="26" height="46" rx="13" fill="#334155" />
                <rect x="128" y="218" width="26" height="46" rx="13" fill="#334155" />
                <ellipse cx="97" cy="264" rx="22" ry="12" fill={cfg.shoesColor} />
                <ellipse cx="143" cy="264" rx="22" ry="12" fill={cfg.shoesColor} />
                <path d="M80 266 Q97 272 114 266" stroke="#ffffff" strokeWidth="3.5" fill="none" strokeLinecap="round" opacity="0.7" />
                <path d="M126 266 Q143 272 160 266" stroke="#ffffff" strokeWidth="3.5" fill="none" strokeLinecap="round" opacity="0.7" />

                {/* Rounded Arms */}
                <rect x="46" y="152" width="26" height="60" rx="13" fill={cfg.skinTone} />
                <rect x="168" y="152" width="26" height="60" rx="13" fill={cfg.skinTone} />
                <rect x="46" y="152" width="26" height="26" rx="13" fill={cfg.outfit === 'uniform' ? '#f8fafc' : cfg.outfitColor} />
                <rect x="168" y="152" width="26" height="26" rx="13" fill={cfg.outfit === 'uniform' ? '#f8fafc' : cfg.outfitColor} />

                {/* Torso / Sweater */}
                <rect
                  x="72"
                  y="142"
                  width="96"
                  height="90"
                  rx="34"
                  fill={cfg.outfit === 'uniform' ? '#ffffff' : cfg.outfitColor}
                />
                <rect
                  x="72"
                  y="142"
                  width="96"
                  height="90"
                  rx="34"
                  fill="url(#lb-outfit-grad)"
                  opacity="0.45"
                />
                {/* Soft shirt specular highlight */}
                <ellipse cx="98" cy="166" rx="16" ry="20" fill="#ffffff" opacity="0.16" />

                {/* Crisp white collar */}
                <path d="M98 142 L114 162 L120 150 L126 162 L142 142 Z" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.2" />

                {cfg.outfit === 'uniform' && (
                  <>
                    <path d="M115 154 L120 186 L125 154 Z" fill={cfg.outfitColor} />
                    <circle cx="120" cy="194" r="4" fill="#fbbf24" />
                  </>
                )}
                {cfg.outfit === 'explorer' && (
                  <>
                    <rect x="86" y="176" width="68" height="10" rx="5" fill="#fbbf24" />
                    <rect x="112" y="173" width="16" height="16" rx="4" fill="#d97706" />
                  </>
                )}
                {cfg.outfit === 'sporty' && (
                  <>
                    <line x1="88" y1="154" x2="88" y2="218" stroke="#ffffff" strokeWidth="5" opacity="0.55" strokeLinecap="round" />
                    <line x1="152" y1="154" x2="152" y2="218" stroke="#ffffff" strokeWidth="5" opacity="0.55" strokeLinecap="round" />
                  </>
                )}

                {/* Ponytail behind head */}
                {cfg.hairStyle === 'ponytail' && (
                  <ellipse cx="180" cy="96" rx="19" ry="34" fill={cfg.hairColor} />
                )}

                {/* Ears */}
                <circle cx="64" cy="96" r="14" fill={cfg.skinTone} />
                <circle cx="176" cy="96" r="14" fill={cfg.skinTone} />
                <circle cx="66" cy="96" r="7" fill="#c98463" opacity="0.28" />
                <circle cx="174" cy="96" r="7" fill="#c98463" opacity="0.28" />

                {/* Neck */}
                <rect x="106" y="128" width="28" height="20" rx="10" fill={cfg.skinTone} />

                {/* Dimensional Head */}
                <circle cx="120" cy="92" r="56" fill={cfg.skinTone} />
                <circle cx="120" cy="92" r="56" fill="url(#lb-face-grad)" />

                {/* Hair Styles with Soft Glossy Sheen */}
                {cfg.hairStyle === 'short' && (
                  <g>
                    <path d="M64 86 Q120 12 176 86 Q156 46 120 50 Q82 46 64 86Z" fill={cfg.hairColor} />
                    <path d="M74 62 Q120 26 164 62" stroke="url(#lb-hair-sheen)" strokeWidth="14" fill="none" strokeLinecap="round" />
                  </g>
                )}
                {cfg.hairStyle === 'curly' && (
                  <g fill={cfg.hairColor}>
                    <circle cx="76" cy="56" r="24" />
                    <circle cx="120" cy="40" r="28" />
                    <circle cx="164" cy="56" r="24" />
                    <circle cx="62" cy="84" r="16" />
                    <circle cx="178" cy="84" r="16" />
                    <circle cx="102" cy="36" r="12" fill="#ffffff" opacity="0.09" />
                  </g>
                )}
                {cfg.hairStyle === 'bob' && (
                  <g>
                    <path d="M54 114 Q56 22 120 26 Q184 22 186 114 L168 118 Q166 56 120 54 Q74 56 72 118Z" fill={cfg.hairColor} />
                    <path d="M76 58 Q120 30 164 58" stroke="#ffffff" strokeOpacity="0.14" strokeWidth="8" fill="none" strokeLinecap="round" />
                  </g>
                )}
                {cfg.hairStyle === 'spiky' && (
                  <path d="M62 84 L78 28 L102 52 L120 16 L138 52 L162 28 L178 84 Q146 50 120 52 Q94 50 62 84Z" fill={cfg.hairColor} />
                )}
                {cfg.hairStyle === 'ponytail' && (
                  <g>
                    <path d="M62 88 Q120 16 178 88 Q154 48 120 50 Q86 48 62 88Z" fill={cfg.hairColor} />
                    <circle cx="170" cy="70" r="7" fill="#f472b6" />
                  </g>
                )}

                {/* Soft Eyebrows */}
                <path d="M88 78 Q99 73 108 77" stroke="#3b2820" strokeWidth="3.5" fill="none" strokeLinecap="round" opacity="0.7" />
                <path d="M132 77 Q141 73 152 78" stroke="#3b2820" strokeWidth="3.5" fill="none" strokeLinecap="round" opacity="0.7" />

                {/* Glossy Expressive 3D Eyes */}
                <ellipse cx="99" cy="96" rx="9" ry="10.5" fill="#ffffff" />
                <ellipse cx="141" cy="96" rx="9" ry="10.5" fill="#ffffff" />
                <circle cx="99" cy="97" r="6.8" fill="#3a2518" />
                <circle cx="141" cy="97" r="6.8" fill="#3a2518" />
                <circle cx="99" cy="97" r="3.6" fill="#17100c" />
                <circle cx="141" cy="97" r="3.6" fill="#17100c" />
                <circle cx="101.8" cy="93.5" r="2.6" fill="#ffffff" />
                <circle cx="143.8" cy="93.5" r="2.6" fill="#ffffff" />
                <circle cx="96.5" cy="99.5" r="1.2" fill="#ffffff" opacity="0.85" />
                <circle cx="138.5" cy="99.5" r="1.2" fill="#ffffff" opacity="0.85" />

                {/* Cute Button Nose */}
                <ellipse cx="120" cy="107" rx="4.5" ry="3.2" fill="#b87352" opacity="0.35" />

                {/* Rosy Cheek Blush */}
                <ellipse cx="83" cy="112" rx="10" ry="6.5" fill="#fb7185" opacity="0.28" />
                <ellipse cx="157" cy="112" rx="10" ry="6.5" fill="#fb7185" opacity="0.28" />

                {/* Friendly Expressions */}
                {cfg.expression === 'happy' && (
                  <path d="M103 118 Q120 135 137 118" stroke="#634030" strokeWidth="4" fill="none" strokeLinecap="round" />
                )}
                {cfg.expression === 'excited' && (
                  <g>
                    <path d="M103 116 Q120 139 137 116 Z" fill="#be123c" />
                    <path d="M108 117 L132 117 L130 123 L110 123 Z" fill="#ffffff" />
                  </g>
                )}
                {cfg.expression === 'curious' && (
                  <circle cx="120" cy="122" r="6.5" fill="#634030" />
                )}
                {cfg.expression === 'calm' && (
                  <path d="M108 121 Q120 126 132 121" stroke="#634030" strokeWidth="3.5" fill="none" strokeLinecap="round" />
                )}

                {/* Glasses */}
                {cfg.glasses === 'round' && (
                  <g fill="none" stroke="#1e293b" strokeWidth="3.2">
                    <circle cx="99" cy="96" r="15" />
                    <circle cx="141" cy="96" r="15" />
                    <line x1="114" y1="96" x2="126" y2="96" />
                  </g>
                )}
                {cfg.glasses === 'star' && (
                  <g fill="none" stroke="#ec4899" strokeWidth="3.5">
                    <rect x="83" y="81" width="32" height="28" rx="9" />
                    <rect x="125" y="81" width="32" height="28" rx="9" />
                    <line x1="115" y1="95" x2="125" y2="95" />
                  </g>
                )}

                {/* Hats */}
                {cfg.hat === 'cap' && (
                  <g>
                    <path d="M68 58 Q120 18 172 58 Z" fill="#2563eb" />
                    <rect x="116" y="52" width="64" height="11" rx="5.5" fill="#1d4ed8" />
                  </g>
                )}
                {cfg.hat === 'bow' && (
                  <g transform="translate(152 44) rotate(16)">
                    <ellipse cx="-14" cy="0" rx="14" ry="9" fill="#f472b6" />
                    <ellipse cx="14" cy="0" rx="14" ry="9" fill="#f472b6" />
                    <circle cx="0" cy="0" r="6" fill="#be185d" />
                  </g>
                )}
                {cfg.hat === 'crown' && (
                  <path d="M88 46 L94 22 L110 38 L120 16 L130 38 L146 22 L152 46 Z" fill="#fbbf24" stroke="#b45309" strokeWidth="2" strokeLinejoin="round" />
                )}
              </svg>
            </motion.div>

            {/* Companion Pet */}
            <motion.div
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 1.8, repeat: Infinity }}
              className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/95 text-3xl shadow-lg ring-2 ring-white"
              title={`Companion: ${mascotObj.name}`}
            >
              {mascotObj.emoji}
            </motion.div>
          </div>

          <input
            value={cfg.avatarName}
            maxLength={32}
            onChange={(e) => setCfg({ ...cfg, avatarName: e.target.value })}
            placeholder="Name your character"
            className="mt-2 rounded-full border border-black/10 bg-white/95 px-4 py-1.5 text-center text-sm font-bold text-[#182018] shadow-sm outline-none focus:border-[#55447c]"
          />
          <div className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-[#55447c]">
            <Sparkles className="h-3.5 w-3.5" /> Ready for {profile.currentClass}!
          </div>
        </GlassCard>

        {/* Customizer Controls */}
        <GlassCard className="space-y-4 lg:col-span-7">
          <Row label="Skin Tone">
            {SKIN_TONES.map((s) => (
              <button key={s} type="button" onClick={() => setCfg({ ...cfg, skinTone: s })} style={{ backgroundColor: s }} className={`h-8 w-8 rounded-full border-2 ${cfg.skinTone === s ? 'scale-110 border-[#182018]' : 'border-white'}`} />
            ))}
          </Row>

          <Row label="Hairstyle">
            {(['short', 'curly', 'bob', 'ponytail', 'spiky'] as const).map((h) => (
              <Chip key={h} active={cfg.hairStyle === h} onClick={() => setCfg({ ...cfg, hairStyle: h })}>{h}</Chip>
            ))}
          </Row>

          <Row label="Hair Colour">
            {HAIR_COLORS.map((c) => (
              <button key={c} type="button" onClick={() => setCfg({ ...cfg, hairColor: c })} style={{ backgroundColor: c }} className={`h-7 w-7 rounded-full border-2 ${cfg.hairColor === c ? 'scale-110 border-emerald-500' : 'border-white'}`} />
            ))}
          </Row>

          <Row label="Clothes">
            {(['uniform', 'casual', 'sporty', 'explorer'] as const).map((o) => (
              <Chip key={o} active={cfg.outfit === o} onClick={() => setCfg({ ...cfg, outfit: o })}>{o}</Chip>
            ))}
          </Row>

          <Row label="Outfit Colour">
            {OUTFIT_COLORS.map((c) => (
              <button key={c} type="button" onClick={() => setCfg({ ...cfg, outfitColor: c })} style={{ backgroundColor: c }} className={`h-7 w-7 rounded-full border-2 ${cfg.outfitColor === c ? 'scale-110 border-[#182018]' : 'border-white'}`} />
            ))}
          </Row>

          <Row label="Glasses">
            {(['none', 'round', 'star'] as const).map((g) => (
              <Chip key={g} active={cfg.glasses === g} onClick={() => setCfg({ ...cfg, glasses: g })}>{g}</Chip>
            ))}
          </Row>

          <Row label="Hat / Crown">
            {(['none', 'cap', 'bow', 'crown'] as const).map((h) => (
              <Chip key={h} active={cfg.hat === h} onClick={() => setCfg({ ...cfg, hat: h })}>{h}</Chip>
            ))}
          </Row>

          <Row label="Backpack">
            {(['none', 'mint', 'sky', 'lavender'] as const).map((b) => (
              <Chip key={b} active={cfg.backpack === b} onClick={() => setCfg({ ...cfg, backpack: b })}>{b}</Chip>
            ))}
          </Row>

          <Row label="Expression & Move">
            {(['happy', 'excited', 'curious', 'calm'] as const).map((e) => (
              <Chip key={e} active={cfg.expression === e} onClick={() => setCfg({ ...cfg, expression: e })}>{e}</Chip>
            ))}
            {(['bounce', 'wave', 'idle'] as const).map((a) => (
              <Chip key={a} active={cfg.animation === a} onClick={() => setCfg({ ...cfg, animation: a })}>{a}</Chip>
            ))}
          </Row>

          <Row label="Pet Companion">
            {MASCOT_OPTIONS.map((m) => (
              <Chip key={m.id} active={mascot === m.id} onClick={() => setMascot(m.id)}>{m.emoji} {m.name.split(' ')[0]}</Chip>
            ))}
          </Row>
        </GlassCard>
      </div>
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--ink-3)]">{label}</div>
      <div className="flex flex-wrap items-center gap-2">{children}</div>
    </div>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full px-3 py-1 text-xs font-bold capitalize transition ${
        active
          ? 'bg-[#55447c] text-white shadow-sm'
          : 'border border-[var(--line)] bg-white/80 text-[#182018] hover:bg-white'
      }`}
    >
      {children}
    </button>
  );
}
