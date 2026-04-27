import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { Home, Dumbbell, LineChart, Apple, User, LogOut } from 'lucide-react';
import { auth } from '../lib/firebase';
import { signOut } from 'firebase/auth';
import { cn } from '../lib/utils';

export default function MainLayout() {
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/login');
  };

  const navItems = [
    { name: 'Início', path: '/dashboard', icon: Home },
    { name: 'Treino', path: '/workout', icon: Dumbbell },
    { name: 'Dieta', path: '/diet', icon: Apple },
    { name: 'Evolução', path: '/evolution', icon: LineChart },
    { name: 'Perfil', path: '/profile', icon: User },
  ];

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-50 flex flex-col md:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 border-r border-zinc-800 bg-zinc-900 p-4">
        <div className="flex items-center gap-2 mb-8 px-2">
          <div className="h-8 w-8 bg-indigo-600 rounded-lg flex items-center justify-center font-bold">F</div>
          <span className="font-bold text-xl tracking-tight">FitAI Pro</span>
        </div>
        
        <nav className="flex-1 space-y-2">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                "flex items-center gap-3 px-3 py-2 rounded-lg transition-colors",
                location.pathname === item.path 
                  ? "bg-indigo-600/10 text-indigo-400" 
                  : "text-zinc-400 hover:text-zinc-50 hover:bg-zinc-800"
              )}
            >
              <item.icon className="h-5 w-5" />
              <span>{item.name}</span>
            </Link>
          ))}
        </nav>
        
        <button 
          onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2 rounded-lg text-zinc-400 hover:text-red-400 hover:bg-zinc-800 transition-colors mt-auto"
        >
          <LogOut className="h-5 w-5" />
          <span>Sair</span>
        </button>
      </aside>

      {/* Main Content */}
      <main className="flex-1 pb-20 md:pb-0 overflow-y-auto">
        <Outlet />
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 border-t border-zinc-800 bg-zinc-900/90 backdrop-blur-lg pb-safe">
        <div className="flex justify-around items-center p-2">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                "flex flex-col items-center justify-center p-2 rounded-lg min-w-[4rem]",
                location.pathname === item.path 
                  ? "text-indigo-400" 
                  : "text-zinc-500 hover:text-zinc-300"
              )}
            >
              <item.icon className="h-6 w-6 mb-1" />
              <span className="text-[10px] font-medium">{item.name}</span>
            </Link>
          ))}
        </div>
      </nav>
    </div>
  );
}
