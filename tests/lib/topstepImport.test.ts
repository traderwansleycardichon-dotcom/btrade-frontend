import { describe, it, expect } from 'vitest';
import {
  MAX_IMPORT_TRADES,
  contractRoot,
  parseCsv,
  parseTopstepCsv,
  parseTopstepDate,
  summarizeTrades,
  toImportPayload,
} from '@/lib/imports/topstep';

const HEADER =
  'Id,ContractName,EnteredAt,ExitedAt,EntryPrice,ExitPrice,Fees,PnL,Size,Type,TradeDay,TradeDuration,Commissions';
// Trades fictifs, au format exact de l'export Topstep.
const LONG_LOSS =
  '1001,MNQZ6,11/27/2026 09:45:58 -05:00,11/27/2026 09:46:05 -05:00,26337.250000000,26304.250000000,3.6000,-330.000000000,5,Long,11/27/2026 00:00:00 -06:00,00:00:07.0934540,2.5000';
const SHORT_WIN =
  '1002,ESH7,12/01/2026 10:02:11 -05:00,12/01/2026 10:30:00 -05:00,6050.500000000,6040.250000000,2.8000,1025.000000000,2,Short,12/01/2026 00:00:00 -06:00,00:27:49.0000000,0.0000';

const csv = (...lines: string[]) => `﻿${[HEADER, ...lines].join('\r\n')}\r\n`;

describe('Import Topstep', () => {
  it("lit l'export : dates en UTC, racine du contrat, P&L brut, frais et commissions additionnés", () => {
    const { trades, errors, fatal } = parseTopstepCsv(csv(LONG_LOSS));

    expect(fatal).toBeUndefined();
    expect(errors).toEqual([]);
    expect(trades).toEqual([
      {
        externalId: '1001',
        contract: 'MNQZ6',
        instrument: 'MNQ',
        direction: 'long',
        date_entree: '2026-11-27T14:45:58.000Z',
        date_sortie: '2026-11-27T14:46:05.000Z',
        prix_entree: 26337.25,
        prix_sortie: 26304.25,
        quantite: 5,
        pl_brut: -330,
        commission: 6.1,
      },
    ]);
  });

  it('accepte un export plus ancien sans colonne Commissions', () => {
    const header = 'Id,ContractName,EnteredAt,ExitedAt,EntryPrice,ExitPrice,Fees,PnL,Size,Type';
    const row = '7,MESZ6,11/27/2026 09:45:58 -05:00,11/27/2026 09:50:00 -05:00,6000,6001,1.24,10,2,Short';
    const { trades, errors } = parseTopstepCsv(`${header}\n${row}\n`);

    expect(errors).toEqual([]);
    expect(trades[0]).toMatchObject({ instrument: 'MES', direction: 'short', commission: 1.24 });
  });

  it('refuse un fichier qui ne vient pas de Topstep', () => {
    const { trades, fatal } = parseTopstepCsv('Date,Symbol,Profit\n2026-11-27,EURUSD,12\n');

    expect(trades).toEqual([]);
    expect(fatal).toMatch(/colonnes manquantes/);
  });

  it('signale les lignes illisibles avec leur numéro et garde les autres', () => {
    const broken = LONG_LOSS.replace('Long', 'Buy');
    const { trades, errors } = parseTopstepCsv(csv(broken, SHORT_WIN));

    expect(trades.map((t) => t.externalId)).toEqual(['1002']);
    expect(errors).toEqual([{ line: 2, message: expect.stringMatching(/sens « Buy »/) }]);
  });

  it('ne garde qu’une fois un même identifiant Topstep', () => {
    expect(parseTopstepCsv(csv(LONG_LOSS, LONG_LOSS)).trades).toHaveLength(1);
  });

  it(`refuse plus de ${MAX_IMPORT_TRADES} trades`, () => {
    const lines = Array.from({ length: MAX_IMPORT_TRADES + 1 }, (_, i) => LONG_LOSS.replace('1001', String(i)));
    expect(parseTopstepCsv(csv(...lines)).fatal).toMatch(/plus de 5000 trades/);
  });

  it('convertit les dates avec leur décalage horaire et refuse les dates impossibles', () => {
    expect(parseTopstepDate('11/27/2026 09:45:58 -05:00')).toBe('2026-11-27T14:45:58.000Z');
    expect(parseTopstepDate('07/01/2026 17:00:00 -04:00')).toBe('2026-07-01T21:00:00.000Z');
    expect(parseTopstepDate('02/30/2026 09:00:00 -05:00')).toBeNull();
    expect(parseTopstepDate('2026-11-27 09:45:58')).toBeNull();
  });

  it('retrouve la racine des contrats à terme', () => {
    expect(contractRoot('MNQZ6')).toBe('MNQ');
    expect(contractRoot('6EH7')).toBe('6E');
    expect(contractRoot('ZNZ26')).toBe('ZN');
    expect(contractRoot('MGC')).toBe('MGC');
  });

  it('découpe les cellules entre guillemets', () => {
    expect(parseCsv('a,"b, c","d ""e"""\n')).toEqual([['a', 'b, c', 'd "e"']]);
  });

  it('résume la période et le P&L net, et n’envoie au serveur que les champs attendus', () => {
    const { trades } = parseTopstepCsv(csv(LONG_LOSS, SHORT_WIN));

    expect(summarizeTrades(trades)).toEqual({
      count: 2,
      firstEntry: '2026-11-27T14:45:58.000Z',
      lastEntry: '2026-12-01T15:02:11.000Z',
      netPnl: -336.1 + 1022.2,
    });
    const payload = toImportPayload(trades);
    expect(payload.source).toBe('topstep');
    expect(Object.keys(payload.trades[0]).sort()).toEqual(
      ['commission', 'date_entree', 'date_sortie', 'direction', 'instrument', 'pl_brut', 'prix_entree', 'prix_sortie', 'quantite'].sort(),
    );
  });
});
