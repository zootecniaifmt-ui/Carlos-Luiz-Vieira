import { useState, useEffect } from 'react';
import { useAuthStore } from '../../store/authStore';
import { db } from '../../lib/firebase';
import { collection, query, where, getDocs, doc, setDoc } from 'firebase/firestore';
import { Dumbbell, Plus, RefreshCw, PlayCircle } from 'lucide-react';
import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

interface Exercise {
  name: string;
  sets: number;
  reps: string;
  weight: string;
  rest: string;
}

interface WorkoutPlan {
  id?: string;
  title: string;
  date: number;
  exercises: Exercise[];
}

export default function Workout() {
  const { appUser } = useAuthStore();
  const [workout, setWorkout] = useState<WorkoutPlan | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    fetchWorkout();
  }, [appUser]);

  const fetchWorkout = async () => {
    if (!appUser) return;
    try {
      const q = query(collection(db, 'workouts'), where('userId', '==', appUser.id));
      const snapshot = await getDocs(q);
      
      if (!snapshot.empty) {
        // Just get the most recent or first one for simplicity
        const docData = snapshot.docs[0];
        setWorkout({ id: docData.id, ...docData.data() } as WorkoutPlan);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const generateWorkout = async () => {
    if (!appUser) return;
    setGenerating(true);
    
    try {
      const prompt = `Crie um treino em português do Brasil, focado em ${appUser.goal}, para uma pessoa de ${appUser.profile?.age || 30} anos, sexo ${appUser.profile?.gender || 'não especificado'}, pesando ${appUser.profile?.weight || 70}kg e com altura de ${appUser.profile?.height || 170}cm. O nível de treinamento é ${appUser.profile?.trainingLevel || 'iniciante'} e vai treinar em ${appUser.profile?.locationType === 'home' ? 'casa' : 'academia'}. Tempo disponível: ${appUser.profile?.timeAvailable || 45} minutos.
      
      Retorne APENAS um JSON válido neste formato:
      {
        "title": "Nome do Treino (ex: Treino A - Pernas e Glúteos)",
        "exercises": [
          { "name": "Nome do exercício", "sets": 3, "reps": "10 a 12", "weight": "Carga sugerida", "rest": "60s" }
        ]
      }`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          responseMimeType: "application/json",
        }
      });

      const data = JSON.parse(response.text || '{}');
      
      if (data.title && data.exercises) {
        const fullWorkout = {
          userId: appUser.id,
          date: Date.now(),
          title: data.title,
          exercises: data.exercises,
        };
        
        const newDocRef = doc(collection(db, 'workouts'));
        await setDoc(newDocRef, fullWorkout);
        
        setWorkout({ id: newDocRef.id, ...fullWorkout });
      }
    } catch (err) {
      console.error('Error generating workout', err);
      alert('Erro ao gerar treino. Tente novamente.');
    } finally {
      setGenerating(false);
    }
  };

  if (loading) return <div className="p-8 text-zinc-400 text-center">Carregando treinos...</div>;

  return (
    <div className="p-4 md:p-8 max-w-5xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Seu Treino Personalizado</h1>
          <p className="text-zinc-400">Gerado por Inteligência Artificial</p>
        </div>
        
        <button
          onClick={generateWorkout}
          disabled={generating}
          className="flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-lg font-medium transition-colors disabled:opacity-50"
        >
          {generating ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Plus className="w-5 h-5" />}
          {generating ? 'Gerando...' : 'Novo Treino IA'}
        </button>
      </div>

      {!workout ? (
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-12 text-center">
          <Dumbbell className="w-16 h-16 text-zinc-700 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-white mb-2">Nenhum treino ativo</h2>
          <p className="text-zinc-400 mb-6 max-w-md mx-auto">
            Clique no botão acima para a Inteligência artificial gerar seu primeiro treino baseado no seu perfil e objetivos.
          </p>
        </div>
      ) : (
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden">
          <div className="p-6 border-b border-zinc-800 bg-zinc-950/50">
            <h2 className="text-xl font-bold text-white">{workout.title}</h2>
            <p className="text-sm text-zinc-500 mt-1">Foco: {appUser?.goal}</p>
          </div>
          
          <div className="p-6 space-y-4">
            {workout.exercises.map((ex, i) => (
              <div key={i} className="flex flex-col md:flex-row md:items-center justify-between p-4 bg-zinc-950 border border-zinc-800 rounded-xl gap-4 hover:border-indigo-500/50 transition-colors">
                 <div className="flex items-start gap-4">
                   <div className="w-10 h-10 rounded-lg bg-indigo-600/10 flex items-center justify-center shrink-0">
                     <span className="font-bold text-indigo-400">{i + 1}</span>
                   </div>
                   <div>
                     <h3 className="text-lg font-medium text-white">{ex.name}</h3>
                     <div className="flex flex-wrap gap-3 mt-2 text-sm">
                       <span className="text-zinc-400"><strong className="text-zinc-300">Séries:</strong> {ex.sets}</span>
                       <span className="text-zinc-400"><strong className="text-zinc-300">Reps:</strong> {ex.reps}</span>
                       <span className="text-zinc-400"><strong className="text-zinc-300">Carga:</strong> {ex.weight}</span>
                       <span className="text-zinc-400"><strong className="text-zinc-300">Descanso:</strong> {ex.rest}</span>
                     </div>
                   </div>
                 </div>
                 
                 <button className="flex items-center justify-center gap-2 text-indigo-400 hover:text-indigo-300 bg-indigo-400/10 p-2 md:px-4 md:py-2 rounded-lg transition-colors whitespace-nowrap">
                   <PlayCircle className="w-5 h-5" />
                   <span className="hidden md:inline font-medium">Ver Vídeo</span>
                 </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
