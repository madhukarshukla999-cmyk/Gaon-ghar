import { Routes, Route, Link } from 'react-router-dom';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import Home from './pages/Home.jsx';
import Browse from './pages/Browse.jsx';
import Room from './pages/Room.jsx';
import ListRoom from './pages/ListRoom.jsx';
import MyListings from './pages/MyListings.jsx';
import Orders from './pages/Orders.jsx';

export default function App() {
  return (
    <>
      <Header />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/browse" element={<Browse />} />
        <Route path="/room/:id" element={<Room />} />
        <Route path="/list-room" element={<ListRoom />} />
        <Route path="/my-listings" element={<MyListings />} />
        <Route path="/orders" element={<Orders />} />
        <Route
          path="*"
          element={
            <main className="wrap">
              <h1>404</h1>
              <p>Page not found. <Link to="/">Go home</Link></p>
            </main>
          }
        />
      </Routes>
      <Footer />
    </>
  );
}
