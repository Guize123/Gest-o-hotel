import React, { useState } from 'react';
import { Integration, HotelTheme } from '../types';
import IntegrationsView from './IntegrationsView';
import { Database, UserCircle, Shield, Sliders } from 'lucide-react';

interface SettingsViewProps {
  integrations: Integration[];
  theme: HotelTheme;
  onUpdate: (integration: Integration) => void;
}

const SettingsView: React.FC<SettingsViewProps> = ({ integrations, theme, onUpdate }) => {
  const [activeTab, setActiveTab] = useState<'INTEGRATION' | 'PROFILE'>('INTEGRATION');

  const tabs = [
    { id: 'INTEGRATION', label: 'Integração Global', icon: Database },
    { id: 'PROFILE', label: 'Perfil de Acesso', icon: UserCircle },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row gap-8">
        {/* Navigation Sidebar inside Settings */}
        <aside className="w-full md:w-64 space-y-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`w-full flex items-center space-x-3 px-6 py-4 rounded-2xl transition-all font-bold text-sm ${
                activeTab === tab.id 
                ? 'bg-white text-slate-900 shadow-md border-2 border-slate-50' 
                : 'text-slate-400 hover:bg-white/50 hover:text-slate-600'
              }`}
              style={{ 
                borderColor: activeTab === tab.id ? theme.primary + '30' : undefined,
                color: activeTab === tab.id ? theme.primary : undefined
              }}
            >
              <tab.icon size={18} />
              <span>{tab.label}</span>
            </button>
          ))}
        </aside>

        {/* Content Area */}
        <div className="flex-1">
          {activeTab === 'INTEGRATION' ? (
            <IntegrationsView integrations={integrations} theme={theme} onUpdate={onUpdate} />
          ) : (
            <div className="bg-white p-12 rounded-[3rem] border border-slate-100 shadow-sm flex flex-col items-center justify-center text-center space-y-6">
               <div className="p-8 bg-slate-50 rounded-full text-slate-300">
                 <Shield size={64} />
               </div>
               <div>
                 <h4 className="text-xl font-black text-slate-800 uppercase tracking-tighter">Gerenciamento de Perfil</h4>
                 <p className="text-slate-400 text-sm max-w-sm mx-auto mt-2 font-medium">As permissões de acesso são gerenciadas pela Diretoria. Entre em contato com o suporte para alterar senhas ou níveis de acesso.</p>
               </div>
               <button className="px-8 py-3 bg-slate-100 text-slate-400 rounded-xl font-bold text-xs uppercase tracking-widest cursor-not-allowed">Alterar Senha</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SettingsView;