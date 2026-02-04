
import React, { useState } from 'react';
import { UserRole, HotelType, User } from '../types';
// Added Settings to the imports from lucide-react
import { Hotel, User as UserIcon, Lock, ChevronRight, AlertCircle, Settings } from 'lucide-react';

interface LoginProps {
  onLogin: (user: User) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [role, setRole] = useState<UserRole | null>(null);
  const [hotel, setHotel] = useState<HotelType | ''>('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const hotels: { id: HotelType; label: string }[] = [
    { id: 'VILLAGE', label: 'Village Inn' },
    { id: 'GOLDEN_PARK', label: 'Hotel Golden Park' },
    { id: 'THERMAL_RESORT', label: 'Thermas Resort' },
  ];

  const handleEnter = () => {
    if (!role) return;

    if (role === 'ROUPARIA') {
      if (!hotel) {
        setError('Selecione uma unidade para continuar');
        return;
      }
      onLogin({ role, hotel });
    } else if (role === 'GERENCIA') {
      if (!hotel) {
        setError('Selecione uma unidade para continuar');
        return;
      }
      if (password === '123') {
        onLogin({ role, hotel });
      } else {
        setError('Senha incorreta para Supervisão');
      }
    } else if (role === 'DIRETORIA') {
      if (password === '0000') {
        onLogin({ role });
      } else {
        setError('Senha incorreta para Diretoria');
      }
    }
  };

  const getThemeColor = () => {
    if (hotel === 'VILLAGE') return '#26A6A6';
    if (hotel === 'GOLDEN_PARK') return '#BF984E';
    if (hotel === 'THERMAL_RESORT') return '#68A672';
    return '#1e293b'; // slate-800
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4 font-sans">
      <div className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-500">
        <div className="p-10 space-y-8">
          <div className="text-center space-y-2">
            <h1 className="text-4xl font-black text-slate-800 tracking-tighter">Nacional Inn</h1>
            <p className="text-slate-400 font-bold uppercase text-[10px] tracking-[0.3em]">Gestão Integrada v4.0</p>
          </div>

          {!role ? (
            <div className="space-y-4">
              <p className="text-sm font-bold text-slate-500 text-center mb-6">Como você deseja acessar?</p>
              <button 
                onClick={() => setRole('ROUPARIA')}
                className="w-full flex items-center justify-between p-6 bg-slate-50 hover:bg-blue-50 border-2 border-transparent hover:border-blue-200 rounded-3xl transition-all group"
              >
                <div className="flex items-center space-x-4">
                  <div className="p-3 bg-white rounded-2xl text-blue-500 shadow-sm"><UserIcon size={24} /></div>
                  <div className="text-left">
                    <p className="font-black text-slate-800">Rouparia</p>
                    <p className="text-xs text-slate-400 font-medium">Apenas Apartamentos</p>
                  </div>
                </div>
                <ChevronRight size={20} className="text-slate-300 group-hover:text-blue-500" />
              </button>

              <button 
                onClick={() => setRole('GERENCIA')}
                className="w-full flex items-center justify-between p-6 bg-slate-50 hover:bg-amber-50 border-2 border-transparent hover:border-amber-200 rounded-3xl transition-all group"
              >
                <div className="flex items-center space-x-4">
                  <div className="p-3 bg-white rounded-2xl text-amber-500 shadow-sm"><Hotel size={24} /></div>
                  <div className="text-left">
                    <p className="font-black text-slate-800">Gerência / Supervisão</p>
                    <p className="text-xs text-slate-400 font-medium">Gestão Completa da Unidade</p>
                  </div>
                </div>
                <ChevronRight size={20} className="text-slate-300 group-hover:text-amber-500" />
              </button>

              <button 
                onClick={() => setRole('DIRETORIA')}
                className="w-full flex items-center justify-between p-6 bg-slate-50 hover:bg-slate-200 border-2 border-transparent hover:border-slate-800 rounded-3xl transition-all group"
              >
                <div className="flex items-center space-x-4">
                  <div className="p-3 bg-white rounded-2xl text-slate-800 shadow-sm group-hover:bg-slate-800 group-hover:text-white transition-colors"><Settings size={24} /></div>
                  <div className="text-left">
                    <p className="font-black text-slate-900">Diretoria</p>
                    <p className="text-xs text-slate-500 opacity-60 font-medium">Acesso Global a Todas Unidades</p>
                  </div>
                </div>
                <ChevronRight size={20} className="text-slate-300 group-hover:text-slate-900" />
              </button>
            </div>
          ) : (
            <div className="space-y-6 animate-in slide-in-from-right-4 duration-300">
              <button 
                onClick={() => { setRole(null); setError(''); setHotel(''); setPassword(''); }}
                className="text-xs font-black text-blue-500 hover:underline mb-4"
              >
                ← Voltar para seleção de perfil
              </button>

              <div className="space-y-4">
                {(role === 'ROUPARIA' || role === 'GERENCIA') && (
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Unidade</label>
                    <div className="grid grid-cols-1 gap-2">
                      {hotels.map(h => (
                        <button 
                          key={h.id}
                          onClick={() => { setHotel(h.id); setError(''); }}
                          className={`p-4 rounded-2xl border-2 text-sm font-bold transition-all text-left ${
                            hotel === h.id ? 'border-slate-800 bg-slate-800 text-white' : 'border-slate-100 bg-slate-50 text-slate-500 hover:border-slate-300'
                          }`}
                        >
                          {h.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {(role === 'GERENCIA' || role === 'DIRETORIA') && (
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Senha de Acesso</label>
                    <div className="relative">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                      <input 
                        type="password"
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => { setPassword(e.target.value); setError(''); }}
                        className="w-full pl-12 pr-4 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:border-blue-400 outline-none transition-all font-bold tracking-widest text-slate-900"
                      />
                    </div>
                  </div>
                )}

                {error && (
                  <div className="p-4 bg-red-50 text-red-500 rounded-2xl flex items-center space-x-3 text-xs font-bold border border-red-100">
                    <AlertCircle size={16} />
                    <span>{error}</span>
                  </div>
                )}

                <button 
                  onClick={handleEnter}
                  className="w-full py-5 rounded-[1.5rem] font-black text-white shadow-xl transition-all active:scale-95 hover:brightness-110"
                  style={{ backgroundColor: getThemeColor() }}
                >
                  Entrar no Sistema
                </button>
              </div>
            </div>
          )}
        </div>
        
        <div className="bg-slate-50 p-6 text-center">
          <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest">© 2024 Hotel Village Gestão</p>
        </div>
      </div>
    </div>
  );
};

export default Login;
