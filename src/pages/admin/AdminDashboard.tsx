import { useEffect, useState } from 'react';
import { collection, query, getDocs, where } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { Users, CreditCard, Activity, TrendingUp } from 'lucide-react';
import { AppUser } from '../../store/authStore';

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeSubscribers: 0,
    pendingUsers: 0,
    monthlyRevenue: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const usersSnapshot = await getDocs(collection(db, 'users'));
        const users = usersSnapshot.docs.map(doc => doc.data() as AppUser);
        
        const total = users.length;
        const pending = users.filter(u => u.status === 'pending').length;
        const active = users.filter(u => u.subscription?.status === 'active').length;
        
        // Simulating revenue based on standard plan (all trimestral 77/mo average)
        const revenue = active * 77;

        setStats({
          totalUsers: total,
          activeSubscribers: active,
          pendingUsers: pending,
          monthlyRevenue: revenue,
        });
      } catch (error) {
        console.error("Error fetching stats:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) return <div className="text-zinc-500">Carregando dashboard...</div>;

  const statCards = [
    { name: 'Receita Mensal (Estimada)', value: `R$ ${stats.monthlyRevenue},00`, icon: TrendingUp, color: 'text-emerald-400', bg: 'bg-emerald-400/10' },
    { name: 'Assinantes Ativos', value: stats.activeSubscribers, icon: CreditCard, color: 'text-indigo-400', bg: 'bg-indigo-400/10' },
    { name: 'Total de Alunos', value: stats.totalUsers, icon: Users, color: 'text-blue-400', bg: 'bg-blue-400/10' },
    { name: 'Aprovações Pendentes', value: stats.pendingUsers, icon: Activity, color: 'text-amber-400', bg: 'bg-amber-400/10' },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Visão Geral</h1>
        <p className="text-zinc-400">Acompanhe as métricas do seu aplicativo.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat, i) => (
          <div key={i} className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${stat.bg}`}>
              <stat.icon className={`w-6 h-6 ${stat.color}`} />
            </div>
            <h3 className="text-zinc-400 font-medium text-sm mb-1">{stat.name}</h3>
            <p className="text-3xl font-bold text-white">{stat.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
