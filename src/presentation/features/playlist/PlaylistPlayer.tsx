import { Play, SkipBack, SkipForward, type LucideIcon } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { cn } from '../../lib/cn'
import { fetchVideoTitle, loadYouTubeApi, PlayerState, thumbnailUrl, type YouTubePlayer } from './youtube'

/**
 * Player limpo da playlist: o vídeo sem os controles do YouTube e, enquanto não está tocando,
 * uma capa própria (miniatura, título, play e, depois do primeiro play, anterior/próxima).
 * Abaixo, os vídeos da playlist para escolher.
 *
 * Antes do primeiro play a capa não recebe toques (pointer-events-none): o toque cai direto no vídeo,
 * porque o Safari do iPad só deixa tocar com um gesto dentro do player. Depois disso, uma camada
 * transparente por cima do vídeo pausa/retoma pela API, e os controles do YouTube não aparecem mais.
 */
export function PlaylistPlayer({ playlistId }: { playlistId: string }) {
  const { mount, player, videoIds, index, playing, started } = useYouTubePlaylist(playlistId)
  const titles = useVideoTitles(videoIds)
  const current = videoIds[index]

  return (
    <>
      {/* O player ocupa o espaço que sobra, no maior 16:9 que couber (largura ou altura). */}
      <div className="@container-size flex min-h-0 w-full flex-1 items-center justify-center">
        <div className="relative aspect-video w-[min(100cqw,100cqh*16/9)] overflow-hidden rounded-3xl bg-black shadow-pop ring-1 ring-white/10">
          <div ref={mount} className="absolute inset-0 [&>iframe]:size-full" />
          {/* Esconde a linha de progresso e o tempo que o YouTube desenha no rodapé do vídeo. */}
          <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[12%] bg-linear-to-t from-black to-transparent" />
          {started && (
            <button
              type="button"
              aria-label={playing ? 'Pausar' : 'Tocar'}
              onClick={() => (playing ? player.current?.pauseVideo() : player.current?.playVideo())}
              className="absolute inset-0 cursor-pointer"
            />
          )}
          <div aria-hidden={playing} className={cn('pointer-events-none absolute inset-0 transition-opacity duration-500', playing ? 'invisible opacity-0' : 'opacity-100')}>
            {current && <Thumbnail videoId={current} className="absolute inset-0 size-full object-cover" />}
            <div className="absolute inset-0 bg-linear-to-t from-noite via-noite/40 to-noite/20" />
            <div className="absolute inset-0 flex items-center justify-center gap-[6cqw]">
              {started && <SkipButton label="Vídeo anterior" icon={SkipBack} onClick={() => player.current?.previousVideo()} />}
              <span className="flex size-[min(22cqh,6rem)] items-center justify-center rounded-full bg-perola/90 text-noite shadow-pop backdrop-blur-sm">
                <Play className="size-1/3 translate-x-[6%] fill-current" strokeWidth={1.5} aria-hidden />
              </span>
              {started && <SkipButton label="Próximo vídeo" icon={SkipForward} onClick={() => player.current?.nextVideo()} />}
            </div>
            {current && <p className="absolute inset-x-0 bottom-0 truncate px-6 pb-5 text-center text-base font-medium text-perola sm:text-lg">{titles[current] ?? ''}</p>}
          </div>
        </div>
      </div>

      {videoIds.length > 0 && (
        <ol aria-label="Vídeos da playlist" className="flex max-w-full shrink-0 snap-x gap-3 overflow-x-auto pb-1 [scrollbar-width:none]">
          {videoIds.map((id, i) => {
            const active = i === index
            return (
              <li key={id} className="w-36 shrink-0 snap-start sm:w-40 landscape:w-32 landscape:sm:w-36">
                <button type="button" onClick={() => player.current?.playVideoAt(i)} aria-current={active} className="group block w-full text-left">
                  <span className={cn('relative block aspect-video overflow-hidden rounded-xl ring-2 transition', active ? 'ring-perola' : 'opacity-60 ring-transparent group-hover:opacity-100')}>
                    <Thumbnail videoId={id} small className="size-full object-cover" />
                    {active && playing && <Equalizer />}
                  </span>
                  <span className={cn('mt-2 line-clamp-2 text-xs leading-snug landscape:line-clamp-1', active ? 'text-perola' : 'text-cinza')}>{titles[id] ?? `Faixa ${i + 1}`}</span>
                </button>
              </li>
            )
          })}
        </ol>
      )}
    </>
  )
}

