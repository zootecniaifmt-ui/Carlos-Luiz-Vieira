import { motion } from 'motion/react';

export default function Splash() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-zinc-950">
      <motion.div 
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="flex flex-col items-center gap-4"
      >
        <div className="w-20 h-20 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-2xl shadow-indigo-600/20">
          <span className="text-4xl font-bold text-white">F</span>
        </div>
        <h1 className="text-2xl font-bold text-white tracking-tight">FitAI Pro</h1>
        <div className="w-6 h-6 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin mt-4"></div>
      </motion.div>
    </div>
  );
}
