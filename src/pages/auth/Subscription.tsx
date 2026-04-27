import { useState } from 'react';
import { useAuthStore } from '../../store/authStore';
import { db } from '../../lib/firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { Check } from 'lucide-react';

const plans = [
  {
    id: 'monthly',
    name: 'Mensal',
    price: 'R$ 97',
    period: '/mês',
    features: ['Treinos IA Ilimitados', 'Dieta Personalizada', 'Análise de Evolução', 'Suporte WhatsApp'],
    popular: false,
  },
  {
    id: 'quarterly',
    name: 'Trimestral',
    price: 'R$ 77',
    period: '/mês',
    billing: 'Cobrado R$ 231 a cada 3 meses',
    features: ['Treinos IA Ilimitados', 'Dieta Personalizada', 'Análise de Evolução', 'Suporte VIP'],
    popular: true,
  },
  {
    id: 'yearly',
    name: 'Anual',
    price: 'R$ 47',
    period: '/mês',
    billing: 'Cobrado R$ 564 anualmente',
    features: ['Tudo do plano trimestral', 'Desconto na loja', 'Acesso antecipado a features'],
    popular: false,
  }
];

export default function Subscription() {
  const { user } = useAuthStore();
  const [loading, setLoading] = useState<string | null>(null);

  // Fake payment processing
  const handleSubscribe = async (planId: string) => {
    if (!user) return;
    setLoading(planId);
    
    // Simulate payment delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    try {
      const expiresAt = new Date();
      if (planId === 'monthly') expiresAt.setMonth(expiresAt.getMonth() + 1);
      if (planId === 'quarterly') expiresAt.setMonth(expiresAt.getMonth() + 3);
      if (planId === 'yearly') expiresAt.setFullYear(expiresAt.getFullYear() + 1);

      await updateDoc(doc(db, 'users', user.uid), {
        subscription: {
          plan: planId,
          status: 'active',
          expiresAt: expiresAt.getTime(),
        }
      });
      // Component will unmount and redirect via App.tsx ProtectedRoute
    } catch (error) {
      console.error(error);
      alert('Erro ao processar assinatura.');
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto py-8 px-4" style={{ minWidth: '80vw' }}>
      <div className="text-center mb-12">
        <h1 className="text-3xl md:text-4xl font-bold text-white mb-4">Escolha seu Plano</h1>
        <p className="text-xl text-zinc-400">Assine para liberar o acesso total ao FitAI Pro.</p>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        {plans.map((plan) => (
          <div 
            key={plan.id}
            className={`relative bg-zinc-900 border rounded-2xl p-8 flex flex-col ${
              plan.popular ? 'border-indigo-500 shadow-xl shadow-indigo-500/10' : 'border-zinc-800'
            }`}
          >
            {plan.popular && (
              <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-indigo-500 text-white px-3 py-1 rounded-full text-sm font-semibold tracking-wide">
                MAIS POPULAR
              </div>
            )}
            
            <div className="mb-8">
              <h3 className="text-lg font-medium text-zinc-300 mb-2">{plan.name}</h3>
              <div className="flex items-baseline gap-1">
                <span className="text-4xl font-extrabold text-white">{plan.price}</span>
                <span className="text-zinc-500 font-medium">{plan.period}</span>
              </div>
              {plan.billing && <p className="text-sm text-zinc-500 mt-2">{plan.billing}</p>}
            </div>

            <ul className="space-y-4 mb-8 flex-1">
              {plan.features.map((feature, i) => (
                <li key={i} className="flex items-center gap-3 text-zinc-300">
                  <Check className="w-5 h-5 text-indigo-400 shrink-0" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>

            <button
              onClick={() => handleSubscribe(plan.id)}
              disabled={loading !== null}
              className={`w-full py-4 rounded-xl font-bold transition-all ${
                plan.popular 
                  ? 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-600/25' 
                  : 'bg-zinc-800 hover:bg-zinc-700 text-white'
              } disabled:opacity-50`}
            >
              {loading === plan.id ? 'Processando...' : 'Assinar agora'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
