import { GoogleGenAI, Modality } from "@google/genai";

document.addEventListener('DOMContentLoaded', () => {
    const apiKeyInput = document.getElementById('api-key');
    const fileInput = document.getElementById('file-input');
    const dropZone = document.getElementById('drop-zone');
    const promptInput = document.getElementById('prompt');
    const colorizeBtn = document.getElementById('colorize-btn');
    const errorMessage = document.getElementById('error-message');
    
    const originalContainer = document.getElementById('original-container');
    const originalImage = document.getElementById('original-image');
    
    const resultContainer = document.getElementById('result-container');
    const resultWrapper = document.getElementById('result-wrapper');
    const resultImage = document.getElementById('result-image');
    const placeholderResult = document.getElementById('placeholder-result');
    const loader = document.getElementById('loader');
    const downloadBtn = document.getElementById('download-btn');

    let uploadedFile = null;

    // --- Utility Functions ---
    const fileToBase64 = (file) => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
    };
    
    const showError = (message) => {
        errorMessage.textContent = message;
    };
    
    const setLoading = (isLoading) => {
        if (isLoading) {
            colorizeBtn.disabled = true;
            colorizeBtn.innerHTML = `<div class="spinner w-5 h-5 rounded-full border-2 border-t-transparent animate-spin mr-2"></div><span>جاري التلوين...</span>`;
            loader.classList.remove('hidden');
            resultImage.classList.add('hidden');
            placeholderResult.classList.add('hidden');
            downloadBtn.classList.add('hidden');
            resultContainer.classList.remove('hidden');
        } else {
            colorizeBtn.disabled = false;
            colorizeBtn.innerHTML = '<span>لون المانجا</span>';
            loader.classList.add('hidden');
        }
    };
    
    const checkFormValidity = () => {
        const apiKey = apiKeyInput.value.trim();
        const prompt = promptInput.value.trim();
        colorizeBtn.disabled = !(apiKey && prompt && uploadedFile);
    };

    // --- Event Listeners ---
    ['input', 'change'].forEach(event => {
       apiKeyInput.addEventListener(event, checkFormValidity);
       promptInput.addEventListener(event, checkFormValidity);
    });

    // File Upload Logic
    dropZone.addEventListener('click', () => fileInput.click());
    dropZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropZone.classList.add('drop-zone--over');
    });
    ['dragleave', 'dragend'].forEach(type => {
        dropZone.addEventListener(type, () => {
            dropZone.classList.remove('drop-zone--over');
        });
    });
    dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        if (e.dataTransfer.files.length) {
            handleFile(e.dataTransfer.files[0]);
        }
        dropZone.classList.remove('drop-zone--over');
    });
    fileInput.addEventListener('change', (e) => {
        if (e.target.files.length) {
            handleFile(e.target.files[0]);
        }
    });

    const handleFile = (file) => {
        if (!file.type.startsWith('image/')) {
            showError('يرجى اختيار ملف صورة صالح.');
            return;
        }
        uploadedFile = file;
        
        fileToBase64(file).then(base64 => {
            originalImage.src = base64;
            originalContainer.classList.remove('hidden');
            dropZone.querySelector('p').textContent = file.name;
            showError(''); // Clear previous errors
            checkFormValidity();
        }).catch(err => {
            console.error(err);
            showError('فشل في قراءة ملف الصورة.');
        });
    };

    // Main Colorize Logic
    colorizeBtn.addEventListener('click', async () => {
        showError('');
        setLoading(true);

        const apiKey = apiKeyInput.value.trim();
        const prompt = promptInput.value.trim();

        if (!apiKey || !prompt || !uploadedFile) {
            showError('يرجى ملء جميع الحقول ورفع صورة.');
            setLoading(false);
            return;
        }

        try {
            const ai = new GoogleGenAI({ apiKey });
            const base64DataWithPrefix = await fileToBase64(uploadedFile);
            const base64Data = base64DataWithPrefix.split(',')[1];

            const fullPrompt = `Color this black and white manga page professionally. Coloring style: ${prompt}. Only return the colorized image, no text.`;

            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash-image',
                contents: {
                    parts: [{
                        inlineData: {
                            data: base64Data,
                            mimeType: uploadedFile.type,
                        },
                    }, {
                        text: fullPrompt,
                    }, ],
                },
                config: {
                    responseModalities: [Modality.IMAGE, Modality.TEXT],
                },
            });
            
            let colorizedImageB64 = null;
            for (const part of response.candidates[0].content.parts) {
              if (part.inlineData) {
                colorizedImageB64 = part.inlineData.data;
                break;
              }
            }

            if (colorizedImageB64) {
                const imageUrl = `data:image/png;base64,${colorizedImageB64}`;
                resultImage.src = imageUrl;
                resultImage.classList.remove('hidden');
                downloadBtn.href = imageUrl;
                downloadBtn.classList.remove('hidden');
            } else {
                 showError('لم يتمكن النموذج من إرجاع صورة. حاول مرة أخرى أو قم بتغيير الوصف.');
            }

        } catch (err) {
            console.error(err);
            showError('حدث خطأ. يرجى التحقق من مفتاح API الخاص بك والمحاولة مرة أخرى.');
            placeholderResult.classList.remove('hidden');
        } finally {
            setLoading(false);
        }
    });
});
