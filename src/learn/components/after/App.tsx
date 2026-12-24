export default function App() {
  return (
    <>
      <Header />
      <Menu />
      <Footer />
    </>
  )
}

function Deadline() {
  return <p className="ok">Order before 10:30 for lunch today.</p>
}

function Header() {
  return (
    <header>
      <h1>Dabba</h1>
      <Deadline />
    </header>
  )
}

function Menu() {
  return (
    <>
      <h2>Today</h2>
      <Deadline />
      <ul>
        <li>
          <h3>Rajma chawal</h3> <span>₹120</span>
        </li>
        <li>
          <h3>Paneer thali</h3> <span>₹180</span>
        </li>
      </ul>
    </>
  )
}

function Footer() {
  return (
    <>
      <h2>Visit the kitchen</h2>
      <p>Monday to Saturday, 9 to 5.</p>
      <Deadline />
    </>
  )
}
