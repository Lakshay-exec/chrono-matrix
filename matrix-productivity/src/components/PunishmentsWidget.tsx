import { motion } from 'framer-motion';
import type { PunishmentRecord } from '../types';
import { CheckCircle2, ShieldCheck, Lock, RotateCcw } from 'lucide-react';

interface PunishmentsWidgetProps {
  punishments: PunishmentRecord[];
  onMarkServed: (id: string) => void;
  onOpenResetModal?: () => void;
}

export const PunishmentsWidget: React.FC<PunishmentsWidgetProps> = ({
  punishments,
  onMarkServed,
  onOpenResetModal,
}) => {
  const pending = punishments.filter((p) => !p.served);
  const served = punishments.filter((p) => p.served);

  return (
    <div className="w-full space-y-4">
      {/* Header */}
      <motion.div 
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 sm:p-5 rounded-2xl liquid-glass border border-white/10"
      >
        <div>
          <h2 className="text-xl sm:text-2xl font-bold font-serif-app tracking-tight text-white">
            Discipline Tribunal
          </h2>
          <p className="text-[11px] font-mono opacity-50 mt-0.5 text-white">
            Automated disciplinary sanctions triggered upon 48-hour ritual breaches
          </p>
        </div>

        {/* Global Reset / Fresh Start Button */}
        {onOpenResetModal && (
          <button
            onClick={onOpenResetModal}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-xs font-mono opacity-80 hover:opacity-100 transition-all cursor-pointer self-start sm:self-auto text-white shadow-sm"
            title="Returned after a break? Reset strikes and start fresh today"
          >
            <RotateCcw className="w-3.5 h-3.5 text-cyan-400" />
            <span>Fresh Start / Reset</span>
          </button>
        )}
      </motion.div>

      {/* Active Penalties */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono uppercase tracking-wider opacity-60 text-white">Active Strikes</span>
            {pending.length > 0 ? (
              <span className="px-2.5 py-0.5 rounded-full bg-rose-500/20 text-[10px] font-mono font-bold text-rose-300 border border-rose-500/30">
                {pending.length} Ritual{pending.length > 1 ? 's' : ''} Frozen
              </span>
            ) : (
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-[10px] font-mono font-bold text-emerald-300 border border-emerald-500/30 shadow-[0_0_10px_rgba(16,185,129,0.2)]">
                All Systems Clear
              </span>
            )}
          </div>

          {pending.length > 0 && onOpenResetModal && (
            <button
              onClick={onOpenResetModal}
              className="text-[11px] font-mono text-amber-400 hover:underline cursor-pointer flex items-center gap-1"
            >
              <span>Too many strikes? Reset to today →</span>
            </button>
          )}
        </div>

        {pending.length === 0 ? (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="liquid-glass rounded-3xl p-8 sm:p-12 text-center border border-white/12 space-y-4 shadow-[0_20px_60px_rgba(0,0,0,0.7)] relative overflow-hidden"
          >
            <div className="relative w-16 h-16 mx-auto flex items-center justify-center">
              {/* Pulsing beacon radar rings */}
              <motion.div 
                animate={{ scale: [1, 1.8, 1], opacity: [0.4, 0, 0.4] }}
                transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute inset-0 rounded-2xl bg-emerald-500/20 border border-emerald-500/30"
              />
              <div className="relative w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center shadow-[0_0_20px_rgba(16,185,129,0.3)]">
                <ShieldCheck className="w-6 h-6 text-emerald-400" />
              </div>
            </div>
            <div>
              <h4 className="font-serif-app font-semibold text-xl text-white">Sovereign Discipline Intact</h4>
              <p className="font-serif-app italic text-xs sm:text-sm opacity-60 max-w-md mx-auto text-[#d4d4d8] mt-1">
                No 48-hour breaches recorded. Keep maintaining consistency every single day to prevent your ritual matrix from freezing.
              </p>
            </div>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {pending.map((p, idx) => (
              <motion.div
                key={p.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.08, ease: [0.16, 1, 0.3, 1] }}
                className="liquid-glass rounded-3xl p-5 space-y-3 border-l-2 border-l-rose-500 border-white/12 relative shadow-xl"
              >
                <div className="flex items-center justify-between text-[11px] font-mono">
                  <span className="font-bold text-rose-400 flex items-center gap-1">
                    <Lock className="w-3.5 h-3.5" />
                    2-Day Breach Penalty
                  </span>
                  <span className="opacity-50 text-white">{p.assignedAt.split('T')[0]}</span>
                </div>

                <div>
                  <h4 className="text-base font-semibold text-white font-serif-app">
                    {p.taskName}
                  </h4>
                  <p className="text-[10px] font-mono opacity-50 mt-0.5 text-white">
                    Missed Dates: {p.missedDates.join(', ')}
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10 text-xs font-serif-app italic leading-relaxed text-[#f4f4f5]">
                  "{p.punishmentText}"
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-white/10">
                  <span className="text-[10px] font-mono opacity-40 text-white">
                    Ritual locked until served
                  </span>
                  <button
                    onClick={() => onMarkServed(p.id)}
                    className="px-3.5 py-1.5 rounded-xl bg-white text-black font-mono text-xs font-bold transition-all hover:bg-white/90 flex items-center gap-1.5 cursor-pointer shadow-md"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Serve & Unlock</span>
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Resolved Penalties History */}
      {served.length > 0 && (
        <div className="space-y-2 pt-4">
          <span className="text-xs font-mono uppercase tracking-wider opacity-40">
            Served Penalties History ({served.length})
          </span>
          <div className="space-y-2">
            {served.slice(0, 5).map((p) => (
              <div
                key={p.id}
                className="glass-card rounded-xl p-3 flex items-center justify-between text-xs font-mono opacity-55 hover:opacity-85 transition-opacity"
              >
                <div className="truncate pr-4">
                  <span className="font-bold text-current">{p.taskName}</span>
                  <span className="opacity-60 ml-2 italic text-[11px] font-serif-app">
                    "{p.punishmentText.slice(0, 50)}..."
                  </span>
                </div>
                <span className="text-[10px] text-emerald-400 shrink-0 font-bold">
                  ✓ Served
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