/** Anterior/próxima, discretos, ao lado do play da capa (recebem toques mesmo com a capa "transparente"). */
function SkipButton({ label, icon: Icon, onClick }: { label: string; icon: LucideIcon; onClick: () => void }) {
  return (
    <button type="button" aria-label={label} onClick={onClick} className="pointer-events-auto flex size-[min(14cqh,4rem)] items-center justify-center rounded-full bg-noite/50 text-perola ring-1 ring-white/15 backdrop-blur-sm transition-colors hover:bg-noite/70">
      <Icon className="size-2/5 fill-current" strokeWidth={1.5} aria-hidden />
    </button>
  )
}

/** Miniatura do YouTube; a de alta resolução nem sempre existe, então cai para a padrão. */
function Thumbnail({ videoId, small = false, className }: { videoId: string; small?: boolean; className?: string }) {
  return (
    <img
      key={videoId}
      src={thumbnailUrl(videoId, small ? 'mqdefault' : 'maxresdefault')}
      onError={(e) => {
        const fallback = thumbnailUrl(videoId, 'hqdefault')
        if (e.currentTarget.src !== fallback) e.currentTarget.src = fallback
      }}
      alt=""
      className={className}
    />
  )
}

/** Barrinhas animadas sobre a miniatura do vídeo que está tocando. */
function Equalizer() {
  return (
    <span className="absolute inset-0 flex items-end justify-center gap-0.5 bg-noite/40 pb-2">
      {[0, 0.3, 0.15].map((delay) => (
        <span key={delay} className="playlist-bar w-1 rounded-full bg-perola" style={{ animationDelay: `${delay}s` }} />
      ))}
    </span>
  )
}

function useYouTubePlaylist(playlistId: string) {
  const mount = useRef<HTMLDivElement>(null)
  const player = useRef<YouTubePlayer>(undefined)
  const [videoIds, setVideoIds] = useState<string[]>([])
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [started, setStarted] = useState(false)

  useEffect(() => {
    let disposed = false
    let created: YouTubePlayer | undefined
    void loadYouTubeApi().then((YT) => {
      if (disposed || !mount.current) return
      // O YouTube troca o elemento pelo iframe: cria um filho próprio, fora do controle do React.
      const target = document.createElement('div')
      mount.current.replaceChildren(target)
      const readPlaylist = (p: YouTubePlayer) => {
        const ids = p.getPlaylist()
        if (ids?.length) setVideoIds(ids)
        setIndex(Math.max(0, p.getPlaylistIndex()))
      }
      created = new YT.Player(target, {
        host: 'https://www.youtube-nocookie.com',
        width: '100%',
        height: '100%',
        playerVars: { listType: 'playlist', list: playlistId, controls: 0, disablekb: 1, fs: 0, iv_load_policy: 3, rel: 0, playsinline: 1 },
        events: {
          onReady: ({ target: p }) => {
            p.setLoop(true) // ao fim do último vídeo, recomeça a playlist
            readPlaylist(p)
          },
          onStateChange: ({ target: p, data }) => {
            setPlaying(data === PlayerState.PLAYING || data === PlayerState.BUFFERING)
            if (data === PlayerState.PLAYING) setStarted(true)
            readPlaylist(p)
          },
        },
      })
      player.current = created
    })
    return () => {
      disposed = true
      created?.destroy()
      player.current = undefined
    }
  }, [playlistId])

  return { mount, player, videoIds, index, playing, started }
}

function useVideoTitles(videoIds: string[]) {
  const [titles, setTitles] = useState<Record<string, string>>({})
  useEffect(() => {
    let disposed = false
    for (const id of videoIds) {
      void fetchVideoTitle(id).then((title) => {
        if (!disposed && title) setTitles((all) => ({ ...all, [id]: title }))
      })
    }
    return () => {
      disposed = true
    }
  }, [videoIds])
  return titles
}
