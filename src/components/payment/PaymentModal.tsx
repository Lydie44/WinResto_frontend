import React, { useState } from 'react';
import { CreditCard, Smartphone, DollarSign, X, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';

interface PaymentModalProps {
  order: any;
  total: number;
  onClose: () => void;
  onPayment: (method: string) => void;
}

type PaymentMethod = 'card' | 'mobile_money' | 'cash';

export function PaymentModal({ order, total, onClose, onPayment }: PaymentModalProps) {
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod | null>(null);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<'select' | 'details' | 'confirmation'>('select');

  const methods = [
    { id: 'card', label: 'Carte Bancaire', icon: <CreditCard size={24} />, color: 'bg-blue-50 border-blue-200 text-blue-600' },
    { id: 'mobile_money', label: 'Mobile Money', icon: <Smartphone size={24} />, color: 'bg-green-50 border-green-200 text-green-600' },
    { id: 'cash', label: 'Espèces', icon: <DollarSign size={24} />, color: 'bg-amber-50 border-amber-200 text-amber-600' },
  ];

  const handlePayment = () => {
    if (!selectedMethod) {
      toast.error('Veuillez sélectionner un mode de paiement');
      return;
    }

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setStep('confirmation');
      onPayment(selectedMethod);
      toast.success(`✅ Paiement de ${total.toFixed(2)} € effectué avec ${methods.find(m => m.id === selectedMethod)?.label}`);
    }, 1500);
  };

  if (step === 'confirmation') {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8 text-center">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 size={40} className="text-green-500" />
          </div>
          <h2 className="text-2xl font-bold text-[#0F172A]">Paiement réussi !</h2>
          <p className="text-gray-500 mt-2">Montant : {total.toFixed(2)} €</p>
          <p className="text-sm text-gray-400 mt-1">
            Mode : {methods.find(m => m.id === selectedMethod)?.label}
          </p>
          <button
            onClick={onClose}
            className="mt-6 w-full bg-[#2563EB] text-white py-3 rounded-xl hover:bg-[#1D4ED8] transition-colors font-medium"
          >
            Terminer
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
        {/* HEADER */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-[#0F172A]">💳 Paiement</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X size={24} />
          </button>
        </div>

        {/* MONTANT */}
        <div className="bg-[#F1F5F9] rounded-xl p-4 mb-6 text-center">
          <p className="text-sm text-gray-500">Total à payer</p>
          <p className="text-3xl font-bold text-[#0F172A]">{total.toFixed(2)} €</p>
          <p className="text-xs text-gray-400">Commande #{order.id}</p>
        </div>

        {/* MÉTHODES DE PAIEMENT */}
        {step === 'select' && (
          <>
            <p className="text-sm font-medium text-gray-600 mb-3">Choisissez un mode de paiement</p>
            <div className="space-y-3">
              {methods.map((method) => (
                <button
                  key={method.id}
                  onClick={() => { setSelectedMethod(method.id as PaymentMethod); setStep('details'); }}
                  className={`w-full p-4 rounded-xl border-2 flex items-center gap-4 transition-all hover:shadow-md ${
                    selectedMethod === method.id
                      ? `${method.color} border-2`
                      : 'bg-white border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className={`p-2 rounded-full ${method.color}`}>
                    {method.icon}
                  </div>
                  <span className="font-medium flex-1 text-left">{method.label}</span>
                  {selectedMethod === method.id && (
                    <CheckCircle2 size={20} className="text-green-500" />
                  )}
                </button>
              ))}
            </div>
          </>
        )}

        {/* DÉTAILS DU PAIEMENT */}
        {step === 'details' && selectedMethod && (
          <div className="space-y-4">
            <div className="bg-[#F8FAFC] rounded-xl p-4">
              <p className="font-medium text-[#0F172A]">
                {methods.find(m => m.id === selectedMethod)?.label}
              </p>
              <p className="text-sm text-gray-500">Montant : {total.toFixed(2)} €</p>
            </div>

            {/* CHAMPS SPÉCIFIQUES */}
            {selectedMethod === 'card' && (
              <div className="space-y-3">
                <input
                  type="text"
                  placeholder="Numéro de carte"
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="MM/AA"
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <input
                    type="text"
                    placeholder="CVV"
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            )}

            {selectedMethod === 'mobile_money' && (
              <div className="space-y-3">
                <select className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="">Sélectionner un opérateur</option>
                  <option value="orange">Orange Money</option>
                  <option value="mtn">MTN Mobile Money</option>
                  <option value="moov">Moov Money</option>
                </select>
                <input
                  type="tel"
                  placeholder="Numéro de téléphone"
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            )}

            {selectedMethod === 'cash' && (
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-center">
                <p className="text-amber-600">💰 Paiement en espèces</p>
                <p className="text-sm text-gray-500 mt-1">Montant : {total.toFixed(2)} €</p>
              </div>
            )}

            <div className="flex gap-3 pt-2">
              <button
                onClick={() => setStep('select')}
                className="flex-1 py-3 border border-gray-300 rounded-xl font-medium hover:bg-gray-50"
              >
                Retour
              </button>
              <button
                onClick={handlePayment}
                disabled={loading}
                className="flex-1 bg-[#2563EB] text-white py-3 rounded-xl font-medium hover:bg-[#1D4ED8] disabled:opacity-50 transition-colors"
              >
                {loading ? 'Traitement...' : 'Payer'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}