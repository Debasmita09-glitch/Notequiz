import type { QuizDifficulty, QuizQuestion, SavedQuiz } from '../types/quiz';

export const SAMPLE_STUDY_TITLE = 'Cellular Respiration Overview';

export const SAMPLE_STUDY_NOTES = `Cellular respiration is the metabolic process by which cells convert chemical energy stored in glucose into adenosine triphosphate (ATP), the primary energy currency of the cell. The overall aerobic pathway has three main stages: glycolysis, the citric acid cycle (Krebs cycle), and oxidative phosphorylation.

Glycolysis takes place in the cytoplasm and does not require oxygen. It breaks one six-carbon glucose molecule into two three-carbon pyruvate molecules. This stage produces a net gain of 2 ATP molecules and 2 NADH electron carriers.

When oxygen is present, pyruvate enters the mitochondria and is converted into acetyl-CoA during pyruvate oxidation, releasing carbon dioxide (CO2) and generating NADH. Acetyl-CoA then enters the citric acid cycle inside the mitochondrial matrix. Each turn of the cycle oxidizes acetyl-CoA to CO2, creating ATP (or GTP), NADH, and FADH2.

Oxidative phosphorylation occurs across the inner mitochondrial membrane. It combines the electron transport chain (ETC) and chemiosmosis. NADH and FADH2 donate high-energy electrons to protein complexes in the ETC. As electrons move down the chain, protons (H+) are pumped into the intermembrane space, forming an electrochemical gradient. Oxygen acts as the final electron acceptor, combining with electrons and protons to form water (H2O). Finally, protons flow back into the matrix through ATP synthase, driving the production of most of the cell's ATP—typically around 26 to 28 ATP per glucose molecule.

Without oxygen, cells rely on fermentation to regenerate NAD+ so glycolysis can continue producing small amounts of ATP. Lactic acid fermentation occurs in human muscle cells during intense exercise, whereas yeast uses alcoholic fermentation to produce ethanol and carbon dioxide.`;

export function createSampleQuiz(): SavedQuiz {
  const now = new Date().toISOString();
  const questions: QuizQuestion[] = [
    {
      id: 'sample-q-1',
      prompt: 'Where in the cell does glycolysis take place?',
      options: ['Mitochondrial matrix', 'Cytoplasm', 'Intermembrane space', 'Nucleus'],
      correctIndex: 1,
      explanation: 'Glycolysis takes place in the cytoplasm and splits one glucose molecule into two pyruvate molecules without requiring oxygen.',
    },
    {
      id: 'sample-q-2',
      prompt: 'What is the net ATP gain produced directly during glycolysis per glucose molecule?',
      options: ['2 ATP', '4 ATP', '12 ATP', '28 ATP'],
      correctIndex: 0,
      explanation: 'Glycolysis produces a net gain of 2 ATP molecules along with 2 NADH electron carriers.',
    },
    {
      id: 'sample-q-3',
      prompt: 'Which molecule acts as the final electron acceptor at the end of the electron transport chain?',
      options: ['Carbon dioxide', 'Pyruvate', 'Oxygen', 'Lactic acid'],
      correctIndex: 2,
      explanation: 'Oxygen accepts electrons at the end of the electron transport chain and combines with protons to form water (H2O).',
    },
    {
      id: 'sample-q-4',
      prompt: 'Which enzyme drives the bulk of ATP synthesis as protons flow back into the mitochondrial matrix?',
      options: ['Acetyl-CoA', 'ATP synthase', 'NADH dehydrogenase', 'Pyruvate kinase'],
      correctIndex: 1,
      explanation: 'Protons flow back down their electrochemical gradient through ATP synthase, producing most of the cell’s ATP during chemiosmosis.',
    },
    {
      id: 'sample-q-5',
      prompt: 'Why do cells perform fermentation when oxygen is unavailable?',
      options: [
        'To pump more protons into the intermembrane space',
        'To convert water into glucose',
        'To regenerate NAD+ so glycolysis can continue',
        'To increase acetyl-CoA production in the nucleus',
      ],
      correctIndex: 2,
      explanation: 'Fermentation regenerates NAD+, allowing glycolysis to keep running and produce small amounts of ATP without oxygen.',
    },
  ];

  return {
    id: `sample-${Date.now()}`,
    title: SAMPLE_STUDY_TITLE,
    notes: SAMPLE_STUDY_NOTES,
    difficulty: 'medium' as QuizDifficulty,
    questions,
    createdAt: now,
    updatedAt: now,
    lastScorePercentage: null,
    lastResult: null,
  };
}
