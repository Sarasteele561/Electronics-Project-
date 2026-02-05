
import React, { useState } from 'react';
import { Calculator } from './components/Calculator';
import { History } from './components/History';
import { ElectronicsTools } from './components/ElectronicsTools';
import { getElectronicsAssistantAdvice } from './services/geminiService';
import { CalculationHistory, CalculatorState, Operation, ToolType } from './types';

const App: React.FC = () => {
  const [activeTool, setActiveTool] = useState<ToolType>('calculator');
  const [calcState, setCalcState] = useState<CalculatorState>({
    display: '0',
    previousValue: '',
    operation: null,
    waitingForNextValue: false,
  });

  const [history, setHistory] = useState<CalculationHistory[]>([]);
  const [aiAdvice, setAiAdvice] = useState<string | null>(null);
  const [isThinking, setIsThinking] = useState(false);

  const calculate = (first: number, second: number, op: Operation): number => {
    switch (op) {
      case '+': return first + second;
      case '-': return first - second;
      case '*': return first * second;
      case '/': return second !== 0 ? first / second : NaN;
      case '%': return first % second;
      case '^': return Math.pow(first, second);
      default: return second;
    }
  };

  const handleDigit = (digit: string) => {
    if (calcState.waitingForNextValue) {
      setCalcState(prev => ({ ...prev, display: digit, waitingForNextValue: false }));
    } else {
      setCalcState(prev => ({ ...prev, display: prev.display === '0' ? digit : prev.display + digit }));
    }
  };

  const handleOperator = (nextOp: Operation) => {
    const inputValue = parseFloat(calcState.display);
    if (calcState.previousValue === '') {
      setCalcState(prev => ({ ...prev, previousValue: String(inputValue), operation: nextOp, waitingForNextValue: true }));
    } else if (calcState.operation) {
      const result = calculate(parseFloat(calcState.previousValue), inputValue, calcState.operation);
      setCalcState({ display: String(result), previousValue: String(result), operation: nextOp, waitingForNextValue: true });
    }
  };

  const handleEquals = async () => {
    if (!calcState.operation || calcState.previousValue === '') return;
    const current = parseFloat(calcState.display);
    const prev = parseFloat(calcState.previousValue);
    const result = calculate(prev, current, calcState.operation);
    const resultStr = String(parseFloat(result.toFixed(8)));
    const expression = `${prev} ${calcState.operation} ${current}`;

    setCalcState({ display: resultStr, previousValue: '', operation: null, waitingForNextValue: true });
    addToHistory(expression, resultStr);
    
    setIsThinking(true);
    const advice = await getElectronicsAssistantAdvice(`Briefly explain calculation: ${expression} = ${resultStr}`);
    setAiAdvice(advice);
    setIsThinking(false);
  };

  const addToHistory = (expression: string, result: string) => {
    const newEntry: CalculationHistory = {
      id: Math.random().toString(36).substr(2, 9),
      expression,
      result,
      timestamp: Date.now(),
    };
    setHistory(prev => [newEntry, ...prev].slice(0, 5));
  };

  const toolIcons: Record<ToolType, string> = {
    'calculator': 'fa-calculator',
    'ohms-law': 'fa-bolt',
    'power': 'fa-plug',
    'energy': 'fa-charging-station',
    'resistor-code': 'fa-palette',
    'led-resistor': 'fa-lightbulb',
    'capacitor-code': 'fa-microchip',
    'unit-converter': 'fa-exchange-alt',
    'datasheet': 'fa-search'
  };

  const handleToolChange = (tool: ToolType) => {
    setActiveTool(tool);
    setAiAdvice(null);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      <header className="py-4 px-6 border-b border-slate-800 bg-slate-900/80 backdrop-blur-md sticky top-0 z-50 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-black text-blue-400">Sara First App</h1>
          <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest">Intelligent Electronics assistant</p>
        </div>
        <div className="flex gap-4">
          <i className="fas fa-microchip text-slate-700"></i>
          <i className="fas fa-bolt text-blue-900"></i>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        <aside className="w-16 lg:w-64 border-r border-slate-900 bg-slate-950 hidden sm:block">
          <nav className="p-2 space-y-1">
            {(Object.keys(toolIcons) as ToolType[]).map((tool) => (
              <button
                key={tool}
                onClick={() => handleToolChange(tool)}
                className={`w-full flex items-center gap-3 p-3 rounded-lg transition-all ${
                  activeTool === tool 
                    ? 'bg-blue-600 text-white' 
                    : 'text-slate-500 hover:bg-slate-900 hover:text-slate-300'
                }`}
              >
                <i className={`fas ${toolIcons[tool]} w-5 text-center`}></i>
                <span className="hidden lg:inline capitalize font-semibold text-sm">{tool.replace('-', ' ')}</span>
              </button>
            ))}
          </nav>
        </aside>

        <main className="flex-1 overflow-y-auto p-4 lg:p-6 bg-[#0a0f1d]">
          <div className="max-w-5xl mx-auto space-y-6 pb-12">
            {activeTool === 'calculator' ? (
              <Calculator 
                display={calcState.display}
                operation={calcState.operation}
                previousValue={calcState.previousValue}
                onDigit={handleDigit}
                onOperator={handleOperator}
                onScientific={() => {}}
                onEquals={handleEquals}
                onClear={() => setCalcState({ display: '0', previousValue: '', operation: null, waitingForNextValue: false })}
                onDecimal={() => {
                  if (!calcState.display.includes('.')) {
                    setCalcState(p => ({ ...p, display: p.display + '.' }));
                  }
                }} 
              />
            ) : (
              <ElectronicsTools 
                tool={activeTool} 
                onAdviceRequest={async (q, c) => {
                  setIsThinking(true);
                  const res = await getElectronicsAssistantAdvice(q, c);
                  setAiAdvice(res);
                  setIsThinking(false);
                }}
              />
            )}

            {(aiAdvice || isThinking) && (
              <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 shadow-2xl animate-in fade-in duration-300">
                <div className="flex items-center gap-3 mb-4 border-b border-slate-800 pb-3">
                  <i className={`fas ${isThinking ? 'fa-sync fa-spin' : 'fa-microchip'} text-blue-500`}></i>
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Assistant Technical Report</h3>
                </div>
                {isThinking ? (
                  <div className="space-y-3 py-4">
                    <div className="h-2 bg-slate-800 rounded w-full animate-pulse"></div>
                    <div className="h-2 bg-slate-800 rounded w-5/6 animate-pulse"></div>
                    <div className="h-2 bg-slate-800 rounded w-4/6 animate-pulse"></div>
                  </div>
                ) : (
                  <div className="text-sm text-slate-200 leading-relaxed whitespace-pre-wrap font-medium prose prose-invert prose-sm max-w-none">
                    {aiAdvice}
                  </div>
                )}
              </div>
            )}
            
            <History history={history} />
          </div>
        </main>
      </div>

      <nav className="sm:hidden border-t border-slate-800 bg-slate-950 p-2 grid grid-cols-5 pb-6">
        {(['calculator', 'ohms-law', 'resistor-code', 'unit-converter', 'datasheet'] as ToolType[]).map((tool) => (
          <button
            key={tool}
            onClick={() => handleToolChange(tool)}
            className={`flex flex-col items-center gap-1 p-2 ${activeTool === tool ? 'text-blue-500' : 'text-slate-600'}`}
          >
            <i className={`fas ${toolIcons[tool]} text-lg`}></i>
            <span className="text-[9px] font-bold uppercase">{tool.split('-')[0]}</span>
          </button>
        ))}
      </nav>
    </div>
  );
};

export default App;
