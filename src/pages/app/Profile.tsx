import { useState, useEffect } from 'react';
import { useAuthStore } from '../../store/authStore';
import { db } from '../../lib/firebase';
import { doc, updateDoc } from 'firebase/firestore';

export default function Profile() {
  const { appUser } = useAuthStore();
  const [formData, setFormData] = useState({
    weight: '',
    height: '',
    age: '',
    gender: 'male',
    trainingLevel: 'beginner',
    locationType: 'gym',
    timeAvailable: '45'
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (appUser?.profile) {
      setFormData({
        weight: String(appUser.profile.weight || ''),
        height: String(appUser.profile.height || ''),
        age: String(appUser.profile.age || ''),
        gender: appUser.profile.gender || 'male',
        trainingLevel: appUser.profile.trainingLevel || 'beginner',
        locationType: appUser.profile.locationType || 'gym',
        timeAvailable: String(appUser.profile.timeAvailable || '45'),
      });
    }
  }, [appUser]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!appUser) return;
    setLoading(true);
    setSuccess(false);

    try {
      await updateDoc(doc(db, 'users', appUser.id), {
        profile: {
          weight: Number(formData.weight),
          height: Number(formData.height),
          age: Number(formData.age),
          gender: formData.gender,
          trainingLevel: formData.trainingLevel,
          locationType: formData.locationType,
          timeAvailable: Number(formData.timeAvailable),
        }
      });
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (error) {
      console.error(error);
      alert('Erro ao salvar perfil.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 md:p-8 max-w-3xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Seu Perfil</h1>
        <p className="text-zinc-400">Suas informações ajudam a IA a criar planos perfeitos.</p>
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 md:p-8">
        <form onSubmit={handleSave} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-1">Peso (kg)</label>
              <input type="number" step="0.1" name="weight" value={formData.weight} onChange={handleChange}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-600"
                required placeholder="Ex: 75.5" />
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-1">Altura (cm)</label>
              <input type="number" name="height" value={formData.height} onChange={handleChange}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-600"
                required placeholder="Ex: 175" />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-1">Idade</label>
              <input type="number" name="age" value={formData.age} onChange={handleChange}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-600"
                required placeholder="Ex: 28" />
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-1">Sexo</label>
              <select name="gender" value={formData.gender} onChange={handleChange}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-600"
                required>
                 <option value="male">Masculino</option>
                 <option value="female">Feminino</option>
                 <option value="other">Outro / Prefiro não dizer</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-1">Nível de Treino</label>
              <select name="trainingLevel" value={formData.trainingLevel} onChange={handleChange}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-600"
                required>
                 <option value="beginner">Iniciante</option>
                 <option value="intermediate">Intermediário</option>
                 <option value="advanced">Avançado</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-1">Onde vai treinar?</label>
              <select name="locationType" value={formData.locationType} onChange={handleChange}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-600"
                required>
                 <option value="gym">Na Academia</option>
                 <option value="home">Em Casa (Peso Corporal/Elásticos)</option>
              </select>
            </div>
            
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-zinc-300 mb-1">Tempo Disponível por Dia (minutos)</label>
              <input type="number" name="timeAvailable" value={formData.timeAvailable} onChange={handleChange}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-600"
                required placeholder="Ex: 45" />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-xl font-medium transition-colors disabled:opacity-50 mt-4"
          >
            {loading ? 'Salvando...' : 'Salvar Perfil'}
          </button>
          
          {success && (
            <p className="text-emerald-400 text-center text-sm font-medium">Perfil salvo com sucesso!</p>
          )}
        </form>
      </div>
    </div>
  );
}
