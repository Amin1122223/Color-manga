
import React, { useState, useCallback, Fragment } from 'react';
import { generateArticleStream } from './services/geminiService';
import ArticleDisplay from './components/ArticleDisplay';
import FormInput from './components/FormInput';
import FormSelect from './components/FormSelect';
import FormTextarea from './components/FormTextarea';
import Loader from './components/Loader';
import { TONE_OPTIONS, LENGTH_OPTIONS } from './constants';

const App: React.FC = () => {
  const [apiKey, setApiKey] = useState<string>('');
  const [topic, setTopic] = useState<string>('');
  const [tone, setTone] = useState<string>(TONE_OPTIONS[0].value);
  const [length, setLength] = useState<string>(LENGTH_OPTIONS[0].value);
  const [generatedArticle, setGeneratedArticle] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = useCallback(async () => {
    if (!apiKey) {
      setError('يرجى إدخال مفتاح Gemini API الخاص بك.');
      return;
    }
    if (!topic) {
      setError('يرجى إدخال موضوع المقال.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setGeneratedArticle('');

    const prompt = `اكتب مقالاً مفصلاً حول الموضوع التالي: "${topic}". يجب أن يكون المقال بأسلوب ${tone} وطوله حوالي ${length}. قم بتنسيق المقال باستخدام الماركداون، بما في ذلك العناوين والنقاط والقوائم حسب الحاجة. ابدأ مباشرة بالمقال دون مقدمات إضافية.`;

    try {
      const stream = await generateArticleStream(apiKey, prompt);
      for await (const chunk of stream) {
        setGeneratedArticle((prev) => prev + chunk.text);
      }
    } catch (e: any) {
      console.error(e);
      setError(e.message || 'حدث خطأ غير متوقع. يرجى التحقق من مفتاح API الخاص بك والمحاولة مرة أخرى.');
    } finally {
      setIsLoading(false);
    }
  }, [apiKey, topic, tone, length]);

  return (
    <div className="min-h-screen bg-gray-900 text-gray-200 flex flex-col items-center p-4 sm:p-6 lg:p-8 font-sans">
      <div className="w-full max-w-4xl">
        <header className="text-center mb-8">
          <h1 className="text-4xl sm:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-primary-500 mb-2">
            مولد المقالات بالذكاء الاصطناعي
          </h1>
          <p className="text-gray-400 text-lg">
            أنشئ مقالات عالية الجودة حول أي موضوع باستخدام قوة Gemini.
          </p>
        </header>

        <main className="bg-gray-800/50 rounded-2xl shadow-2xl p-6 sm:p-8 backdrop-blur-sm border border-gray-700">
          <div className="space-y-6">
            <FormInput
              id="api-key"
              label="مفتاح Gemini API"
              type="password"
              placeholder="أدخل مفتاح API الخاص بك هنا"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              disabled={isLoading}
            />
            <FormTextarea
              id="topic"
              label="موضوع المقال"
              placeholder="مثال: مستقبل الطاقة المتجددة في الشرق الأوسط"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              disabled={isLoading}
              rows={3}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <FormSelect
                id="tone"
                label="نبرة المقال"
                value={tone}
                onChange={(e) => setTone(e.target.value)}
                disabled={isLoading}
                options={TONE_OPTIONS}
              />
              <FormSelect
                id="length"
                label="طول المقال"
                value={length}
                onChange={(e) => setLength(e.target.value)}
                disabled={isLoading}
                options={LENGTH_OPTIONS}
              />
            </div>

            <div className="pt-2">
              <button
                onClick={handleGenerate}
                disabled={isLoading}
                className="w-full flex items-center justify-center bg-primary-600 hover:bg-primary-700 disabled:bg-primary-800 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-lg transition-all duration-300 text-lg focus:outline-none focus:ring-4 focus:ring-primary-500/50"
              >
                {isLoading ? (
                  <Fragment>
                    <Loader />
                    <span className="mr-2">جاري التوليد...</span>
                  </Fragment>
                ) : (
                  'توليد المقال'
                )}
              </button>
            </div>
            {error && <p className="text-red-400 text-center">{error}</p>}
          </div>
          
          <ArticleDisplay article={generatedArticle} isLoading={isLoading} />

        </main>
        <footer className="text-center mt-8 text-gray-500 text-sm">
          <p>مدعوم بواسطة Google Gemini</p>
        </footer>
      </div>
    </div>
  );
};

export default App;
