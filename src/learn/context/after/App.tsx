import { createContext, useContext, useState, type ReactNode } from 'react'

type Lang = 'en' | 'hi'
const words = {
  en: { title: 'Today', order: 'Order' },
  hi: { title: 'आज का खाना', order: 'ऑर्डर करें' },
}

const LanguageContext = createContext<Lang | null>(null)

function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>('en')
  return (
    <LanguageContext value={lang}>
      <div className="row">
        <button className="quiet" onClick={() => setLang('en')}>English</button>
        <button className="quiet" onClick={() => setLang('hi')}>हिन्दी</button>
      </div>
      {children}
    </LanguageContext>
  )
}

function useWords() {
  const lang = useContext(LanguageContext)
  if (!lang) throw new Error('useWords needs a LanguageProvider above it')
  return words[lang]
}

export default function App() {
  return (
    <LanguageProvider>
      <Title />
      <Menu />
    </LanguageProvider>
  )
}

function Title() {
  return <h1>{useWords().title}</h1>
}

function Menu() {
  return (
    <ul>
      <Dish name="Rajma chawal" />
      <Dish name="Paneer thali" />
    </ul>
  )
}

function Dish({ name }: { name: string }) {
  return (
    <li>
      <h3>{name}</h3>
      <OrderButton />
    </li>
  )
}

function OrderButton() {
  return <button>{useWords().order}</button>
}
