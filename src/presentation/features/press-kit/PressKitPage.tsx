import { ArrowRight, AtSign, CalendarHeart, Gift, Headphones, MessageCircle, Phone, UserRound, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { useSearchParams } from 'react-router'
import { isPressKitVoucherActive, PRESS_KIT_VOUCHER_LAST_DAY } from '@/domain'
import { LumeLogo } from '../../components/brand/Logo'
import { cn } from '../../lib/cn'
import { Photo, unsplash } from '../landing/photos'
import { useSiteInfo, whatsappLink, type SiteInfo } from '../landing/site'

/**
 * Página do QR Code do Press Kit da inauguração (todos os kits apontam para cá).
 * Até 05/01/2027 oferece o voucher; a partir de 06/01 mostra só o contato, sem o voucher.
 */

const RITUAL: Array<{ title: string; text: string }> = [
  { title: 'Comece pelo sabonete', text: 'Inicie seu ritual com um banho relaxante. Utilize o sabonete para limpar a pele delicadamente, sentindo a água levar embora o ritmo acelerado do dia.' },
  {
    title: 'Acenda sua vela aromática',
    text: 'Escolha um cantinho aconchegante e acenda a vela em uma superfície estável e resistente ao calor. Diminua as luzes, respire profundamente e aproveite a atmosfera acolhedora. Nunca deixe a vela acesa sem supervisão.',
  },
  {
    title: 'Desfrute do escalda-pés',
    text: 'Prepare uma bacia com água morna e confortável ao toque. Mergulhe os pés por aproximadamente 10 a 15 minutos e permita-se relaxar. Seque bem os pés ao terminar. Evite água quente e não faça o escalda-pés se houver feridas ou alterações de sensibilidade.',
  },
  { title: 'Finalize com seu chá de camomila', text: 'Prepare seu chá, acomode-se, segure sua xícara com calma e aproveite esse instante. Respire, desacelere e lembre-se: você também merece estar na sua lista de prioridades.' },
]

const PHOTO = unsplash('photo-1570174006382-148305ce4972', { width: 1280, height: 720, focus: [0.5, 0.6] }, 'Mãos de uma profissional fazendo massagem relaxante nas costas de uma paciente', {
  name: 'Rosa Rafael',
  page: 'https://unsplash.com/photos/cJwl8182Mjs',
})

const VOUCHER_MESSAGE = 'Olá! Recebi o Press Kit da LUME e quero agendar meu momento com o voucher especial.'
const CONTACT_MESSAGE = 'Olá! Recebi o Press Kit da LUME e gostaria de agendar um horário.'

/** Página interna com o player da playlist de relaxamento, para acompanhar o ritual (respeita a base do build, ex.: /lume/). */
const PLAYLIST_URL = `${import.meta.env.BASE_URL}playlist`

/**
 * Telefone e WhatsApp do Press Kit. Ficam fixos aqui (e não no site.json publicado pelo painel)
 * porque o QR Code já vai impresso: o número não pode mudar nem depender de uma publicação.
 */
const PRESS_KIT_CONTACT = { phone: '(27) 99987-2187', whatsapp: '5527999872187' }

/** Dados do site com o contato do Press Kit (o Instagram continua vindo do site.json, se publicado). */
type Contact = SiteInfo & typeof PRESS_KIT_CONTACT

const telHref = (contact: Contact) => `tel:+${contact.whatsapp}`

const lastDay = new Date(`${PRESS_KIT_VOUCHER_LAST_DAY}T12:00:00-03:00`).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'America/Sao_Paulo' })

/** Pontos de um céu estrelado em CSS (sem imagem), repetidos em mosaicos de tamanhos diferentes. */
const stars = (dots: Array<[size: number, x: number, y: number, alpha: number]>, tiles: number[]) => ({
  backgroundImage: dots.map(([size, x, y, alpha]) => `radial-gradient(${size}px ${size}px at ${x}% ${y}%, rgb(244 236 242 / ${alpha}), transparent)`).join(','),
  backgroundSize: tiles.map((t) => `${t}px ${t}px`).join(','),
})

