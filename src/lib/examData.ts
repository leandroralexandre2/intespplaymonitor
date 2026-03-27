export interface Question {
  id: number;
  text: string;
  options: { label: string; text: string }[];
  correctAnswer: string;
  explanation: string;
}

export const examQuestions: Question[] = [
  {
    id: 1,
    text: "Qual das estruturas abaixo é responsável por bombear o sangue rico em oxigênio para todo o corpo?",
    options: [
      { label: "A", text: "Átrio direito" },
      { label: "B", text: "Ventrículo direito" },
      { label: "C", text: "Átrio esquerdo" },
      { label: "D", text: "Ventrículo esquerdo" },
    ],
    correctAnswer: "D",
    explanation:
      "O ventrículo esquerdo é a câmara cardíaca responsável por bombear o sangue oxigenado para a circulação sistêmica (grande circulação), distribuindo-o para todos os tecidos do corpo. Possui a parede muscular mais espessa do coração, necessária para gerar a pressão suficiente para essa função.",
  },
  {
    id: 2,
    text: "Qual estrutura do sistema respiratório é responsável pela troca gasosa (hematose)?",
    options: [
      { label: "A", text: "Traqueia" },
      { label: "B", text: "Brônquios" },
      { label: "C", text: "Alvéolos pulmonares" },
      { label: "D", text: "Laringe" },
    ],
    correctAnswer: "C",
    explanation:
      "Os alvéolos pulmonares são pequenas estruturas em forma de saco localizadas nas extremidades dos bronquíolos. É nos alvéolos que ocorre a hematose — a troca de CO₂ do sangue por O₂ do ar inspirado — através de uma fina membrana alveolocapilar por difusão.",
  },
];

export const EXAM_TITLE = "Prova de Anatomia Humana";
// These are now dynamic — see src/lib/examSettings.ts
// Kept as fallback defaults
export const EXAM_DURATION_SECONDS = 600;
export const MAX_INFRACTIONS = 3;
