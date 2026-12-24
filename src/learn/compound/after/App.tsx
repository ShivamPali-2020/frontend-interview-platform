import { Tab, TabList, TabPanel, Tabs } from './Tabs'

export default function App() {
  return (
    <>
      <h1>Paneer thali</h1>
      <Tabs defaultValue="ingredients">
        <TabList>
          <Tab value="ingredients">Ingredients</Tab>
          <Tab value="reviews">Reviews <span className="badge">12</span></Tab>
        </TabList>

        <p><button>Order</button></p>

        <TabPanel value="ingredients"><p>Paneer, dal, rice, two rotis.</p></TabPanel>
        <TabPanel value="reviews"><p>"Like at home."</p></TabPanel>
      </Tabs>
    </>
  )
}
