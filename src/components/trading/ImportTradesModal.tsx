import React, { useEffect, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Modal } from '../ui/Modal';
import barChartIcon from '../../assets/animations/1f4ca.json';
import { Upload, FileText, CheckCircle2, AlertTriangle, Cpu, Info } from 'lucide-react';
import { useToast } from '../../hooks/useToast';
import { useAccounts } from '../../hooks/useAccounts';
import { clickable } from '../../lib/a11y';
import api from '../../lib/api';
import {
  ImportParseResult,
  MAX_IMPORT_FILE_BYTES,
  parseTopstepCsv,
  summarizeTrades,
  toImportPayload,
} from '../../lib/imports/topstep';

interface ImportTradesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

/** Seul Topstep est branché pour l'instant ; les autres plateformes sont annoncées. */
const PLATFORMS = [
  { id: 'topstep', label: 'Topstep', available: true },
  { id: 'mt4', label: 'MT4', available: false },
  { id: 'mt5', label: 'MT5', available: false },
  { id: 'ctrader', label: 'cTrader', available: false },
] as const;

const labelClass = 'block text-[10px] font-bold text-txt-2 uppercase tracking-widest mb-3';

const plural = (n: number, one: string, many: string) => `${n} ${n > 1 ? many : one}`;

const formatPnl = (amount: number) => {
  const abs = Math.abs(amount).toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return `${amount < 0 ? '−' : '+'}$${abs}`;
};

const formatDay = (iso: string) =>
  new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });

const errorMessage = (err: any): string => {
  const data = err?.response?.data;
  return data?.error || data?.errors?.[0] || "L'importation a échoué. Réessayez dans un instant.";
};

