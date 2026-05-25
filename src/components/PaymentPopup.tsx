/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { X, CreditCard, Smartphone, Check, Loader2, Landmark, HelpCircle, ShieldCheck } from "lucide-react";

interface PaymentPopupProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (paymentType: string, transactionId: string) => void;
  amount: number;
  title: string;
  type: "streaming" | "funding" | "ticketing";
}

export default function PaymentPopup({ isOpen, onClose, onSuccess, amount, title, type }: PaymentPopupProps) {
  const [method, setMethod] = useState<"momo" | "card">("momo");
  const [operator, setOperator] = useState<"orange" | "mtn" | "wave" | "moov">("orange");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [otpCode, setOtpCode] = useState("");
  
  // Card states
  const [cardName, setCardName] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");

  // Processing states
  const [isProcessing, setIsProcessing] = useState(false);
  const [status, setStatus] = useState<"idle" | "verifying" | "success" | "error">("idle");
  const [trxId, setTrxId] = useState("");

  if (!isOpen) return null;

  // Calcul des frais
  // Commission 10% sur projet financé (funding)
  // Frais de service 1% sur cotisation/tickets (streaming/ticketing)
  const isFunding = type === "funding";
  const feeRate = isFunding ? 0.10 : 0.01;
  const feeLabel = isFunding ? "Commission Projet (10%)" : "Frais de Service (1%)";
  const serviceFee = Math.round(amount * feeRate);
  const totalAmount = amount + serviceFee;

  const formatFCFA = (val: number) => {
    return new Intl.NumberFormat("fr-CI", { style: "currency", currency: "XOF", maximumFractionDigits: 0 })
      .format(val)
      .replace("XOF", "FCFA");
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Only numbers
    const clean = e.target.value.replace(/[^0-9]/g, "");
    if (clean.length <= 10) {
      setPhoneNumber(clean);
    }
  };

  const handleOtpChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const clean = e.target.value.replace(/[^0-9]/g, "");
    if (clean.length <= 6) {
      setOtpCode(clean);
    }
  };

  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const clean = e.target.value.replace(/[^0-9]/g, "");
    // Add spaces every 4 digits
    const parts = [];
    for (let i = 0; i < clean.length; i += 4) {
      parts.push(clean.substring(i, i + 4));
    }
    const formatted = parts.join(" ");
    if (clean.length <= 16) {
      setCardNumber(formatted);
    }
  };

  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const clean = e.target.value.replace(/[^0-9]/g, "");
    if (clean.length <= 4) {
      if (clean.length > 2) {
        setCardExpiry(`${clean.substring(0, 2)}/${clean.substring(2, 4)}`);
      } else {
        setCardExpiry(clean);
      }
    }
  };

  const handleCvvChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const clean = e.target.value.replace(/[^0-9]/g, "");
    if (clean.length <= 3) {
      setCardCvv(clean);
    }
  };

  const detectCardType = (num: string) => {
    const clean = num.replace(/\s+/g, "");
    if (clean.startsWith("4")) return "Visa";
    if (clean.startsWith("5")) return "Mastercard";
    return "Carte";
  };

  const triggerPaymentProcessing = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Simple basic validations
    if (method === "momo" && phoneNumber.length < 8) return;
    if (method === "card" && (cardName.length < 3 || cardNumber.length < 15 || cardCvv.length < 3)) return;

    setIsProcessing(true);
    setStatus("verifying");

    // Simulate real Ivorian payment API latency & callbacks (Orange Money, Wave, Visa)
    setTimeout(() => {
      const generatedTrx = `TXN-${Date.now().toString().substring(5, 13).toUpperCase()}-${Math.floor(Math.random() * 900) + 100}`;
      setTrxId(generatedTrx);
      setIsProcessing(false);
      setStatus("success");
      
      // Fire success action after animation
      setTimeout(() => {
        onSuccess(method === "momo" ? `MOBILE_MONEY_${operator.toUpperCase()}` : "CARTE_BANCAIRE", generatedTrx);
        setStatus("idle");
        // Clean codes
        setPhoneNumber("");
        setOtpCode("");
        setCardName("");
        setCardNumber("");
        setCardExpiry("");
        setCardCvv("");
      }, 2000);

    }, 3000);
  };

  return (
    <div id="payment-gateway-modal" className="fixed inset-0 z-55 bg-black/95 flex items-center justify-center p-4 backdrop-blur-sm animate-fade-in">
      <div className="bg-[#0b0b0b] border border-zinc-800 w-full max-w-md rounded-2xl overflow-hidden shadow-2xl relative p-6 md:p-8 flex flex-col justify-between" id="payment-box">
        
        {/* Header toolbar */}
        <div className="flex items-center justify-between pb-4 border-b border-zinc-900">
          <div>
            <span className="text-[9px] font-mono tracking-widest text-[#888] flex items-center gap-1 uppercase">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 animate-pulse" /> PASSERELLE SÉCURISÉE CINÉCI API
            </span>
            <h3 className="text-base font-bold text-white mt-0.5 truncate max-w-[280px]">{title}</h3>
          </div>
          {status !== "verifying" && status !== "success" && (
            <button 
              onClick={onClose}
              className="p-1 rounded bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white transition-all cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {status === "verifying" || status === "success" ? (
          /* Processing Screens */
          <div className="py-12 text-center space-y-4">
            {status === "verifying" ? (
              <div className="space-y-4">
                <Loader2 className="w-10 h-10 text-amber-500 animate-spin mx-auto" />
                <h4 className="text-sm font-semibold text-white uppercase tracking-wider font-mono">
                  Sécurisation de l'API & Traitement...
                </h4>
                <p className="text-xs text-zinc-500 max-w-xs mx-auto font-sans leading-relaxed">
                  Interrogation du module bancaire et envoi de l'accréditation. Veuillez ne pas fermer cette fenêtre.
                </p>
              </div>
            ) : (
              <div className="space-y-4 animate-scale-up">
                <div className="w-12 h-12 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mx-auto">
                  <Check className="w-6 h-6" />
                </div>
                <h4 className="text-sm font-extrabold text-white uppercase tracking-widest font-mono">
                  Paiement Autorisé !
                </h4>
                <p className="text-xs text-zinc-400">
                  Transaction approuvée avec succès.
                </p>
                <div className="inline-block px-3 py-1 bg-zinc-900 border border-zinc-800 rounded font-mono text-[10px] text-zinc-500">
                  ID : {trxId}
                </div>
              </div>
            )}
          </div>
        ) : (
          /* Checkout Forms */
          <div className="space-y-6 pt-5">
            
            {/* Payment breakdowns */}
            <div className="bg-zinc-950 p-4 border border-zinc-900 rounded-xl space-y-2 text-xs">
              <div className="flex justify-between text-zinc-400 font-mono">
                <span>Montant de base :</span>
                <span className="text-white">{formatFCFA(amount)}</span>
              </div>
              <div className="flex justify-between text-zinc-500 font-mono text-[11px]">
                <span className="flex items-center gap-1">
                  {feeLabel}
                  <HelpCircle className="w-3 h-3 text-zinc-650" title="Informations de commission réglementaire de la plateforme privée CinéCI" />
                </span>
                <span className="text-amber-500/90">+{formatFCFA(serviceFee)}</span>
              </div>
              <div className="h-px bg-zinc-900 my-2" />
              <div className="flex justify-between items-center">
                <span className="text-xs uppercase font-extrabold text-zinc-300 font-mono">Total Net Débité :</span>
                <strong className="text-emerald-400 font-mono text-base">{formatFCFA(totalAmount)}</strong>
              </div>
            </div>

            {/* Methods Tab Toggle */}
            <div className="grid grid-cols-2 gap-2 bg-zinc-950 p-1 border border-zinc-900 rounded-xl" id="payment-tab-switches">
              <button
                type="button"
                onClick={() => setMethod("momo")}
                className={`flex items-center justify-center gap-2 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                  method === "momo"
                    ? "bg-zinc-900 text-amber-500 shadow-md border border-zinc-800"
                    : "text-zinc-500 hover:text-zinc-300 border border-transparent"
                }`}
              >
                <Smartphone className="w-4 h-4" />
                Mobile Money
              </button>
              <button
                type="button"
                onClick={() => setMethod("card")}
                className={`flex items-center justify-center gap-2 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                  method === "card"
                    ? "bg-zinc-900 text-sky-400 shadow-md border border-zinc-800"
                    : "text-zinc-500 hover:text-zinc-300 border border-transparent"
                }`}
              >
                <CreditCard className="w-4 h-4" />
                Carte Bancaire
              </button>
            </div>

            {/* Forms */}
            <form onSubmit={triggerPaymentProcessing} className="space-y-4">
              {method === "momo" ? (
                /* Mobile Money Block */
                <div className="space-y-4 animate-fade-in">
                  
                  {/* Local Ivorian Operator selectors */}
                  <div className="grid grid-cols-4 gap-2">
                    {[
                      { id: "orange", label: "Orange", color: "bg-orange-500 text-white", border: "border-orange-500", text: "#FF7900" },
                      { id: "mtn", label: "MTN", color: "bg-[#FFCC00] text-black", border: "border-yellow-500", text: "#e5bc00" },
                      { id: "wave", label: "Wave", color: "bg-sky-500 text-white", border: "border-sky-400", text: "#00a4e4" },
                      { id: "moov", label: "Moov", color: "bg-emerald-600 text-white", border: "border-emerald-500", text: "#008144" },
                    ].map((op) => {
                      const isSelected = operator === op.id;
                      return (
                        <button
                          key={op.id}
                          type="button"
                          onClick={() => setOperator(op.id as any)}
                          className={`py-2 px-1 text-[11px] font-mono font-bold tracking-tight border text-center transition-all cursor-pointer flex flex-col items-center justify-center rounded-lg ${
                            isSelected
                              ? `${op.color} ${op.border} scale-105 shadow-md`
                              : "bg-zinc-950 border-zinc-905 text-zinc-400 hover:border-zinc-800"
                          }`}
                        >
                          <span className="uppercase text-[9px]">{op.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Operator instructions */}
                  <div className="p-3 bg-zinc-950 rounded-lg border border-zinc-900 text-[11px] text-zinc-500 font-mono leading-relaxed">
                    {operator === "orange" && (
                      <p>
                        <span className="text-orange-500 font-bold">Orange Money :</span> Veuillez générer un code d'autorisation en composant le <strong className="text-white">#144*46#</strong> puis de l'insérer ci-dessous.
                      </p>
                    )}
                    {operator === "mtn" && (
                      <p>
                        <span className="text-yellow-500 font-bold">MTN MoMo :</span> Entrez votre numéro et validez la boîte de dialogue automatique qui s'affichera sur votre écran mobile.
                      </p>
                    )}
                    {operator === "wave" && (
                      <p>
                        <span className="text-sky-400 font-bold">Wave CI :</span> Tapez votre numéro Wave et validez la notification push Wave sur votre application.
                      </p>
                    )}
                    {operator === "moov" && (
                      <p>
                        <span className="text-emerald-500 font-bold">Moov Money :</span> Tapez votre numéro Flooz et confirmez la transaction avec votre code secret de sécurité.
                      </p>
                    )}
                  </div>

                  {/* Phone Num fields */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-zinc-400 uppercase font-bold block">
                      Numéro de Téléphone (Côte d'Ivoire)
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-2.5 font-mono text-zinc-500 text-xs">+225</span>
                      <input
                        type="tel"
                        required
                        value={phoneNumber}
                        onChange={handlePhoneChange}
                        placeholder="07 00 00 00 00"
                        className="w-full pl-14 pr-3 py-2 bg-zinc-900 border border-zinc-850 rounded-lg text-white text-xs font-mono focus:ring-1 focus:ring-amber-500 focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* OTP auth code input for Orange Money */}
                  {operator === "orange" && (
                    <div className="space-y-1 animate-fade-in">
                      <label className="text-[10px] font-mono text-zinc-400 uppercase font-bold block">
                        Code secret à usage unique (OTP)
                      </label>
                      <input
                        type="text"
                        required
                        value={otpCode}
                        onChange={handleOtpChange}
                        placeholder="Ex: 1234"
                        maxLength={6}
                        className="w-full px-3 py-2 bg-zinc-900 border border-zinc-855 rounded-lg text-white text-xs font-mono focus:ring-1 focus:ring-amber-500 focus:outline-none"
                      />
                    </div>
                  )}

                </div>
              ) : (
                /* Card Payment Block */
                <div className="space-y-4 animate-fade-in">
                  
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-zinc-400 uppercase font-bold block">
                      Nom du titulaire de la carte
                    </label>
                    <input
                      type="text"
                      required
                      value={cardName}
                      onChange={(e) => setCardName(e.target.value)}
                      placeholder="Ex: Koffi Marc-Antoine"
                      className="w-full px-3 py-2 bg-zinc-900 border border-zinc-850 rounded-lg text-white text-xs uppercase focus:ring-1 focus:ring-sky-500 focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between">
                      <label className="text-[10px] font-mono text-zinc-400 uppercase font-bold block">
                        Numéro de Carte Bleue
                      </label>
                      <span className="text-[9px] font-mono text-zinc-500">
                        {detectCardType(cardNumber)}
                      </span>
                    </div>
                    <div className="relative">
                      <input
                        type="text"
                        required
                        value={cardNumber}
                        onChange={handleCardNumberChange}
                        placeholder="4000 1234 5678 9010"
                        className="w-full px-3 py-2 bg-zinc-900 border border-zinc-850 rounded-lg text-white text-xs font-mono focus:ring-1 focus:ring-sky-500 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-mono text-zinc-400 uppercase font-bold block">
                        Date d'expiration
                      </label>
                      <input
                        type="text"
                        required
                        value={cardExpiry}
                        onChange={handleExpiryChange}
                        placeholder="MM/AA"
                        className="w-full px-3 py-2 bg-zinc-900 border border-zinc-850 rounded-lg text-white text-xs font-mono text-center focus:ring-1 focus:ring-sky-500 focus:outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-mono text-zinc-400 uppercase font-bold block">
                        Cryptogramme (CVV)
                      </label>
                      <input
                        type="password"
                        required
                        value={cardCvv}
                        onChange={handleCvvChange}
                        placeholder="•••"
                        maxLength={3}
                        className="w-full px-3 py-2 bg-zinc-900 border border-zinc-850 rounded-lg text-white text-xs font-mono text-center focus:ring-1 focus:ring-sky-500 focus:outline-none"
                      />
                    </div>
                  </div>

                </div>
              )}

              {/* Central Trigger Action CTA */}
              <button
                type="submit"
                id="payment-cta-submit"
                className={`w-full py-3 text-black font-extrabold uppercase text-xs tracking-widest rounded-xl flex items-center justify-center gap-2 cursor-pointer transition-all shadow-lg select-none ${
                  method === "momo"
                    ? "bg-amber-500 hover:bg-amber-400 shadow-amber-550/5 hover:scale-[1.01]"
                    : "bg-sky-500 hover:bg-sky-400 shadow-sky-500/5 hover:scale-[1.01]"
                }`}
              >
                Payer {formatFCFA(totalAmount)}
              </button>

            </form>
          </div>
        )}
      </div>
    </div>
  );
}
