import { useState } from 'react'
import { LOADER_MESSAGES, pickRandom } from '../lib/messages'

/** Le loader « haltère à paillettes », avec un message tiré au hasard. */
export function DumbbellLoader() {
  const [message] = useState(() => pickRandom(LOADER_MESSAGES))
  return (
    <div className="bg-bg flex min-h-dvh flex-col items-center justify-center gap-10 p-6">
      <div className="relative flex h-48 w-64 items-center justify-center">
        <span aria-hidden className="animate-twinkle absolute top-5 left-2 text-3xl">
          ✨
        </span>
        <span
          aria-hidden
          className="animate-twinkle absolute top-12 right-1 text-2xl [animation-delay:0.4s]"
        >
          ✨
        </span>
        <span
          aria-hidden
          className="animate-twinkle absolute bottom-2 left-16 text-xl [animation-delay:0.7s]"
        >
          ✨
        </span>
        <div
          role="img"
          aria-label="Haltère rose qui se soulève"
          className="animate-lift flex items-center"
        >
          <div className="border-line bg-primary h-[86px] w-[26px] rounded-[10px] border-[3px]" />
          <div className="border-line bg-surface -mx-[3px] h-[18px] w-[100px] rounded-full border-[3px]" />
          <div className="border-line bg-primary h-[86px] w-[26px] rounded-[10px] border-[3px]" />
        </div>
      </div>
      <p className="text-center font-black">{message}</p>
    </div>
  )
}
