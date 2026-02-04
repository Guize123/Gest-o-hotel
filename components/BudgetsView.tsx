
import React, { useState, useRef } from 'react';
import { Budget, Quote, BudgetFile, HotelTheme, BudgetItem, MaterialItem } from '../types';
import { 
  Plus, 
  Search, 
  Receipt, 
  Trash2, 
  DollarSign, 
  Briefcase,
  ChevronDown,
  ChevronUp,
  X,
  CheckCircle,
  Clock,
  AlertCircle,
  Paperclip,
  FileText,
  File,
  Image as ImageIcon,
  Download,
  Eye,
  Info,
  ChevronRight,
  Trophy,
  TrendingDown,
  Layers,
  Wrench,
  Package,
  Calendar
} from 'lucide-react';

interface BudgetsViewProps {
  budgets: Budget[];
  theme: HotelTheme;
  onSave: (budget: Budget, newFiles?: {data: string, mimeType: string, fileName: string}[]) => void;
  onDelete: (id: string) => void;
}

const BudgetsView: React.FC<BudgetsViewProps> = ({ budgets, theme, onSave, onDelete }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  
  // Form State
  const [title, setTitle] = useState('');
  const [objective, setObjective] = useState('');
  const [items, setItems] = useState<BudgetItem[]>([
    { id: '1', description: '', materials: [], laborCost: 0, estimatedTime: '' }
  ]);
  const [quotes, setQuotes] = useState<Partial<Quote>[]>([
    { id: '1', supplier: '', value: 0, files: [] },
    { id: '2', supplier: '', value: 0, files: [] },
    { id: '3', supplier: '', value: 0, files: [] }
  ]);
  const [status, setStatus] = useState<'Pendente' | 'Aprovado' | 'Rejeitado'>('Pendente');
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const currentQuoteIndexRef = useRef<number | null>(null);

  const resetForm = () => {
    setTitle('');
    setObjective('');
    setItems([{ id: '1', description: '', materials: [], laborCost: 0, estimatedTime: '' }]);
    setQuotes([
      { id: '1', supplier: '', value: 0, files: [] },
      { id: '2', supplier: '', value: 0, files: [] },
      { id: '3', supplier: '', value: 0, files: [] }
    ]);
    setStatus('Pendente');
    setIsAdding(false);
  };

  const addServiceItem = () => {
    setItems([...items, { id: Date.now().toString(), description: '', materials: [], laborCost: 0, estimatedTime: '' }]);
  };

  const removeServiceItem = (id: string) => {
    setItems(items.filter(item => item.id !== id));
  };

  const updateItem = (id: string, field: keyof BudgetItem, value: any) => {
    setItems(items.map(item => item.id === id ? { ...item, [field]: value } : item));
  };

  const addMaterial = (itemId: string) => {
    setItems(items.map(item => {
      if (item.id === itemId) {
        return {
          ...item,
          materials: [...item.materials, { id: Date.now().toString(), name: '', quantity: 1, price: 0 }]
        };
      }
      return item;
    }));
  };

  const updateMaterial = (itemId: string, matId: string, field: keyof MaterialItem, value: any) => {
    setItems(items.map(item => {
      if (item.id === itemId) {
        return {
          ...item,
          materials: item.materials.map(m => m.id === matId ? { ...m, [field]: value } : m)
        };
      }
      return item;
    }));
  };

  const removeMaterial = (itemId: string, matId: string) => {
    setItems(items.map(item => {
      if (item.id === itemId) {
        return { ...item, materials: item.materials.filter(m => m.id !== matId) };
      }
      return item;
    }));
  };

  const updateQuote = (index: number, field: keyof Quote, value: any) => {
    const newQuotes = [...quotes];
    newQuotes[index] = { ...newQuotes[index], [field]: value };
    setQuotes(newQuotes);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // As per request, making fields optional
    const finalBudget: Budget = {
      id: Date.now().toString(),
      title: title || 'Novo Orçamento sem Título',
      objective,
      items,
      quotes: (quotes as Quote[]).filter(q => q.supplier || q.value > 0), // Filter empty quotes
      status,
      createdAt: Date.now()
    };

    // Ensure at least one quote placeholder if all were empty
    if (finalBudget.quotes.length === 0) {
      finalBudget.quotes = [{ id: 'empty', supplier: 'Não Informado', value: 0, files: [] }];
    }

    const allFilesForSync: {data: string, mimeType: string, fileName: string}[] = [];
    quotes.forEach(q => {
      q.files?.forEach(f => {
        if (f.data) {
          allFilesForSync.push({ data: f.data, mimeType: f.fileType!, fileName: f.fileName! });
        }
      });
    });

    onSave(finalBudget, allFilesForSync);
    resetForm();
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    const quoteIndex = currentQuoteIndexRef.current;
    if (file && quoteIndex !== null) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64Data = reader.result?.toString().split(',')[1] || '';
        const newBudgetFile: BudgetFile = {
          id: Date.now().toString(),
          driveLink: 'pendente',
          timestamp: Date.now(),
          fileName: file.name,
          fileType: file.type,
          data: base64Data
        };
        const newQuotes = [...quotes];
        newQuotes[quoteIndex].files = [...(newQuotes[quoteIndex].files || []), newBudgetFile];
        setQuotes(newQuotes);
        if (fileInputRef.current) fileInputRef.current.value = '';
      };
      reader.readAsDataURL(file);
    }
  };

  const updateStatus = (budget: Budget, newStatus: 'Pendente' | 'Aprovado' | 'Rejeitado') => {
    onSave({ ...budget, status: newStatus });
  };

  const filteredBudgets = budgets.filter(b => 
    b.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusStyle = (s: string) => {
    switch(s) {
      case 'Aprovado': return 'bg-emerald-500 text-white border-emerald-500';
      case 'Rejeitado': return 'bg-rose-500 text-white border-rose-500';
      default: return 'bg-amber-400 text-slate-800 border-amber-400';
    }
  };

  const calculateSubtotal = (item: BudgetItem) => {
    const materialsTotal = item.materials.reduce((acc, m) => acc + (m.quantity * m.price), 0);
    return materialsTotal + (Number(item.laborCost) || 0);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      <div className="flex flex-col md:flex-row gap-4 justify-between items-center">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
          <input 
            type="text"
            placeholder="Buscar orçamentos..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 outline-none shadow-sm transition-all bg-white text-slate-800"
          />
        </div>
        <button 
          onClick={() => setIsAdding(true)}
          className="w-full md:w-auto text-white px-6 py-3 rounded-xl font-bold flex items-center justify-center space-x-2 shadow-lg transition-all active:scale-95"
          style={{ backgroundColor: theme.primary, boxShadow: `0 10px 15px -3px ${theme.primary}40` }}
        >
          <Plus size={20} />
          <span>Novo Orçamento</span>
        </button>
      </div>

      {isAdding && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[150] flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-5xl rounded-[2.5rem] shadow-2xl max-h-[95vh] overflow-y-auto animate-in zoom-in duration-200">
            <div className="p-8">
              <div className="flex justify-between items-center mb-8 border-b border-slate-50 pb-6">
                <div>
                  <h2 className="text-2xl font-black text-slate-800">Criação de Novo Orçamento</h2>
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">Detalhamento técnico e financeiro</p>
                </div>
                <button onClick={resetForm} className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-400">
                  <X size={24} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-10">
                {/* DADOS GERAIS */}
                <section className="space-y-6">
                   <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center">
                     <Info size={14} className="mr-2" /> Informações do Projeto
                   </h3>
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="col-span-2">
                      <label className="block text-[9px] font-black text-slate-500 uppercase mb-1.5 ml-1">Título do Orçamento</label>
                      <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ex: Reforma Banheiro Apto 205" className="w-full px-5 py-4 rounded-2xl border-2 border-slate-100 focus:border-blue-400 outline-none transition-all bg-white font-bold text-slate-800" />
                    </div>
                    <div className="col-span-2">
                      <label className="block text-[9px] font-black text-slate-500 uppercase mb-1.5 ml-1">Objetivo da Obra / Serviço</label>
                      <textarea value={objective} onChange={(e) => setObjective(e.target.value)} placeholder="Descreva o propósito geral..." className="w-full px-5 py-4 rounded-2xl border-2 border-slate-100 focus:border-blue-400 outline-none transition-all h-24 bg-white font-bold text-slate-800" />
                    </div>
                  </div>
                </section>

                {/* DETALHAMENTO DE ITENS */}
                <section className="space-y-6">
                  <div className="flex justify-between items-center">
                    <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center">
                      <Layers size={14} className="mr-2" /> O que será feito (Itens do Serviço)
                    </h3>
                    <button type="button" onClick={addServiceItem} className="flex items-center space-x-2 text-[10px] font-black text-blue-600 uppercase bg-blue-50 px-3 py-1.5 rounded-lg border border-blue-100">
                      <Plus size={12} /> <span>Adicionar Item</span>
                    </button>
                  </div>

                  <div className="space-y-6">
                    {items.map((item, idx) => (
                      <div key={item.id} className="p-6 bg-white rounded-3xl border border-slate-200 relative animate-in slide-in-from-top-4 shadow-sm">
                        <button type="button" onClick={() => removeServiceItem(item.id)} className="absolute top-4 right-4 text-slate-300 hover:text-rose-500"><Trash2 size={16}/></button>
                        
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                          <div className="md:col-span-3">
                            <label className="block text-[9px] font-black text-slate-400 uppercase mb-1.5">Descrição do Serviço / Local</label>
                            <input type="text" value={item.description} onChange={(e) => updateItem(item.id, 'description', e.target.value)} placeholder="Ex: Troca de revestimento e louças sanitárias" className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:border-blue-300 bg-white text-sm font-bold" />
                          </div>

                          <div className="space-y-4 md:col-span-2">
                            <div className="flex justify-between items-center">
                              <label className="block text-[9px] font-black text-slate-400 uppercase">Materiais Necessários</label>
                              <button type="button" onClick={() => addMaterial(item.id)} className="text-[8px] font-black text-emerald-600 bg-white border border-emerald-100 px-2 py-1 rounded shadow-sm">+ Material</button>
                            </div>
                            <div className="space-y-2">
                              {item.materials.map(mat => (
                                <div key={mat.id} className="flex items-center gap-2 animate-in slide-in-from-left-2">
                                  <input type="text" placeholder="Material" value={mat.name} onChange={e => updateMaterial(item.id, mat.id, 'name', e.target.value)} className="flex-1 px-3 py-2 rounded-lg border border-slate-100 bg-white text-[10px] font-bold" />
                                  <input type="number" placeholder="Qtd" value={mat.quantity} onChange={e => updateMaterial(item.id, mat.id, 'quantity', parseFloat(e.target.value))} className="w-16 px-3 py-2 rounded-lg border border-slate-100 bg-white text-[10px] font-bold" />
                                  <input type="number" step="0.01" placeholder="R$ Unit" value={mat.price} onChange={e => updateMaterial(item.id, mat.id, 'price', parseFloat(e.target.value))} className="w-24 px-3 py-2 rounded-lg border border-slate-100 bg-white text-[10px] font-bold" />
                                  <button type="button" onClick={() => removeMaterial(item.id, mat.id)} className="text-rose-300 hover:text-rose-500"><Trash2 size={14}/></button>
                                </div>
                              ))}
                              {item.materials.length === 0 && <p className="text-[9px] text-slate-400 italic text-center py-2 bg-slate-50 rounded-lg border-2 border-dashed">Nenhum material listado.</p>}
                            </div>
                          </div>

                          <div className="space-y-4">
                            <div>
                               <label className="block text-[9px] font-black text-slate-400 uppercase mb-1.5 flex items-center"><Wrench size={10} className="mr-1"/> Valor Mão de Obra</label>
                               <input type="number" step="0.01" value={item.laborCost || ''} onChange={e => updateItem(item.id, 'laborCost', e.target.value)} className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white text-sm font-bold" />
                            </div>
                            <div>
                               <label className="block text-[9px] font-black text-slate-400 uppercase mb-1.5 flex items-center"><Calendar size={10} className="mr-1"/> Tempo Estimado</label>
                               <input type="text" placeholder="Ex: 3 dias" value={item.estimatedTime} onChange={e => updateItem(item.id, 'estimatedTime', e.target.value)} className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white text-sm font-bold" />
                            </div>
                            <div className="pt-4 border-t border-slate-100">
                               <p className="text-[8px] font-black text-slate-400 uppercase">Subtotal do Item</p>
                               <p className="text-lg font-black text-slate-800">R$ {calculateSubtotal(item).toLocaleString('pt-BR')}</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>

                {/* FORNECEDORES (QUADRO COMPARATIVO) */}
                <section className="space-y-6">
                  <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center">
                    <TrendingDown size={14} className="mr-2" /> Quadro de Cotações Externas
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {quotes.map((quote, idx) => (
                      <div key={quote.id} className="p-6 bg-white rounded-[2rem] border border-slate-100 flex flex-col shadow-sm">
                        <span className="text-[9px] font-black text-slate-400 uppercase mb-3">Opção Fornecedor {idx + 1}</span>
                        <div className="space-y-4">
                           <input type="text" value={quote.supplier} onChange={(e) => updateQuote(idx, 'supplier', e.target.value)} placeholder="Empresa / Profissional" className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white text-sm font-bold" />
                           <div className="relative">
                             <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300" size={14}/>
                             <input type="number" step="0.01" value={quote.value || ''} onChange={(e) => updateQuote(idx, 'value', parseFloat(e.target.value))} placeholder="Valor Global" className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 bg-white text-sm font-bold" />
                           </div>
                           <button type="button" onClick={() => { currentQuoteIndexRef.current = idx; fileInputRef.current?.click(); }} className="w-full py-2.5 border-2 border-dashed border-slate-100 rounded-xl text-slate-400 hover:text-blue-500 hover:bg-slate-50 transition-all text-[9px] font-black uppercase flex items-center justify-center space-x-2">
                             <Paperclip size={12}/> <span>Anexar PDF/Foto</span>
                           </button>
                           <div className="flex flex-wrap gap-1">
                             {quote.files?.map((f, fi) => (
                               <div key={fi} className="bg-slate-50 border border-slate-100 rounded px-2 py-1 text-[8px] font-bold flex items-center gap-1">
                                 <File size={8}/> {f.fileName}
                               </div>
                             ))}
                           </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>

                <div className="flex gap-4 pt-8 border-t border-slate-50">
                  <button type="button" onClick={resetForm} className="flex-1 py-5 rounded-2xl font-black text-xs text-slate-400 uppercase tracking-widest hover:bg-slate-50">Cancelar</button>
                  <button type="submit" className="flex-1 text-white py-5 rounded-2xl font-black text-xs uppercase tracking-widest shadow-2xl transition-all active:scale-95" style={{ backgroundColor: theme.primary }}>Finalizar Orçamento Detalhado</button>
                </div>
                <input type="file" ref={fileInputRef} onChange={handleFileUpload} className="hidden" />
              </form>
            </div>
          </div>
        </div>
      )}

      {/* LISTAGEM DE ORÇAMENTOS */}
      <div className="grid grid-cols-1 gap-6">
        {filteredBudgets.length === 0 ? (
          <div className="bg-white p-20 rounded-[3rem] border border-dashed border-slate-200 flex flex-col items-center justify-center text-slate-300">
            <Receipt size={64} className="mb-4 opacity-10" />
            <p className="text-xl font-black italic uppercase tracking-tighter">Nenhum orçamento encontrado</p>
          </div>
        ) : (
          filteredBudgets.map(budget => {
            const minQuoteValue = budget.quotes.length > 0 ? Math.min(...budget.quotes.map(q => q.value)) : 0;
            
            return (
              <div key={budget.id} className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-xl transition-all overflow-hidden">
                <div className="p-6 md:p-8 cursor-pointer" onClick={() => setExpandedId(expandedId === budget.id ? null : budget.id)}>
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="flex items-center space-x-6">
                      <div className="p-5 bg-slate-50 text-slate-900 rounded-[1.5rem] border border-slate-100">
                        <Receipt size={28} />
                      </div>
                      <div>
                        <h4 className="font-black text-slate-800 text-xl leading-none mb-2">{budget.title}</h4>
                        <div className="flex items-center space-x-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                          <span className="flex items-center"><Layers size={12} className="mr-1" /> {budget.items?.length || 0} Itens</span>
                          <span className="w-1.5 h-1.5 bg-slate-100 rounded-full"></span>
                          <span>{new Date(budget.createdAt).toLocaleDateString('pt-BR')}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between md:justify-end space-x-8">
                      <div className="text-right">
                        <p className="text-[9px] text-slate-400 font-black uppercase tracking-widest">Melhor Valor</p>
                        <p className="text-2xl font-black text-emerald-500 leading-none mt-1">R$ {minQuoteValue.toLocaleString('pt-BR')}</p>
                      </div>
                      <div className={`px-5 py-2.5 rounded-2xl text-[10px] font-black uppercase border-2 ${getStatusStyle(budget.status)}`}>
                        {budget.status}
                      </div>
                      {expandedId === budget.id ? <ChevronUp size={24} className="text-slate-300" /> : <ChevronDown size={24} className="text-slate-300" />}
                    </div>
                  </div>
                </div>

                {expandedId === budget.id && (
                  <div className="px-8 pb-10 pt-4 border-t border-slate-50 animate-in slide-in-from-top-4 bg-slate-50/30">
                    <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                      {/* DETALHES TÉCNICOS */}
                      <div className="lg:col-span-3 space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {(budget.items || []).map((item, iIdx) => (
                            <div key={item.id} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
                              <div className="flex justify-between items-start mb-4">
                                <span className="text-[10px] font-black text-blue-500 uppercase">Item {iIdx + 1}</span>
                                <span className="text-[10px] font-bold text-slate-400 flex items-center"><Clock size={10} className="mr-1"/> {item.estimatedTime || 'N/A'}</span>
                              </div>
                              <h6 className="font-black text-slate-800 mb-3">{item.description || 'Sem Descrição'}</h6>
                              <div className="space-y-2 mb-4">
                                {item.materials.map(m => (
                                  <div key={m.id} className="flex justify-between text-[10px] text-slate-600 border-b border-slate-50 pb-1">
                                    <span>{m.quantity}x {m.name}</span>
                                    <span className="font-bold">R$ {(m.quantity * m.price).toLocaleString()}</span>
                                  </div>
                                ))}
                              </div>
                              <div className="flex justify-between items-center text-[10px] font-black uppercase pt-2">
                                <span className="text-slate-400">Mão de Obra</span>
                                <span className="text-slate-800">R$ {(Number(item.laborCost) || 0).toLocaleString()}</span>
                              </div>
                              <div className="flex justify-between items-center text-xs font-black uppercase pt-3 border-t border-slate-100 mt-3">
                                <span className="text-blue-600">Total do Item</span>
                                <span className="text-blue-600">R$ {calculateSubtotal(item).toLocaleString()}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                        {budget.objective && (
                          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
                            <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Objetivo do Projeto</h5>
                            <p className="text-sm text-slate-600 font-medium">{budget.objective}</p>
                          </div>
                        )}
                      </div>

                      {/* AÇÕES E COTAÇÕES */}
                      <div className="lg:col-span-1 space-y-4">
                        <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm">
                          <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Ações do Pedido</h5>
                          <button onClick={() => updateStatus(budget, 'Aprovado')} className="w-full py-3 mb-2 rounded-xl bg-emerald-500 text-white font-black text-[10px] uppercase shadow-lg shadow-emerald-100">Aprovar Projeto</button>
                          <button onClick={() => updateStatus(budget, 'Rejeitado')} className="w-full py-3 rounded-xl bg-white border-2 border-rose-100 text-rose-500 font-black text-[10px] uppercase">Rejeitar</button>
                        </div>
                        <button onClick={() => onDelete(budget.id)} className="w-full flex items-center justify-center space-x-2 text-[10px] font-black text-slate-300 hover:text-rose-500 uppercase pt-4">
                          <Trash2 size={16} /> <span>Excluir Orçamento</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default BudgetsView;