export const ImportTradesModal: React.FC<ImportTradesModalProps> = ({ isOpen, onClose }) => {
  const { addToast } = useToast();
  const queryClient = useQueryClient();
  const { accounts } = useAccounts();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const safeAccounts: any[] = Array.isArray(accounts) ? accounts : [];
  const [accountId, setAccountId] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [parsed, setParsed] = useState<ImportParseResult | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  // Compte proposé par défaut : le premier compte actif.
  useEffect(() => {
    if (!accountId && safeAccounts.length > 0) {
      setAccountId((safeAccounts.find((a) => a.statut === 'actif') ?? safeAccounts[0]).id);
    }
  }, [accountId, safeAccounts]);

  const reset = () => {
    setFile(null);
    setParsed(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const close = () => {
    reset();
    onClose();
  };

  const selectFile = async (selected: File | undefined) => {
    if (!selected) return;
    setFile(selected);
    if (!/\.csv$/i.test(selected.name)) {
      setParsed({ trades: [], errors: [], fatal: 'Choisissez le fichier .csv exporté depuis Topstep.' });
      return;
    }
    if (selected.size > MAX_IMPORT_FILE_BYTES) {
      setParsed({ trades: [], errors: [], fatal: 'Le fichier dépasse 5 Mo. Exportez une période plus courte.' });
      return;
    }
    setParsed(parseTopstepCsv(await selected.text()));
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    selectFile(e.dataTransfer.files?.[0]);
  };

  const trades = parsed?.trades ?? [];
  const summary = summarizeTrades(trades);
  const canImport = Boolean(accountId) && trades.length > 0 && !isUploading;

  const handleImport = async () => {
    if (!canImport) return;
    setIsUploading(true);
    try {
      const { data } = await api.post(`/api/comptes/${accountId}/trades/import`, toImportPayload(trades));
      const { imported, duplicates } = data.data as { imported: number; duplicates: number };

      if (imported === 0) {
        addToast('Aucun nouveau trade : ils sont déjà tous dans ce compte.', 'info');
      } else {
        const skipped = duplicates > 0 ? `, ${plural(duplicates, 'déjà présent ignoré', 'déjà présents ignorés')}` : '';
        addToast(`${plural(imported, 'trade importé', 'trades importés')}${skipped}.`, 'success');
      }

      for (const queryKey of [['trades'], ['trades-journaling-status'], ['accounts'], ['dashboard']]) {
        queryClient.invalidateQueries({ queryKey });
      }
      close();
    } catch (err) {
      addToast(errorMessage(err), 'error');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={close}
      title="Importer un historique de trades"
      animationData={barChartIcon}
      footer={
        <div className="flex gap-3 justify-end">
          <button onClick={close} className="btn-ghost" disabled={isUploading}>Annuler</button>
          <button onClick={handleImport} className="btn-primary flex items-center gap-2" disabled={!canImport}>
            {isUploading ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Importation...
              </span>
            ) : (
              <>
                <Upload size={16} />
                {trades.length > 0 ? `Importer ${plural(trades.length, 'trade', 'trades')}` : "Lancer l'importation"}
              </>
            )}
          </button>
        </div>
      }
    >
      <div className="space-y-6 p-1">
        {/* Plateforme */}
        <div>
          <p className={`${labelClass} flex items-center gap-2`}>
            <Cpu size={12} /> Plateforme source
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {PLATFORMS.map((plat) => (
              <button
                key={plat.id}
                type="button"
                disabled={!plat.available}
                aria-pressed={plat.available}
                title={plat.available ? undefined : 'Import pas encore disponible'}
                className={`py-3 px-4 rounded-xl text-sm font-bold border transition-all ${
                  plat.available
                    ? 'border-accent bg-accent/10 text-accent'
                    : 'border-border bg-bg text-txt-3 cursor-not-allowed'
                }`}
              >
                {plat.label}
                {!plat.available && <span className="block text-[10px] font-medium">Bientôt</span>}
              </button>
            ))}
          </div>
        </div>

        {/* Compte */}
        <div>
          <label htmlFor="import-account" className={labelClass}>Compte de destination</label>
          {safeAccounts.length > 0 ? (
            <select
              id="import-account"
              value={accountId}
              onChange={(e) => setAccountId(e.target.value)}
              className="w-full rounded-xl border border-border bg-bg px-4 py-3 text-sm text-txt"
            >
              {safeAccounts.map((a) => (
                <option key={a.id} value={a.id}>{a.nom}</option>
              ))}
            </select>
          ) : (
            <p className="text-xs text-txt-2">Créez d'abord un compte de trading pour y importer vos trades.</p>
          )}
        </div>

        {/* Fichier */}
        <div>
          <p className={labelClass}>Fichier CSV Topstep</p>
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDrop}
            {...clickable(() => fileInputRef.current?.click())}
            className={`border-2 border-dashed rounded-2xl p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-all ${
              trades.length > 0 ? 'border-win/50 bg-win/5' : 'border-border hover:border-accent/50 hover:bg-elevated/50'
            }`}
          >
            <input
              type="file"
              ref={fileInputRef}
              className="hidden"
              accept=".csv,text/csv"
              aria-label="Fichier CSV Topstep"
              onChange={(e) => selectFile(e.target.files?.[0])}
            />

            {file ? (
              <>
                <div className="w-12 h-12 rounded-full bg-win/20 flex items-center justify-center text-win mb-4">
                  <CheckCircle2 size={24} />
                </div>
                <h4 className="font-bold text-txt break-all">{file.name}</h4>
                <p className="text-xs text-txt-3 mt-1">{(file.size / 1024).toFixed(1)} Ko</p>
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); reset(); }}
                  className="mt-4 text-xs font-bold text-loss hover:text-loss/80 uppercase tracking-widest"
                >
                  Retirer le fichier
                </button>
              </>
            ) : (
              <>
                <div className="w-12 h-12 rounded-full bg-elevated flex items-center justify-center text-txt-2 mb-4">
                  <FileText size={24} />
                </div>
                <h4 className="font-bold text-txt">Glissez-déposez votre fichier ici</h4>
                <p className="text-xs text-txt-3 mt-1 max-w-[260px]">Export CSV des trades Topstep. Taille max : 5 Mo.</p>
                <span className="mt-4 py-2 px-4 bg-surface border border-border rounded-lg text-xs font-bold">
                  Parcourir les fichiers
                </span>
              </>
            )}
          </div>
        </div>

        {/* Résultat de la lecture */}
        {parsed?.fatal && (
          <div role="alert" className="p-4 rounded-xl bg-loss/5 border border-loss/20 flex gap-3 text-xs text-txt">
            <AlertTriangle size={16} className="text-loss shrink-0 mt-0.5" />
            {parsed.fatal}
          </div>
        )}

        {trades.length > 0 && (
          <div role="status" className="rounded-xl border border-border bg-bg p-4 text-sm">
            <p className="font-bold text-txt">{plural(summary.count, 'trade prêt', 'trades prêts')} à importer</p>
            {summary.firstEntry && summary.lastEntry && (
              <p className="mt-1 text-xs text-txt-2">
                Du {formatDay(summary.firstEntry)} au {formatDay(summary.lastEntry)}
              </p>
            )}
            <p className="mt-1 text-xs text-txt-2">
              P&L net, frais et commissions déduits :{' '}
              <span className={`font-bold ${summary.netPnl < 0 ? 'text-loss' : 'text-win'}`}>{formatPnl(summary.netPnl)}</span>
            </p>
            <p className="mt-2 text-xs text-txt-3">Les trades déjà présents dans le compte seront ignorés.</p>
          </div>
        )}

        {parsed && parsed.errors.length > 0 && (
          <div className="p-4 rounded-xl bg-accent/5 border border-accent/20 text-xs text-txt-2">
            <p className="font-bold text-txt">{plural(parsed.errors.length, 'ligne ignorée', 'lignes ignorées')}</p>
            <ul className="mt-2 space-y-1">
              {parsed.errors.slice(0, 3).map((err) => (
                <li key={err.line}>Ligne {err.line} : {err.message}</li>
              ))}
            </ul>
          </div>
        )}

        {!parsed && (
          <div className="p-4 rounded-xl bg-accent/5 border border-accent/20 flex gap-3">
            <Info size={16} className="text-accent shrink-0 mt-0.5" />
            <p className="text-xs text-txt-2">
              Sur TopstepX, ouvrez l'onglet Trades en bas de l'écran, choisissez la période, puis cliquez sur Export.
            </p>
          </div>
        )}
      </div>
    </Modal>
  );
};
