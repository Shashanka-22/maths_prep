import React from 'react';
import { QuestionVisual as QuestionVisualType } from '../types/quiz';
import { renderVisualPart1 } from './QuestionVisualPart1';
import { renderVisualPart2 } from './QuestionVisualPart2';

interface QuestionVisualProps {
  visual: QuestionVisualType;
}

export const QuestionVisual: React.FC<QuestionVisualProps> = ({ visual }) => {
  const content =
    renderVisualPart1(visual.kind, visual.data) ?? renderVisualPart2(visual.kind);

  if (!content) return null;

  return (
    <div className="my-4 rounded-2xl bg-slate-50/90 border border-slate-200 p-4 sm:p-5">
      {content}
    </div>
  );
};
