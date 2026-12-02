/**
 * Lecture de l'export CSV des trades de Topstep (TopstepX, onglet Trades, bouton Export).
 *
 * Une ligne par trade clôturé, en UTF-8 avec BOM :
 *   Id               identifiant du trade chez Topstep
 *   ContractName     contrat à terme : racine + mois + année, ex. MNQZ6 = Micro Nasdaq, décembre 2026
 *   EnteredAt        entrée, MM/JJ/AAAA HH:mm:ss suivi du décalage horaire, ex. -05:00
 *   ExitedAt         sortie, même format
 *   EntryPrice       prix moyen d'entrée
 *   ExitPrice        prix moyen de sortie
 *   Fees             frais de bourse et de régulation, aller-retour, tous contrats compris
 *   PnL              P&L brut en dollars, avant frais et commissions
 *   Size             nombre de contrats
 *   Type             Long ou Short
 *   TradeDay         journée de trading Topstep (heure de Chicago)
 *   TradeDuration    durée, au format j.hh:mm:ss.fffffff
 *   Commissions      commissions, absentes des exports plus anciens
 */

export interface ImportedTrade {
  /** Identifiant Topstep, pour repérer les doublons dans le fichier. */
  externalId: string;
  /** Contrat complet, ex. MNQZ6. */
  contract: string;
  /** Racine du contrat enregistrée comme instrument, ex. MNQ. */
  instrument: string;
  direction: 'long' | 'short';
  date_entree: string;
  date_sortie: string;
  prix_entree: number;
  prix_sortie: number;
  quantite: number;
  /** P&L brut. */
  pl_brut: number;
  /** Frais et commissions additionnés. */
  commission: number;
}

export interface ImportRowError {
  /** Numéro de ligne dans le fichier, en-tête compris. */
  line: number;
  message: string;
}

export interface ImportParseResult {
  trades: ImportedTrade[];
  errors: ImportRowError[];
  /** Erreur qui empêche de lire le fichier entier (format inconnu, trop de lignes). */
  fatal?: string;
}

export const MAX_IMPORT_TRADES = 5000;
export const MAX_IMPORT_FILE_BYTES = 5 * 1024 * 1024;

const REQUIRED_COLUMNS = [
  'Id',
  'ContractName',
  'EnteredAt',
  'ExitedAt',
  'EntryPrice',
  'ExitPrice',
  'Fees',
  'PnL',
  'Size',
  'Type',
] as const;

/** Découpe un CSV (guillemets, retours à la ligne CRLF ou LF) en lignes de cellules. */
export const parseCsv = (text: string): string[][] => {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let quoted = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        quoted = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      quoted = true;
    } else if (ch === ',') {
      row.push(cell);
      cell = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }
  if (cell !== '' || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }
  return rows;
};

const DATE_RE = /^(\d{1,2})\/(\d{1,2})\/(\d{4}) (\d{1,2}):(\d{2}):(\d{2})(?:\.\d+)? ([+-])(\d{2}):(\d{2})$/;

/** « 11/27/2026 09:45:58 -05:00 » vers une date ISO en UTC. */
export const parseTopstepDate = (value: string): string | null => {
  const m = DATE_RE.exec(value.trim());
  if (!m) return null;
  const [, mo, d, y, h, mi, s, sign, oh, om] = m;
  const month = Number(mo);
  const day = Number(d);
  const local = Date.UTC(Number(y), month - 1, day, Number(h), Number(mi), Number(s));
  const check = new Date(local);
  if (check.getUTCMonth() !== month - 1 || check.getUTCDate() !== day || Number(h) > 23) return null;
  const offset = (Number(oh) * 60 + Number(om)) * (sign === '-' ? -1 : 1);
  return new Date(local - offset * 60_000).toISOString();
};

const NUMBER_RE = /^-?\d+(\.\d+)?$/;
const toNumber = (value: string): number | null => (NUMBER_RE.test(value.trim()) ? Number(value.trim()) : null);

const CONTRACT_RE = /^[A-Z0-9]{1,12}$/;
const MONTH_CODE_RE = /^(.+)[FGHJKMNQUVXZ]\d{1,2}$/;

/** MNQZ6 donne MNQ, 6EH7 donne 6E. Un symbole sans mois ni année est gardé tel quel. */
export const contractRoot = (contract: string): string => MONTH_CODE_RE.exec(contract)?.[1] ?? contract;

