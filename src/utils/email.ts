import { PRODUCT_VARIANTS, type ProductVariant } from '../data/products';

export const ORDER_ID_REGEX = /^[a-zA-Z0-9_-]+$/;
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const ORDER_ID_MIN_LENGTH = 4;
export const ORDER_ID_MAX_LENGTH = 64;
export const EMAIL_MIN_LENGTH = 5;
export const EMAIL_MAX_LENGTH = 160;
export const RECIPIENT_NAME_MAX_LENGTH = 100;
export const NOTE_MAX_LENGTH = 500;
export const QUANTITY_MIN = 1;
export const QUANTITY_MAX = 10;

export type OrderStatus = 'skickad' | 'sedd';

export interface PukOrder {
  id: string;
  createdAt: string;
  variantId: ProductVariant['id'];
  quantity: number;
  recipientEmail: string;
  recipientName: string;
  note: string;
  price?: number;
  status?: OrderStatus;
}

const STORAGE_KEY = 'puk_puk_puk_orders_v1';

export function getVariantById(id: ProductVariant['id']): ProductVariant {
  return PRODUCT_VARIANTS.find((v) => v.id === id) ?? PRODUCT_VARIANTS[0];
}

export function generateOrderId(): string {
  const year = new Date().getFullYear();
  const suffix = Math.floor(100000 + Math.random() * 900000);
  return `PUK-${year}-${suffix}`;
}

export function formatSwedishDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return 'Okänt datum';
  }
  return new Intl.DateTimeFormat('sv-SE', {
    dateStyle: 'long',
    timeStyle: 'short',
  }).format(date);
}

export function formatCompactSwedishDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return '—';
  }
  return new Intl.DateTimeFormat('sv-SE', {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(date);
}

export function loadOrders(): PukOrder[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveOrders(orders: PukOrder[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
  } catch {
    // Ignore storage quota errors in restricted browsing modes
  }
}

export function buildEmailSubject(order: PukOrder): string {
  const variant = getVariantById(order.variantId);
  return `Ditt digitala recept: ${variant.name} (${order.id})`;
}

export function buildPlainTextEmail(order: PukOrder): string {
  const variant = getVariantById(order.variantId);
  const formattedDate = formatSwedishDate(order.createdAt);
  const recipientDisplay = order.recipientName.trim() || 'Mottagare';

  const lines: string[] = [
    `Hej ${recipientDisplay},`,
    '',
    `Tack för din kostnadsfria beställning av ${variant.name}.`,
    'Här nedan följer ditt digitala e-recept och din bipacksedel.',
    '',
    '----------------------------------------',
    `Ordernummer:  ${order.id}`,
    `Datum:        ${formattedDate}`,
    `Preparat:     ${variant.name} (${variant.strength})`,
    `Antal doser:  ${order.quantity} st`,
    `Pris totalt:  0 kr`,
    `Mottagare:    ${recipientDisplay} <${order.recipientEmail}>`,
    '----------------------------------------',
  ];

  if (order.note.trim()) {
    lines.push('', 'Personlig anteckning / orsak:', order.note.trim());
  }

  lines.push(
    '',
    'DOSERING',
    variant.dosage,
    '',
    'VERKSAMMA SKÄMTÄMNEN',
    ...variant.activeIngredients.map((item) => `- ${item}`),
    '',
    'MÖJLIGA BIVERKNINGAR',
    ...variant.sideEffects.map((item) => `- ${item}`),
    '',
    'FÖRVARING',
    variant.storage,
    '',
    '----------------------------------------',
    'Obs: Puk Puk Puk är ett helt fiktivt digitalt skämtläkemedel',
    'och ersätter aldrig riktig medicin eller sjukvårdsrådgivning.',
    '',
    'Vänliga hälsningar,',
    'Puk Puk Puk Digitalt Apotek',
    'recept@pukpukpuk.example',
  );

  return lines.join('\n');
}

export function buildMailtoHref(order: PukOrder): string {
  const subject = encodeURIComponent(buildEmailSubject(order));
  const body = encodeURIComponent(buildPlainTextEmail(order));
  return `mailto:${encodeURIComponent(order.recipientEmail)}?subject=${subject}&body=${body}`;
}

export function buildEmlContent(order: PukOrder): string {
  const subject = buildEmailSubject(order);
  const body = buildPlainTextEmail(order).replace(/\n/g, '\r\n');
  const parsedDate = new Date(order.createdAt);
  const rfcDate = Number.isNaN(parsedDate.getTime())
    ? new Date().toUTCString()
    : parsedDate.toUTCString();
  const safeName = order.recipientName.trim().replace(/[\r\n"]/g, '');
  const toHeader = safeName
    ? `=?UTF-8?B?${utf8ToBase64(safeName)}?= <${order.recipientEmail}>`
    : order.recipientEmail;

  const encodedSubject = `=?UTF-8?B?${utf8ToBase64(subject)}?=`;

  return [
    `From: Puk Puk Puk <recept@pukpukpuk.example>`,
    `To: ${toHeader}`,
    `Subject: ${encodedSubject}`,
    `Date: ${rfcDate}`,
    `Message-ID: <${order.id.toLowerCase()}@pukpukpuk.example>`,
    `MIME-Version: 1.0`,
    `Content-Type: text/plain; charset=UTF-8`,
    `Content-Transfer-Encoding: 8bit`,
    '',
    body,
    '',
  ].join('\r\n');
}

function utf8ToBase64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return window.btoa(binary);
}

export function downloadEmlFile(order: PukOrder): void {
  const eml = buildEmlContent(order);
  const blob = new Blob([eml], { type: 'message/rfc822;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${order.id}.eml`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function escapeCsvCell(value: string | number): string {
  const text = String(value);
  const neutralized = /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
  return `"${neutralized.replace(/"/g, '""')}"`;
}

export function downloadOrdersCsv(orders: PukOrder[]): void {
  const header = [
    'Ordernummer',
    'Datum',
    'Mottagarens e-post',
    'Namn',
    'Variant',
    'Antal',
    'Status',
    'Anteckning',
  ];
  const rows = orders.map((order) => {
    const variant = getVariantById(order.variantId);
    return [
      order.id,
      formatCompactSwedishDate(order.createdAt),
      order.recipientEmail,
      order.recipientName || '',
      variant.name,
      order.quantity,
      order.status === 'sedd' ? 'Sedd' : 'Ny',
      order.note || '',
    ]
      .map(escapeCsvCell)
      .join(';');
  });

  const csvContent = `\uFEFF${header.map(escapeCsvCell).join(';')}\r\n${rows.join('\r\n')}`;
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'puk-puk-puk-bestallningar.csv';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
