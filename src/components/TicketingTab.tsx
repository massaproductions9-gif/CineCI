/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from "react";
import { TicketEvent } from "../types";
import { initialEvents } from "../data";
import { Calendar, MapPin, Clock, Ticket, Check, RefreshCw, Compass, AlertCircle, QrCode, Monitor } from "lucide-react";

interface TicketingTabProps {
  onBookTicket: (eventId: string, seat: string, qrCode: string) => void;
  onTriggerPayment?: (amount: number, title: string, type: "streaming" | "funding" | "ticketing", onSuccess: () => void) => void;
  preSelectedEventId?: string | null;
}

export default function TicketingTab({ onBookTicket, onTriggerPayment, preSelectedEventId = null }: TicketingTabProps) {
  const [events, setEvents] = useState<TicketEvent[]>(initialEvents);
  const [selectedEvent, setSelectedEvent] = useState<TicketEvent | null>(null);
  const [selectedSeat, setSelectedSeat] = useState<string | null>(null);
  const [bookedPass, setBookedPass] = useState<{ event: TicketEvent; seat: string; qrCode: string } | null>(null);

  // Auto-listen to deep links for films or specific ticketed events
  useEffect(() => {
    if (preSelectedEventId) {
      const match = events.find((ev) => ev.id === preSelectedEventId);
      if (match) {
        setSelectedEvent(match);
        setSelectedSeat(null);
        setBookedPass(null);
      }
    }
  }, [preSelectedEventId, events]);

  const formatFCFA = (amount: number) => {
    return new Intl.NumberFormat("fr-CI", { style: "currency", currency: "XOF" })
      .format(amount)
      .replace("XOF", "FCFA");
  };

  const handleSelectEvent = (event: TicketEvent) => {
    setSelectedEvent(event);
    setSelectedSeat(null);
    setBookedPass(null);
  };

  // Visual rows schema (8 rows: A-H, 8 seats per row)
  const rows = ["A", "B", "C", "D", "E", "F", "G", "H"];
  const seatsPerRow = 8;

  const handleSelectSeat = (row: string, num: number) => {
    const seatId = `${row}${num}`;
    if (selectedEvent?.occupiedSeats.includes(seatId)) return;
    setSelectedSeat(seatId);
  };

  const handleBookSubmit = () => {
    if (!selectedEvent || !selectedSeat) return;

    const qrMockCode = `CINÉCI-${selectedEvent.id}-${selectedSeat}-${Math.floor(Math.random() * 90000) + 10000}`;

    if (onTriggerPayment) {
      onTriggerPayment(
        selectedEvent.price,
        `Billet : ${selectedEvent.title} (Siège ${selectedSeat})`,
        "ticketing",
        () => {
          // Success Callback
          const updatedEvents = events.map((ev) => {
            if (ev.id === selectedEvent.id) {
              return {
                ...ev,
                occupiedSeats: [...ev.occupiedSeats, selectedSeat],
              };
            }
            return ev;
          });

          setEvents(updatedEvents);

          const pass = {
            event: selectedEvent,
            seat: selectedSeat,
            qrCode: qrMockCode,
          };

          setBookedPass(pass);
          onBookTicket(selectedEvent.id, selectedSeat, qrMockCode);

          setSelectedEvent({
            ...selectedEvent,
            occupiedSeats: [...selectedEvent.occupiedSeats, selectedSeat]
          });
        }
      );
    } else {
      // Fallback state increment 
      const updatedEvents = events.map((ev) => {
        if (ev.id === selectedEvent.id) {
          return {
            ...ev,
            occupiedSeats: [...ev.occupiedSeats, selectedSeat],
          };
        }
        return ev;
      });

      setEvents(updatedEvents);

      const pass = {
        event: selectedEvent,
        seat: selectedSeat,
        qrCode: qrMockCode,
      };

      setBookedPass(pass);
      onBookTicket(selectedEvent.id, selectedSeat, qrMockCode);

      setSelectedEvent({
        ...selectedEvent,
        occupiedSeats: [...selectedEvent.occupiedSeats, selectedSeat]
      });
    }
  };

  return (
    <div className="space-y-12" id="ticketing-section">
      {/* Introduction with Sky Blue Carpet Luxury vibe */}
      <div className="relative overflow-hidden bg-gradient-to-r from-sky-950/40 to-black border border-sky-900/40 p-6 md:p-10 rounded-none flex flex-col md:flex-row items-start md:items-center justify-between gap-6" id="tickets-hero">
        {/* Visual sky thread accent decoration simulating the sky blue carpet */}
        <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-sky-800 via-sky-500 to-sky-950" />
        <div className="absolute -left-16 -top-16 w-36 h-36 bg-sky-600/5 rounded-full blur-2xl" />
        
        <div className="space-y-3 max-w-xl relative">
          <div className="inline-flex items-center gap-1.5 bg-sky-500/10 border border-sky-500/30 px-3 py-1 rounded-none text-[9.5px] font-mono text-sky-400 font-bold tracking-widest uppercase">
            <Ticket className="text-sky-400 w-4 h-4 rotate-12 animate-pulse" /> ACCRÉDITATION & BILLETTERIE BLEU CIEL
          </div>
          <h2 className="text-3xl md:text-4xl font-serif italic font-light text-white tracking-wide leading-tight">
            Le Festin du 7e Art Ivoirien
          </h2>
          <p className="text-xs text-white/60 leading-relaxed font-sans font-light">
            Prenez place pour l'exceptionnel. Sélectionnez vos fauteuils en temps réel pour l'ensemble des projections officielles, festivals prestigieux et masterclasses de Côte d'Ivoire.
          </p>
        </div>
      </div>

      {/* Grid: Events list + Active Booking seat grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left column: Event cards */}
        <div className="lg:col-span-6 space-y-6" id="events-grid">
          <h3 className="text-xs uppercase tracking-widest text-white/50 flex items-center gap-2 font-mono">
            <Compass className="text-sky-400 w-4 h-4" /> Sélection Officielle & Projections
          </h3>

          <div className="space-y-5">
            {events.map((event) => (
              <div
                key={event.id}
                id={`event-card-${event.id}`}
                onClick={() => handleSelectEvent(event)}
                className={`group cursor-pointer rounded-none border transition-all duration-300 ${
                  selectedEvent?.id === event.id
                    ? "border-sky-500 bg-sky-950/10 ring-1 ring-sky-900/20"
                    : "border-white/10 bg-transparent hover:border-sky-900/30 hover:bg-sky-950/5"
                }`}
              >
                <div className="md:flex gap-6 p-5">
                  {/* Event mini banner */}
                  <div className="w-full md:w-36 aspect-video md:aspect-square rounded-none overflow-hidden shrink-0 bg-[#0c0c0c] relative border border-white/5">
                    <img src={event.banner} alt={event.title} referrerPolicy="no-referrer" className="w-[100%] h-[100%] object-cover grayscale transition-all duration-500 group-hover:grayscale-0 group-hover:scale-105" />
                    <div className="absolute top-3 left-3 bg-black/90 border border-sky-900 border-sky-900/60 rounded-none px-2 py-0.5 text-[8px] font-bold font-mono text-sky-400 uppercase tracking-widest">
                       {event.type}
                    </div>
                  </div>

                  {/* Info Column */}
                  <div className="flex-1 mt-3 md:mt-0 flex flex-col justify-between space-y-3">
                    <div className="space-y-1.5">
                      <h4 className="text-xl font-serif italic text-white group-hover:text-sky-400 transition-colors">
                        {event.title}
                      </h4>
                      <p className="text-xs text-white/60 line-clamp-2 leading-relaxed font-sans font-light">
                        {event.description}
                      </p>
                    </div>

                    <div className="space-y-1 text-[10px] font-mono uppercase tracking-wider text-white/40">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-sky-400" /> {event.date} à {event.time}
                      </div>
                      <div className="flex items-center gap-1.5 truncate max-w-[300px]">
                        <MapPin className="w-3.5 h-3.5 text-sky-400" /> {event.venue}
                      </div>
                    </div>

                    <div className="flex items-center justify-between border-t border-white/5 pt-3 mt-4">
                      <span className="text-sm font-bold text-sky-400 font-mono tracking-wider">
                        {formatFCFA(event.price)}
                      </span>
                      <span className="text-[9px] text-zinc-500 font-mono uppercase tracking-widest">
                        {event.totalSeats - event.occupiedSeats.length} places libres
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right column: Interactive Visual Seats selection & QR Ticket */}
        <div id="booking-container" className="lg:col-span-6">
          {selectedEvent ? (
            <div className="bg-[#0b0b0b] rounded-none border border-sky-900/20 p-6 md:p-8 space-y-6 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-sky-600/5 rounded-full blur-xl pointer-events-none" />
              
              {!bookedPass ? (
                <>
                  <div className="space-y-1">
                    <span className="text-[8.5px] font-mono tracking-widest text-sky-400 block uppercase font-bold">RÉSERVATION MAJESTIC VIP</span>
                    <h3 className="text-lg font-serif italic text-white mt-1">{selectedEvent.title}</h3>
                    <p className="text-[10px] text-white/40 uppercase font-mono tracking-wider">Cliquez sur un fauteuil pour réserver</p>
                  </div>

                  {/* Cinema Screen mock indicator with Sky blue glow */}
                  <div className="space-y-2 pt-3" id="screen-schema">
                    <div className="w-full h-[3px] bg-gradient-to-r from-sky-950 via-sky-500 to-sky-950 shadow-[0_2px_10px_rgba(56,189,248,0.2)]" />
                    <div className="text-[8.5px] font-mono text-sky-400/40 text-center uppercase tracking-widest">Écran Principal • Bleu Ciel</div>
                  </div>

                  {/* Seats Grid Matrix in sky blue carpet style */}
                  <div className="py-6 flex justify-center" id="seats-selector">
                    <div className="grid grid-cols-8 gap-2.5">
                      {rows.map((row) => 
                        Array.from({ length: seatsPerRow }, (_, i) => i + 1).map((num) => {
                          const seatId = `${row}${num}`;
                          const isOccupied = selectedEvent.occupiedSeats.includes(seatId);
                          const isSelected = selectedSeat === seatId;

                          return (
                            <button
                              key={seatId}
                              id={`seat-cell-${seatId}`}
                              disabled={isOccupied}
                              onClick={() => handleSelectSeat(row, num)}
                              title={isOccupied ? `Place ${seatId} déjà occupée` : `Place ${seatId}`}
                              className={`w-6 h-6 md:w-8 md:h-8 rounded-none text-[9.5px] font-mono font-bold transition-all flex items-center justify-center ${
                                isOccupied
                                  ? "bg-sky-950/20 border border-sky-950/40 text-sky-950/40 cursor-not-allowed"
                                  : isSelected
                                  ? "bg-sky-500 text-white border border-sky-400 font-bold shadow-[0_0_12px_rgba(56,189,248,0.4)] scale-105"
                                  : "bg-transparent hover:bg-sky-950/30 border border-white/10 text-white/60 hover:text-sky-300 hover:border-sky-800"
                              }`}
                            >
                              {seatId}
                            </button>
                          );
                        })
                      )}
                    </div>
                  </div>

                  {/* Seats Legends */}
                  <div className="flex gap-4 items-center justify-center text-[9px] text-zinc-500 uppercase tracking-widest font-mono border-y border-white/10 py-4">
                    <div className="flex items-center gap-1.5 animate-none">
                      <div className="w-3.5 h-3.5 bg-transparent border border-white/10 rounded-none animate-none" /> Libre
                    </div>
                    <div className="flex items-center gap-1.5 animate-none">
                      <div className="w-3.5 h-3.5 bg-sky-950/20 border border-sky-950/40 rounded-none animate-none" /> Occupé
                    </div>
                    <div className="flex items-center gap-1.5 animate-none">
                      <div className="w-3.5 h-3.5 bg-sky-500 rounded-none animate-none" /> Choisie
                    </div>
                  </div>

                  {/* Booking Trigger Footer bar */}
                  <div className="flex items-center justify-between gap-4 pt-3">
                    <div className="font-mono uppercase tracking-wider">
                      <span className="text-[8.5px] text-white/40 block">FAUTEUIL SÉLECTIONNÉ</span>
                      <span className="text-sm font-bold text-sky-400">
                        {selectedSeat ? `SIÈGE ${selectedSeat}` : "AUCUN"}
                      </span>
                    </div>

                    <button
                      onClick={handleBookSubmit}
                      disabled={!selectedSeat}
                      id="book-trigger-btn"
                      className={`px-5 py-3.5 rounded-none font-mono font-bold uppercase tracking-widest text-[10px] transition-all flex items-center gap-2 ${
                        selectedSeat
                          ? "bg-sky-500 hover:bg-sky-400 text-black active:scale-95 cursor-pointer shadow-[0_4px_15px_rgba(56,189,248,0.3)]"
                          : "bg-white/5 text-white/20 cursor-not-allowed border border-white/5"
                      }`}
                    >
                      <Ticket className="w-4 h-4 text-current" /> Réserver mon billet
                    </button>
                  </div>
                </>
              ) : (
                /* Gorgeous physical digital Boarding pass in modern sky-blue VIP style */
                <div className="space-y-6 pt-2" id="ticket-pass-receipt">
                  <div className="text-center space-y-1 border-b border-white/10 pb-4">
                    <span className="text-sky-400 text-[10px] font-bold font-mono tracking-widest uppercase flex items-center justify-center gap-1">
                      <Check className="w-4 h-4 text-sky-400" /> ACCRÉDITATION VIP SÉCURISÉE
                    </span>
                    <h3 className="text-xl font-serif italic text-white mt-1 font-light">Votre Pass Digital CinéCI</h3>
                  </div>

                  {/* Cinema Boarding Ticket Card style */}
                  <div className="bg-gradient-to-b from-[#05111a] to-black border border-sky-900/30 rounded-none overflow-hidden relative" id="ticket-boarding-pass">
                    
                    {/* Top row */}
                    <div className="p-5 border-b border-dashed border-sky-900/30 space-y-3.5">
                      <div className="flex justify-between items-start">
                        <div className="max-w-[240px]">
                          <span className="text-[8px] font-mono text-zinc-500 block uppercase tracking-widest">SÉLECTION</span>
                          <span className="text-base font-serif italic text-white block truncate">{bookedPass.event.title}</span>
                        </div>
                        <span className="px-2.5 py-0.5 rounded-none text-[8.5px] font-bold tracking-widest font-mono bg-sky-600 text-white uppercase shadow">
                          {bookedPass.event.type}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-3 gap-y-3 gap-x-2 text-[10px] font-mono tracking-wider uppercase">
                        <div>
                          <span className="text-zinc-500 block text-[8px] tracking-widest">DATE</span>
                          <span className="text-white font-bold">{bookedPass.event.date}</span>
                        </div>
                        <div>
                          <span className="text-zinc-500 block text-[8px] tracking-widest">HORAIRE</span>
                          <span className="text-white font-bold">{bookedPass.event.time}</span>
                        </div>
                        <div>
                          <span className="text-zinc-500 block text-[8px] tracking-widest">FAUTEUIL</span>
                          <span className="text-sky-400 font-extrabold">{bookedPass.seat}</span>
                        </div>
                      </div>

                      <div>
                        <span className="text-[8px] font-mono text-zinc-500 block uppercase tracking-widest">SALLE / LIEU D'ACCÈS</span>
                        <span className="text-white/80 text-[10px] font-mono truncate block max-w-[340px]">
                          {bookedPass.event.venue}
                        </span>
                      </div>
                    </div>

                    {/* Left/Right ticket teardown notches in visual CSS */}
                    <div className="absolute top-[174px] -left-3 w-6 h-6 rounded-full bg-[#080808] border-r border-sky-900/30 z-10" />
                    <div className="absolute top-[174px] -right-3 w-6 h-6 rounded-full bg-[#080808] border-l border-sky-900/30 z-10" />

                    {/* Bottom QR scan details row */}
                    <div className="p-5 bg-black/60 flex flex-col md:flex-row items-center gap-5 justify-between">
                      <div className="space-y-1 text-center md:text-left">
                        <span className="text-[8px] font-mono text-zinc-500 block uppercase tracking-widest">EMPREINTE DIGITALE</span>
                        <span className="text-[10px] font-mono text-sky-400 font-bold tracking-widest block">{bookedPass.qrCode}</span>
                        <span className="text-[9px] text-zinc-600 block font-mono uppercase tracking-widest">VIP • Portail National</span>
                      </div>
                      
                      {/* Interactive mock QR Code */}
                      <div className="w-24 h-24 bg-white p-2 rounded-none border border-sky-900/20 flex items-center justify-center shrink-0 shadow-lg shadow-sky-900/10" title="Scannez au guichet Majestic">
                        <QrCode className="w-20 h-20 text-black stroke-1.5" />
                      </div>
                    </div>

                  </div>

                  {/* Actions drawer */}
                  <div className="flex gap-3 justify-center items-center pt-2">
                    <button
                      onClick={() => setBookedPass(null)}
                      className="px-6 py-3 rounded-none bg-sky-950/20 hover:bg-sky-950/40 border border-sky-900/20 text-sky-400/85 hover:text-sky-300 text-[10px] font-bold font-mono tracking-widest uppercase transition-colors"
                    >
                      Billet supplémentaire
                    </button>
                  </div>
                </div>
              )}

            </div>
          ) : (
            <div className="bg-[#0b0b0b] rounded-none border border-dashed border-sky-900/30 p-12 text-center text-white/30 font-mono text-xs space-y-3 mt-4 max-w-sm mx-auto">
              <AlertCircle className="w-6 h-6 text-sky-400/40 mx-auto animate-pulse" />
              <div className="uppercase tracking-widest text-[#999]">PLAN NON CHARGÉ</div>
              <p className="text-[10px] text-zinc-500 font-light lowercase leading-relaxed">
                Veuillez sélectionner un événement de la billetterie tapis rouge ci-contre pour réserver vos fauteuils.
              </p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
