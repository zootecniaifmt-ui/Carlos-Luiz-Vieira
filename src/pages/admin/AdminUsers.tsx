import { useEffect, useState } from 'react';
import { collection, query, getDocs, doc, updateDoc } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { AppUser } from '../../store/authStore';
import { Check, X, Ban, MessageSquare } from 'lucide-react';
import { format } from 'date-fns';

export default function AdminUsers() {
  const [users, setUsers] = useState<AppUser[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchUsers = async () => {
    try {
      const q = query(collection(db, 'users'));
      const snapshot = await getDocs(q);
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as AppUser));
      // Sort by creation date
      setUsers(data.sort((a, b) => b.createdAt - a.createdAt));
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const updateUserStatus = async (userId: string, newStatus: string) => {
    try {
      await updateDoc(doc(db, 'users', userId), { status: newStatus });
      setUsers(users.map(u => u.id === userId ? { ...u, status: newStatus as any } : u));
    } catch (error) {
      console.error(error);
      alert('Erro ao atualizar status');
    }
  };

  if (loading) return <div className="text-zinc-500">Carregando usuários...</div>;

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Gerenciar Alunos</h1>
        <p className="text-zinc-400">Aprove cadastros, bloqueie usuários e acompanhe assinaturas.</p>
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-zinc-400">
            <thead className="bg-zinc-950/50 text-xs uppercase font-semibold text-zinc-300">
              <tr>
                <th className="px-6 py-4">Usuário</th>
                <th className="px-6 py-4">Data Cadastro</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Plano</th>
                <th className="px-6 py-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-zinc-800/50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="font-medium text-white mb-1">{u.name}</div>
                    <div className="text-xs">{u.email}</div>
                    <div className="text-xs">{u.phone} • {u.city}</div>
                  </td>
                  <td className="px-6 py-4">
                    {format(new Date(u.createdAt), 'dd/MM/yyyy')}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${
                      u.status === 'approved' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                      u.status === 'pending' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
                      'bg-red-500/10 text-red-400 border-red-500/20'
                    }`}>
                      {u.status === 'approved' ? 'Aprovado' :
                       u.status === 'pending' ? 'Pendente' :
                       u.status === 'blocked' ? 'Bloqueado' : 'Rejeitado'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    {u.subscription?.status === 'active' ? (
                      <div>
                         <span className="text-indigo-400 font-medium capitalize">{u.subscription.plan}</span>
                         <div className="text-xs mt-1">
                           Vence: {format(new Date(u.subscription.expiresAt), 'dd/MM/yyyy')}
                         </div>
                      </div>
                    ) : (
                      <span className="text-zinc-500">Sem assinatura</span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                       {u.status === 'pending' && (
                         <>
                           <button onClick={() => updateUserStatus(u.id, 'approved')} className="p-2 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 rounded-lg transition-colors tooltip-trigger" title="Aprovar">
                             <Check className="w-4 h-4" />
                           </button>
                           <button onClick={() => updateUserStatus(u.id, 'rejected')} className="p-2 bg-red-500/10 text-red-400 hover:bg-red-500/20 rounded-lg transition-colors" title="Rejeitar">
                             <X className="w-4 h-4" />
                           </button>
                         </>
                       )}
                       {u.status === 'approved' && (
                          <button onClick={() => updateUserStatus(u.id, 'blocked')} className="p-2 bg-red-500/10 text-red-400 hover:bg-red-500/20 rounded-lg transition-colors" title="Bloquear">
                           <Ban className="w-4 h-4" />
                         </button>
                       )}
                       {u.status === 'blocked' && (
                         <button onClick={() => updateUserStatus(u.id, 'approved')} className="p-2 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 rounded-lg transition-colors" title="Desbloquear">
                           <Check className="w-4 h-4" />
                         </button>
                       )}
                       <a href={`https://wa.me/${u.phone.replace(/\D/g, '')}`} target="_blank" rel="noreferrer" className="p-2 bg-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-700 rounded-lg transition-colors" title="Mensagem">
                         <MessageSquare className="w-4 h-4" />
                       </a>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
