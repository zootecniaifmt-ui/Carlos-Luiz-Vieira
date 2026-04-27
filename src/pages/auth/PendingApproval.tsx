import { useAuthStore } from '../../store/authStore';
import { auth } from '../../lib/firebase';
import { signOut } from 'firebase/auth';
import { LogOut, Clock, XCircle, Info } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function PendingApproval() {
  const { appUser } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/login');
  };

  const isBlocked = appUser?.status === 'blocked';
  const isRejected = appUser?.status === 'rejected';

  return (
    <div className="bg-zinc-900 border border-zinc-800 p-8 rounded-2xl shadow-xl text-center">
      <div className="mb-6 flex justify-center">
        {isBlocked || isRejected ? (
          <div className="w-20 h-20 bg-red-500/10 rounded-full flex items-center justify-center">
            <XCircle className="w-10 h-10 text-red-500" />
          </div>
        ) : (
          <div className="w-20 h-20 bg-amber-500/10 rounded-full flex items-center justify-center">
            <Clock className="w-10 h-10 text-amber-500" />
          </div>
        )}
      </div>
      
      <h1 className="text-2xl font-bold text-white mb-4">
        {isBlocked ? 'Conta Bloqueada' : isRejected ? 'Cadastro Recusado' : 'Cadastro em Análise'}
      </h1>
      
      <p className="text-zinc-400 mb-8 leading-relaxed">
        {isBlocked 
          ? 'Sua conta foi bloqueada pelo administrador. Entre em contato com o suporte para mais informações.'
          : isRejected
          ? 'Seu cadastro não foi aprovado pelo administrador. Entre em contato com o suporte.'
          : 'Seu cadastro está em análise. Aguarde a liberação do administrador para acessar o aplicativo e escolher seu plano.'}
      </p>

      {/* Dev helper */}
      <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-4 mb-8 text-left text-sm text-blue-300">
        <div className="flex gap-2">
          <Info className="w-5 h-5 shrink-0" />
          <div>
            <strong>Dica de Desenvolvimento:</strong> Para testar o app, acesse o painel <a href="https://console.firebase.google.com" target="_blank" className="underline font-bold">Firebase Console</a>, vá no Firestore Database, procure a coleção <code className="bg-transparent text-white px-1">users</code>, encontre seu usuário e mude as propriedades <code className="bg-transparent text-white px-1">status</code> para "approved" e <code className="bg-transparent text-white px-1">role</code> para "admin". Depois atualize esta página.
          </div>
        </div>
      </div>

      <button
        onClick={handleLogout}
        className="inline-flex items-center justify-center gap-2 text-zinc-400 hover:text-white transition-colors"
      >
        <LogOut className="w-4 h-4" />
        Sair da conta
      </button>
    </div>
  );
}
