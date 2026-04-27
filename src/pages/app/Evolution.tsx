import { useState } from 'react';
import { useAuthStore } from '../../store/authStore';
import { db } from '../../lib/firebase';
import { collection, query, where, getDocs, doc, setDoc } from 'firebase/firestore';
import { LineChart, Upload, Camera, BrainCircuit } from 'lucide-react';
import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

interface EvolutionEntry {
  id?: string;
  date: number;
  photoUrl: string; // Storing base64 here for MVP. In prod use Storage.
  analysis: string;
  estimatedFat?: number;
}

export default function Evolution() {
  const { appUser } = useAuthStore();
  const [entries, setEntries] = useState<EvolutionEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        // Warning: This is a base64 string. 
        // In a real app we upload to Firebase Storage, but here we'll use it to send to Gemini directly
        // and avoid storing huge files in firestore. We'll store a placeholder URL or small base64.
        setSelectedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const analyzePhoto = async () => {
    if (!appUser || !selectedImage) return;
    setAnalyzing(true);
    
    try {
      // Clean base64 string for Gemini API
      const base64Data = selectedImage.substring(selectedImage.indexOf(',') + 1);

      const prompt = `Analise esta foto do corpo de um aluno.
      Objetivo dele(a): ${appUser.goal}.
      Avalie de forma profissional e motivadora:
      - Pontos fortes do físico atual.
      - Grupos musculares que precisam de mais foco.
      - Estimativa visual (um palpite educado) do percentual de gordura corporal.
      - Dica principal para esta semana.
      
      Retorne APENAS um JSON válido neste formato:
      {
        "analysis": "Sua análise detalhada aqui.",
        "estimatedFat": 18
      }`;

      // Call Gemini Vision
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-pro', // use pro for better vision reasoning
        contents: [
          { inlineData: { data: base64Data, mimeType: "image/jpeg" } },
          prompt
        ],
        config: {
          responseMimeType: "application/json",
        }
      });

      const data = JSON.parse(response.text || '{}');
      
      if (data.analysis) {
        const fullEntry = {
          userId: appUser.id,
          date: Date.now(),
          photoUrl: 'photo', // We will not store the base64 string in Firestore to avoid 1mb limit
          analysis: data.analysis,
          estimatedFat: data.estimatedFat,
        };
        
        const newDocRef = doc(collection(db, 'evolutions'));
        await setDoc(newDocRef, fullEntry);
        
        setEntries([fullEntry, ...entries]);
        setSelectedImage(null);
      }
    } catch (err) {
      console.error('Error analyzing photo', err);
      alert('Erro ao analisar foto. Tente novamente.');
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="p-4 md:p-8 max-w-5xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Evolução Corporal</h1>
        <p className="text-zinc-400">Acompanhe seus resultados com IA.</p>
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 md:p-8">
        <h2 className="text-xl font-bold text-white mb-6">Nova Análise IA</h2>
        
        {!selectedImage ? (
          <div className="w-full flex-col h-64 border-2 border-dashed border-zinc-700 rounded-2xl flex items-center justify-center hover:border-indigo-500 hover:bg-indigo-500/5 transition-all relative">
            <input 
              type="file" 
              accept="image/*" 
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              onChange={handleImageChange}
            />
            <Camera className="w-12 h-12 text-zinc-500 mb-4" />
            <p className="text-zinc-300 font-medium text-center px-4">Tire uma foto ou selecione da galeria</p>
            <p className="text-sm text-zinc-500 mt-2">Corpo inteiro para melhor avaliação</p>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="relative h-64 w-full md:w-64 rounded-2xl overflow-hidden border border-zinc-700 mx-auto">
               <img src={selectedImage} alt="Corpo" className="w-full h-full object-cover" />
               <button 
                 onClick={() => setSelectedImage(null)}
                 className="absolute top-2 right-2 bg-black/50 p-2 rounded-full text-white hover:bg-black/80 transition-colors"
               >
                 X
               </button>
            </div>
            
            <button
              onClick={analyzePhoto}
              disabled={analyzing}
              className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-xl font-medium transition-colors disabled:opacity-50"
            >
              {analyzing ? <BrainCircuit className="w-5 h-5 animate-pulse" /> : <LineChart className="w-5 h-5" />}
              {analyzing ? 'Analisando Corpo com IA...' : 'Analisar e Salvar'}
            </button>
          </div>
        )}
      </div>

      {entries.length > 0 && (
         <div className="space-y-6 mt-12">
           <h2 className="text-xl font-bold text-white">Histórico de Análises</h2>
           {entries.map((entry, i) => (
             <div key={i} className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
               <div className="flex justify-between items-center mb-4">
                 <span className="text-zinc-500 text-sm">{new Date(entry.date).toLocaleDateString()}</span>
                 {entry.estimatedFat && (
                   <span className="bg-indigo-500/10 text-indigo-400 px-3 py-1 rounded-full text-sm font-medium">
                     Gordura Estimada: {entry.estimatedFat}%
                   </span>
                 )}
               </div>
               <p className="text-zinc-300 leading-relaxed">{entry.analysis}</p>
             </div>
           ))}
         </div>
      )}
    </div>
  );
}
