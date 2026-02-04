
import React, { useState } from 'react';
import { Integration, HotelTheme } from '../types';
import { CheckCircle, Clock, Database, Code, Copy, Save, FileSpreadsheet, ExternalLink, XCircle } from 'lucide-react';

interface IntegrationsViewProps {
  integrations: Integration[];
  theme: HotelTheme;
  onUpdate: (integration: Integration) => void;
}

const APPS_SCRIPT_CODE = `/**
 * Google Apps Script para Gestão Hotel Village - V12 (Reflexão Total: Orçamentos + Funcionários)
 * Instruções: 
 * 1. No Google Sheets, vá em Extensões -> Apps Script.
 * 2. Substitua o código atual por este.
 * 3. Clique em "Implantar" -> "Nova Implantação".
 * 4. Tipo: Web App | Executar como: Eu | Quem tem acesso: Qualquer pessoa.
 */

function doGet(e) {
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var hotel = e.parameter.hotel || 'VILLAGE';
    var result = {
      apartments: {},
      budgets: [],
      employees: [],
      sectors: []
    };

    // 1. Carregar Apartamentos
    var sheetApts = ss.getSheetByName('Apartamentos_' + hotel) || ss.getSheetByName('Apartamentos');
    if (sheetApts) {
      var data = sheetApts.getDataRange().getValues();
      for (var i = 1; i < data.length; i++) {
        var num = data[i][0];
        var floor = data[i][1];
        if(!num || !floor) continue;
        
        var aptId = floor + "-" + num;
        result.apartments[aptId] = {
          id: aptId,
          roomNumber: num,
          floor: floor,
          pisoType: data[i][2],
          pisoStatus: data[i][3],
          banheiroType: data[i][4],
          banheiroStatus: data[i][5],
          temCofre: data[i][6] === 'Sim',
          temCortina: data[i][7] === 'Sim',
          cortinaStatus: data[i][8],
          cortinaSize: data[i][9],
          cortinaCoverage: data[i][10],
          temEspelhoCorpo: data[i][11] === 'Sim',
          espelhoCorpoStatus: data[i][12],
          acBrand: data[i][13],
          moveisStatus: data[i][14],
          moveisDetalhes: data[i][15] ? JSON.parse(data[i][15]) : [],
          beds: data[i][16] ? JSON.parse(data[i][16]) : [],
          temPortaControle: data[i][17] === 'Sim',
          temCabide: data[i][18] === 'Sim',
          cabideQuantity: data[i][19] || 0,
          temSuportePapel: data[i][20] === 'Sim',
          temSuporteShampoo: data[i][21] === 'Sim',
          suporteShampooStatus: data[i][22],
          luminariaType: data[i][23],
          luminariaColor: data[i][24],
          tvBrand: data[i][25],
          defects: data[i][26] ? JSON.parse(data[i][26]) : []
        };
      }
    }

    // 2. Carregar Setores (Geral)
    var sheetSectors = ss.getSheetByName('Setores');
    if (sheetSectors) {
      var dataS = sheetSectors.getDataRange().getValues();
      for (var j = 1; j < dataS.length; j++) {
        if(!dataS[j][0]) continue;
        result.sectors.push({
          id: dataS[j][0].toString(),
          name: dataS[j][1],
          standardUniform: dataS[j][2] ? JSON.parse(dataS[j][2]) : []
        });
      }
    }

    // 3. Carregar Funcionários
    var sheetEmps = ss.getSheetByName('Funcionários_' + hotel) || ss.getSheetByName('Funcionários');
    if (sheetEmps) {
      var dataE = sheetEmps.getDataRange().getValues();
      var headersE = dataE[0];
      for (var k = 1; k < dataE.length; k++) {
        if(!dataE[k][0]) continue;
        result.employees.push({
          id: dataE[k][0].toString(),
          name: dataE[k][1],
          role: dataE[k][2],
          sectorId: dataE[k][3].toString(),
          salary: dataE[k][4],
          startDate: dataE[k][5],
          vacationStatus: dataE[k][6],
          scheduleType: dataE[k][8],
          shiftType: dataE[k][9],
          workingHours: dataE[k][10],
          weeklyDayOff: dataE[k][11],
          monthlySundayOff: dataE[k][12],
          uniforms: dataE[k][15] ? JSON.parse(dataE[k][15]) : []
        });
      }
    }

    // 4. Carregar Orçamentos (Reflexão V12)
    var sheetBudgets = ss.getSheetByName('Orçamentos');
    if (sheetBudgets) {
      var dataB = sheetBudgets.getDataRange().getValues();
      for (var l = 1; l < dataB.length; l++) {
        if(!dataB[l][0]) continue;
        // O objeto completo é salvo como JSON na última coluna (Índice 8)
        var budgetJson = dataB[l][8];
        if (budgetJson) {
          try {
             result.budgets.push(JSON.parse(budgetJson));
          } catch(e) {
             // Fallback se o JSON falhar, tenta reconstruir o básico
             result.budgets.push({
               id: dataB[l][0].toString(),
               title: dataB[l][1],
               objective: dataB[l][2],
               status: dataB[l][6],
               createdAt: new Date(dataB[l][7]).getTime(),
               items: [],
               quotes: [{ id: 'q1', supplier: dataB[l][4], value: dataB[l][5], files: [] }]
             });
          }
        }
      }
    }

    return ContentService.createTextOutput(JSON.stringify({status: 'success', data: result})).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({status: 'error', message: err.toString()})).setMimeType(ContentService.MimeType.JSON);
  }
}

function doPost(e) {
  try {
    var requestData = JSON.parse(e.postData.contents);
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var hotel = requestData.hotel || 'VILLAGE';
    
    var sheetName = '';
    if (requestData.dataType === 'BUDGET') sheetName = 'Orçamentos';
    else if (requestData.dataType === 'EMPLOYEE') sheetName = 'Funcionários_' + hotel;
    else if (requestData.dataType === 'SECTOR') sheetName = 'Setores';
    else sheetName = 'Apartamentos_' + hotel;

    var sheet = ss.getSheetByName(sheetName) || ss.insertSheet(sheetName);
    
    if (sheet.getLastRow() === 0) {
      setupHeaders(sheet, requestData.dataType);
    }

    if (requestData.dataType === 'BUDGET') {
      // Salvamento robusto de Orçamento (Índice 8 para JSON total)
      var budgetRow = [
        requestData.id, 
        requestData.title, 
        requestData.objective, 
        requestData.quotes ? requestData.quotes.length : 0, 
        requestData.quotes && requestData.quotes[0] ? requestData.quotes[0].supplier : '',
        requestData.quotes && requestData.quotes[0] ? requestData.quotes[0].value : 0,
        requestData.status, 
        new Date(),
        JSON.stringify(requestData)
      ];
      upsert(sheet, requestData.id, budgetRow);
    } else if (requestData.dataType === 'EMPLOYEE') {
      var empRow = [requestData.id, requestData.name, requestData.role, requestData.sectorId, requestData.salary, requestData.startDate, requestData.vacationStatus, "", requestData.scheduleType, requestData.shiftType, requestData.workingHours, requestData.weeklyDayOff, requestData.monthlySundayOff, "Ativo", new Date(), JSON.stringify(requestData.uniforms || [])];
      upsert(sheet, requestData.id, empRow);
    } else if (requestData.dataType === 'SECTOR') {
      var secRow = [requestData.id, requestData.name, JSON.stringify(requestData.standardUniform || []), new Date()];
      upsert(sheet, requestData.id, secRow);
    } else if (requestData.dataType === 'APARTMENT') {
      var aptRow = [
        requestData.roomNumber, requestData.floor, 
        requestData.pisoType || '', requestData.pisoStatus || '', 
        requestData.banheiroType || '', requestData.banheiroStatus || '', 
        requestData.temCofre ? 'Sim' : 'Não', requestData.temCortina ? 'Sim' : 'Não', 
        requestData.cortinaStatus || '', requestData.cortinaSize || '', requestData.cortinaCoverage || '',
        requestData.temEspelhoCorpo ? 'Sim' : 'Não', requestData.espelhoCorpoStatus || '',
        requestData.acBrand || '', requestData.moveisStatus || '', 
        JSON.stringify(requestData.moveisDetalhes || []), JSON.stringify(requestData.beds || []),
        requestData.temPortaControle ? 'Sim' : 'Não', requestData.temCabide ? 'Sim' : 'Não', requestData.cabideQuantity || 0,
        requestData.temSuportePapel ? 'Sim' : 'Não', requestData.temSuporteShampoo ? 'Sim' : 'Não', requestData.suporteShampooStatus || '',
        requestData.luminariaType || '', requestData.luminariaColor || '', requestData.tvBrand || '',
        JSON.stringify(requestData.defects || []), new Date()
      ];
      upsert(sheet, requestData.roomNumber, aptRow);
    }

    return ContentService.createTextOutput(JSON.stringify({status: 'success'})).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({status: 'error', message: err.toString()})).setMimeType(ContentService.MimeType.JSON);
  }
}

function setupHeaders(sheet, type) {
  var headers = [];
  if (type === 'BUDGET') headers = ['ID', 'Título', 'Objetivo', 'Qtd Cotações', 'Fornecedor 1', 'Valor 1', 'Status', 'Data', 'Dados_JSON_Full'];
  else if (type === 'EMPLOYEE') headers = ['ID', 'Nome', 'Cargo', 'SetorID', 'Salário', 'Início', 'Férias', 'Venc', 'Escala', 'EscalaDet', 'Horário', 'Folga', 'Dom', 'Status', 'Data', 'Uniformes'];
  else if (type === 'SECTOR') headers = ['ID', 'Nome', 'Padrão', 'Data'];
  else headers = ['Apto', 'Andar', 'PisoT', 'PisoS', 'BanhT', 'BanhS', 'Cofre', 'Cortina', 'CortinaS', 'CortinaM', 'CortinaC', 'Espelho', 'EspelhoS', 'AC', 'MoveisS', 'MoveisD', 'Camas', 'PortaCont', 'Cabide', 'CabideQ', 'SuportPap', 'SuportSham', 'SuportShamS', 'LuminType', 'LuminColor', 'TV', 'Avarias', 'Atualizado'];
  
  sheet.appendRow(headers);
  sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold').setBackground('#f3f3f3');
}

function upsert(sheet, id, rowData) {
  var data = sheet.getDataRange().getValues();
  var idx = -1;
  for (var i = 1; i < data.length; i++) { if (data[i][0] == id) { idx = i + 1; break; } }
  if (idx > -1) sheet.getRange(idx, 1, 1, rowData.length).setValues([rowData]);
  else sheet.appendRow(rowData);
}
`;