/** Camada do fundo: estrelas pequenas e densas, que andam devagar com a rolagem. */
const FAR_STARS = stars(
  [
    [1.5, 12, 18, 0.9],
    [1, 68, 42, 0.7],
    [1.5, 34, 76, 0.8],
    [1, 88, 82, 0.7],
    [1, 52, 8, 0.6],
    [1, 6, 52, 0.6],
  ],
  [140, 190, 230, 170, 120, 260],
)

/** Camada da frente: menos estrelas, maiores, que andam mais rápido (dá a profundidade). */
const NEAR_STARS = stars(
  [
    [2.5, 22, 58, 0.85],
    [2, 76, 24, 0.9],
    [2.5, 48, 88, 0.7],
  ],
  [360, 420, 520],
)

/** Estrelas que cintilam, cada uma no seu ritmo: [x %, y %, tamanho px, atraso s]. */
const TWINKLES: Array<[number, number, number, number]> = [
  [8, 12, 3, 0],
  [27, 34, 2, 1.8],
  [44, 9, 2.5, 3.1],
  [63, 27, 3, 0.9],
  [81, 15, 2, 2.4],
  [92, 46, 2.5, 4.2],
  [16, 63, 2, 3.6],
  [37, 81, 3, 1.2],
  [58, 58, 2, 2.9],
  [74, 88, 2.5, 0.4],
  [88, 70, 2, 4.8],
  [5, 92, 2.5, 2.1],
]

/**
 * Data usada para decidir se o voucher vale. `?data=AAAA-MM-DD` serve para a clínica conferir
 * como a página fica depois do prazo; só avança no tempo, então não reativa um voucher vencido.
 */
function useToday() {
  const [params] = useSearchParams()
  const now = new Date()
  const preview = /^\d{4}-\d{2}-\d{2}$/.test(params.get('data') ?? '') ? new Date(`${params.get('data')}T12:00:00-03:00`) : undefined
  return preview && preview > now ? preview : now
}

export function PressKitPage() {
  const site: Contact = { ...useSiteInfo(), ...PRESS_KIT_CONTACT }
  const voucherActive = isPressKitVoucherActive(useToday())

  return (
    <div className="min-h-dvh bg-noite text-lilas">
      <title>Press Kit · LUME Estética &amp; Cuidado Integrado</title>
      <meta name="robots" content="noindex" />
      <main>
        <Welcome />
        <Ritual />
        <Invitation />
        {voucherActive ? <Voucher site={site} /> : <ContactOnly site={site} />}
      </main>
      <Footer />
    </div>
  )
}

