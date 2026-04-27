import { useState, useEffect } from 'react';
import { useAuthStore } from '../../store/authStore';
import { db } from '../../lib/firebase';
import { collection, query, where, getDocs, doc, setDoc } from 'firebase/firestore';
import { Apple, Plus, RefreshCw, Droplets, Beef, Flame } from 'lucide-react';
import { GoogleGenAI } from '@google/genai';
import Markdown from 'react-markdown';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

interface DietPlan {
  id?: string;
  date: number;
  calories: number;
  protein: number;
  water: number;
  description: string;
}

export default function Diet() {
  const { appUser } = useAuthStore();
  const [diet, setDiet] = useState<DietPlan | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    fetchDiet();
  }, [appUser]);

  const fetchDiet = async () => {
    if (!appUser) return;
    try {
      const q = query(collection(db, 'diets'), where('userId', '==', appUser.id));
      const snapshot = await getDocs(q);
      
      if (!snapshot.empty) {
        const docData = snapshot.docs[0];
        setDiet({ id: docData.id, ...docData.data() } as DietPlan);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const generateDiet = async () => {
    if (!appUser) return;
    setGenerating(true);
    
    try {
      const prompt = `Crie um plano alimentar básico em português do Brasil, focado em ${appUser.goal}, para uma pessoa de ${appUser.profile?.age || 30} anos, pesando ${appUser.profile?.weight || 70}kg e com altura de ${appUser.profile?.height || 170}cm.

      Retorne APENAS um JSON válido neste formato:
      {
        "calories": 2000,
        "protein": 150,
        "water": 3,
        "description": "Texto estruturado usando Markdown com refeições (Café, Almoço, Lanche, Jantar) e lista de alimentos."
      }
      Observação: "water" deve ser um número em litros (ex: 3.5).
      "calories" e "protein" devem ser inteiros (gramas/kcal).
      `;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          responseMimeType: "application/json",
        }
      });

      const data = JSON.parse(response.text || '{}');
      
      if (data.calories && data.description) {
        const fullDiet = {
          userId: appUser.id,
          date: Date.now(),
          calories: data.calories,
          protein: data.protein,
          water: data.water,
          description: data.description,
        };
        
        const newDocRef = doc(collection(db, 'diets'));
        await setDoc(newDocRef, fullDiet);
        
        setDiet({ id: newDocRef.id, ...fullDiet });
      }
    } catch (err) {
      console.error('Error generating diet', err);
      alert('Erro ao gerar dieta. Tente novamente.');
    } finally {
      setGenerating(false);
    }
  };

  if (loading) return <div className="p-8 text-zinc-400 text-center">Carregando plano...</div>;

  return (
    <div className="p-4 md:p-8 max-w-5xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Nutrição & Dieta</h1>
          <p className="text-zinc-400">Plano alimentar sugerido</p>
        </div>
        
        <button
          onClick={generateDiet}
          disabled={generating}
          className="flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-lg font-medium transition-colors disabled:opacity-50"
        >
          {generating ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Plus className="w-5 h-5" />}
          {generating ? 'Calculando...' : 'Gerar Plano IA'}
        </button>
      </div>

      {!diet ? (
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-12 text-center">
          <Apple className="w-16 h-16 text-zinc-700 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-white mb-2">Sem dieta no momento</h2>
          <p className="text-zinc-400 mb-6 max-w-md mx-auto">
            Gere uma sugestão inicial de plano alimentar e hidratação baseada no seu corpo atual.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
             <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 flex flex-col justify-center items-center">
               <Flame className="w-8 h-8 text-rose-500 mb-2" />
               <h3 className="text-zinc-400 text-sm font-medium mb-1">Calorias (Meta)</h3>
               <p className="text-3xl font-bold text-white">{diet.calories} <span className="text-lg text-zinc-500">kcal</span></p>
             </div>
             
             <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 flex flex-col justify-center items-center">
               <Beef className="w-8 h-8 text-amber-500 mb-2" />
               <h3 className="text-zinc-400 text-sm font-medium mb-1">Proteína</h3>
               <p className="text-3xl font-bold text-white">{diet.protein} <span className="text-lg text-zinc-500">g</span></p>
             </div>

             <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 flex flex-col justify-center items-center">
               <Droplets className="w-8 h-8 text-blue-500 mb-2" />
               <h3 className="text-zinc-400 text-sm font-medium mb-1">Água Diária</h3>
               <p className="text-3xl font-bold text-white">{diet.water} <span className="text-lg text-zinc-500">L</span></p>
             </div>
          </div>

          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 md:p-8">
            <h2 className="text-xl font-bold text-white mb-6">Sugestão de Refeições</h2>
            <div className="prose prose-invert max-w-none text-zinc-300">
               <Markdown>{diet.description}</Markdown>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
