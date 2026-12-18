import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';
import GroceryAssistant from '../assistant/GroceryAssistant';

export default function MainLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6]">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <GroceryAssistant />
    </div>
  );
}
