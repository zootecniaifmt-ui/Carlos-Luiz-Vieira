import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { auth, db } from '../../lib/firebase';

export default function Register() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    city: '',
    goal: '',
    password: '',
    confirmPassword: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('As senhas não coincidem.');
      return;
    }

    setLoading(true);
    
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, formData.email, formData.password);
      
      const userData = {
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        city: formData.city,
        goal: formData.goal,
        status: 'pending',
        role: 'user',
        createdAt: Date.now(),
      };

      await setDoc(doc(db, 'users', userCredential.user.uid), userData);
      
      navigate('/pending-approval');
    } catch (err: any) {
      console.error(err);
      if (err.code === 'auth/email-already-in-use') {
        setError('Este e-mail já está cadastrado. Tente fazer login.');
      } else if (err.code === 'auth/weak-password') {
        setError('A senha deve ter pelo menos 6 caracteres.');
      } else if (err.code === 'auth/operation-not-allowed') {
        setError('Erro: Login por e-mail e senha não está ativado no Firebase. O administrador precisa ativar o provedor "E-mail/senha" no painel Authentication do Firebase Console.');
      } else {
        setError('Erro ao criar conta: ' + (err.message || 'Tente novamente.'));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-zinc-900 border border-zinc-800 p-8 rounded-2xl shadow-xl mt-8 mb-8" style={{ maxHeight: '90vh', overflowY: 'auto' }}>
      <div className="text-center mb-8">
        <h1 className="text-2xl font-bold text-white">Criar Conta</h1>
        <p className="text-zinc-400 mt-2">Preencha seus dados para começar.</p>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm p-3 rounded-lg mb-6">
          {error}
        </div>
      )}

      <form onSubmit={handleRegister} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-zinc-300 mb-1">Nome completo</label>
          <input type="text" name="name" value={formData.name} onChange={handleChange}
            className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-600"
            required />
        </div>

        <div>
          <label className="block text-sm font-medium text-zinc-300 mb-1">E-mail</label>
          <input type="email" name="email" value={formData.email} onChange={handleChange}
            className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-600"
            required />
        </div>

        <div>
           <label className="block text-sm font-medium text-zinc-300 mb-1">Telefone</label>
           <input type="tel" name="phone" value={formData.phone} onChange={handleChange}
            className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-600"
            required />
        </div>

        <div>
           <label className="block text-sm font-medium text-zinc-300 mb-1">Cidade</label>
           <input type="text" name="city" value={formData.city} onChange={handleChange}
            className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-600"
            required />
        </div>
        
        <div>
           <label className="block text-sm font-medium text-zinc-300 mb-1">Objetivo Fitness</label>
           <select name="goal" value={formData.goal} onChange={handleChange}
            className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-600"
            required>
             <option value="">Selecione um objetivo</option>
             <option value="Emagrecimento">Emagrecimento</option>
             <option value="Hipertrofia">Ganho de Massa (Hipertrofia)</option>
             <option value="Definição">Definição Muscular</option>
             <option value="Saúde">Manutenção/Saúde</option>
           </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-zinc-300 mb-1">Senha</label>
          <input type="password" name="password" value={formData.password} onChange={handleChange}
            className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-600"
            required minLength={6} />
        </div>

        <div>
          <label className="block text-sm font-medium text-zinc-300 mb-1">Confirmar Senha</label>
          <input type="password" name="confirmPassword" value={formData.confirmPassword} onChange={handleChange}
            className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-600"
            required minLength={6} />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-3 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed mt-6"
        >
          {loading ? 'Criando conta...' : 'Criar conta'}
        </button>
      </form>

      <div className="mt-8 text-center text-zinc-400 text-sm">
        Já tem uma conta?{' '}
        <Link to="/login" className="text-indigo-400 hover:text-indigo-300 font-medium transition-colors">
          Fazer login
        </Link>
      </div>
    </div>
  );
}
