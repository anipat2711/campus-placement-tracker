import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';

export default function Layout() {
  return (
    <div className="h-screen overflow-hidden flex">
      <Sidebar />
      <main className="flex-1 overflow-y-auto p-6 bg-[#171717]">
        <Outlet />
      </main>
    </div>
  );
}