function Welcome() {
  return (
    <header className="relative overflow-hidden">
      {/* Aurora: brilhos lilás e pérola que flutuam devagar atrás do logo. */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="presskit-aurora absolute -top-40 left-[8%] size-[460px] rounded-full bg-lilas/15 blur-3xl" />
        <div className="presskit-aurora presskit-aurora-alt absolute top-10 right-[4%] size-[380px] rounded-full bg-perola/10 blur-3xl" />
        <div className="presskit-aurora presskit-aurora-slow absolute -bottom-24 left-1/3 size-[320px] rounded-full bg-accent/20 blur-3xl" />
      </div>
      <div className="presskit-rise relative mx-auto flex max-w-2xl flex-col items-center px-4 pt-16 pb-20 text-center sm:px-6 sm:pt-24">
        <h1>
          <LumeLogo className="w-64 sm:w-80" />
        </h1>
        <p className="mt-12 text-xl font-light text-perola sm:text-2xl">Um convite para pausar, respirar e cuidar de você.</p>
        <p className="mt-6 max-w-lg text-[15px] leading-relaxed text-cinza sm:text-base">
          Preparamos uma experiência especial para lembrar você de algo importante: seu bem-estar também merece atenção.
        </p>
      </div>

      <div className="relative border-t border-white/[0.08]">
        <Swirl className="pointer-events-none absolute top-0 left-0 h-48 w-40 sm:h-64 sm:w-56" />
        <Swirl className="pointer-events-none absolute right-0 bottom-0 h-48 w-40 rotate-180 sm:h-64 sm:w-56" />
        <div className="relative mx-auto max-w-2xl space-y-4 px-4 py-20 text-center text-lg leading-relaxed font-medium text-lilas sm:px-6 sm:py-28 sm:text-xl">
          <p>
            Com muito carinho, você está recebendo este <span className="text-perola">Press Kit LUME</span>: uma pequena seleção de experiências para convidar você a desacelerar, deixar a
            rotina um pouquinho de lado e dedicar alguns minutos ao seu bem-estar.
          </p>
          <p>Cada detalhe foi escolhido para transformar momentos simples em um ritual especial. Afinal, cuidar de si não precisa ser complicado. Às vezes, tudo começa com uma pausa.</p>
        </div>
      </div>
    </header>
  )
}

/** Linhas finas e orgânicas, como os traços do Press Kit impresso. */
function Swirl({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 240" fill="none" aria-hidden className={className}>
      <path d="M150 0 C160 60 110 110 60 140 C30 158 10 168 -10 172" pathLength={1} stroke="currentColor" strokeWidth="1" className="presskit-draw text-lilas/60" />
      <path d="M140 0 C152 70 100 120 50 150 C25 165 8 178 -10 190" pathLength={1} stroke="currentColor" strokeWidth="0.75" className="presskit-draw presskit-draw-late text-lilas/35" />
    </svg>
  )
}

function Ritual() {
  return (
    <section aria-labelledby="ritual" className="presskit-sky relative isolate overflow-hidden border-t border-white/[0.08] bg-noite-800 py-20 sm:py-28">
      <Sky />
      <div className="relative mx-auto max-w-5xl px-4 sm:px-6">
        <h2 id="ritual" className="text-center text-3xl font-light tracking-[0.08em] text-lilas uppercase sm:text-5xl">
          Seu ritual de autocuidado
        </h2>
        <ol className="mt-14 grid gap-5 sm:grid-cols-2 sm:gap-6">
          {RITUAL.map((step, i) => {
            // Como no impresso: o 1º e o 4º passo em cartão claro, o 2º e o 3º direto sobre o céu.
            const filled = i === 0 || i === 3
            return (
              <li
                key={step.title}
                className={cn(
                  'rounded-3xl p-7 text-center sm:p-8',
                  filled ? 'bg-perola-soft text-noite shadow-pop' : 'border border-white/10 bg-noite/40 text-lilas backdrop-blur-[2px]',
                )}
              >
                <span className={cn('num mx-auto flex size-10 items-center justify-center rounded-full text-sm font-medium', filled ? 'bg-noite text-perola' : 'bg-lilas/15 text-perola')}>
                  {i + 1}
                </span>
                <h3 className={cn('mt-4 text-lg font-semibold', filled ? 'text-noite' : 'text-perola')}>{step.title}</h3>
                <p className={cn('mt-2 text-[15px] leading-relaxed', filled ? 'text-ink-soft' : 'text-cinza')}>{step.text}</p>
              </li>
            )
          })}
        </ol>
        <Playlist />
      </div>
    </section>
  )
}

/** Convite para ouvir a playlist durante o ritual, sobre o céu estrelado. */
function Playlist() {
  return (
    <div className="mx-auto mt-10 flex max-w-3xl flex-col items-center gap-6 rounded-3xl border border-white/10 bg-white/[0.06] p-7 text-center backdrop-blur-sm sm:mt-14 sm:flex-row sm:p-8 sm:text-left">
      <span className="flex size-16 shrink-0 items-center justify-center rounded-full bg-[radial-gradient(circle_at_35%_30%,#ffffff,#ead9e6_45%,#a794b3)] text-noite shadow-pop">
        <Headphones className="size-7" strokeWidth={1.5} aria-hidden />
      </span>
      <div className="flex-1">
        <p className="text-[11px] font-medium tracking-[0.22em] text-lilas uppercase">Trilha do seu ritual</p>
        <h3 className="mt-2 text-xl font-semibold text-perola">Uma playlist especial para relaxar</h3>
        <p className="mt-2 text-[15px] leading-relaxed text-cinza">Preparamos uma seleção de músicas para acompanhar o seu momento. Dê o play, diminua as luzes e deixe o som conduzir a sua pausa.</p>
      </div>
      <CtaLink href={PLAYLIST_URL} tone="light" icon={Headphones} className="sm:shrink-0">
        Ouvir a playlist
      </CtaLink>
    </div>
  )
}

/** Céu do ritual: duas camadas de estrelas em velocidades diferentes, estrelas cintilando e uma estrela cadente de vez em quando. */
function Sky() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgb(167_148_179/0.2),transparent_60%)]" />
      <div className="presskit-stars-far absolute inset-x-0 -inset-y-[15%]" style={FAR_STARS} />
      <div className="presskit-stars-near absolute inset-x-0 -inset-y-[25%]" style={NEAR_STARS} />
      {TWINKLES.map(([x, y, size, delay]) => (
        <span
          key={`${x}-${y}`}
          className="presskit-twinkle absolute rounded-full bg-white shadow-[0_0_6px_1px_rgb(234_217_230/0.7)]"
          style={{ left: `${x}%`, top: `${y}%`, width: size, height: size, animationDelay: `${delay}s` }}
        />
      ))}
      <span className="presskit-shooting-star absolute top-[12%] left-[70%] h-px w-28 bg-linear-to-r from-white to-transparent" />
    </div>
  )
}

