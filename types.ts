
export interface CalculationHistory {
  id: string;
  expression: string;
  result: string;
  timestamp: number;
}

export type Operation = '+' | '-' | '*' | '/' | '%' | '^' | 'sqrt' | 'sin' | 'cos' | 'tan' | null;

export interface CalculatorState {
  display: string;
  previousValue: string;
  operation: Operation;
  waitingForNextValue: boolean;
}

export type ToolType = 
  | 'calculator' 
  | 'ohms-law' 
  | 'power' 
  | 'energy' 
  | 'resistor-code' 
  | 'led-resistor' 
  | 'capacitor-code' 
  | 'unit-converter' 
  | 'datasheet';
