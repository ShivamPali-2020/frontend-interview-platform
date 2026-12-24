import { useState } from 'react'

type Lang = 'en' | 'hi'
const words = {
  en: { title: 'Today', order: 'Order' },
  hi: { title: 'आज का खाना', order: 'ऑर्डर करें' },
}

export default function App() {
  const [lang, setLang] = useState<Lang>('en')
  return (
    <>
      <div className="row">
        <button className="quiet" onClick={() => setLang('en')}>English</button>
        <button className="quiet" onClick={() => setLang('hi')}>हिन्दी</button>
      </div>
      <Layout lang={lang} />
    </>
  )
}

function Layout({ lang }: { lang: Lang }) {
  return (
    <>
      <Title lang={lang} />
      <Menu lang={lang} />
    </>
  )
}

function Title({ lang }: { lang: Lang }) {
  return <h1>{words[lang].title}</h1>
}

function Menu({ lang }: { lang: Lang }) {
  return (
    <ul>
      <Dish name="Rajma chawal" lang={lang} />
      <Dish name="Paneer thali" lang={lang} />
    </ul>
  )
}

function Dish({ name }: { name: string; lang: Lang }) {
  return (
    <li>
      <h3>{name}</h3>
      <OrderButton />
    </li>
  )
}

function OrderButton({ lang = 'en' }: { lang?: Lang }) {
  return <button>{words[lang].order}</button>
}
