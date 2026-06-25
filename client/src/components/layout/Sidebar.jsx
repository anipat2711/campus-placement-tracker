import { NavLink, useNavigate } from 'react-router-dom';
import useAuthStore from '../../store/authStore';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: '▣' },
  { to: '/applications', label: 'Applications', icon: '🗂' },
  { to: '/interviews', label: 'Interviews', icon: '🎤' },
  { to: '/analytics', label: 'Analytics', icon: '📊' },
  { to: '/leaderboard', label: 'Leaderboard', icon: '🏆' },
  { to: '/calendar', label: 'Calendar', icon: '📅' },
];

export default function Sidebar() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside className="w-64 bg-[#1E1E1E] h-screen border-r border-white/10 flex flex-col flex-shrink-0">
      <div className="p-6">
        <span className="text-lg font-bold text-white">Placement Tracker</span>
      </div>

      <nav className="flex-1">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-6 py-3 transition-colors ${
                isActive
                  ? 'bg-[#2ECC71]/10 text-[#2ECC71] border-r-2 border-[#2ECC71]'
                  : 'text-gray-400 hover:bg-white/5 hover:text-white'
              }`
            }
          >
            <span className="text-base w-5 text-center">{item.icon}</span>
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-white/10 p-4">
        <p className="text-white text-sm font-medium px-2 truncate">{user?.name || 'User'}</p>
        <button
          type="button"
          onClick={handleLogout}
          className="mt-2 w-full text-left px-2 py-2 text-gray-400 hover:text-[#E74C3C] text-sm transition-colors"
        >
          Logout
        </button>
      </div>
    </aside>
  );
}