function Invitation() {
  return (
    <section aria-labelledby="convite" className="presskit-invite relative isolate overflow-hidden">
      {/* A foto é mais alta que a seção e anda mais devagar que a rolagem (parallax). */}
      <Photo photo={PHOTO} className="presskit-parallax absolute inset-x-0 -top-[15%] -z-10 h-[130%] w-full object-cover" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-linear-to-b from-noite/80 via-noite/55 to-noite/85" />
      <div className="mx-auto max-w-3xl px-4 py-28 text-center sm:px-6 sm:py-40">
        <h2 id="convite" className="text-4xl leading-tight font-semibold text-perola sm:text-6xl">
          Seu momento de cuidado
          <br />
          não termina aqui!
        </h2>
        <p className="mx-auto mt-8 max-w-xl text-base leading-relaxed text-perola sm:text-lg">
          O Press Kit foi apenas o começo. Queremos receber você pessoalmente na LUME para viver uma experiência de cuidado e bem-estar.
        </p>
      </div>
    </section>
  )
}

function Voucher({ site }: { site: Contact }) {
  return (
    <section aria-labelledby="voucher" className="bg-lilas py-16 text-noite sm:py-24">
      <div className="mx-auto max-w-2xl px-4 text-center sm:px-6">
        <div className="presskit-pop relative overflow-hidden rounded-[2rem] bg-perola-soft px-6 py-10 shadow-pop sm:px-10 sm:py-12">
          <div aria-hidden className="presskit-float absolute -top-16 -right-16 size-44 rounded-full bg-[radial-gradient(circle_at_35%_30%,#ffffff,#ead9e6_45%,#a794b3)] opacity-60" />
          {/* Reflexo perolado que atravessa o cartão de tempos em tempos. */}
          <div aria-hidden className="presskit-sheen pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 bg-linear-to-r from-transparent via-white/70 to-transparent" />
          <p className="relative flex items-center justify-center gap-2 text-[11px] font-medium tracking-[0.22em] text-accent uppercase">
            <Gift className="size-4" strokeWidth={1.5} aria-hidden />
            Presente do Press Kit
          </p>
          <h2 id="voucher" className="relative mt-5 text-2xl leading-snug font-semibold tracking-wide uppercase sm:text-3xl">
            Você ganhou
            <br />
            01 voucher especial
          </h2>
          <p className="relative mt-2 text-xl font-medium sm:text-2xl">Um procedimento na LUME</p>
          <p className="relative mt-6 border-t border-cinza/60 pt-4 text-[11px] leading-relaxed font-medium tracking-[0.16em] text-accent uppercase sm:tracking-[0.2em]">
            <UserRound className="mr-1.5 inline size-4 -translate-y-px align-middle" strokeWidth={1.5} aria-hidden />
            Convite pessoal e intransferível
          </p>
        </div>

        <p className="mt-10 text-base leading-relaxed">Para resgatar seu presente, basta clicar no botão abaixo e conversar conosco pelo WhatsApp.</p>
        <CtaLink href={whatsappLink(site.whatsapp, VOUCHER_MESSAGE)} external icon={MessageCircle} className="mt-6">
          Quero agendar meu momento
        </CtaLink>
        <p className="mt-6 text-[15px] leading-relaxed">Um momento dedicado especialmente a você, para conhecer nosso espaço e viver uma experiência de cuidado.</p>
        <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-noite/10 px-4 py-1.5 text-sm font-medium">
          <CalendarHeart className="size-4" strokeWidth={1.5} aria-hidden />
          Válido até {lastDay}
        </p>
        <Channels site={site} />
      </div>
    </section>
  )
}

