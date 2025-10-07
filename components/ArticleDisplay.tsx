
import React, { useState, useEffect } from 'react';
import CopyIcon from './CopyIcon';
import CheckIcon from './CheckIcon';

interface ArticleDisplayProps {
  article: string;
  isLoading: boolean;
}

const ArticleDisplay: React.FC<ArticleDisplayProps> = ({ article, isLoading }) => {
  const [hasCopied, setHasCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(article);
    setHasCopied(true);
  };

  useEffect(() => {
    if (hasCopied) {
      const timer = setTimeout(() => {
        setHasCopied(false);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [hasCopied]);

  if (!article && !isLoading) {
    return null;
  }

  return (
    <div className="mt-8">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold text-gray-300">النتيجة</h2>
        {article && !isLoading && (
           <button
             onClick={handleCopy}
             className="flex items-center space-x-2 text-gray-400 hover:text-white transition-colors duration-200 bg-gray-700/50 hover:bg-gray-700 px-3 py-1.5 rounded-lg"
           >
             {hasCopied ? <CheckIcon /> : <CopyIcon />}
             <span>{hasCopied ? 'تم النسخ!' : 'نسخ النص'}</span>
           </button>
        )}
      </div>
      <div className="bg-gray-900/70 p-6 rounded-xl border border-gray-700 min-h-[200px] whitespace-pre-wrap text-lg leading-relaxed text-gray-300">
        {article}
        {isLoading && !article && <p className="text-gray-500">يتم الآن إنشاء مقالك...</p>}
        {isLoading && article && <span className="inline-block w-2 h-5 bg-white ml-1 animate-pulse" />}
      </div>
    </div>
  );
};

export default ArticleDisplay;
