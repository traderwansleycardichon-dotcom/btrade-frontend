import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '../../utils/test-utils';
import userEvent from '@testing-library/user-event';
import { ImportTradesModal } from '@/components/trading/ImportTradesModal';
import api from '@/lib/api';

vi.mock('@/lib/api', () => ({
  default: { get: vi.fn(), post: vi.fn() },
}));

const HEADER =
  'Id,ContractName,EnteredAt,ExitedAt,EntryPrice,ExitPrice,Fees,PnL,Size,Type,TradeDay,TradeDuration,Commissions';
const ROW =
  '1001,MNQZ6,11/27/2026 09:45:58 -05:00,11/27/2026 09:46:05 -05:00,26337.250000000,26304.250000000,3.6000,-330.000000000,5,Long,11/27/2026 00:00:00 -06:00,00:00:07.0934540,2.5000';

const csvFile = (content: string, name = 'trades_export.csv') => new File([content], name, { type: 'text/csv' });

describe('ImportTradesModal', () => {
  beforeEach(() => {
    vi.mocked(api.get).mockImplementation(async (url: string) =>
      url === '/api/comptes'
        ? { data: { data: [{ id: 'acc-1', nom: 'Combine 50K', statut: 'actif' }] } }
        : Promise.reject(new Error('offline')),
    );
    vi.mocked(api.post).mockResolvedValue({ data: { data: { imported: 1, duplicates: 0, total: 1 } } });
  });

  it('lit un export Topstep, montre le résumé puis importe sur le compte choisi', async () => {
    const onClose = vi.fn();
    render(<ImportTradesModal isOpen onClose={onClose} />);

    await waitFor(() => expect(screen.getByLabelText(/compte de destination/i)).toHaveValue('acc-1'));
    await userEvent.upload(screen.getByLabelText('Fichier CSV Topstep'), csvFile(`﻿${HEADER}\r\n${ROW}\r\n`));

    expect(await screen.findByText(/1 trade prêt à importer/i)).toBeInTheDocument();
    expect(screen.getByText('−$336,10')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: /importer 1 trade/i }));

    expect(api.post).toHaveBeenCalledWith('/api/comptes/acc-1/trades/import', {
      source: 'topstep',
      trades: [expect.objectContaining({ instrument: 'MNQ', direction: 'long', quantite: 5, pl_brut: -330, commission: 6.1 })],
    });
    await waitFor(() => expect(onClose).toHaveBeenCalled());
  });

  it("explique pourquoi un fichier qui n'est pas un export Topstep est refusé", async () => {
    render(<ImportTradesModal isOpen onClose={vi.fn()} />);

    await userEvent.upload(screen.getByLabelText('Fichier CSV Topstep'), csvFile('Date,Symbol,Profit\n2026-11-27,EURUSD,12\n'));

    expect(await screen.findByRole('alert')).toHaveTextContent(/colonnes manquantes/i);
    expect(screen.getByRole('button', { name: /lancer l'importation/i })).toBeDisabled();
    expect(api.post).not.toHaveBeenCalled();
  });

  it("n'annonce pas d'import pour les plateformes pas encore branchées", () => {
    render(<ImportTradesModal isOpen onClose={vi.fn()} />);

    expect(screen.getByRole('button', { name: /mt5/i })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Topstep' })).toBeEnabled();
  });
});