const IntegrationsView: React.FC<IntegrationsViewProps> = ({ integrations, theme, onUpdate }) => {
  const [showScriptModal, setShowScriptModal] = useState(false);
  const globalInt = integrations[0];
  const [url, setUrl] = useState(globalInt?.url || '');

  const saveUrl = () => {
    onUpdate({ 
      ...globalInt, 
      url: url,
      status: url ? 'Connected' : 'Disconnected',
      lastSync: Date.now()
    });
    alert('Sincronização configurada!');
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(APPS_SCRIPT_CODE);
    alert('Código copiado!');
  };

  return (
    <div className="space-y-6">
      <div className="p-8 rounded-[2.5rem] text-white relative overflow-hidden shadow-lg" style={{ backgroundColor: theme.primary }}>
        <div className="relative z-10">
          <h2 className="text-xl font-black mb-1">Conexão com a Planilha</h2>
          <p className="opacity-80 text-[10px] font-bold uppercase tracking-widest">Mapeamento Total: Orçamentos & Equipe (V12)</p>
        </div>
        <FileSpreadsheet className="absolute right-[-20px] bottom-[-20px] text-white/10" size={160} />
      </div>

      <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-6">
        <div className="flex items-center justify-between">
           <div className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase flex items-center space-x-2 border-2 ${
             globalInt.status === 'Connected' ? 'border-emerald-500 bg-emerald-500 text-white' : 'border-slate-100 bg-slate-50 text-slate-300'
           }`}>
             {globalInt.status === 'Connected' ? <CheckCircle size={12} /> : <Clock size={12} />}
             <span>{globalInt.status === 'Connected' ? 'Reflexão Completa Ativa' : 'Sem Conexão'}</span>
           </div>
        </div>

        <div className="space-y-2">
           <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Link de Integração (App Script)</label>
           <div className="flex flex-col sm:flex-row gap-2">
              <input 
                type="text"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://script.google.com/macros/s/..."
                className="flex-1 px-4 py-3 rounded-xl border-2 border-slate-50 focus:border-blue-400 outline-none text-sm font-bold bg-slate-50 text-slate-700 shadow-inner"
              />
              <button 
                onClick={saveUrl}
                className="px-6 py-3 text-white rounded-xl font-black text-xs uppercase tracking-widest shadow-md flex items-center justify-center space-x-2 active:scale-95 transition-all"
                style={{ backgroundColor: theme.primary }}
              >
                <Save size={16} />
                <span>Atualizar</span>
              </button>
           </div>
        </div>

        <div className="p-5 bg-amber-50 rounded-2xl border border-amber-100 space-y-2">
           <p className="text-[10px] font-black text-amber-700 uppercase">Instrução de Reflexão V12:</p>
           <p className="text-[9px] text-amber-600 font-medium">Para que Orçamentos e Funcionários também sejam refletidos, atualize o código no Apps Script para a <b>Versão 12</b> e faça um <b>Novo Deploy</b>.</p>
           <button onClick={() => setShowScriptModal(true)} className="text-[9px] font-black text-blue-600 underline uppercase tracking-widest">Ver Código V12 (Reflexão Total)</button>
        </div>
      </div>

      {showScriptModal && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md z-[300] flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-4xl rounded-[3rem] shadow-2xl max-h-[85vh] overflow-hidden flex flex-col animate-in zoom-in duration-300">
            <div className="p-8 border-b border-slate-50 flex justify-between items-center bg-slate-50/30">
              <h3 className="text-xl font-black text-slate-800">Apps Script V12 (Full Sync)</h3>
              <button onClick={() => setShowScriptModal(false)} className="p-3 hover:bg-slate-100 rounded-full transition-colors text-slate-400"><XCircle size={32} /></button>
            </div>
            <div className="p-8 overflow-y-auto flex-1">
              <div className="relative">
                <button onClick={copyToClipboard} className="absolute top-4 right-4 p-3 bg-slate-900 text-white rounded-2xl shadow-xl flex items-center space-x-2 text-[10px] font-black uppercase">
                  <Copy size={16} />
                  <span>Copiar Código V12</span>
                </button>
                <pre className="bg-slate-950 text-blue-400 p-10 rounded-[2.5rem] overflow-x-auto text-[10px] leading-relaxed font-mono shadow-inner border border-slate-800">
                  {APPS_SCRIPT_CODE}
                </pre>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default IntegrationsView;
