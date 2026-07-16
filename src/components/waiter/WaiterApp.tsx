import React, { useState, useEffect } from "react";
import { PaymentModal } from '../payment/PaymentModal';
import { ImageWithFallback } from '../ui/ImageWithFallback';
import { motion, AnimatePresence } from "motion/react";
import { toast } from "sonner";
import {
  Bell, Users, Clock, ChevronLeft, AlertCircle, CheckCircle2,
  PlusCircle, CreditCard, Plus, Minus, Send, X, Wifi,
  Search, Utensils, Soup, Pizza, Beer, Cake
} from "lucide-react";
import { waiterApi, Table, Dish, Order, OrderItem } from "../../api/waiterApi";
import { useAuth } from "../../contexts/AuthContext";

type WaiterScreen = "dashboard" | "table_detail" | "manual_order";

// ============================================================
// ÉMOJIS PAR DÉFAUT POUR LES PLATS
// ============================================================
const getDishEmoji = (name: string): string => {
  const emojiMap: Record<string, string> = {
    'Pizza': '🍕',
    'Burger': '🍔',
    'Salade': '🥗',
    'Pâtes': '🍝',
    'Riz': '🍚',
    'Poisson': '🐟',
    'Viande': '🥩',
    'Poulet': '🍗',
    'Soupe': '🍜',
    'Sushi': '🍣',
    'Tacos': '🌮',
    'Sandwich': '🥪',
    'Frites': '🍟',
    'Café': '☕',
    'Jus': '🧃',
    'Soda': '🥤',
    'Vin': '🍷',
    'Bière': '🍺',
    'Glace': '🍦',
    'Gâteau': '🎂',
    'Crêpe': '🥞',
    'Tiramisu': '🍰',
    'Dessert': '🍰',
    'Boisson': '🥤',
    'Entrée': '🥗',
    'Plat': '🍽️',
    'Grillade': '🔥',
  };

  for (const [key, emoji] of Object.entries(emojiMap)) {
    if (name.toLowerCase().includes(key.toLowerCase())) {
      return emoji;
    }
  }
  return '🍽️';
};

// ============================================================
// CONFIGURATION DES STATUTS
// ============================================================
const statusConfig: Record<string, any> = {
  available: {
    bg: "bg-white",
    text: "text-[#6B7280]",
    border: "border-[#E5E7EB]",
    label: "Libre",
    icon: <div className="w-2 h-2 rounded-full bg-[#9CA3AF]" />
  },
  occupied: {
    bg: "bg-[#EFF6FF]",
    text: "text-[#2563EB]",
    border: "border-[#BFDBFE]",
    label: "Occupée",
    icon: <div className="w-2 h-2 rounded-full bg-[#3B82F6] animate-pulse" />
  },
  reserved: {
    bg: "bg-[#FFFBEB]",
    text: "text-[#B45309]",
    border: "border-[#FDE68A]",
    label: "Réservée",
    icon: <Clock size={12} className="text-[#D97706]" />
  },
  maintenance: {
    bg: "bg-[#FEF2F2]",
    text: "text-[#DC2626]",
    border: "border-[#FECACA]",
    label: "Maintenance",
    icon: <AlertCircle size={12} className="text-[#DC2626]" />
  },
};

const itemStatusConfig: Record<string, { bg: string; text: string; label: string }> = {
  pending:    { bg: "bg-[#F3F4F6]", text: "text-[#6B7280]", label: "En attente" },
  preparing:  { bg: "bg-[#EFF6FF]", text: "text-[#2563EB]", label: "En préparation" },
  ready:      { bg: "bg-[#ECFDF5]", text: "text-[#059669]", label: "Prêt" },
  served:     { bg: "bg-[#F9FAFB]", text: "text-[#9CA3AF]", label: "Servi" },
  completed:  { bg: "bg-[#D1FAE5]", text: "text-[#047857]", label: "Terminé" },
  cancelled:  { bg: "bg-[#FEE2E2]", text: "text-[#DC2626]", label: "Annulé" },
};

interface CartItem {
  dish: Dish;
  quantity: number;
  notes?: string;
}

