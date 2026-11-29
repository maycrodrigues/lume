import { cn } from '../../lib/cn'
import { useId } from 'react'

/*
 * Logo oficial da LUME, redesenhado em SVG a partir da arte da marca: o anel aberto com as duas
 * folhas acolhendo a pérola, "LUME" em traço fino e a assinatura na mesma largura do nome.
 * Uma só versão de cor (lilás perolado), sobre fundo claro ou escuro.
 */

const LILAS = '#A794B3'

/** Gradientes do símbolo: braços em lilás perolado (claro no alto, mais fechado embaixo) e a pérola com brilho. */
function MarkDefs({ id }: { id: string }) {
  return (
    <defs>
      <linearGradient id={`arm-${id}`} x1="0" y1="0" x2="0.35" y2="1">
        <stop offset="0" stopColor="#F2E6EF" />
        <stop offset="0.45" stopColor="#CDB6D2" />
        <stop offset="1" stopColor="#8F739D" />
      </linearGradient>
      <linearGradient id={`leaf-${id}`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#E6D3E3" />
        <stop offset="1" stopColor="#9B7FA8" />
      </linearGradient>
      <radialGradient id={`pearl-${id}`} cx="0.36" cy="0.3" r="0.75">
        <stop offset="0" stopColor="#FFFFFF" />
        <stop offset="0.4" stopColor="#E9DAE7" />
        <stop offset="1" stopColor="#9C82A8" />
      </radialGradient>
    </defs>
  )
}

/** Símbolo num quadro 100×100: anel aberto em dois crescentes, folhas internas e a pérola. */
function MarkShapes({ id }: { id: string }) {
  const side = (
    <>
      <path d="M31 16 C14 22 4.5 38 7.5 53 C10.5 69 28 81 47 84.5 C32 77 17.5 67 14.5 52 C12.5 38 19 25 31 16 Z" fill={`url(#arm-${id})`} />
      <path d="M18 40 C18 55 27 64 36 70.5 C41 74 45.5 78 47 84 C46 78 43 72 38 67 C30 60 20 54 18 40 Z" fill={`url(#leaf-${id})`} />
    </>
  )
  return (
    <>
      {side}
      <g transform="translate(100 0) scale(-1 1)">{side}</g>
      <circle cx="50" cy="53.5" r="8.6" fill={`url(#pearl-${id})`} />
    </>
  )
}

/** "LUME" e a assinatura, num quadro 1475×375 (o nome tem 228 de altura; a assinatura ocupa a mesma largura). */
function TypeShapes({ id }: { id: string }) {
  return (
    <g fill="none" stroke={LILAS} strokeWidth="13" strokeLinejoin="miter" strokeMiterlimit="10">
      <path d="M6.5 0 V221.5 H228" />
      <path d="M356 0 V130 C356 190 410 221.5 483.5 221.5 C557 221.5 611 190 611 130 V0" />
      {/* As pontas do M passam do quadro do nome e são cortadas retas pelo clipe. */}
      <path d="M731.6 240 L797 -2 L910 198 L1023 -2 L1088.4 240" clipPath={`url(#type-${id})`} />
      <path d="M1462 6.5 H1229 V221.5 H1462 M1229 111 H1405" />
      <text x="0" y="368" textLength="1475" lengthAdjust="spacing" fill={LILAS} stroke="none" fontFamily="Montserrat, ui-sans-serif, system-ui, sans-serif" fontSize="76" fontWeight="400">
        ESTÉTICA &amp; CUIDADO INTEGRADO
      </text>
    </g>
  )
}

const TypeClip = ({ id }: { id: string }) => (
  <clipPath id={`type-${id}`}>
    <rect x="0" y="0" width="1475" height="228" />
  </clipPath>
)

/** Só o símbolo (favicon, carimbos, telas de bloqueio e erro). */
export function LumeIcon({ className, label = 'LUME' }: { className?: string; label?: string }) {
  const id = useId().replace(/:/g, '')
  return (
    <svg viewBox="0 0 100 100" className={className} {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}>
      <MarkDefs id={id} />
      <MarkShapes id={id} />
    </svg>
  )
}

/** Logo completo empilhado, como na arte oficial: símbolo, "LUME" e a assinatura. */
export function LumeLogo({ className }: { className?: string }) {
  const id = useId().replace(/:/g, '')
  return (
    <svg viewBox="0 -415 1475 790" className={className} role="img" aria-label="LUME · Estética & Cuidado Integrado">
      <MarkDefs id={id} />
      <TypeClip id={id} />
      {/* Símbolo centrado sobre o nome, na proporção da arte oficial. */}
      <g transform="translate(475 -484.5) scale(5)">
        <MarkShapes id={id} />
      </g>
      <TypeShapes id={id} />
    </svg>
  )
}

/** Versão horizontal para barras e cabeçalhos: símbolo ao lado do nome e da assinatura. */
const WORDMARK_SIZES = {
  sm: { icon: 'size-9', type: 'h-7' },
  md: { icon: 'size-11', type: 'h-8' },
  lg: { icon: 'size-14', type: 'h-10' },
}

export function LumeWordmark({ size = 'md', className }: { size?: keyof typeof WORDMARK_SIZES; className?: string }) {
  const id = useId().replace(/:/g, '')
  return (
    <div className={cn('flex items-center gap-2.5', className)} role="img" aria-label="LUME · Estética & Cuidado Integrado">
      <LumeIcon className={WORDMARK_SIZES[size].icon} label="" />
      <svg viewBox="0 0 1475 375" className={WORDMARK_SIZES[size].type} aria-hidden>
        <TypeClip id={id} />
        <TypeShapes id={id} />
      </svg>
    </div>
  )
}
