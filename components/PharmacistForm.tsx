
import React, { useState, useEffect } from 'react';
import { useGeolocation } from '../hooks/useGeolocation';
import { MapPin, User, Phone, Mail, Building2, Loader2, Sparkles, CheckCircle2 } from 'lucide-react';
import { Pharmacist } from '../types';
import { validateEntry } from '../services/geminiService';

interface Props {
  onAdd: (pharmacist: Pharmacist) => void;
}

const PharmacistForm: React.FC<Props> = ({ onAdd }) => {
  const { latitude, longitude, loading: geoLoading, error: geoError, getPosition } = useGeolocation();
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    email: '',
    pharmacyName: ''
  });
  const [aiFeedback, setAiFeedback] = useState<string | null>(null);
  const [validating, setValidating] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    getPosition();
  }, [getPosition]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!latitude || !longitude) {
      alert("Veuillez activer la géolocalisation pour continuer.");
      return;
    }

    setValidating(true);
    const validation = await validateEntry(formData);
    setValidating(false);

    if (validation.isValid || window.confirm(validation.feedback + "\nVoulez-vous continuer quand même ?")) {
      const newEntry: Pharmacist = {
        id: crypto.randomUUID(),
        ...formData,
        latitude,
        longitude,
        timestamp: Date.now()
      };
      onAdd(newEntry);
      setFormData({ fullName: '', phone: '', email: '', pharmacyName: '' });
      setAiFeedback(null);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } else {
      setAiFeedback(validation.feedback);
    }
  };

  return (
    <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-blue-100">
      <div className="bg-blue-600 p-6 text-white flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold">Nouveau Pharmacien</h2>
          <p className="text-blue-100 text-xs mt-1">Enregistrement dans la base locale</p>
        </div>
        <Building2 size={28} className="opacity-80" />
      </div>

      <form onSubmit={handleSubmit} className="p-6 space-y-5">
        <div className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 uppercase ml-1">Nom et Prénom</label>
            <div className="relative">
              <User className="absolute left-3 top-3 text-slate-400" size={18} />
              <input
                required
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-50 border-none focus:ring-2 focus:ring-blue-500 outline-none transition-all text-sm"
                placeholder="Ex: Jean Dupont"
                value={formData.fullName}
                onChange={e => setFormData({ ...formData, fullName: e.target.value })}
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 uppercase ml-1">Nom de l'Officine</label>
            <div className="relative">
              <Building2 className="absolute left-3 top-3 text-slate-400" size={18} />
              <input
                required
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-50 border-none focus:ring-2 focus:ring-blue-500 outline-none transition-all text-sm"
                placeholder="Ex: Pharmacie du Centre"
                value={formData.pharmacyName}
                onChange={e => setFormData({ ...formData, pharmacyName: e.target.value })}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase ml-1">Téléphone</label>
              <div className="relative">
                <Phone className="absolute left-3 top-3 text-slate-400" size={18} />
                <input
                  required
                  type="tel"
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-50 border-none focus:ring-2 focus:ring-blue-500 outline-none transition-all text-sm"
                  placeholder="06 00 00 00 00"
                  value={formData.phone}
                  onChange={e => setFormData({ ...formData, phone: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase ml-1">Email Officiel</label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 text-slate-400" size={18} />
                <input
                  required
                  type="email"
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-50 border-none focus:ring-2 focus:ring-blue-500 outline-none transition-all text-sm"
                  placeholder="contact@pharmacie.fr"
                  value={formData.email}
                  onChange={e => setFormData({ ...formData, email: e.target.value })}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="bg-slate-50 p-4 rounded-2xl flex items-center justify-between border border-slate-100">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg ${latitude ? 'bg-green-100 text-green-600' : 'bg-orange-100 text-orange-600'}`}>
              <MapPin size={20} />
            </div>
            <div>
              <h4 className="font-bold text-slate-700 text-xs">Position GPS</h4>
              <p className="text-[10px] text-slate-500">
                {latitude ? `${latitude.toFixed(5)}, ${longitude?.toFixed(5)}` : 'Recherche du signal...'}
              </p>
            </div>
          </div>
          <button 
            type="button" 
            onClick={getPosition}
            className="text-[10px] font-bold text-blue-600 bg-blue-50 px-3 py-2 rounded-lg hover:bg-blue-100 transition-colors"
          >
            ACTUALISER
          </button>
        </div>

        {geoError && (
          <div className="p-3 bg-red-50 text-red-600 text-[10px] rounded-lg border border-red-100">
            {geoError}
          </div>
        )}

        {aiFeedback && (
          <div className="p-3 bg-amber-50 text-amber-700 text-xs rounded-xl flex items-start gap-2 border border-amber-100">
            <Sparkles size={14} className="mt-0.5 flex-shrink-0" />
            <p>{aiFeedback}</p>
          </div>
        )}

        <button
          type="submit"
          disabled={geoLoading || !latitude || validating}
          className={`w-full py-4 font-bold rounded-2xl shadow-lg transition-all flex items-center justify-center gap-2 ${
            success ? 'bg-green-500 text-white' : 'bg-blue-600 hover:bg-blue-700 text-white disabled:bg-slate-300'
          }`}
        >
          {validating || geoLoading ? (
            <Loader2 className="animate-spin" />
          ) : success ? (
            <><CheckCircle2 size={20} /> ENREGISTRÉ !</>
          ) : (
            "AJOUTER À LA BASE SQL"
          )}
        </button>
      </form>
    </div>
  );
};

export default PharmacistForm;
