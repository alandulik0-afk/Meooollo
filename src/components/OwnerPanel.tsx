import { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { Check, Copy, Download, Eye, LogOut, Mail, Search, ShieldCheck, Trash2, X } from 'lucide-react';
import { auth, googleProvider, OWNER_EMAIL } from '../lib/firebase';
import {
  downloadOrdersCsv,
  formatCompactSwedishDate,
  getVariantById,
  type OrderStatus,
  type PukOrder,
} from '../utils/email';
import {
  deleteOrderInFirestore,
  subscribeOwnerOrders,
  updateOrderStatusInFirestore,
} from '../utils/ordersFirestore';

interface OwnerPanelProps {
  open: boolean;
  onClose: () => void;
  onOpenReceipt: (order: PukOrder) => void;
}

type StatusFilter = 'all' | OrderStatus;

export function OwnerPanel({ open, onClose, onOpenReceipt }: OwnerPanelProps) {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  const [orders, setOrders] = useState<PukOrder[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [accessDenied, setAccessDenied] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (!open || !authReady || !user) {
      setOrders([]);
      setAccessDenied(false);
      setDataError(null);
      setLoadingOrders(false);
      return;
    }

    setLoadingOrders(true);
    setAccessDenied(false);
    setDataError(null);

    const unsubscribe = subscribeOwnerOrders(
      (items) => {
        setOrders(items);
        setLoadingOrders(false);
        setAccessDenied(false);
      },
      (err) => {
        setLoadingOrders(false);
        const msg = err.message || '';
        if (msg.includes('Missing or insufficient permissions') || msg.includes('permission-denied')) {
          setAccessDenied(true);
        } else {
          setDataError('Kunde inte hämta beställningar just nu. Försök igen om en stund.');
        }
      },
    );

    return unsubscribe;
  }, [open, authReady, user]);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orders.filter((order) => {
      if (statusFilter !== 'all' && (order.status || 'skickad') !== statusFilter) {
        return false;
      }
      if (!q) return true;
      const variant = getVariantById(order.variantId);
      return (
        order.recipientEmail.toLowerCase().includes(q) ||
        order.recipientName.toLowerCase().includes(q) ||
        order.id.toLowerCase().includes(q) ||
        order.note.toLowerCase().includes(q) ||
        variant.name.toLowerCase().includes(q)
      );
    });
  }, [orders, searchQuery, statusFilter]);

  const stats = useMemo(() => {
    const uniqueEmails = new Set(orders.map((o) => o.recipientEmail.toLowerCase())).size;
    const unreadCount = orders.filter((o) => (o.status || 'skickad') === 'skickad').length;
    return {
      total: orders.length,
      uniqueEmails,
      unreadCount,
    };
  }, [orders]);

  if (!open) return null;

  const handleSignIn = async () => {
    setAuthError(null);
    setSigningIn(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      const firebaseError = error as { code?: string; message?: string };
      const code = firebaseError?.code || '';
      const host = typeof window !== 'undefined' ? window.location.hostname : '';
      console.error('Firebase Auth error:', code, firebaseError?.message || error);

      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        return;
      }

      if (code === 'auth/unauthorized-domain') {
        setAuthError(
          `Domänen "${host}" är inte godkänd för inloggning ännu (${code}). Lägg till "${host}" under Firebase Console → Authentication → Settings → Authorized domains.`,
        );
        return;
      }

      if (code === 'auth/popup-blocked') {
        setAuthError(
          `Webbläsaren blockerade popup-fönstret (${code}). Tillåt popup-fönster för den här sidan i adressfältet, eller öppna webbplatsen i en egen flik och försök igen.`,
        );
        return;
      }

      if (code === 'auth/operation-not-allowed') {
        setAuthError(
          `Google-inloggning är inte aktiverad i Firebase (${code}). Aktivera Google under Firebase Console → Authentication → Sign-in method.`,
        );
        return;
      }

      if (code === 'auth/network-request-failed') {
        setAuthError(
          `Nätverksfel vid inloggning (${code}). Kontrollera internetanslutningen eller om en annonsblockerare hindrar Google-inloggning.`,
        );
        return;
      }

      setAuthError(
        `Inloggningen misslyckades${code ? ` (${code})` : ''}. Kontrollera att popup-fönster tillåts och försök igen.`,
      );
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    setAuthError(null);
    await signOut(auth);
  };

  const handleCopyEmail = async (orderId: string, email: string) => {
    try {
      await navigator.clipboard.writeText(email);
      setCopiedId(orderId);
      window.setTimeout(() => setCopiedId((prev) => (prev === orderId ? null : prev)), 2000);
    } catch {
      setCopiedId(null);
    }
  };

  const handleToggleStatus = async (order: PukOrder) => {
    const nextStatus: OrderStatus = (order.status || 'skickad') === 'sedd' ? 'skickad' : 'sedd';
    setBusyId(order.id);
    setDataError(null);
    try {
      await updateOrderStatusInFirestore(order.id, nextStatus);
    } catch {
      setDataError('Kunde inte uppdatera status för beställningen.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteOrder = async (orderId: string) => {
    setBusyId(orderId);
    setDataError(null);
    try {
      await deleteOrderInFirestore(orderId);
    } catch {
      setDataError('Kunde inte ta bort beställningen.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-ink/50 backdrop-blur-[2px] no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="owner-panel-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-5xl max-h-[90vh] flex flex-col bg-surface rounded-xl border border-border-hairline shadow-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-border-hairline flex items-center justify-between gap-4 bg-canvas">
          <div className="min-w-0">
            <p className="text-xs font-medium text-pine">Ägarandel · Skyddad vy</p>
            <h2 id="owner-panel-title" className="font-serif text-xl font-medium text-ink truncate">
              Inkomna beställningar &amp; mottagarmail
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {user && !accessDenied && (
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-ink-muted hover:text-ink hover:bg-surface-muted rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Logga ut</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Stäng ägardelen"
              className="p-2 -mr-2 text-ink-muted hover:text-ink hover:bg-surface-muted rounded-lg transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {!authReady ? (
            <div className="py-16 text-center text-sm text-ink-muted">
              Kontrollerar inloggning…
            </div>
          ) : !user ? (
            <div className="max-w-md mx-auto py-12 text-center space-y-5">
              <div className="w-12 h-12 mx-auto rounded-xl bg-pine-tint text-pine flex items-center justify-center">
                <ShieldCheck className="w-6 h-6" aria-hidden="true" />
              </div>
              <div className="space-y-2">
                <h3 className="font-serif text-2xl font-medium text-ink">
                  Logga in som ägare
                </h3>
                <p className="text-sm leading-relaxed text-ink-muted">
                  För att skydda mottagarnas e-postadresser kan endast ägarkontot{' '}
                  <span className="font-mono text-xs text-ink">{OWNER_EMAIL}</span> visa inkomna
                  beställningar.
                </p>
              </div>
              {authError && (
                <div role="alert" className="text-sm text-red-800 bg-red-50 border border-red-200 rounded-lg px-4 py-3 space-y-2 text-left">
                  <p>{authError}</p>
                  {typeof window !== 'undefined' && (
                    <a
                      href={window.location.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-block text-xs font-medium text-red-900 underline underline-offset-4"
                    >
                      Öppna webbplatsen i en egen flik
                    </a>
                  )}
                </div>
              )}
              <button
                type="button"
                onClick={handleSignIn}
                disabled={signingIn}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-medium text-white bg-pine hover:bg-pine-hover disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
              >
                <span>{signingIn ? 'Loggar in…' : 'Logga in med Google'}</span>
              </button>
            </div>
          ) : accessDenied ? (
            <div className="max-w-md mx-auto py-12 text-center space-y-5">
              <div className="w-12 h-12 mx-auto rounded-xl bg-surface-muted text-ink-muted flex items-center justify-center">
                <Mail className="w-6 h-6" aria-hidden="true" />
              </div>
              <div className="space-y-2">
                <h3 className="font-serif text-2xl font-medium text-ink">
                  Det här kontot saknar ägarbehörighet
                </h3>
                <p className="text-sm leading-relaxed text-ink-muted">
                  Du är inloggad som{' '}
                  <span className="font-mono text-xs text-ink">{user.email || 'okänt konto'}</span>.
                  Logga ut och logga in med ägarkontot{' '}
                  <span className="font-mono text-xs text-ink">{OWNER_EMAIL}</span> för att se
                  mottagarens email.
                </p>
              </div>
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-pine hover:bg-pine-hover rounded-lg transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
                <span>Logga ut och byt konto</span>
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              <dl className="grid grid-cols-1 sm:grid-cols-3 gap-6 pb-6 border-b border-border-hairline">
                <div>
                  <dt className="text-xs text-ink-subtle">Totala beställningar</dt>
                  <dd className="mt-1 text-2xl font-semibold text-ink tabular-nums">{stats.total}</dd>
                </div>
                <div>
                  <dt className="text-xs text-ink-subtle">Unika mottagarmail</dt>
                  <dd className="mt-1 text-2xl font-semibold text-ink tabular-nums">
                    {stats.uniqueEmails}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-ink-subtle">Nya beställningar</dt>
                  <dd className="mt-1 text-2xl font-semibold text-pine tabular-nums">
                    {stats.unreadCount}
                  </dd>
                </div>
              </dl>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="relative flex-1 max-w-sm">
                  <Search
                    className="w-4 h-4 text-ink-subtle absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Sök mottagarens email, namn eller order..."
                    aria-label="Sök beställningar"
                    className="w-full h-10 pl-9 pr-3 text-sm bg-canvas border border-border-hairline rounded-lg text-ink placeholder:text-ink-subtle/70 focus:bg-surface focus:border-pine focus:outline-none focus:ring-2 focus:ring-pine/15"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-1 p-1 bg-surface-muted rounded-lg">
                    {(
                      [
                        { id: 'all', label: 'Alla' },
                        { id: 'skickad', label: 'Nya' },
                        { id: 'sedd', label: 'Sedda' },
                      ] as const
                    ).map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setStatusFilter(tab.id)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                          statusFilter === tab.id
                            ? 'bg-surface text-ink shadow-xs'
                            : 'text-ink-muted hover:text-ink'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => downloadOrdersCsv(filteredOrders)}
                    disabled={filteredOrders.length === 0}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-ink bg-surface border border-border-hairline hover:border-ink/30 disabled:opacity-40 disabled:cursor-not-allowed rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Exportera CSV</span>
                  </button>
                </div>
              </div>

              {dataError && (
                <p role="alert" className="text-sm text-red-800 bg-red-50 border border-red-200 rounded-lg px-4 py-3">
                  {dataError}
                </p>
              )}

              {loadingOrders ? (
                <div className="py-12 text-center text-sm text-ink-muted">
                  Hämtar beställningar i realtid…
                </div>
              ) : filteredOrders.length === 0 ? (
                <div className="py-12 text-center space-y-2 border border-border-hairline rounded-xl bg-canvas">
                  <p className="text-sm font-medium text-ink">
                    {orders.length === 0
                      ? 'Inga beställningar har kommit in ännu'
                      : 'Inga beställningar matchade din sökning'}
                  </p>
                  <p className="text-sm text-ink-muted">
                    {orders.length === 0
                      ? 'Så fort någon beställer Puk Puk Puk dyker mottagarens email upp här direkt.'
                      : 'Rensa sökfältet eller välj ett annat filter.'}
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto border border-border-hairline rounded-xl">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-border-hairline bg-canvas text-xs text-ink-subtle">
                        <th className="py-3 px-4 font-medium whitespace-nowrap">Mottagarens email</th>
                        <th className="py-3 px-4 font-medium whitespace-nowrap">Variant &amp; antal</th>
                        <th className="py-3 px-4 font-medium whitespace-nowrap">Datum</th>
                        <th className="py-3 px-4 font-medium whitespace-nowrap">Status</th>
                        <th className="py-3 px-4 font-medium text-right whitespace-nowrap">Åtgärder</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border-hairline">
                      {filteredOrders.map((order) => {
                        const variant = getVariantById(order.variantId);
                        const isRead = (order.status || 'skickad') === 'sedd';
                        const isBusy = busyId === order.id;

                        return (
                          <tr key={order.id} className="hover:bg-canvas/60 transition-colors">
                            <td className="py-3.5 px-4">
                              <div className="flex items-center gap-2">
                                <span className="font-mono text-xs font-medium text-ink break-all">
                                  {order.recipientEmail}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleCopyEmail(order.id, order.recipientEmail)}
                                  aria-label={`Kopiera ${order.recipientEmail}`}
                                  className="p-1 text-ink-subtle hover:text-pine transition-colors shrink-0 cursor-pointer"
                                >
                                  {copiedId === order.id ? (
                                    <Check className="w-3.5 h-3.5 text-pine" />
                                  ) : (
                                    <Copy className="w-3.5 h-3.5" />
                                  )}
                                </button>
                              </div>
                              <p className="mt-0.5 text-xs text-ink-subtle truncate max-w-xs">
                                {order.recipientName || 'Utan namn'} · {order.id}
                              </p>
                            </td>
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <p className="text-sm text-ink">{variant.shortName}</p>
                              <p className="text-xs text-ink-subtle tabular-nums">
                                {order.quantity} st · 0 kr
                              </p>
                            </td>
                            <td className="py-3.5 px-4 text-xs text-ink-muted whitespace-nowrap tabular-nums">
                              {formatCompactSwedishDate(order.createdAt)}
                            </td>
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleToggleStatus(order)}
                                className={`text-xs font-medium underline underline-offset-4 cursor-pointer disabled:opacity-50 ${
                                  isRead ? 'text-ink-subtle hover:text-ink' : 'text-pine hover:text-pine-hover'
                                }`}
                              >
                                {isRead ? 'Sedd' : 'Ny — markera sedd'}
                              </button>
                            </td>
                            <td className="py-3.5 px-4 text-right whitespace-nowrap">
                              <div className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => onOpenReceipt(order)}
                                  aria-label={`Visa recept för ${order.recipientEmail}`}
                                  className="p-2 text-ink-muted hover:text-ink hover:bg-surface-muted rounded-md transition-colors cursor-pointer"
                                >
                                  <Eye className="w-4 h-4" />
                                </button>
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => handleDeleteOrder(order.id)}
                                  aria-label={`Ta bort beställning ${order.id}`}
                                  className="p-2 text-ink-subtle hover:text-red-700 hover:bg-red-50 rounded-md transition-colors cursor-pointer disabled:opacity-50"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}

              <p className="text-xs text-ink-subtle">
                Inloggad som <span className="font-mono">{user.email}</span>. Listan uppdateras i
                realtid varje gång någon lägger en beställning på webbplatsen.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
