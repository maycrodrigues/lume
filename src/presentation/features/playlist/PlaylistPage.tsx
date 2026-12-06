import { ArrowLeft, Moon, MoonStar } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { LumeLogo } from '../../components/brand/Logo'
import { PLAYLIST_ID } from './playlist'
import { PlaylistPlayer } from './PlaylistPlayer'

/**
 * Página da playlist de relaxamento no painel (/admin/playlist), em tela cheia, deixada num iPad na clínica:
 * um relógio grande com a hora de Brasília, o player da playlist do YouTube e os vídeos para escolher.
 * Enquanto a aba estiver aberta e visível, pede ao navegador para não apagar a tela.
 */

const TIME_ZONE = 'America/Sao_Paulo'

const timeFormat = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: TIME_ZONE })
const secondsFormat = new Intl.DateTimeFormat('pt-BR', { second: '2-digit', timeZone: TIME_ZONE })
const dateFormat = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: TIME_ZONE })

export function PlaylistPage() {
  const awake = useScreenWakeLock()

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-noite text-lilas">
      <title>Playlist · LUME Estética &amp; Cuidado Integrado</title>
      <main className="mx-auto flex min-h-0 w-full max-w-6xl flex-1 flex-col items-center gap-[3dvh] px-4 pt-[4dvh] landscape:gap-[2.5dvh] landscape:pt-[3dvh] sm:px-8">
        <Clock />
        <PlaylistPlayer playlistId={PLAYLIST_ID} />
      </main>
      <footer className="flex items-center justify-center gap-4 py-[2dvh] text-[11px] text-cinza/60">
        <Link to="/admin" className="flex items-center gap-1.5 rounded-full px-2 py-1 transition-colors hover:text-perola">
          <ArrowLeft className="size-3.5" strokeWidth={1.5} aria-hidden />
          Painel
        </Link>
        <span aria-hidden className="h-3 w-px bg-white/15" />
        <LumeLogo className="w-16 opacity-60" />
        <span aria-hidden className="h-3 w-px bg-white/15" />
        <span className="flex items-center gap-2">
          {awake ? <MoonStar className="size-3.5" strokeWidth={1.5} aria-hidden /> : <Moon className="size-3.5" strokeWidth={1.5} aria-hidden />}
          {awake ? 'Tela sempre ligada' : 'Toque na tela para mantê-la ligada'}
        </span>
      </footer>
    </div>
  )
}

/** Hora certa (de Brasília), atualizada a cada segundo. */
function Clock() {
  const now = useNow()
  return (
    <div className="shrink-0 text-center">
      <time dateTime={now.toISOString()} className="num block leading-none font-extralight tracking-tight text-perola tabular-nums">
        <span className="text-[min(22vw,24dvh)] landscape:text-[min(22vw,14dvh)]">{timeFormat.format(now)}</span>
        <span className="ml-[0.15em] align-top text-[min(5.5vw,6dvh)] landscape:text-[min(5.5vw,3.5dvh)] text-lilas/70">{secondsFormat.format(now).padStart(2, '0')}</span>
      </time>
      <p className="mt-[1.5dvh] landscape:mt-[0.8dvh] text-[min(3.2vw,3.6dvh)] landscape:text-[min(3.2vw,2.6dvh)] font-light tracking-wide text-cinza first-letter:uppercase">{dateFormat.format(now)}</p>
    </div>
  )
}

function useNow() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    // Acerta o tique na virada do segundo, para o relógio não ficar até 1 s atrasado.
    let timer: ReturnType<typeof setTimeout>
    const tick = () => {
      setNow(new Date())
      timer = setTimeout(tick, 1000 - (Date.now() % 1000))
    }
    tick()
    return () => clearTimeout(timer)
  }, [])
  return now
}

/**
 * Mantém a tela ligada com a Screen Wake Lock API (Safari do iPad 16.4+).
 * O navegador solta o bloqueio quando a aba fica escondida; ele é pedido de novo ao voltar
 * e a cada toque (alguns navegadores só concedem após um gesto da pessoa).
 */
function useScreenWakeLock() {
  const [awake, setAwake] = useState(false)

  useEffect(() => {
    if (!('wakeLock' in navigator)) return
    let lock: WakeLockSentinel | undefined
    let disposed = false

    const request = async () => {
      if (disposed || document.visibilityState !== 'visible' || (lock && !lock.released)) return
      try {
        lock = await navigator.wakeLock.request('screen')
        if (disposed) return void lock.release()
        setAwake(true)
        lock.addEventListener('release', () => setAwake(false))
      } catch {
        setAwake(false)
      }
    }

    void request()
    document.addEventListener('visibilitychange', request)
    document.addEventListener('pointerdown', request)
    return () => {
      disposed = true
      document.removeEventListener('visibilitychange', request)
      document.removeEventListener('pointerdown', request)
      void lock?.release()
    }
  }, [])

  return awake
}
