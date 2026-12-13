import { Outlet } from 'react-router-dom';

export default function AdminLayout() {
  return (
    <div className="min-h-screen bg-white text-black">
      <Outlet />
    </div>
  );
}