const round2 = (n: number) => Math.round(n * 100) / 100;

const parseRow = (cells: Record<string, string>): ImportedTrade | string => {
  const contract = cells.ContractName.trim().toUpperCase();
  if (!CONTRACT_RE.test(contract)) return `contrat « ${cells.ContractName} » non reconnu`;

  const type = cells.Type.trim().toLowerCase();
  if (type !== 'long' && type !== 'short') return `sens « ${cells.Type} » non reconnu (Long ou Short attendu)`;

  const entered = parseTopstepDate(cells.EnteredAt);
  const exited = parseTopstepDate(cells.ExitedAt);
  if (!entered) return `date d'entrée « ${cells.EnteredAt} » non reconnue`;
  if (!exited) return `date de sortie « ${cells.ExitedAt} » non reconnue`;
  if (exited < entered) return 'la sortie précède l’entrée';

  const entryPrice = toNumber(cells.EntryPrice);
  const exitPrice = toNumber(cells.ExitPrice);
  const size = toNumber(cells.Size);
  const pnl = toNumber(cells.PnL);
  const fees = toNumber(cells.Fees);
  const commissions = cells.Commissions === undefined || cells.Commissions.trim() === '' ? 0 : toNumber(cells.Commissions);

  if (entryPrice === null || entryPrice <= 0) return 'prix d’entrée invalide';
  if (exitPrice === null || exitPrice <= 0) return 'prix de sortie invalide';
  if (size === null || size <= 0) return 'nombre de contrats invalide';
  if (pnl === null) return 'P&L invalide';
  if (fees === null || fees < 0) return 'frais invalides';
  if (commissions === null || commissions < 0) return 'commissions invalides';

  return {
    externalId: cells.Id.trim(),
    contract,
    instrument: contractRoot(contract),
    direction: type,
    date_entree: entered,
    date_sortie: exited,
    prix_entree: entryPrice,
    prix_sortie: exitPrice,
    quantite: size,
    pl_brut: round2(pnl),
    commission: round2(fees + commissions),
  };
};

export const parseTopstepCsv = (text: string): ImportParseResult => {
  const rows = parseCsv(text.replace(/^﻿/, '')).filter((cells) => cells.some((c) => c.trim() !== ''));
  if (rows.length === 0) return { trades: [], errors: [], fatal: 'Le fichier est vide.' };

  const header = rows[0].map((h) => h.trim());
  const missing = REQUIRED_COLUMNS.filter((col) => !header.includes(col));
  if (missing.length > 0) {
    return {
      trades: [],
      errors: [],
      fatal: `Ce fichier ne ressemble pas à un export Topstep : colonnes manquantes (${missing.join(', ')}).`,
    };
  }
  if (rows.length - 1 > MAX_IMPORT_TRADES) {
    return {
      trades: [],
      errors: [],
      fatal: `Le fichier contient plus de ${MAX_IMPORT_TRADES} trades. Exportez une période plus courte.`,
    };
  }

  const trades: ImportedTrade[] = [];
  const errors: ImportRowError[] = [];
  const seenIds = new Set<string>();

  rows.slice(1).forEach((cells, index) => {
    const line = index + 2;
    const record: Record<string, string> = {};
    header.forEach((col, i) => {
      record[col] = cells[i] ?? '';
    });

    const result = parseRow(record);
    if (typeof result === 'string') {
      errors.push({ line, message: result });
      return;
    }
    if (result.externalId && seenIds.has(result.externalId)) return;
    if (result.externalId) seenIds.add(result.externalId);
    trades.push(result);
  });

  return { trades, errors };
};

export interface ImportSummary {
  count: number;
  firstEntry: string | null;
  lastEntry: string | null;
  netPnl: number;
}

export const summarizeTrades = (trades: ImportedTrade[]): ImportSummary => {
  const dates = trades.map((t) => t.date_entree).sort();
  return {
    count: trades.length,
    firstEntry: dates[0] ?? null,
    lastEntry: dates[dates.length - 1] ?? null,
    netPnl: round2(trades.reduce((sum, t) => sum + t.pl_brut - t.commission, 0)),
  };
};

/** Corps envoyé à POST /api/comptes/:id/trades/import (champs attendus par le serveur uniquement). */
export const toImportPayload = (trades: ImportedTrade[]) => ({
  source: 'topstep' as const,
  trades: trades.map(({ externalId: _id, contract: _contract, ...trade }) => trade),
});
