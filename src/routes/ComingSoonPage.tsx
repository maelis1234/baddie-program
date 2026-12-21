import { Card } from '../components/ui'

export function ComingSoonPage({ title, text }: { title: string; text: string }) {
  return (
    <div className="flex flex-col gap-4 px-5 pt-6 pb-6">
      <header className="border-line border-b-4 pb-3">
        <h1 className="text-xl">{title}</h1>
      </header>
      <Card hero>
        <p className="text-sm leading-relaxed">{text}</p>
      </Card>
    </div>
  )
}
