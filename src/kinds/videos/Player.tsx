import type { Video } from '@/lib/registry'

/** A video. YouTube's player loads only when you want to play it. */
export const Player = ({ video: { id, title }, playing, onPlay }: { video: Video; playing: boolean; onPlay: () => void }) => (
  <div className="sheet relative aspect-video overflow-hidden">
    {playing ? (
      <iframe
        key={id}
        className="size-full"
        src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
        title={title}
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
      />
    ) : (
      <button className="group size-full" onClick={onPlay} aria-label={`Play ${title}`}>
        <img key={id} src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" className="size-full object-cover" />
        <span className="absolute inset-0 m-auto grid size-24 place-items-center rounded-full border-[1.5px] border-pen bg-note text-pen transition-transform duration-500 ease-spring group-hover:scale-115 group-hover:-rotate-6">
          <svg viewBox="0 0 24 24" className="ml-1 size-10" fill="currentColor" aria-hidden><path d="M7 4.5v15l12-7.5z" /></svg>
        </span>
      </button>
    )}
  </div>
)
