
import React, { useState, useRef } from 'react';
import { Apartment, Defect, HotelTheme, BedConfig } from '../types';
import { 
  ChevronLeft, 
  Save, 
  Camera, 
  Trash2, 
  AlertTriangle,
  Wind,
  Bed,
  Tv,
  Lightbulb,
  Box,
  Droplets,
  Layers,
  Layout,
  Maximize,
  Image as ImageIcon,
  CheckCircle2,
  XCircle,
  Plus,
  Minus,
  DoorOpen,
  FileText,
  File,
  Paperclip
} from 'lucide-react';

interface ApartmentDetailViewProps {
  apartment: Apartment;
  theme: HotelTheme;
  onBack: () => void;
  onSave: (apt: Apartment) => void;
  integrationUrl?: string;
}

const ApartmentDetailView: React.FC<ApartmentDetailViewProps> = ({ apartment, theme, onBack, onSave, integrationUrl }) => {
  const [data, setData] = useState<Apartment>(() => {
    const initial = { ...apartment };
    // Lógica de camas por andar
    if (!initial.beds || initial.beds.length === 0) {
      if (initial.floor === 200) {
        initial.beds = [
          { type: 'Casal', baseStatus: 'Nova', mattressStatus: 'Novo', hasSkirt: false },
          { type: 'Casal', baseStatus: 'Nova', mattressStatus: 'Novo', hasSkirt: false }
        ];
      } else {
        initial.beds = [
          { type: 'Casal', baseStatus: 'Nova', mattressStatus: 'Novo', hasSkirt: false },
          { type: 'Solteiro', baseStatus: 'Nova', mattressStatus: 'Novo', hasSkirt: false },
          { type: 'Solteiro', baseStatus: 'Nova', mattressStatus: 'Novo', hasSkirt: false }
        ];
      }
    }
    if (!initial.moveisDetalhes) initial.moveisDetalhes = [];
    return initial;
  });

  const [newDefectText, setNewDefectText] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [newFiles, setNewFiles] = useState<{data: string, mimeType: string, fileName: string}[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const updateField = (field: keyof Apartment, value: any) => {
    setData(prev => ({ ...prev, [field]: value }));
  };

  const updateBed = (index: number, bedUpdate: Partial<BedConfig>) => {
    const newBeds = [...(data.beds || [])];
    newBeds[index] = { ...newBeds[index], ...bedUpdate };
    updateField('beds', newBeds);
  };

  const toggleMoveisDetalhe = (item: string) => {
    const current = data.moveisDetalhes || [];
    const next = current.includes(item) ? current.filter(i => i !== item) : [...current, item];
    updateField('moveisDetalhes', next);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && newDefectText.trim()) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64Data = reader.result?.toString().split(',')[1] || '';
        const newDefect: Defect = {
          id: `${data.id}-${Date.now()}`,
          description: newDefectText,
          driveLink: 'pendente',
          timestamp: Date.now(),
          fileName: file.name,
          fileType: file.type
        };
        setNewFiles(prev => [...prev, { data: base64Data, mimeType: file.type, fileName: file.name }]);
        setData(prev => ({ ...prev, defects: [...prev.defects, newDefect] }));
        setNewDefectText('');
        if (fileInputRef.current) fileInputRef.current.value = '';
      };
      reader.readAsDataURL(file);
    } else if (!newDefectText.trim()) {
      alert('Descreva o defeito ou manutenção antes de anexar o arquivo.');
    }
  };

  const handleSaveAndExit = async () => {
    setIsSaving(true);
    if (integrationUrl) {
      try {
        await fetch(integrationUrl, {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ dataType: 'APARTMENT', ...data, newFiles })
        });
      } catch (err) { console.error(err); }
    }
    onSave(data);
    setTimeout(() => { setIsSaving(false); onBack(); }, 300);
  };

  const SectionTitle = ({ icon: Icon, title, color = "text-slate-800" }: { icon: any, title: string, color?: string }) => (
    <div className="flex items-center space-x-2 mb-4 border-l-4 pl-3 py-1" style={{ borderColor: color.replace('text-', '') }}>
      <div className={`${color}`}><Icon size={18} /></div>
      <h3 className={`text-[11px] font-black ${color} uppercase tracking-widest`}>{title}</h3>
    </div>
  );

  const getStatusBtnClass = (current: string | undefined, target: string, activeBg: string) => {
    return `flex-1 py-3 rounded-xl text-[10px] font-bold border-2 transition-all ${
      current === target ? `${activeBg} text-white border-transparent shadow-lg` : 'bg-slate-50 border-slate-100 text-slate-400'
    }`;
  };

  const getFileIcon = (type?: string) => {
    if (!type) return <File size={18} />;
    if (type.startsWith('image/')) return <ImageIcon size={18} />;
    if (type.includes('pdf')) return <FileText size={18} />;
    return <Paperclip size={18} />;
  };

  return (
    <div className="bg-slate-50 min-h-screen pb-40 font-sans text-slate-900">
      {/* Header Sticky */}
      <div className="sticky top-0 z-[110] bg-white border-b border-slate-100 px-4 py-4 flex items-center justify-between shadow-sm">
        <div className="flex items-center space-x-3">
          <button onClick={onBack} className="p-2 -ml-2 text-slate-400 active:bg-slate-100 rounded-full transition-colors">
            <ChevronLeft size={24} />
          </button>
          <div>
            <h2 className="text-xl font-black text-slate-800 leading-none">Apto {data.roomNumber}</h2>
            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1">Vistoria Mobile-First</p>
          </div>
        </div>
        <div className="flex items-center space-x-2 bg-slate-50 px-3 py-1.5 rounded-full border">
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
          <span className="text-[8px] font-black text-slate-500 uppercase">Sincronizado</span>
        </div>
      </div>

      <div className="px-4 py-6 space-y-5 max-w-lg mx-auto">
        
        {/* PISO DO QUARTO */}
        <section className="bg-white p-5 rounded-[2rem] border border-slate-100 shadow-sm space-y-4">
          <SectionTitle icon={Droplets} title="Piso do Quarto" color="text-blue-600" />
          <div className="grid grid-cols-3 gap-2">
            {['Granito', 'Madeira', 'Cerâmica'].map(t => (
              <button key={t} onClick={() => updateField('pisoType', t)} className={getStatusBtnClass(data.pisoType, t, 'bg-blue-600')}>{t}</button>
            ))}
          </div>
          {data.pisoType && data.pisoType !== 'Granito' && (
            <div className="p-4 bg-slate-50 rounded-2xl space-y-2 animate-in slide-in-from-top-2">
              <p className="text-[9px] font-black text-slate-400 uppercase">Estado de Conservação:</p>
              <div className="grid grid-cols-3 gap-2">
                <button onClick={() => updateField('pisoStatus', 'Bom estado')} className={getStatusBtnClass(data.pisoStatus, 'Bom estado', 'bg-emerald-500')}>BOM</button>
                <button onClick={() => updateField('pisoStatus', 'Tolerável')} className={getStatusBtnClass(data.pisoStatus, 'Tolerável', 'bg-amber-400 !text-slate-900')}>TOLERÁVEL</button>
                <button onClick={() => updateField('pisoStatus', 'Reparo urgente')} className={getStatusBtnClass(data.pisoStatus, 'Reparo urgente', 'bg-rose-500')}>URGENTE</button>
              </div>
            </div>
          )}
        </section>

        {/* MOBILIÁRIO */}
        <section className="bg-white p-5 rounded-[2rem] border border-slate-100 shadow-sm space-y-4">
          <SectionTitle icon={Layout} title="Mobiliário Geral" color="text-slate-700" />
          <div className="grid grid-cols-2 gap-2">
            <button onClick={() => { updateField('moveisStatus', 'Bom estado'); updateField('moveisDetalhes', []); }} className={getStatusBtnClass(data.moveisStatus, 'Bom estado', 'bg-emerald-500')}>BOM ESTADO</button>
            <button onClick={() => updateField('moveisStatus', 'Danificado')} className={getStatusBtnClass(data.moveisStatus, 'Danificado', 'bg-rose-500')}>DANIFICADO</button>
          </div>
          {data.moveisStatus === 'Danificado' && (
            <div className="p-4 bg-rose-50 rounded-2xl border border-rose-100 space-y-3 animate-in slide-in-from-top-2">
              <p className="text-[9px] font-black text-rose-600 uppercase">Indique os móveis danificados:</p>
              <div className="flex flex-col gap-2">
                {['Guarda Roupa', 'Criado mudo', 'Cômoda'].map(item => (
                  <button 
                    key={item} 
                    onClick={() => toggleMoveisDetalhe(item)} 
                    className={`py-3 rounded-xl text-[10px] font-bold border-2 transition-all ${data.moveisDetalhes?.includes(item) ? 'bg-rose-500 text-white border-transparent shadow-md' : 'bg-white text-rose-300 border-rose-100'}`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* BANHEIRO */}
        <section className="bg-white p-5 rounded-[2rem] border border-slate-100 shadow-sm space-y-4">
          <SectionTitle icon={Layers} title="Banheiro" color="text-indigo-600" />
          <div className="grid grid-cols-2 gap-2">
            {['Reformado', 'Antigo'].map(t => (
              <button key={t} onClick={() => updateField('banheiroType', t)} className={getStatusBtnClass(data.banheiroType, t, 'bg-indigo-600')}>{t}</button>
            ))}
          </div>
          {data.banheiroType === 'Antigo' && (
            <div className="p-4 bg-amber-50 rounded-2xl border border-amber-100 space-y-2 animate-in slide-in-from-top-2">
              <p className="text-[9px] font-black text-amber-600 uppercase">Estado do Banheiro Antigo:</p>
              <div className="grid grid-cols-2 gap-2">
                <button onClick={() => updateField('banheiroStatus', 'Tolerável')} className={getStatusBtnClass(data.banheiroStatus, 'Tolerável', 'bg-amber-400 !text-slate-900')}>TOLERÁVEL</button>
                <button onClick={() => updateField('banheiroStatus', 'Reparo urgente')} className={getStatusBtnClass(data.banheiroStatus, 'Reparo urgente', 'bg-rose-500')}>REPARO URGENTE</button>
              </div>
            </div>
          )}
        </section>

        {/* AR CONDICIONADO E TV */}
        <section className="bg-white p-5 rounded-[2rem] border border-slate-100 shadow-sm space-y-4">
          <SectionTitle icon={Wind} title="Climatização & TV" color="text-cyan-600" />
          <div>
            <p className="text-[9px] font-black text-slate-300 uppercase mb-2 ml-1">Marca do Ar:</p>
            <div className="grid grid-cols-3 gap-2">
              {['Midea', 'LG', 'Grey'].map(b => (
                <button key={b} onClick={() => updateField('acBrand', b)} className={getStatusBtnClass(data.acBrand, b, 'bg-cyan-600')}>{b}</button>
              ))}
            </div>
          </div>
          <div>
            <p className="text-[9px] font-black text-slate-300 uppercase mb-2 ml-1">Marca da TV:</p>
            <div className="grid grid-cols-3 gap-2">
              {['LG', 'Samsung', 'Philco', 'Smart Roku', 'Toshiba'].map(b => (
                <button key={b} onClick={() => updateField('tvBrand', b)} className={getStatusBtnClass(data.tvBrand, b, 'bg-slate-800')}>{b}</button>
              ))}
            </div>
          </div>
        </section>

        {/* ACESSÓRIOS DO QUARTO */}
        <section className="bg-white p-5 rounded-[2rem] border border-slate-100 shadow-sm space-y-5">
          <SectionTitle icon={Box} title="Acessórios & Itens" color="text-amber-600" />
          
          <div className="space-y-4">
            {/* Espelho Corpo */}
            <div className="p-4 bg-slate-50 rounded-2xl space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black text-slate-500 uppercase">Espelho de Corpo</span>
                <button onClick={() => updateField('temEspelhoCorpo', !data.temEspelhoCorpo)} className={`px-4 py-1.5 rounded-lg text-[10px] font-black ${data.temEspelhoCorpo ? 'bg-amber-500 text-white shadow-md' : 'bg-white border text-slate-300'}`}>{data.temEspelhoCorpo ? 'POSSUI' : 'NÃO TEM'}</button>
              </div>
              {data.temEspelhoCorpo && (
                <div className="grid grid-cols-3 gap-1 animate-in slide-in-from-right-2">
                  {['Bom estado', 'Manchado', 'Danificado'].map(s => (
                    <button key={s} onClick={() => updateField('espelhoCorpoStatus', s)} className={`py-2 rounded-lg text-[8px] font-black border-2 ${data.espelhoCorpoStatus === s ? 'bg-slate-800 text-white border-transparent' : 'bg-white text-slate-400 border-slate-100'}`}>{s.toUpperCase()}</button>
                  ))}
                </div>
              )}
            </div>

            {/* Cabides */}
            <div className="p-4 bg-slate-50 rounded-2xl space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black text-slate-500 uppercase">Cabides</span>
                <button onClick={() => updateField('temCabide', !data.temCabide)} className={`px-4 py-1.5 rounded-lg text-[10px] font-black ${data.temCabide ? 'bg-slate-800 text-white' : 'bg-white border text-slate-300'}`}>{data.temCabide ? 'POSSUO' : 'NÃO POSSUO'}</button>
              </div>
              {data.temCabide && (
                <div className="flex items-center justify-center space-x-6 py-2">
                  <button onClick={() => updateField('cabideQuantity', Math.max(0, (data.cabideQuantity || 0) - 1))} className="w-10 h-10 bg-white border-2 rounded-xl flex items-center justify-center shadow-sm"><Minus size={18}/></button>
                  <span className="text-2xl font-black text-slate-800">{data.cabideQuantity || 0}</span>
                  <button onClick={() => updateField('cabideQuantity', (data.cabideQuantity || 0) + 1)} className="w-10 h-10 bg-white border-2 rounded-xl flex items-center justify-center shadow-sm"><Plus size={18}/></button>
                </div>
              )}
            </div>

            {/* Cortina */}
            <div className="p-4 bg-slate-50 rounded-2xl space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black text-slate-500 uppercase">Cortina</span>
                <button onClick={() => updateField('temCortina', !data.temCortina)} className={`px-4 py-1.5 rounded-lg text-[10px] font-black ${data.temCortina ? 'bg-blue-600 text-white' : 'bg-white border text-slate-300'}`}>{data.temCortina ? 'POSSUI' : 'NÃO TEM'}</button>
              </div>
              {data.temCortina && (
                <div className="space-y-3 animate-in fade-in">
                  <div className="grid grid-cols-2 gap-2">
                    <button onClick={() => updateField('cortinaStatus', 'Nova')} className={getStatusBtnClass(data.cortinaStatus, 'Nova', 'bg-emerald-500')}>NOVA</button>
                    <button onClick={() => updateField('cortinaStatus', 'Antiga')} className={getStatusBtnClass(data.cortinaStatus, 'Antiga', 'bg-amber-400 !text-slate-900')}>ANTIGA</button>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button onClick={() => updateField('cortinaCoverage', 'Dois lados')} className={getStatusBtnClass(data.cortinaCoverage, 'Dois lados', 'bg-slate-800')}>DOIS LADOS</button>
                    <button onClick={() => updateField('cortinaCoverage', 'Um lado')} className={getStatusBtnClass(data.cortinaCoverage, 'Um lado', 'bg-slate-800')}>UM LADO</button>
                  </div>
                  <input type="text" placeholder="Informe a metragem..." value={data.cortinaSize} onChange={e => updateField('cortinaSize', e.target.value)} className="w-full p-4 rounded-xl border-2 border-slate-100 text-xs font-bold outline-none focus:border-blue-400 bg-white shadow-inner" />
                </div>
              )}
            </div>

            {/* Cofre e Porta Controle */}
            <div className="grid grid-cols-2 gap-2">
               <button onClick={() => updateField('temCofre', !data.temCofre)} className={`p-5 rounded-2xl border-2 flex flex-col items-center transition-all ${data.temCofre ? 'bg-slate-800 border-transparent text-white shadow-lg' : 'bg-white border-slate-100 text-slate-400'}`}>
                 <span className="text-[7px] font-black uppercase mb-1 tracking-widest">Possui Cofre?</span>
                 <span className="text-xs font-black">{data.temCofre ? 'SIM' : 'NÃO'}</span>
               </button>
               <button onClick={() => updateField('temPortaControle', !data.temPortaControle)} className={`p-5 rounded-2xl border-2 flex flex-col items-center transition-all ${data.temPortaControle ? 'bg-slate-800 border-transparent text-white shadow-lg' : 'bg-white border-slate-100 text-slate-400'}`}>
                 <span className="text-[7px] font-black uppercase mb-1 tracking-widest">Porta-Controles?</span>
                 <span className="text-xs font-black">{data.temPortaControle ? 'SIM' : 'NÃO'}</span>
               </button>
            </div>
          </div>
        </section>

        {/* ACESSÓRIOS BANHEIRO */}
        <section className="bg-white p-5 rounded-[2rem] border border-slate-100 shadow-sm space-y-4">
           <SectionTitle icon={Droplets} title="Banheiro: Acessórios" color="text-cyan-600" />
           <div className="p-4 bg-slate-50 rounded-2xl space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black text-slate-500 uppercase">Suporte de Shampoo</span>
                <button onClick={() => updateField('temSuporteShampoo', !data.temSuporteShampoo)} className={`px-4 py-1.5 rounded-lg text-[10px] font-black ${data.temSuporteShampoo ? 'bg-cyan-600 text-white shadow-md' : 'bg-white border text-slate-300'}`}>{data.temSuporteShampoo ? 'POSSUI' : 'NÃO TEM'}</button>
              </div>
              {data.temSuporteShampoo && (
                <div className="grid grid-cols-2 gap-2 animate-in fade-in">
                  <button onClick={() => updateField('suporteShampooStatus', 'Bom estado')} className={getStatusBtnClass(data.suporteShampooStatus, 'Bom estado', 'bg-emerald-500')}>BOM ESTADO</button>
                  <button onClick={() => updateField('suporteShampooStatus', 'Enferrujado')} className={getStatusBtnClass(data.suporteShampooStatus, 'Enferrujado', 'bg-rose-500')}>ENFERRUJADO</button>
                </div>
              )}
            </div>
            <button onClick={() => updateField('temSuportePapel', !data.temSuportePapel)} className={`w-full p-5 rounded-2xl border-2 flex items-center justify-between transition-all ${data.temSuportePapel ? 'bg-slate-800 border-transparent text-white shadow-lg' : 'bg-white border-slate-100 text-slate-400'}`}>
               <span className="text-[9px] font-black uppercase">Suporte de Papel Higiênico</span>
               <span className="text-xs font-black">{data.temSuportePapel ? 'POSSUI' : 'NÃO POSSUI'}</span>
            </button>
        </section>

        {/* ILUMINAÇÃO */}
        <section className="bg-white p-5 rounded-[2rem] border border-slate-100 shadow-sm space-y-4">
          <SectionTitle icon={Lightbulb} title="Iluminação" color="text-yellow-600" />
          <div>
            <p className="text-[9px] font-black text-slate-300 uppercase mb-2 ml-1">Luminária:</p>
            <div className="grid grid-cols-3 gap-2">
              {['Arandela', 'Vidro', 'Quadrado'].map(t => (
                <button key={t} onClick={() => updateField('luminariaType', t)} className={getStatusBtnClass(data.luminariaType, t, 'bg-yellow-600')}>{t}</button>
              ))}
            </div>
          </div>
          {data.luminariaType === 'Quadrado' && (
             <div className="p-4 bg-slate-50 rounded-2xl space-y-2 animate-in slide-in-from-top-2">
               <p className="text-[9px] font-black text-slate-400 uppercase">Cor da Luminária Quadrada:</p>
               <div className="grid grid-cols-2 gap-2">
                  <button onClick={() => updateField('luminariaColor', 'Branco')} className={getStatusBtnClass(data.luminariaColor, 'Branco', 'bg-slate-200 !text-slate-800')}>BRANCO</button>
                  <button onClick={() => updateField('luminariaColor', 'Preto')} className={getStatusBtnClass(data.luminariaColor, 'Preto', 'bg-slate-900')}>PRETO</button>
               </div>
             </div>
          )}
        </section>

        {/* SEÇÃO DE CAMAS */}
        <div className="pt-2">
          <SectionTitle icon={Bed} title="Configuração das Camas" color="text-emerald-600" />
          <div className="space-y-4">
            {(data.beds || []).map((bed, idx) => (
              <section key={idx} className="bg-white p-5 rounded-[2rem] border border-slate-100 shadow-sm space-y-4">
                <div className="flex justify-between items-center border-b border-slate-50 pb-3">
                  <h4 className="text-[10px] font-black text-slate-800 uppercase flex items-center">
                    <div className="w-1 h-3 bg-emerald-500 rounded-full mr-2"></div>
                    Cama {idx + 1}
                  </h4>
                  <span className="text-[8px] font-black px-2 py-0.5 bg-emerald-50 text-emerald-600 rounded-lg border border-emerald-100 uppercase tracking-widest">{bed.type}</span>
                </div>
                
                {/* BASE */}
                <div className="space-y-3">
                  <p className="text-[9px] font-black text-slate-300 uppercase">Base da Cama:</p>
                  <div className="grid grid-cols-2 gap-2">
                    <button onClick={() => updateBed(idx, { baseStatus: 'Nova' })} className={getStatusBtnClass(bed.baseStatus, 'Nova', 'bg-emerald-500')}>NOVA</button>
                    <button onClick={() => updateBed(idx, { baseStatus: 'Antiga' })} className={getStatusBtnClass(bed.baseStatus, 'Antiga', 'bg-amber-400 !text-slate-900')}>ANTIGA</button>
                  </div>
                  {bed.baseStatus === 'Antiga' && (
                    <div className="p-3 bg-slate-50 rounded-xl grid grid-cols-3 gap-1 animate-in slide-in-from-top-1">
                      {['Rosa', 'Beje', 'Amarela', 'Branca', 'Preta fosca', 'Cinza'].map(c => (
                        <button key={c} onClick={() => updateBed(idx, { baseColor: c as any })} className={`py-2 rounded text-[8px] font-bold border-2 ${bed.baseColor === c ? 'bg-slate-800 text-white border-transparent shadow-sm' : 'bg-white text-slate-400 border-slate-100'}`}>{c.toUpperCase()}</button>
                      ))}
                    </div>
                  )}
                </div>

                {/* COLCHÃO */}
                <div className="space-y-3">
                  <p className="text-[9px] font-black text-slate-300 uppercase">Colchão:</p>
                  <div className="grid grid-cols-2 gap-2">
                    <button onClick={() => updateBed(idx, { mattressStatus: 'Novo' })} className={getStatusBtnClass(bed.mattressStatus, 'Novo', 'bg-emerald-500')}>NOVO</button>
                    <button onClick={() => updateBed(idx, { mattressStatus: 'Antigo' })} className={getStatusBtnClass(bed.mattressStatus, 'Antigo', 'bg-amber-400 !text-slate-900')}>ANTIGO</button>
                  </div>
                  {bed.mattressStatus === 'Antigo' && (
                    <div className="p-3 bg-slate-50 rounded-xl flex gap-2 animate-in slide-in-from-top-1">
                      {['Cinza', 'Bege', 'Rosa'].map(c => (
                        <button key={c} onClick={() => updateBed(idx, { mattressColor: c as any })} className={`flex-1 py-2 rounded text-[8px] font-bold border-2 ${bed.mattressColor === c ? 'bg-slate-800 text-white border-transparent' : 'bg-white text-slate-400 border-slate-100'}`}>{c.toUpperCase()}</button>
                      ))}
                    </div>
                  )}
                </div>

                {/* SAIA DE CAMA */}
                <div className="p-4 bg-slate-50 rounded-2xl space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black text-slate-500 uppercase">Saia de Cama?</span>
                    <button onClick={() => updateBed(idx, { hasSkirt: !bed.hasSkirt })} className={`px-4 py-1.5 rounded-lg text-[10px] font-black ${bed.hasSkirt ? 'bg-emerald-600 text-white' : 'bg-white border text-slate-300'}`}>{bed.hasSkirt ? 'POSSUI' : 'NÃO TEM'}</button>
                  </div>
                  {bed.hasSkirt && (
                    <div className="flex gap-2 animate-in fade-in">
                      <button onClick={() => updateBed(idx, { skirtColor: 'Cinza' })} className={getStatusBtnClass(bed.skirtColor, 'Cinza', 'bg-slate-600')}>CINZA</button>
                      <button onClick={() => updateBed(idx, { skirtColor: 'Verde' })} className={getStatusBtnClass(bed.skirtColor, 'Verde', 'bg-emerald-600')}>VERDE</button>
                    </div>
                  )}
                </div>
              </section>
            ))}
          </div>
        </div>

        {/* AVARIAS, MANUTENÇÕES E ANEXOS */}
        <section className="bg-white p-5 rounded-[2rem] border border-slate-100 shadow-xl space-y-4">
          <SectionTitle icon={Paperclip} title="Relato de Defeitos / Manutenção" color="text-rose-500" />
          <textarea 
            value={newDefectText} 
            onChange={(e) => setNewDefectText(e.target.value)} 
            placeholder="Descreva o problema ou necessidade de manutenção..." 
            className="w-full p-4 rounded-2xl bg-slate-50 border-transparent focus:bg-white focus:border-rose-200 outline-none transition-all text-xs font-bold min-h-[100px] shadow-inner text-slate-700" 
          />
          <button 
            onClick={() => fileInputRef.current?.click()} 
            className="w-full bg-rose-500 text-white py-4 rounded-2xl font-black text-xs flex items-center justify-center space-x-3 active:scale-95 transition-all shadow-lg shadow-rose-100 uppercase tracking-widest"
          >
            <Paperclip size={20} />
            <span>ANEXAR ARQUIVO OU FOTO</span>
          </button>
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileUpload} 
            className="hidden" 
            accept="image/*,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain" 
          />
          
          <div className="space-y-3 pt-2">
            {data.defects.map(defect => (
              <div key={defect.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100 animate-in slide-in-from-right-2">
                <div className="flex items-center space-x-4 truncate flex-1">
                  <div className="w-10 h-10 bg-rose-100 text-rose-500 rounded-xl flex items-center justify-center shrink-0 shadow-sm">
                    {getFileIcon(defect.fileType)}
                  </div>
                  <div className="truncate flex-1">
                    <p className="text-[11px] font-black text-slate-800 truncate leading-tight uppercase tracking-tight">{defect.description}</p>
                    {defect.fileName && (
                      <p className="text-[8px] text-slate-400 font-bold flex items-center mt-0.5 truncate">
                        <Paperclip size={8} className="mr-1" /> {defect.fileName}
                      </p>
                    )}
                    <p className="text-[7px] text-slate-300 mt-1 uppercase font-bold tracking-tighter">
                      {new Date(defect.timestamp).toLocaleString('pt-BR')}
                    </p>
                  </div>
                </div>
                <button 
                  onClick={() => {
                    setData(prev => ({ ...prev, defects: prev.defects.filter(d => d.id !== defect.id) }));
                    setNewFiles(prev => prev.filter(f => f.fileName !== defect.fileName));
                  }} 
                  className="p-2 text-slate-300 hover:text-rose-500 transition-colors shrink-0"
                >
                  <Trash2 size={20} />
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Botão Único: Salvar e Sair */}
      <div className="fixed bottom-8 left-0 right-0 px-6 z-[120] animate-in slide-in-from-bottom-8">
        <button 
          onClick={handleSaveAndExit}
          disabled={isSaving}
          className="w-full bg-slate-900 text-white py-5 rounded-[2.2rem] font-black text-sm shadow-2xl flex items-center justify-center space-x-3 active:scale-95 transition-all hover:bg-slate-800 disabled:opacity-50"
          style={{ boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)' }}
        >
          {isSaving ? (
            <div className="flex items-center space-x-3">
               <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
               <span className="tracking-widest">PROCESSANDO...</span>
            </div>
          ) : (
            <div className="flex items-center space-x-3">
              <Save size={20} className="text-emerald-400" />
              <span className="tracking-widest">SALVAR E SAIR</span>
            </div>
          )}
        </button>
      </div>
    </div>
  );
};

export default ApartmentDetailView;