const formatPrice = (price: number) => {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR'
  }).format(price);
};

// ============================================================
// COMPOSANT PRINCIPAL
// ============================================================
export function WaiterApp({ onBack }: { onBack: () => void }) {
  const { token, user } = useAuth();

  // ÉTATS
  const [screen, setScreen] = useState<WaiterScreen>("dashboard");
  const [selectedTable, setSelectedTable] = useState<Table | null>(null);
  const [tables, setTables] = useState<Table[]>([]);
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [manualCart, setManualCart] = useState<CartItem[]>([]);
  const [activeCategory, setActiveCategory] = useState("Tout");
  const [time, setTime] = useState(new Date());
  const [searchQuery, setSearchQuery] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [callNotifications, setCallNotifications] = useState<number[]>([]);
  
  // ÉTATS POUR LE MODAL DE PAIEMENT
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [orderToPay, setOrderToPay] = useState<Order | null>(null);
  
  // ÉTAT POUR LE MODAL DES APPELS
  const [showCallModal, setShowCallModal] = useState(false);

  // CHARGEMENT DES DONNÉES
  useEffect(() => {
    if (token) {
      loadData();
    } else {
      setLoading(false);
      setError('Token manquant');
    }
  }, [token]);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [tablesData, dishesData, ordersData] = await Promise.all([
        waiterApi.getTables(token!),
        waiterApi.getDishes(token!),
        waiterApi.getOrders(token!)
      ]);

      setTables(Array.isArray(tablesData) ? tablesData : []);
      setDishes(Array.isArray(dishesData) ? dishesData : []);
      setOrders(Array.isArray(ordersData) ? ordersData : []);
    } catch (error: any) {
      console.error("❌ Erreur:", error);
      setError(error.message || 'Erreur de chargement');
      setTables([]);
      setDishes([]);
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  // HORLOGE
  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  // SIMULATION D'APPELS
  useEffect(() => {
    const interval = setInterval(() => {
      if (tables.length > 0 && Math.random() > 0.7) {
        const randomTable = tables[Math.floor(Math.random() * tables.length)];
        if (randomTable.status === 'occupied') {
          triggerCall(randomTable.id);
        }
      }
    }, 30000);
    return () => clearInterval(interval);
  }, [tables]);

  // FONCTIONS UTILITAIRES
  const getZoneName = (zone: string | { id: number; name: string } | undefined): string => {
    if (!zone) return 'Non définie';
    if (typeof zone === 'string') return zone;
    return zone.name || 'Non définie';
  };

  const getOrdersForTable = (tableId: number) => {
    return orders.filter(o => o.table_id === tableId);
  };

  // GESTION DES APPELS
  const triggerCall = (tableId: number) => {
    if (!callNotifications.includes(tableId)) {
      setCallNotifications(prev => [...prev, tableId]);
      const table = tables.find(t => t.id === tableId);
      toast.info(`🔔 Appel de la table ${table?.name || table?.number || ''}`, {
        duration: 5000,
        action: {
          label: "Traiter",
          onClick: () => handleCall(tableId)
        }
      });
    }
  };

  const handleCall = (tableId: number) => {
    setCallNotifications(prev => prev.filter(id => id !== tableId));
    const table = tables.find(t => t.id === tableId);
    toast.success(`✅ Appel traité pour la table ${table?.name || table?.number || ''}`);
  };

  const handleAllCalls = () => {
    setCallNotifications([]);
    toast.success("✅ Tous les appels ont été traités");
  };

  const getCallTable = (tableId: number) => {
    return tables.find(t => t.id === tableId);
  };

  // ============================================================
  // PAIEMENT
  // ============================================================
  const handlePayment = (order: Order) => {
    setOrderToPay(order);
    setShowPaymentModal(true);
  };

  const processPayment = async (method: string) => {
    if (!orderToPay) return;
    
    try {
      await waiterApi.updateOrderStatus(token!, orderToPay.id, 'completed');
      toast.success(`💳 Paiement de ${formatPrice(orderToPay.total)} effectué avec ${method}`);
      loadData();
      setShowPaymentModal(false);
      setOrderToPay(null);
    } catch (error) {
      toast.error("Erreur de paiement");
    }
  };

  // ============================================================
  // CLÔTURER LA TABLE
  // ============================================================
  const handleCloseTable = async () => {
    if (!selectedTable) return;

    try {
      const tableOrders = getOrdersForTable(selectedTable.id);
      const pendingOrders = tableOrders.filter(o => o.status !== 'completed' && o.status !== 'cancelled');
      
      if (pendingOrders.length > 0) {
        toast.warning("⚠️ Des commandes sont encore en cours", {
          description: "Terminez ou payez toutes les commandes avant de clôturer"
        });
        return;
      }

      await waiterApi.updateTableStatus(token!, selectedTable.id, 'available');
      toast.success(`✅ Table ${selectedTable.name || selectedTable.number} clôturée !`);
      loadData();
      setScreen("dashboard");
    } catch (error) {
      toast.error("Erreur", {
        description: "Impossible de clôturer la table"
      });
    }
  };

  // CATÉGORIES
  const categories = [
    { key: "Tout", icon: <Utensils size={14} /> },
    { key: "Entrées", icon: <Soup size={14} /> },
    { key: "Plats", icon: <Pizza size={14} /> },
    { key: "Grillades", icon: <span>🌴</span> },
    { key: "Boissons", icon: <Beer size={14} /> },
    { key: "Desserts", icon: <Cake size={14} /> },
  ];

  const filteredDishes = Array.isArray(dishes) ? dishes.filter(dish => {
    const matchCategory = activeCategory === "Tout" || dish.category?.name === activeCategory;
    const matchSearch = dish.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCategory && matchSearch && dish.is_active !== false;
  }) : [];

  // GESTION DU PANIER
  const addToManualCart = (dish: Dish) => {
    setManualCart(prev => {
      const existing = prev.find(item => item.dish.id === dish.id);
      if (existing) {
        return prev.map(item =>
          item.dish.id === dish.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { dish, quantity: 1 }];
    });
    toast.success(`✅ ${dish.name} ajouté au panier`);
  };

  const removeFromCart = (dishId: number) => {
    setManualCart(prev => {
      const existing = prev.find(item => item.dish.id === dishId);
      if (existing && existing.quantity > 1) {
        return prev.map(item =>
          item.dish.id === dishId
            ? { ...item, quantity: item.quantity - 1 }
            : item
        );
      }
      return prev.filter(item => item.dish.id !== dishId);
    });
  };

  const clearCart = () => {
    setManualCart([]);
  };

  const manualTotal = manualCart.reduce((sum, item) => sum + item.dish.price * item.quantity, 0);
  const manualCount = manualCart.reduce((sum, item) => sum + item.quantity, 0);

  const sendOrder = async () => {
    if (!selectedTable || manualCart.length === 0) return;

    try {
      const orderData = {
        table_id: selectedTable.id,
        items: manualCart.map(item => ({
          dish_id: item.dish.id,
          quantity: item.quantity,
          notes: item.notes || ""
        }))
      };

      await waiterApi.createOrder(token!, orderData);
      
      toast.success("Commande envoyée en cuisine", {
        description: `Table ${selectedTable.name || selectedTable.number} · ${manualCount} articles · ${formatPrice(manualTotal)}`
      });

      setManualCart([]);
      setScreen("table_detail");
      loadData();
    } catch (error) {
      toast.error("Erreur", {
        description: "Impossible d'envoyer la commande"
      });
    }
  };

  // ============================================================
  // AFFICHAGE CHARGEMENT / ERREUR
  // ============================================================
  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0F172A] p-4">
        <div className="bg-white p-8 rounded-2xl max-w-md w-full text-center">
          <h2 className="text-red-500 text-xl font-bold mb-2">❌ Erreur</h2>
          <p className="text-gray-600">{error}</p>
          <button onClick={onBack} className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
            Retour
          </button>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0F172A]">
        <div className="text-white/60 text-center">
          <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p>Chargement des données...</p>
        </div>
      </div>
    );
  }

  const timeStr = time.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
  const occupiedCount = tables.filter(t => t.status === "occupied" || t.status === "reserved").length;
  const pendingCount = tables.filter(t => t.status === "reserved").length;
  const callCount = callNotifications.length;

  // ============================================================
  // MODAL DES APPELS
  // ============================================================
  if (showCallModal) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-[#0F172A] flex items-center gap-2">
              <Bell size={20} className="text-[#DC2626]" /> Appels en attente
            </h2>
            <button
              onClick={() => setShowCallModal(false)}
              className="text-gray-400 hover:text-gray-600"
            >
              <X size={24} />
            </button>
          </div>

          {callNotifications.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Bell size={48} className="mx-auto mb-3 text-gray-300" />
              <p>Aucun appel en attente</p>
            </div>
          ) : (
            <div className="space-y-3">
              {callNotifications.map((tableId) => {
                const table = getCallTable(tableId);
                return table ? (
                  <div
                    key={tableId}
                    className="flex items-center justify-between bg-[#FEF2F2] border border-[#FECACA] rounded-xl p-3"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                        <Bell size={18} className="text-[#DC2626] animate-bounce" />
                      </div>
                      <div>
                        <p className="font-medium text-[#0F172A]">
                          Table {table.name || table.number}
                        </p>
                        <p className="text-xs text-gray-500">
                          Zone {getZoneName(table.zone)}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => handleCall(tableId)}
                      className="bg-[#2563EB] text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-[#1D4ED8] transition-colors"
                    >
                      Traiter
                    </button>
                  </div>
                ) : null;
              })}
            </div>
          )}

          {callNotifications.length > 0 && (
            <div className="mt-4 flex gap-2">
              <button
                onClick={handleAllCalls}
                className="flex-1 bg-[#10B981] text-white py-2 rounded-xl font-medium hover:bg-[#059669] transition-colors"
              >
                Tout traiter
              </button>
              <button
                onClick={() => setShowCallModal(false)}
                className="flex-1 border border-gray-300 py-2 rounded-xl font-medium hover:bg-gray-50"
              >
                Fermer
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ============================================================
  // ÉCRAN DASHBOARD
  // ============================================================
  if (screen === "dashboard") {
    return (
      <div className="flex flex-col h-full bg-[#0F172A] overflow-hidden font-sans antialiased">
        <header className="bg-white border-b border-[#E5E7EB] px-3 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-2 flex-shrink-0 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 sm:w-9 sm:h-9 bg-[#0F172A] rounded-xl flex items-center justify-center text-white text-lg flex-shrink-0">
              🌴
            </div>
            <div>
              <p className="text-[#0F172A] text-xs sm:text-sm font-semibold flex items-center gap-2">
                Service en cours
                <span className="flex items-center gap-1 text-[#10B981] text-[10px] sm:text-xs font-normal">
                  <Wifi size={11} /> Live
                </span>
              </p>
              <p className="text-[#64748B] text-[10px] sm:text-xs">
                {timeStr} · {user?.first_name || user?.name || "Serveur"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            {callCount > 0 && (
              <button
                onClick={() => setShowCallModal(true)}
                className="bg-[#FEF2F2] border border-[#FECACA] px-3 py-1 rounded-full flex items-center gap-2 hover:bg-[#FEE2E2] transition-colors"
              >
                <Bell size={16} className="text-[#DC2626] animate-pulse" />
                <span className="text-[#DC2626] font-bold text-sm">{callCount}</span>
                <span className="text-[#DC2626] text-xs">appel{callCount > 1 ? 's' : ''}</span>
              </button>
            )}
            <button
              onClick={onBack}
              className="text-[#64748B] text-[10px] sm:text-xs border border-[#E5E7EB] px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg hover:bg-red-50 hover:border-red-200 hover:text-red-600 transition-colors"
            >
              Quitter
            </button>
          </div>
        </header>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 p-3 sm:p-4 flex-shrink-0">
          {[
            { label: "Tables occupées", value: occupiedCount, of: tables.length, color: "text-[#2563EB]", bg: "bg-[#EFF6FF]", border: "border-[#BFDBFE]" },
            { label: "Commandes en attente", value: pendingCount, color: "text-[#B45309]", bg: "bg-[#FFFBEB]", border: "border-[#FDE68A]" },
            { label: "Appels", value: callCount, color: callCount > 0 ? "text-[#DC2626]" : "text-[#94A3B8]", bg: callCount > 0 ? "bg-[#FEF2F2]" : "bg-white", border: callCount > 0 ? "border-[#FECACA]" : "border-[#E5E7EB]" },
          ].map(stat => (
            <div key={stat.label} className={`rounded-xl p-3 text-center border ${stat.bg} ${stat.border} shadow-sm`}>
              <p className={`text-xl sm:text-2xl font-semibold ${stat.color}`}>
                {stat.value}{stat.of && <span className="text-base font-normal opacity-50">/{stat.of}</span>}
              </p>
              <p className="text-[#64748B] text-[10px] sm:text-xs mt-0.5 font-medium">{stat.label}</p>
            </div>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto px-3 sm:px-4 pb-4 space-y-5">
          {tables.length === 0 ? (
            <div className="text-center py-12 text-white/40">
              <p className="text-sm">Aucune table disponible</p>
            </div>
          ) : (
            ["Terrasse", "Salle principale", "VIP"].map(zone => {
              const zoneTables = tables.filter(t => getZoneName(t.zone) === zone);
              if (zoneTables.length === 0) return null;
              return (
                <div key={zone}>
                  <p className="text-white/60 text-[10px] sm:text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5 mb-3">
                    {zone === "Terrasse" ? "🌿" : zone === "VIP" ? "⭐" : "🍽"} {zone}
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2 sm:gap-3">
                    {zoneTables.map((table, i) => {
                      const cfg = statusConfig[table.status] || statusConfig.available;
                      const hasCall = callNotifications.includes(table.id);
                      return (
                        <motion.button
                          key={table.id}
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: i * 0.04 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => { setSelectedTable(table); setScreen("table_detail"); }}
                          className={`relative border-2 rounded-xl p-3 sm:p-4 text-center transition-all hover:shadow-md ${cfg.bg} ${cfg.border} cursor-pointer`}
                        >
                          {hasCall && (
                            <div className="absolute -top-2 -right-2 bg-red-500 text-white text-[10px] w-5 h-5 rounded-full flex items-center justify-center font-bold animate-pulse">
                              !
                            </div>
                          )}
                          <div className="relative z-10">
                            <p className={`text-base sm:text-lg font-bold ${cfg.text}`}>
                              {table.name || table.number}
                            </p>
                            <div className="flex items-center justify-center gap-1 mt-0.5">
                              {cfg.icon}
                              <p className={`text-[10px] sm:text-xs ${cfg.text} opacity-80`}>{cfg.label}</p>
                            </div>
                          </div>
                        </motion.button>
                      );
                    })}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    );
  }

  // ============================================================
  // ÉCRAN TABLE DETAIL
  // ============================================================
  if (screen === "table_detail" && selectedTable) {
    const tableOrders = getOrdersForTable(selectedTable.id);

    return (
      <motion.div
        initial={{ x: 30, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: -30, opacity: 0 }}
        transition={{ duration: 0.25, ease: "easeOut" }}
        className="flex flex-col h-full bg-[#0F172A]"
      >
        <header className="bg-white border-b border-[#E5E7EB] px-3 sm:px-4 py-2 sm:py-3 flex flex-wrap items-center justify-between gap-2 flex-shrink-0 shadow-sm">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setScreen("dashboard")}
              className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center hover:bg-[#F1F5F9] transition-colors"
            >
              <ChevronLeft size={18} className="text-[#64748B]" />
            </button>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-[#0F172A] font-semibold text-sm sm:text-base">
                  Table {selectedTable.name || selectedTable.number}
                </h2>
                <span className={`text-[10px] sm:text-xs px-2 py-0.5 rounded-full border font-medium ${statusConfig[selectedTable.status]?.bg || 'bg-gray-100'} ${statusConfig[selectedTable.status]?.text || 'text-gray-500'} ${statusConfig[selectedTable.status]?.border || 'border-gray-200'}`}>
                  {statusConfig[selectedTable.status]?.label || 'Inconnu'}
                </span>
              </div>
              <p className="text-[#64748B] text-[10px] sm:text-xs">Zone {getZoneName(selectedTable.zone)}</p>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setScreen("manual_order")}
              className="bg-[#2563EB] text-white px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm font-medium hover:bg-[#1D4ED8] transition-colors shadow-sm"
            >
              <PlusCircle size={16} className="inline mr-1" /> Commande
            </button>
            <button
              onClick={() => triggerCall(selectedTable.id)}
              className="bg-[#F59E0B] text-white px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm font-medium hover:bg-[#D97706] transition-colors shadow-sm flex items-center gap-1"
            >
              <Bell size={16} /> Appel
            </button>
            <button
              onClick={handleCloseTable}
              className="bg-[#32CD32] text-white px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm font-medium hover:bg-[#059669] transition-colors shadow-sm"
            >
              Clôturer
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-4">
          {tableOrders.length === 0 ? (
            <div className="text-center py-12 sm:py-16 text-white/40">
              <Users size={32} className="mx-auto mb-3 opacity-30" />
              <p className="text-sm">Aucune commande active</p>
            </div>
          ) : (
            tableOrders.map((order, i) => (
              <motion.div
                key={order.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06 }}
                className="bg-white rounded-2xl border border-[#E5E7EB] overflow-hidden shadow-sm"
              >
                <div className="px-3 sm:px-4 py-2 sm:py-3 border-b border-[#F1F5F9] bg-[#F8FAFC] flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[#0F172A] text-xs sm:text-sm font-medium">Commande #{order.id}</span>
                      <span className={`text-[10px] sm:text-xs px-2 py-0.5 rounded-full font-medium ${itemStatusConfig[order.status]?.bg || 'bg-gray-100'} ${itemStatusConfig[order.status]?.text || 'text-gray-500'}`}>
                        {itemStatusConfig[order.status]?.label || order.status}
                      </span>
                    </div>
                    <p className="text-[#94A3B8] text-[10px] sm:text-xs flex items-center gap-1 mt-0.5">
                      <Clock size={11} /> {order.created_at ? new Date(order.created_at).toLocaleTimeString() : 'N/A'}
                    </p>
                  </div>
                  <span className="text-[10px] sm:text-xs text-[#64748B] bg-[#F1F5F9] px-2 py-1 rounded-full">
                    {order.items?.length || 0} articles
                  </span>
                </div>

                <div className="p-3 sm:p-4 space-y-3">
                  {order.items?.map((item: any) => (
                    <div key={item.id} className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 flex-1 min-w-0">
                        <span className="bg-[#F1F5F9] text-[#475569] text-[10px] sm:text-xs px-2 py-0.5 rounded-lg flex-shrink-0 font-medium">
                          {item.quantity}×
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-[#0F172A] text-xs sm:text-sm truncate">{item.dish?.name || 'Article'}</p>
                          {item.notes && (
                            <p className="text-[10px] sm:text-xs text-[#D97706] bg-[#FEF3C7] px-2 py-0.5 rounded-lg mt-0.5 inline-block">
                              ⚠ {item.notes}
                            </p>
                          )}
                        </div>
                      </div>
                      <span className={`text-[10px] sm:text-xs px-2 py-1 rounded-full font-medium whitespace-nowrap flex-shrink-0 ${itemStatusConfig[item.status || 'pending']?.bg || 'bg-gray-100'} ${itemStatusConfig[item.status || 'pending']?.text || 'text-gray-500'}`}>
                        {itemStatusConfig[item.status || 'pending']?.label || 'En attente'}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="px-3 sm:px-4 pb-3 sm:pb-4 flex gap-2">
                  {order.status !== 'served' && order.status !== 'completed' && (
                    <button
                      onClick={async () => {
                        try {
                          await waiterApi.updateOrderStatus(token!, order.id, 'served');
                          toast.success("Commande marquée comme servie");
                          loadData();
                        } catch (error) {
                          toast.error("Erreur");
                        }
                      }}
                      className="flex-1 bg-[#F0FDF4] text-[#16A34A] border border-[#BBF7D0] py-2 rounded-xl text-xs sm:text-sm flex items-center justify-center gap-2 hover:bg-[#DCFCE7] transition-colors font-medium"
                    >
                      <CheckCircle2 size={15} /> Servir
                    </button>
                  )}

                  {order.status !== 'completed' && (
                    <button
                      onClick={() => handlePayment(order)}
                      className="flex-1 bg-blue-50 text-blue-600 border border-blue-200 py-2 rounded-xl text-xs sm:text-sm flex items-center justify-center gap-2 hover:bg-blue-100 transition-colors font-medium"
                    >
                      <CreditCard size={15} /> Payer
                    </button>
                  )}

                  {order.status !== 'completed' && order.status !== 'cancelled' && (
                    <button
                      onClick={async () => {
                        try {
                          await waiterApi.updateOrderStatus(token!, order.id, 'cancelled');
                          toast.info("Commande annulée");
                          loadData();
                        } catch (error) {
                          toast.error("Erreur");
                        }
                      }}
                      className="flex-1 bg-[#FEF2F2] text-[#DC2626] border border-[#FECACA] py-2 rounded-xl text-xs sm:text-sm flex items-center justify-center gap-2 hover:bg-[#FEE2E2] transition-colors font-medium"
                    >
                      <X size={15} /> Annuler
                    </button>
                  )}
                </div>
              </motion.div>
            ))
          )}
        </div>
      </motion.div>
    );
  }

  // ============================================================
  // ÉCRAN MANUAL ORDER AVEC IMAGES ET EMOJIS
  // ============================================================
  if (screen === "manual_order" && selectedTable) {
    return (
      <motion.div
        initial={{ x: 30, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: -30, opacity: 0 }}
        transition={{ duration: 0.25, ease: "easeOut" }}
        className="flex flex-col h-full bg-[#0F172A] relative"
      >
        <header className="bg-white border-b border-[#E5E7EB] px-3 sm:px-4 py-2 sm:py-3 flex flex-wrap items-center justify-between gap-2 flex-shrink-0 shadow-sm">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setScreen("table_detail")}
              className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center hover:bg-[#F1F5F9] transition-colors"
            >
              <ChevronLeft size={18} className="text-[#64748B]" />
            </button>
            <div>
              <h2 className="text-[#0F172A] font-semibold text-sm sm:text-base">Commande manuelle</h2>
              <p className="text-[#64748B] text-[10px] sm:text-xs">Table {selectedTable.name || selectedTable.number}</p>
            </div>
          </div>
          {manualCount > 0 && (
            <span className="bg-[#2563EB] text-white text-xs sm:text-sm px-2 sm:px-3 py-1 rounded-full font-medium">
              {manualCount} art. · {formatPrice(manualTotal)}
            </span>
          )}
        </header>

        <div className="bg-white border-b border-[#E5E7EB] px-3 sm:px-4 py-2 sm:py-3 flex-shrink-0 space-y-2">
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#94A3B8]" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Rechercher un article..."
              className="w-full pl-9 pr-3 py-1.5 sm:py-2 bg-[#F1F5F9] border border-[#E5E7EB] rounded-lg text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent transition"
            />
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-thin">
            {categories.map(({ key, icon }) => (
              <button
                key={key}
                onClick={() => setActiveCategory(key)}
                className={`whitespace-nowrap px-3 py-1.5 rounded-full text-xs sm:text-sm flex items-center gap-1.5 flex-shrink-0 transition-colors ${
                  activeCategory === key
                    ? "bg-[#2563EB] text-white shadow-sm"
                    : "bg-[#F1F5F9] text-[#475569] hover:bg-[#E5E7EB]"
                }`}
              >
                {icon} {key}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-2 pb-36 sm:pb-32 md:pb-28">
          {filteredDishes.length === 0 ? (
            <div className="text-center py-12 text-white/40">
              <p className="text-sm">Aucun article disponible</p>
            </div>
          ) : (
            filteredDishes.map((dish, idx) => {
              const inCart = manualCart.find(item => item.dish.id === dish.id);
              return (
                <motion.div
                  key={dish.id}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.02 }}
                  className="bg-white rounded-xl p-2 sm:p-3 border border-[#E5E7EB] flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 hover:shadow-sm transition-shadow"
                >
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    {/* ✅ IMAGE OU EMOJI PAR DÉFAUT */}
                    {dish.photo && dish.photo.trim() !== '' ? (
                      <ImageWithFallback
                        src={dish.photo}
                        alt={dish.name}
                        className="w-10 h-10 sm:w-12 sm:h-12 object-cover rounded-xl flex-shrink-0"
                      />
                    ) : (
                      <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center text-2xl flex-shrink-0 bg-gradient-to-br from-blue-50 to-purple-50">
                        {getDishEmoji(dish.name)}
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="text-[#0F172A] text-xs sm:text-sm font-medium truncate">{dish.name}</p>
                      <p className="text-[#2563EB] text-[10px] sm:text-xs font-semibold">{formatPrice(dish.price)}</p>
                    </div>
                  </div>
                  {inCart ? (
                    <div className="flex items-center gap-1.5 bg-[#F1F5F9] rounded-xl p-0.5 flex-shrink-0">
                      <button
                        onClick={() => removeFromCart(dish.id)}
                        className="w-7 h-7 sm:w-8 sm:h-8 bg-white rounded-lg shadow-sm flex items-center justify-center hover:bg-[#F8FAFC] transition-colors"
                      >
                        <Minus size={13} className="text-[#64748B]" />
                      </button>
                      <span className="text-[#0F172A] w-5 text-center text-xs sm:text-sm font-medium">{inCart.quantity}</span>
                      <button
                        onClick={() => addToManualCart(dish)}
                        className="w-7 h-7 sm:w-8 sm:h-8 bg-[#2563EB] rounded-lg flex items-center justify-center hover:bg-[#1D4ED8] transition-colors"
                      >
                        <Plus size={13} className="text-white" />
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => addToManualCart(dish)}
                      className="w-8 h-8 sm:w-9 sm:h-9 bg-[#EFF6FF] text-[#2563EB] rounded-lg flex items-center justify-center hover:bg-[#BFDBFE] transition-colors flex-shrink-0"
                    >
                      <Plus size={16} />
                    </button>
                  )}
                </motion.div>
              );
            })
          )}
        </div>

        <AnimatePresence>
          {manualCount > 0 && (
            <motion.div
              initial={{ y: 80, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 80, opacity: 0 }}
              className="absolute bottom-0 left-0 right-0 p-3 sm:p-4 bg-white border-t border-[#E5E7EB] shadow-[0_-4px_20px_rgba(0,0,0,0.06)]"
            >
              <div className="flex gap-2">
                <button
                  onClick={clearCart}
                  className="px-4 py-2 bg-red-50 text-red-600 rounded-xl text-sm font-medium hover:bg-red-100"
                >
                  Vider
                </button>
                <button
                  onClick={sendOrder}
                  className="flex-1 bg-[#2563EB] text-white py-3 sm:py-4 rounded-2xl flex items-center justify-center gap-2 hover:bg-[#1D4ED8] transition-colors shadow-[0_4px_16px_rgba(37,99,235,0.25)] font-medium text-sm sm:text-base"
                >
                  <Send size={18} /> Envoyer en cuisine — {formatPrice(manualTotal)}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    );
  }

  // ============================================================
  // MODAL DE PAIEMENT
  // ============================================================
  return (
    <>
      {showPaymentModal && orderToPay && (
        <PaymentModal
          order={orderToPay}
          total={orderToPay.total}
          onClose={() => {
            setShowPaymentModal(false);
            setOrderToPay(null);
          }}
          onPayment={processPayment}
        />
      )}
    </>
  );
}