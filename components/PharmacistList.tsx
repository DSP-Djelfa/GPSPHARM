
import React from 'react';
import { Pharmacist } from '../types';
import { MapPin, Phone, Mail, Trash2, Calendar, ClipboardList } from 'lucide-react';

interface Props {
  pharmacists: Pharmacist[];
  onDelete: (id: string) => void;
}

const PharmacistList: React.FC<Props> = ({ pharmacists, onDelete }) => {
  if (pharmacists.length === 0) {
    return (
      <div className="text-center py-16 bg-white rounded-3xl border-2 border-dashed border-slate-200">
        <div className="inline-block p-5 bg-slate-50 rounded-full mb-4">
          <ClipboardList size={40} className="text-slate-300" />
        </div>
        <h3 className="text-lg font-bold text-slate-600">Base de données vide</h3>
        <p className="text-slate-400 text-sm mt-1">Les enregistrements apparaîtront ici.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4">
      {pharmacists.map((ph) => (
        <div key={ph.id} className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 hover:border-blue-200 transition-all relative group">
          <button 
            onClick={() => onDelete(ph.id)}
            className="absolute top-4 right-4 p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
          >
            <Trash2 size={16} />
          </button>
          
          <div className="mb-3 pr-8">
            <h3 className="font-bold text-slate-800">{ph.fullName}</h3>
            <div className="flex items-center gap-1 mt-1">
               <span className="text-[10px] bg-blue-100 text-blue-700 px-2 py-0.5 rounded-md font-bold uppercase">
                {ph.pharmacyName}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            <div className="flex items-center gap-2 text-slate-600">
              <Phone size={14} className="text-blue-500" />
              <span>{ph.phone}</span>
            </div>
            <div className="flex items-center gap-2 text-slate-600">
              <Mail size={14} className="text-blue-500" />
              <span className="truncate">{ph.email}</span>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-50 flex items-center justify-between">
            <div className="flex items-center gap-2 text-slate-400 text-[10px]">
              <MapPin size={12} />
              <span>{ph.latitude?.toFixed(4)}, {ph.longitude?.toFixed(4)}</span>
            </div>
            <a 
              href={`https://www.google.com/maps?q=${ph.latitude},${ph.longitude}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[10px] font-bold text-blue-600 hover:underline"
            >
              VOIR GOOGLE MAPS
            </a>
          </div>
        </div>
      ))}
    </div>
  );
};

export default PharmacistList;