/** Depois do prazo do voucher: só os canais de contato, com o telefone em destaque. */
function ContactOnly({ site }: { site: Contact }) {
  return (
    <section aria-labelledby="contato" className="bg-lilas py-16 text-noite sm:py-24">
      <div className="mx-auto max-w-2xl px-4 text-center sm:px-6">
        <h2 id="contato" className="text-3xl font-light tracking-tight sm:text-4xl">
          Agende seu horário
        </h2>
        <p className="mt-4 text-base leading-relaxed">Fale com a gente para escolher o melhor dia e horário para você.</p>
        <CtaLink href={telHref(site)} icon={Phone} className="mt-8">
          {site.phone}
        </CtaLink>
        <a href={whatsappLink(site.whatsapp, CONTACT_MESSAGE)} target="_blank" rel="noreferrer" className="mt-5 flex items-center justify-center gap-2 text-sm font-medium underline-offset-4 hover:underline">
          <MessageCircle className="size-4" strokeWidth={1.5} aria-hidden />
          Prefere mensagem? Chame no WhatsApp
        </a>
      </div>
    </section>
  )
}

/** Telefone e Instagram abaixo do botão do voucher (o cartão vazio do impresso). */
function Channels({ site }: { site: Contact }) {
  const channels = [
    { icon: Phone, label: 'Telefone', value: site.phone, href: telHref(site) },
    site.instagram && { icon: AtSign, label: 'Instagram', value: `@${site.instagram}`, href: `https://instagram.com/${site.instagram}` },
  ].filter(Boolean) as Array<{ icon: LucideIcon; label: string; value: string; href: string }>
  return (
    <ul className={cn('mx-auto mt-14 grid gap-3 rounded-3xl bg-perola-soft/90 p-5 text-left shadow-card', channels.length > 1 ? 'max-w-md sm:grid-cols-2' : 'max-w-xs')}>
      {channels.map(({ icon: Icon, label, value, href }) => (
        <li key={label}>
          <a href={href} {...(href.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {})} className="group flex items-center gap-3 rounded-2xl p-2 transition-colors hover:bg-white/70">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white text-accent shadow-card">
              <Icon className="size-4" strokeWidth={1.5} aria-hidden />
            </span>
            <span className="min-w-0">
              <span className="block text-[11px] font-medium tracking-[0.16em] text-ink-muted uppercase">{label}</span>
              <span className="block text-sm break-words text-noite">{value}</span>
            </span>
          </a>
        </li>
      ))}
    </ul>
  )
}

function CtaLink({
  href,
  external = false,
  tone = 'dark',
  icon: Icon = ArrowRight,
  className,
  children,
}: {
  href: string
  external?: boolean
  tone?: 'dark' | 'light'
  icon?: LucideIcon
  className?: string
  children: ReactNode
}) {
  return (
    <a
      href={href}
      {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}
      className={cn(
        'presskit-press inline-flex min-h-14 w-full items-center justify-center gap-2.5 rounded-full px-6 py-3 text-[13px] font-semibold tracking-[0.06em] uppercase shadow-pop transition-colors sm:w-auto sm:px-8 sm:text-sm sm:tracking-[0.12em]',
        tone === 'dark' ? 'bg-noite text-white hover:bg-noite-700' : 'bg-perola text-noite hover:bg-white',
        className,
      )}
    >
      <Icon className="size-5 shrink-0" strokeWidth={1.5} aria-hidden />
      {children}
    </a>
  )
}

function Footer() {
  return (
    <footer className="px-4 py-10 text-center text-[11px] text-cinza/80 sm:px-6">
      <p>© {new Date().getFullYear()} LUME · Estética &amp; Cuidado Integrado</p>
    </footer>
  )
}
