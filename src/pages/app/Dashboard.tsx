import { useAuthStore } from '../../store/authStore';
import { Dumbbell, Apple, LineChart, Flame } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Dashboard() {
  const { appUser } = useAuthStore();

  const isProfileComplete = appUser?.profile?.weight && appUser?.profile?.height;

  return (
    <div className="p-4 md:p-8 max-w-5xl mx-auto space-y-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Olá, {appUser?.name.split(' ')[0]}</h1>
          <p className="text-zinc-400">Pronto para o treino de hoje?</p>
        </div>
        
        {!isProfileComplete && (
          <Link to="/profile" className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-medium transition-colors text-center">
            Completar Perfil
          </Link>
        )}
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <DashboardCard 
          title="Treinos na Semana" 
          value="4/5" 
          icon={Flame} 
          color="text-orange-500" 
          bg="bg-orange-500/10" 
        />
        <DashboardCard 
          title="Peso Atual" 
          value={appUser?.profile?.weight ? `${appUser.profile.weight} kg` : '--'} 
          icon={LineChart} 
          color="text-emerald-500" 
          bg="bg-emerald-500/10" 
        />
        <DashboardCard 
          title="Próximo Treino" 
          value="Pernas" 
          icon={Dumbbell} 
          color="text-indigo-500" 
          bg="bg-indigo-500/10" 
        />
        <DashboardCard 
          title="Calorias Hoje" 
          value="1850" 
          icon={Apple} 
          color="text-rose-500" 
          bg="bg-rose-500/10" 
        />
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
          <h2 className="text-xl font-bold text-white mb-4">Seu Plano Ativo</h2>
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-indigo-600/10 rounded-2xl flex items-center justify-center">
              <Dumbbell className="w-8 h-8 text-indigo-500" />
            </div>
            <div>
              <p className="text-lg font-bold text-white capitalize">{appUser?.subscription?.plan || 'Nenhum'}</p>
              <p className="text-sm text-zinc-400">Status: <span className="text-emerald-400">Ativo</span></p>
            </div>
          </div>
          <div className="mt-6 border-t border-zinc-800 pt-6">
            <Link to="/workout" className="w-full block text-center bg-zinc-800 hover:bg-zinc-700 text-white font-medium py-3 rounded-xl transition-colors">
              Acessar Treino do Dia
            </Link>
          </div>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
          <h2 className="text-xl font-bold text-white mb-4">Dica da IA</h2>
          <p className="text-zinc-400 leading-relaxed mb-6">
            Com base no seu objetivo de {appUser?.goal}, lembre-se de focar na progressão de carga e manter a hidratação alta (mínimo de 3L/dia).
          </p>
          <Link to="/diet" className="text-indigo-400 font-medium hover:text-indigo-300 transition-colors">
            Ver plano alimentar &rarr;
          </Link>
        </div>
      </div>
    </div>
  );
}

function DashboardCard({ title, value, icon: Icon, color, bg }: any) {
  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 flex flex-col justify-between">
      <div className="flex justify-between items-start mb-4">
        <h3 className="text-zinc-400 text-sm font-medium">{title}</h3>
        <div className={`p-2 rounded-lg ${bg}`}>
          <Icon className={`w-5 h-5 ${color}`} />
        </div>
      </div>
      <p className="text-2xl font-bold text-white">{value}</p>
    </div>
  );
}
