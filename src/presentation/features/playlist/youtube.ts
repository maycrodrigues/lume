/**
 * Ponte mínima com a IFrame Player API do YouTube (https://developers.google.com/youtube/iframe_api_reference),
 * sem chave de API: a lista de vídeos vem do próprio player e os títulos, do oEmbed público.
 */

export type YouTubePlayer = {
  playVideo: () => void
  pauseVideo: () => void
  playVideoAt: (index: number) => void
  nextVideo: () => void
  previousVideo: () => void
  getPlaylist: () => string[] | null
  getPlaylistIndex: () => number
  setLoop: (loop: boolean) => void
  destroy: () => void
}

type PlayerOptions = {
  host?: string
  width?: string
  height?: string
  playerVars?: Record<string, string | number>
  events?: {
    onReady?: (event: { target: YouTubePlayer }) => void
    onStateChange?: (event: { target: YouTubePlayer; data: number }) => void
  }
}

type YouTubeApi = { Player: new (element: HTMLElement, options: PlayerOptions) => YouTubePlayer }

declare global {
  interface Window {
    YT?: YouTubeApi
    onYouTubeIframeAPIReady?: () => void
  }
}

/** Estados do player (`onStateChange`). */
export const PlayerState = { ENDED: 0, PLAYING: 1, PAUSED: 2, BUFFERING: 3, CUED: 5 } as const

let api: Promise<YouTubeApi> | undefined

/** Carrega o script da API uma vez só. */
export function loadYouTubeApi(): Promise<YouTubeApi> {
  api ??= new Promise((resolve) => {
    if (window.YT?.Player) return resolve(window.YT)
    const previous = window.onYouTubeIframeAPIReady
    window.onYouTubeIframeAPIReady = () => {
      previous?.()
      resolve(window.YT as YouTubeApi)
    }
    const script = document.createElement('script')
    script.src = 'https://www.youtube.com/iframe_api'
    document.head.append(script)
  })
  return api
}

export const thumbnailUrl = (videoId: string, size: 'maxresdefault' | 'hqdefault' | 'mqdefault') => `https://i.ytimg.com/vi/${videoId}/${size}.jpg`

/** Título do vídeo pelo oEmbed do YouTube (público, sem chave). */
export async function fetchVideoTitle(videoId: string): Promise<string | undefined> {
  try {
    const url = `https://www.youtube.com/oembed?${new URLSearchParams({ format: 'json', url: `https://www.youtube.com/watch?v=${videoId}` })}`
    const response = await fetch(url)
    if (!response.ok) return undefined
    const { title } = (await response.json()) as { title?: string }
    return title
  } catch {
    return undefined
  }
}
