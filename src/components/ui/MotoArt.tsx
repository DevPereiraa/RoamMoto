import { useId, type ReactNode } from 'react'
import type { Category } from '../../types'

/** Head-on motorcycle illustration. The left half is drawn once and mirrored, paint is a flat color plus shared shading. */
export function MotoArt({ category, paint, electric, className, title }: { category: Category; paint: string; electric?: boolean; className?: string; title?: string }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '')
  const u = (n: string) => `url(#${id}${n})`
  const Both = ({ children }: { children: ReactNode }) => <><g>{children}</g><g transform="translate(480) scale(-1 1)">{children}</g></>
  const Painted = ({ d }: { d: string }) => <><path d={d} fill={paint} /><path d={d} fill={u('side')} /><path d={d} fill={u('fall')} /></>
  const scooter = category === 'scooter', adv = category === 'adventure', tour = category === 'touring', urban = category === 'urban'
  const lamp = electric ? '#d8f4ff' : '#fff6dc'
  const tyreTop = scooter ? 318 : adv ? 262 : 252, tyreW = scooter ? 50 : adv ? 46 : 58, forkX = scooter ? 200 : adv ? 188 : 184
  const x0 = 240 - tyreW / 2

  return (
    <svg viewBox="0 0 480 460" className={className} role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      <defs>
        <linearGradient id={`${id}side`}><stop offset="0" stopColor="#000" stopOpacity=".5" /><stop offset=".2" stopColor="#fff" stopOpacity=".2" /><stop offset=".36" stopColor="#fff" stopOpacity=".04" /><stop offset=".7" stopColor="#000" stopOpacity=".06" /><stop offset="1" stopColor="#000" stopOpacity=".55" /></linearGradient>
        <linearGradient id={`${id}fall`} x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".32" /><stop offset=".3" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".42" /></linearGradient>
        <linearGradient id={`${id}tube`}><stop offset="0" stopColor="#4d4f52" /><stop offset=".3" stopColor="#f2f3f3" /><stop offset=".55" stopColor="#9a9da0" /><stop offset="1" stopColor="#3a3c3f" /></linearGradient>
        <linearGradient id={`${id}gold`}><stop offset="0" stopColor="#5e4316" /><stop offset=".32" stopColor="#f0ce82" /><stop offset=".6" stopColor="#b88935" /><stop offset="1" stopColor="#4a340f" /></linearGradient>
        <linearGradient id={`${id}rubber`}><stop offset="0" stopColor="#0c0d0e" /><stop offset=".35" stopColor="#4a4c4f" /><stop offset=".62" stopColor="#2b2d2f" /><stop offset="1" stopColor="#08090a" /></linearGradient>
        <linearGradient id={`${id}black`} x2="0" y2="1"><stop offset="0" stopColor="#5a5d61" /><stop offset=".35" stopColor="#2a2c2f" /><stop offset="1" stopColor="#0f1011" /></linearGradient>
        <linearGradient id={`${id}grip`} x2="0" y2="1"><stop offset="0" stopColor="#707377" /><stop offset=".4" stopColor="#2a2c2e" /><stop offset="1" stopColor="#0b0c0d" /></linearGradient>
        <linearGradient id={`${id}screen`} x2="0" y2="1"><stop offset="0" stopColor="#dfe9ee" stopOpacity=".75" /><stop offset="1" stopColor="#5d6f79" stopOpacity=".6" /></linearGradient>
        <linearGradient id={`${id}mirror`} x2="1" y2="1"><stop offset="0" stopColor="#eef2f3" /><stop offset=".5" stopColor="#8d989d" /><stop offset="1" stopColor="#495257" /></linearGradient>
        <radialGradient id={`${id}lamp`}><stop offset="0" stopColor="#fff" /><stop offset=".45" stopColor={lamp} /><stop offset=".8" stopColor="#aab2b5" /><stop offset="1" stopColor="#4d5356" /></radialGradient>
        <pattern id={`${id}tread`} width={tyreW} height="17" patternUnits="userSpaceOnUse" x={x0}><path d={adv ? `M4 2h13v9H4zM${tyreW - 17} 2h13v9h-13zM18 10h${tyreW - 36}v6H18z` : `M2 13L${tyreW * 0.38} 3M${tyreW - 2} 13L${tyreW * 0.62} 3`} stroke="#08090a" strokeWidth={adv ? 0 : 2.6} fill={adv ? '#08090a' : 'none'} opacity=".9" /></pattern>
        <pattern id={`${id}fins`} width="8" height="6" patternUnits="userSpaceOnUse"><path d="M0 1.500H8" stroke="#6b6e72" strokeWidth="1.300" /></pattern>
      </defs>

      {/* luggage sits behind everything */}
      {tour && <Both><path d="M128 214h40v132h-28c-20 0-32-12-34-32l-4-68c-1-20 8-32 26-32Z" fill={paint} /><path d="M128 214h40v132h-28c-20 0-32-12-34-32l-4-68c-1-20 8-32 26-32Z" fill={u('fall')} /><path d="M104 280h64" stroke="#0008" strokeWidth="4" /><path d="M112 262h20v10h-20z" fill="#c9372c" /></Both>}
      {adv && <Both><path d="M112 226h52v104h-52z" fill="#8f959a" /><path d="M112 226h52v104h-52z" fill={u('fall')} /><path d="M112 246h52M112 312h52" stroke="#3b3e41" strokeWidth="4" /></Both>}

      {/* engine and frame */}
      {!scooter && <>
        <path d="M182 200h116l24 82-20 78h-124l-20-78Z" fill={u('black')} />
        <path d="M190 206h100v66h-100z" fill="#17191a" /><path d="M190 206h100v66h-100z" fill={u('fins')} />
        {electric ? <><rect x="170" y="284" width="140" height="60" rx="12" fill="#3b3f43" /><path d="M170 300h140M170 314h140M170 328h140" stroke="#191b1d" strokeWidth="3" /></> : <Both><path d="M196 276c-22 14-26 42-20 92" fill="none" stroke={u('tube')} strokeWidth="13" strokeLinecap="round" /><path d="M158 292h26v32h-26c-8 0-12-6-12-16s4-16 12-16Z" fill="#54585c" /><path d="M150 308h30" stroke="#232527" strokeWidth="3" /></Both>}
        <Both><path d="M160 366h-52v-9h52z" fill="#303336" /><rect x="96" y="353" width="22" height="14" rx="4" fill="#17191a" /></Both>
      </>}
      {adv && <Both><path d="M186 206c-34 6-50 30-50 62s18 52 44 62" fill="none" stroke="#202224" strokeWidth="10" /><path d="M184 205c-34 6-50 30-50 62" fill="none" stroke="#7b8084" strokeWidth="2.500" /></Both>}

      {/* tank and shrouds */}
      {!scooter && <Painted d={tour ? 'M170 152c6-42 30-60 70-60s64 18 70 60l18 60c-4 26-20 38-42 42h-92c-22-4-38-16-42-42Z' : adv ? 'M182 148c4-34 24-50 58-50s54 16 58 50l26 44c0 26-14 40-36 46l-14-22h-68l-14 22c-22-6-36-20-36-46Z' : 'M186 148c4-34 22-48 54-48s50 14 54 48l22 46c-4 24-18 34-36 38l-10-14h-60l-10 14c-18-4-32-14-36-38Z'} />}

      {/* front wheel */}
      <rect x={x0} y={tyreTop} width={tyreW} height="230" rx={tyreW / 2} fill={u('rubber')} />
      <rect x={x0} y={tyreTop} width={tyreW} height="230" rx={tyreW / 2} fill={u('tread')} />
      <path d={`M${240 - 5} ${tyreTop + 20}v210`} stroke="#ffffff22" strokeWidth="5" />
      <Both>
        <ellipse cx={x0 - 7} cy="396" rx="4.500" ry={scooter ? 36 : 54} fill={u('tube')} />
        <path d={`M${x0 - 17} 366h13v44h-13c-5 0-8-4-8-10v-24c0-6 3-10 8-10Z`} fill={urban ? '#b88935' : '#3d4144'} />
      </Both>

      {/* fork */}
      <Both>
        <rect x={forkX - 8} y="126" width="16" height="190" fill={u(urban ? 'gold' : 'tube')} />
        <rect x={forkX - 11} y={adv ? 226 : 286} width="22" height="180" rx="8" fill={u('rubber')} />
        <path d={`M${forkX - 6} ${adv ? 236 : 296}v150`} stroke="#ffffff2e" strokeWidth="3" />
      </Both>

      {/* fender */}
      {adv
        ? <><Painted d="M214 214h52l10 66c-10 12-24 16-36 16s-26-4-36-16Z" /><path d="M240 218v72" stroke="#0004" strokeWidth="2" /></>
        : !scooter && <><Painted d="M202 318c-2-52 12-82 38-82s40 30 38 82l-8 26c-6-8-14-12-30-12s-24 4-30 12Z" /><path d="M240 238v92" stroke="#0003" strokeWidth="2" /></>}

      {/* bars */}
      <path d={scooter ? 'M96 122c50-16 90-18 144-18s94 2 144 18' : adv ? 'M70 104c40 0 70 2 100 10h140c30-8 60-10 100-10' : 'M84 116c40-8 66-14 92-6 20 6 108 6 128 0 26-8 52-2 92 6'} fill="none" stroke="#17191a" strokeWidth="13" strokeLinecap="round" />
      <path d={scooter ? 'M96 119c50-16 90-18 144-18s94 2 144 18' : adv ? 'M70 101c40 0 70 2 100 10h140c30-8 60-10 100-10' : 'M84 113c40-8 66-14 92-6 20 6 108 6 128 0 26-8 52-2 92 6'} fill="none" stroke="#8b8f93" strokeWidth="2.500" strokeLinecap="round" />
      {!scooter && <><rect x="168" y="122" width="144" height="17" rx="8" fill={u('black')} /><rect x="172" y="196" width="136" height="13" rx="6" fill={u('black')} /></>}
      <Both>
        <g transform={adv ? 'translate(0 -13)' : scooter ? 'translate(4 4)' : undefined}>
          <path d="M98 128C80 146 60 150 38 151" fill="none" stroke="#a9adb0" strokeWidth="6" strokeLinecap="round" />
          <rect x="26" y="108" width="74" height="21" rx="9" fill={u('grip')} transform="rotate(-7 63 118)" />
          <path d="M42 115v16M54 113v17M66 112v17M78 110v17" stroke="#0008" strokeWidth="2.500" />
          <rect x="16" y="112" width="13" height="24" rx="5" fill="#6d7174" />
          <rect x="98" y="99" width="26" height="29" rx="7" fill={u('black')} /><rect x="104" y="91" width="19" height="13" rx="4" fill="#3d4144" />
          <path d="M112 128c10 34 40 34 62 60" fill="none" stroke="#0d0e0f" strokeWidth="4" />
          <path d="M116 94C112 76 100 60 88 48" fill="none" stroke="#1b1d1f" strokeWidth="6" strokeLinecap="round" />
          <g transform="rotate(-9 74 36)"><rect x="42" y="18" width="66" height="36" rx={urban || scooter ? 18 : 11} fill="#1a1c1e" /><rect x="47" y="22" width="56" height="27" rx={urban || scooter ? 13.5 : 8} fill={u('mirror')} /></g>
        </g>
        {adv && <><path d="M22 96c8-20 52-24 82-10l-6 42c-26 10-60 8-74-4-5-8-5-18-2-28Z" fill="#1f2123" /><path d="M30 96c12-12 42-14 66-4" fill="none" stroke={paint} strokeWidth="6" strokeLinecap="round" /></>}
        {!scooter && <><rect x="136" y="158" width="34" height="14" rx="7" fill="#1a1c1e" /><rect x="138" y="160" width="21" height="10" rx="5" fill="#ff9d1f" /></>}
      </Both>

      {/* faces */}
      {urban && <>
        <rect x="204" y="84" width="72" height="34" rx="12" fill="#141617" /><rect x="211" y="90" width="58" height="19" rx="6" fill="#27343a" /><path d="M216 103h22M216 97h34" stroke="#8fd7e6" strokeWidth="2.500" />
        <circle cx="240" cy="166" r="45" fill="#141617" /><circle cx="240" cy="166" r="45" fill="none" stroke="#8b8f93" strokeWidth="2.500" />
        <circle cx="240" cy="166" r="37" fill={u('lamp')} />
        <path d="M206 160h68" stroke="#53585b" strokeWidth="3" /><circle cx="240" cy="166" r="29" fill="none" stroke="#fff" strokeWidth="4.500" />
        <path d="M216 146c8-11 22-15 36-11" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
      </>}
      {adv && <>
        <path d="M196 122C198 70 208 30 240 28s42 42 44 94Z" fill={u('screen')} stroke="#ffffff70" strokeWidth="2" /><path d="M210 108c2-34 8-58 20-68" fill="none" stroke="#fff" strokeOpacity=".6" strokeWidth="5" strokeLinecap="round" />
        <path d="M184 128c18-14 94-14 112 0l12 38c-14 26-34 36-68 36s-54-10-68-36Z" fill="#17191b" />
        <Both><path d="M184 140c18-8 36-8 50-4v34c-20 4-42-2-52-14Z" fill={u('lamp')} /><path d="M188 143c14-5 28-6 42-4" stroke="#fff" strokeWidth="4" fill="none" /></Both>
        <Painted d="M206 184h68l-14 46c-6 10-12 14-20 14s-14-4-20-14Z" />
        <Both><circle cx="146" cy="222" r="15" fill="#17191a" /><circle cx="146" cy="222" r="10.500" fill={u('lamp')} /></Both>
      </>}
      {tour && <>
        <path d="M166 128C168 62 190 18 240 16s72 46 74 112Z" fill={u('screen')} stroke="#ffffff70" strokeWidth="2" /><path d="M186 108c4-38 14-62 32-74" fill="none" stroke="#fff" strokeOpacity=".6" strokeWidth="6" strokeLinecap="round" />
        <Painted d="M150 130c30-20 150-20 180 0l16 54c-10 40-34 58-60 66l-46 14-46-14c-26-8-50-26-60-66Z" />
        <Both><path d="M158 164c22-8 48-6 70 8l-6 26c-26 4-50-6-64-22Z" fill="#111314" /><path d="M164 168c20-5 40-3 58 8l-4 16c-22 2-42-6-54-18Z" fill={u('lamp')} /><path d="M154 156c24-9 52-7 78 8" stroke="#fff" strokeWidth="4.500" fill="none" strokeLinecap="round" /></Both>
        <path d="M216 216h48l-8 30h-32Z" fill="#131516" /><path d="M221 224h38M223 232h34" stroke="#55595d" strokeWidth="2.500" />
      </>}
      {scooter && <>
        <path d="M150 330h180l12 52c-20 14-184 14-204 0Z" fill="#1b1d1f" />
        <Painted d="M162 176c20-16 136-16 156 0l14 78c4 52-14 92-42 112-8-32-22-48-50-48s-42 16-50 48c-28-20-46-60-42-112Z" />
        <path d="M208 192h64l-12 78c-4 18-36 18-40 0Z" fill="#0002" /><path d="M208 192l12 78c4 18 36 18 40 0l12-78" fill="none" stroke="#ffffff45" strokeWidth="2.500" />
        <Both><path d="M168 200c12 2 24 8 32 18l-6 18c-14-2-24-10-28-20Z" fill="#ff9d1f" /><path d="M168 200c12 2 24 8 32 18" fill="none" stroke="#fff" strokeWidth="4" /></Both>
        <Painted d="M206 356c0-30 12-48 34-48s34 18 34 48l-4 40c-8-10-18-14-30-14s-22 4-30 14Z" />
        <Painted d="M180 106c20-24 100-24 120 0l10 38c-8 24-34 38-70 38s-62-14-70-38Z" />
        <path d="M204 122c16-8 56-8 72 0l4 20c-6 14-20 22-40 22s-34-8-40-22Z" fill="#131516" /><path d="M210 126c16-6 44-6 60 0l3 14c-6 10-16 16-33 16s-27-6-33-16Z" fill={u('lamp')} />
        {electric && <path d="M222 214h36M226 224h28" stroke="#c9f1ff" strokeWidth="4" strokeLinecap="round" />}
      </>}
    </svg>
  )
}
