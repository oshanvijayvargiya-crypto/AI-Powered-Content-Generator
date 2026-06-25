/* =========================================================================
   GLOBAL APP STATE & DEFAULT CONFIGURATION
   ========================================================================= */
const DEFAULT_API_KEY = ""; // Set your Gemini API key via the Settings modal in the UI

const appState = {
  activeTab: 'blog',
  apiKey: '',
  history: [],
  isGenerating: false,
  theme: 'dark',
  currentInputs: {},
  currentGeneratedMarkdown: ''
};

/* =========================================================================
   CONTENT GENERATOR CONFIGURATION SPECIFICATIONS
   ========================================================================= */
const CONTENT_ENGINES = {
  blog: {
    title: "Blog Post Outliner",
    description: "Structure comprehensive, engaging content plans with bullet structures, headings, and outlines.",
    fields: [
      { id: 'topic', label: 'Blog Topic', type: 'text', placeholder: 'e.g. 10 Remote Work Productivity Habits', required: true },
      { id: 'tone', label: 'Tone of Voice', type: 'select', options: ['Professional', 'Informal/Casual', 'Inspirational', 'Humorous', 'Educational', 'Technical'], required: true },
      { id: 'keywords', label: 'Target Keywords', type: 'text', placeholder: 'e.g. remote work productivity, home office tips', required: false },
      { id: 'audience', label: 'Target Audience', type: 'text', placeholder: 'e.g. freelance copywriters, remote managers', required: true },
      { id: 'depth', label: 'Outline Depth', type: 'select', options: ['Brief (Intro + 3 Main Sections)', 'Standard (Intro + 5 Sections + Summary)', 'Detailed (Granular multi-level header layout)'], required: true }
    ],
    promptBuilder: (inputs) => {
      return `You are a professional SEO content marketer. Write a highly structured Blog Post Outline on the topic: "${inputs.topic}".
      - Tone: ${inputs.tone}.
      - Target Keywords to weave in: ${inputs.keywords || 'None specified'}.
      - Target Audience: ${inputs.audience}.
      - Depth / Complexity constraints: ${inputs.depth}.
      
      Include:
      1. A suggested engaging Title (with 3 alternative titles).
      2. Suggested Target Word count.
      3. Section by section structure (Introduction, Main body headers H2/H3, and Conclusion).
      4. Brief bullet description of what to cover in each subsection.
      5. SEO optimization tips for this outline.
      
      Provide the output in beautiful clean GitHub Flavored Markdown (headings, lists, bold text, blockquotes) without any system preambles or chat conversational filler.`;
    }
  },
  social: {
    title: "Social Captions",
    description: "Design click-worthy copy configured for popular social networks (Instagram, LinkedIn, X).",
    fields: [
      { id: 'platform', label: 'Target Platform', type: 'select', options: ['Instagram', 'LinkedIn', 'X (formerly Twitter)', 'Threads'], required: true },
      { id: 'topic', label: 'Caption Topic / Hook', type: 'textarea', placeholder: 'e.g. sharing what I learned building an open source app in 24 hours...', required: true },
      { id: 'tone', label: 'Vibe / Tone', type: 'select', options: ['Excited & Energetic', 'Thoughtful & Professional', 'Contrarian & Bold', 'Short & Punchy', 'Direct & Informative'], required: true },
      { id: 'callToAction', label: 'Call to Action (CTA)', type: 'text', placeholder: 'e.g. Click link in bio, Comment your thoughts below', required: false },
      { id: 'emojis', label: 'Emoji Usage', type: 'select', options: ['Moderate Emojis', 'No Emojis', 'Heavy Emoji Accentuation'], required: true }
    ],
    promptBuilder: (inputs) => {
      return `You are an expert social media manager. Generate 3 distinct caption variations for ${inputs.platform} about:
      "${inputs.topic}".
      - Vibe / Tone of captions: ${inputs.tone}.
      - Call to Action to append: ${inputs.callToAction || 'None'}.
      - Emoji constraint rule: ${inputs.emojis}.
      
      Make each variation unique:
      - Variation 1: Emphasizes a compelling hook.
      - Variation 2: Shorter & punchy.
      - Variation 3: Storytelling/educational layout.
      
      Include a list of 5-8 highly relevant hashtags at the very end of each variation.
      Provide the output in clean, formatted Markdown, separating each variation clearly.`;
    }
  },
  email: {
    title: "Email Newsletter",
    description: "Compose high-converting newsletters that keep subscribers opening and clicking.",
    fields: [
      { id: 'subject', label: 'Newsletter Goal / Topic', type: 'text', placeholder: 'e.g. Announcing our summer product release', required: true },
      { id: 'points', label: 'Key Points to Cover (one per line)', type: 'textarea', placeholder: 'e.g.\n- Launched collaborative templates\n- Added dark mode settings\n- Special 20% discount code', required: true },
      { id: 'tone', label: 'Editorial Tone', type: 'select', options: ['Friendly & Warm', 'Corporate & Authoritative', 'Intimate Storyteller', 'Urgent/Promo-driven'], required: true },
      { id: 'audience', label: 'Subscriber Profile', type: 'text', placeholder: 'e.g. SaaS product subscribers, design students', required: true },
      { id: 'length', label: 'Length Target', type: 'select', options: ['Short & Crisp (~150 words)', 'Medium (~300 words)', 'Deep-dive (~500 words)'], required: true }
    ],
    promptBuilder: (inputs) => {
      return `You are an expert copywriter. Write a complete, high-converting email newsletter campaign based on these parameters:
      - Subject/Goal: "${inputs.subject}".
      - Critical facts to cover:\n${inputs.points}.
      - Editorial Tone: ${inputs.tone}.
      - Subscriber Profile: ${inputs.audience}.
      - Target Wordcount: ${inputs.length}.
      
      Provide:
      1. 3 optimized Subject Line ideas.
      2. Preview text recommendation.
      3. Complete body copy with placeholder tags (like [First Name], [Company Name]) where personalization is appropriate.
      4. Recommended Call to Action layout.
      
      Render the output in clean, GFM Markdown formatting.`;
    }
  },
  seo: {
    title: "SEO Optimizer",
    description: "Formulate search-optimized page titles, meta tags, and structured heading maps.",
    fields: [
      { id: 'pageTopic', label: 'Page Topic / Product Title', type: 'text', placeholder: 'e.g. Premium ergonomic office chairs store', required: true },
      { id: 'keywords', label: 'Primary Target Keywords', type: 'text', placeholder: 'e.g. ergonomic desk chairs, orthopedic task chair', required: true },
      { id: 'valueProp', label: 'Unique Value Proposition', type: 'text', placeholder: 'e.g. Free shipping, 15-year warranty, custom mesh lumbar support', required: true },
      { id: 'lengthConstraint', label: 'Meta Description Max Length', type: 'select', options: ['Standard Strict (Under 155 chars)', 'Extended SEO (Up to 160 chars)'], required: true }
    ],
    promptBuilder: (inputs) => {
      return `You are an advanced SEO strategist. Build page-level metadata suggestions for a site page with these details:
      - Page Topic/Product: "${inputs.pageTopic}".
      - Primary Target Keywords: ${inputs.keywords}.
      - Unique Value Proposition: ${inputs.valueProp}.
      - Description Constraint: ${inputs.lengthConstraint}.
      
      Generate:
      1. 3 SEO Page Title options (under 60 characters, target keywords included).
      2. 3 Meta Description options optimized for high Click-Through-Rate (CTR) adhering to the strict length constraint of ${inputs.lengthConstraint} (include character counts for each option).
      3. A recommended H1 and H2 layout outline for the webpage copy to maximize semantic richness.
      
      Render everything in readable Markdown.`;
    }
  }
};

/* =========================================================================
   TOAST SYSTEM FUNCTIONS
   ========================================================================= */
function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  
  // Select styling colors based on notification type
  let typeStyleClass = 'bg-slate-900 border-slate-800 text-slate-100 dark:bg-white dark:border-slate-200 dark:text-slate-950';
  let iconHtml = '<i class="fa-solid fa-circle-info text-brand-500"></i>';

  if (type === 'success') {
    typeStyleClass = 'bg-emerald-500/10 border-emerald-500/20 text-emerald-800 dark:text-emerald-300';
    iconHtml = '<i class="fa-solid fa-circle-check text-emerald-500"></i>';
  } else if (type === 'error') {
    typeStyleClass = 'bg-rose-500/10 border-rose-500/20 text-rose-800 dark:text-rose-300';
    iconHtml = '<i class="fa-solid fa-circle-exclamation text-rose-500"></i>';
  } else if (type === 'warning') {
    typeStyleClass = 'bg-amber-500/10 border-amber-500/20 text-amber-800 dark:text-amber-300';
    iconHtml = '<i class="fa-solid fa-triangle-exclamation text-amber-500"></i>';
  }

  toast.className = `flex items-center gap-3 px-4 py-3 rounded-xl border text-xs font-semibold shadow-xl transition-all duration-300 translate-y-2 opacity-0 pointer-events-auto max-w-sm ${typeStyleClass}`;
  toast.innerHTML = `
    <span class="text-base shrink-0">${iconHtml}</span>
    <div class="flex-1">${message}</div>
    <button class="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors ml-1" onclick="this.parentElement.remove()">
      <i class="fa-solid fa-xmark"></i>
    </button>
  `;

  container.appendChild(toast);

  // Force visual reflow to trigger transition animation
  setTimeout(() => {
    toast.classList.remove('translate-y-2', 'opacity-0');
  }, 10);

  // Trigger automatic removal
  setTimeout(() => {
    toast.classList.add('translate-y-2', 'opacity-0');
    setTimeout(() => toast.remove(), 300);
  }, 4000);
}

/* =========================================================================
   THEME CONTROLS (LIGHT/DARK)
   ========================================================================= */
const themeToggleBtn = document.getElementById('theme-toggle');

function initTheme() {
  // LocalStorage or fallback to system dark preference
  const savedTheme = localStorage.getItem('theme');
  if (savedTheme === 'light') {
    appState.theme = 'light';
    document.documentElement.classList.remove('dark');
  } else {
    appState.theme = 'dark';
    document.documentElement.classList.add('dark');
  }
}

themeToggleBtn.addEventListener('click', () => {
  if (appState.theme === 'dark') {
    appState.theme = 'light';
    document.documentElement.classList.remove('dark');
    localStorage.setItem('theme', 'light');
    showToast('Switched to Light Mode', 'info');
  } else {
    appState.theme = 'dark';
    document.documentElement.classList.add('dark');
    localStorage.setItem('theme', 'dark');
    showToast('Switched to Dark Mode', 'info');
  }
});

/* =========================================================================
   API CONFIGURATION & MODAL MANAGEMENT
   ========================================================================= */
const settingsModal = document.getElementById('settings-modal');
const settingsModalWindow = document.getElementById('settings-modal-window');
const keyField = document.getElementById('gemini-key-field');
const apiIndicatorDot = document.getElementById('api-indicator-dot');
const apiIndicatorText = document.getElementById('api-indicator-text');
const apiIndicatorBtn = document.getElementById('api-key-indicator');
const apiNoticeBanner = document.getElementById('api-notice-banner');

function initApiKey() {
  // Fetch cached API key
  const key = localStorage.getItem('gemini_api_key');
  if (key && key.trim() !== '') {
    appState.apiKey = key.trim();
    updateApiKeyUI(true, false);
  } else {
    // Fallback to default API Key provided
    appState.apiKey = DEFAULT_API_KEY;
    updateApiKeyUI(true, true);
  }
}

function updateApiKeyUI(isSet, isDefault = false) {
  if (isSet) {
    if (isDefault) {
      apiIndicatorDot.className = 'w-2.5 h-2.5 rounded-full block bg-emerald-500 shadow-glow-emerald animate-none';
      apiIndicatorText.textContent = 'API Default Active';
      apiIndicatorBtn.className = 'flex items-center space-x-2 px-3 py-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/5 text-emerald-600 dark:text-emerald-400 text-xs font-semibold hover:bg-emerald-500/10 transition-all duration-300';
      apiNoticeBanner.className = 'hidden';
    } else {
      apiIndicatorDot.className = 'w-2.5 h-2.5 rounded-full block bg-emerald-500 shadow-glow-emerald animate-none';
      apiIndicatorText.textContent = 'API Configured';
      apiIndicatorBtn.className = 'flex items-center space-x-2 px-3 py-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/5 text-emerald-600 dark:text-emerald-400 text-xs font-semibold hover:bg-emerald-500/10 transition-all duration-300';
      apiNoticeBanner.className = 'hidden';
    }
  } else {
    apiIndicatorDot.className = 'w-2.5 h-2.5 rounded-full block bg-amber-500 animate-pulse';
    apiIndicatorText.textContent = 'API Missing';
    apiIndicatorBtn.className = 'flex items-center space-x-2 px-3 py-1.5 rounded-full border border-amber-500/25 bg-amber-500/5 text-amber-600 dark:text-amber-400 text-xs font-semibold hover:bg-amber-500/10 transition-all duration-300';
    apiNoticeBanner.className = 'bg-amber-500/10 border-b border-amber-500/20 text-amber-700 dark:text-amber-300 px-4 py-2.5 text-center text-xs font-medium flex items-center justify-center gap-2 transition-all duration-300';
  }
}

function openSettingsModal() {
  // If active API key matches DEFAULT_API_KEY, don't show it explicitly, or pre-populate it
  keyField.value = appState.apiKey === DEFAULT_API_KEY ? "" : appState.apiKey;
  if (appState.apiKey === DEFAULT_API_KEY) {
    keyField.placeholder = "Using Project Default API Key...";
  } else {
    keyField.placeholder = "AIzaSy...";
  }
  settingsModal.classList.remove('pointer-events-none', 'opacity-0');
  settingsModalWindow.classList.remove('scale-95');
  settingsModalWindow.classList.add('scale-100');
}

function closeSettingsModal() {
  settingsModal.classList.add('pointer-events-none', 'opacity-0');
  settingsModalWindow.classList.remove('scale-100');
  settingsModalWindow.classList.add('scale-95');
}

function saveApiKey() {
  const inputVal = keyField.value.trim();
  if (inputVal === '') {
    // If they submit empty, revert to default API key fallback
    localStorage.removeItem('gemini_api_key');
    appState.apiKey = DEFAULT_API_KEY;
    updateApiKeyUI(true, true);
    showToast('Reverted to the project default Gemini API key!', 'info');
  } else {
    appState.apiKey = inputVal;
    localStorage.setItem('gemini_api_key', inputVal);
    updateApiKeyUI(true, false);
    showToast('Gemini API Key successfully updated and stored locally!', 'success');
  }
  closeSettingsModal();
}

function toggleKeyVisibility() {
  const eyeIcon = document.getElementById('toggle-key-eye');
  if (keyField.type === 'password') {
    keyField.type = 'text';
    eyeIcon.className = 'fa-regular fa-eye-slash';
  } else {
    keyField.type = 'password';
    eyeIcon.className = 'fa-regular fa-eye';
  }
}

/* =========================================================================
   DYNAMIC FORM BUILDING & NAVIGATION
   ========================================================================= */
const dynamicFieldsContainer = document.getElementById('dynamic-fields-container');
const engineTitle = document.getElementById('engine-title');
const engineDescription = document.getElementById('engine-description');

function switchTab(tabId) {
  if (appState.isGenerating) {
    showToast('Please wait until active content generation completes.', 'warning');
    return;
  }

  appState.activeTab = tabId;

  // Update Navigation Tab Buttons CSS styles
  const tabButtons = document.querySelectorAll('#navigation-tabs button');
  tabButtons.forEach(btn => {
    const btnTabId = btn.getAttribute('data-tab');
    const iconSpan = btn.querySelector('span');
    const chevron = btn.querySelector('.fa-chevron-right');

    if (btnTabId === tabId) {
      btn.className = "w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all group duration-300 bg-brand-50 dark:bg-brand-950/50 text-brand-600 dark:text-brand-400 border border-brand-100/50 dark:border-brand-900/30";
      iconSpan.className = "w-8 h-8 rounded-lg flex items-center justify-center bg-brand-100 dark:bg-brand-900/50 text-brand-600 dark:text-brand-400 group-hover:scale-105 transition-transform";
      if (chevron) chevron.className = "fa-solid fa-chevron-right text-xs opacity-60";
    } else {
      btn.className = "w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all group duration-300 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900 border border-transparent";
      iconSpan.className = "w-8 h-8 rounded-lg flex items-center justify-center bg-slate-100 dark:bg-slate-900 text-slate-500 dark:text-slate-400 group-hover:scale-105 transition-transform";
      if (chevron) chevron.className = "fa-solid fa-chevron-right text-xs opacity-0 group-hover:opacity-60 transition-opacity";
    }
  });

  // Update Header Text Info
  const engineInfo = CONTENT_ENGINES[tabId];
  engineTitle.textContent = engineInfo.title;
  engineDescription.textContent = engineInfo.description;

  // Rebuild inputs fields
  buildFields(tabId);

  // Hide sidebar drawer on mobile after selecting a tab
  closeMobileSidebar();
  
  // Reset output window
  resetOutputWindow();
}

function buildFields(tabId) {
  const config = CONTENT_ENGINES[tabId];
  dynamicFieldsContainer.innerHTML = '';

  config.fields.forEach(field => {
    const fieldWrapper = document.createElement('div');
    fieldWrapper.className = 'space-y-1';

    const label = document.createElement('label');
    label.setAttribute('for', field.id);
    label.className = 'text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1';
    label.textContent = field.label;
    if (field.required) {
      label.innerHTML += ' <span class="text-rose-500">*</span>';
    }
    fieldWrapper.appendChild(label);

    let inputEl;
    const commonStyleClass = "w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/80 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all";

    if (field.type === 'text') {
      inputEl = document.createElement('input');
      inputEl.type = 'text';
      inputEl.id = field.id;
      inputEl.placeholder = field.placeholder;
      inputEl.className = commonStyleClass;
      if (field.required) inputEl.required = true;
    } else if (field.type === 'textarea') {
      inputEl = document.createElement('textarea');
      inputEl.id = field.id;
      inputEl.placeholder = field.placeholder;
      inputEl.className = `${commonStyleClass} h-24 resize-none`;
      if (field.required) inputEl.required = true;
    } else if (field.type === 'select') {
      inputEl = document.createElement('select');
      inputEl.id = field.id;
      inputEl.className = `${commonStyleClass} cursor-pointer`;
      field.options.forEach(opt => {
        const optEl = document.createElement('option');
        optEl.value = opt;
        optEl.textContent = opt;
        inputEl.appendChild(optEl);
      });
      if (field.required) inputEl.required = true;
    }

    fieldWrapper.appendChild(inputEl);
    dynamicFieldsContainer.appendChild(fieldWrapper);
  });
}

/* =========================================================================
   API CONTENT GENERATION
   ========================================================================= */
const emptyState = document.getElementById('empty-state');
const loadingState = document.getElementById('loading-state');
const outputContent = document.getElementById('output-content');
const resultStatusDot = document.getElementById('result-status-dot');
const resultStatusText = document.getElementById('result-status-text');
const outputUtilities = document.getElementById('output-utilities');

function resetOutputWindow() {
  emptyState.classList.remove('hidden');
  loadingState.classList.add('hidden');
  outputContent.classList.add('hidden');
  outputContent.innerHTML = '';
  
  resultStatusDot.className = 'w-2.5 h-2.5 rounded-full bg-slate-300 dark:bg-slate-700';
  resultStatusText.textContent = 'Drafting Engine Ready';
  outputUtilities.className = 'flex items-center space-x-1.5 opacity-40 pointer-events-none transition-all duration-300';
  
  appState.currentGeneratedMarkdown = '';
  appState.currentInputs = {};
}

async function handleGenerate(event) {
  event.preventDefault();

  if (appState.isGenerating) return;

  // Verify key presence
  if (!appState.apiKey || appState.apiKey.trim() === '') {
    showToast('Please set your Google Gemini API key inside Settings first.', 'error');
    openSettingsModal();
    return;
  }

  // Collect inputs values
  const currentConfig = CONTENT_ENGINES[appState.activeTab];
  const inputs = {};
  
  for (const field of currentConfig.fields) {
    const el = document.getElementById(field.id);
    if (!el) continue;
    const val = el.value.trim();
    if (field.required && val === '') {
      showToast(`The parameter "${field.label}" is required.`, 'error');
      el.focus();
      return;
    }
    inputs[field.id] = val;
  }

  appState.currentInputs = inputs;

  // Build specific Prompt using prompt builder
  const prompt = currentConfig.promptBuilder(inputs);

  // Start loading sequence animation
  appState.isGenerating = true;
  toggleGeneratingBtnState(true);

  emptyState.classList.add('hidden');
  loadingState.classList.remove('hidden');
  outputContent.classList.add('hidden');
  outputUtilities.className = 'flex items-center space-x-1.5 opacity-40 pointer-events-none transition-all duration-300';

  resultStatusDot.className = 'w-2.5 h-2.5 rounded-full bg-indigo-500 animate-pulse';
  resultStatusText.textContent = 'Contacting Gemini Core API...';

  try {
    // Construct API URL
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${appState.apiKey}`;
    
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 2500
        }
      })
    });

    if (!response.ok) {
      const errorPayload = await response.json().catch(() => ({}));
      const errMsg = errorPayload.error?.message || `HTTP error! Status: ${response.status}`;
      throw new Error(errMsg);
    }

    const resData = await response.json();
    
    // Parse candidates contents
    const generatedText = resData.candidates?.[0]?.content?.parts?.[0]?.text;
    
    if (!generatedText) {
      throw new Error("API responded successfully but returned an empty response. Modify your configuration inputs and retry.");
    }

    // Output success state
    appState.currentGeneratedMarkdown = generatedText;

    // Parse with Marked parser
    outputContent.innerHTML = marked.parse(generatedText);
    
    // Visual states transitions
    loadingState.classList.add('hidden');
    outputContent.classList.remove('hidden');
    outputUtilities.classList.remove('opacity-40', 'pointer-events-none');
    
    resultStatusDot.className = 'w-2.5 h-2.5 rounded-full bg-emerald-500';
    resultStatusText.textContent = 'Generation Successful';

    showToast('New Content Draft Generated successfully!', 'success');

    // Append to local history list
    saveToHistory(appState.activeTab, inputs, generatedText);

  } catch (err) {
    console.error('Gemini API Integration Failure: ', err);
    showToast(err.message, 'error');
    
    // Return output window to failure state
    loadingState.classList.add('hidden');
    emptyState.classList.remove('hidden');
    resultStatusDot.className = 'w-2.5 h-2.5 rounded-full bg-rose-500';
    resultStatusText.textContent = 'Request Terminated due to Error';
  } finally {
    appState.isGenerating = false;
    toggleGeneratingBtnState(false);
  }
}

function toggleGeneratingBtnState(isGen) {
  const btn = document.getElementById('generate-button');
  const text = document.getElementById('generate-btn-text');
  const arrow = document.getElementById('generate-btn-arrow');
  
  if (isGen) {
    btn.disabled = true;
    btn.classList.add('opacity-80', 'cursor-not-allowed');
    text.textContent = 'Drafting Creative Content...';
    arrow.className = 'fa-solid fa-spinner text-xs animate-spin';
  } else {
    btn.disabled = false;
    btn.classList.remove('opacity-80', 'cursor-not-allowed');
    text.textContent = 'Generate Content';
    arrow.className = 'fa-solid fa-arrow-right text-xs group-hover:translate-x-1 transition-transform';
  }
}

/* =========================================================================
   UTILITY BUTTONS (COPY & DOWNLOADS)
   ========================================================================= */
function copyToClipboard() {
  if (!appState.currentGeneratedMarkdown) return;

  navigator.clipboard.writeText(appState.currentGeneratedMarkdown).then(() => {
    showToast('Markdown output copied to clipboard!', 'success');
    
    // Visual feedback toggle on copy button icon
    const copyBtn = document.getElementById('copy-btn');
    const icon = copyBtn.querySelector('i');
    icon.className = 'fa-solid fa-check text-emerald-500';
    setTimeout(() => {
      icon.className = 'fa-regular fa-copy';
    }, 1500);
  }).catch(err => {
    console.error('Clipboard copy error: ', err);
    showToast('Unable to copy output automatically.', 'error');
  });
}

function downloadAsFile(format) {
  if (!appState.currentGeneratedMarkdown) return;

  let fileContent = appState.currentGeneratedMarkdown;
  let filename = `AuraWrite_${appState.activeTab}_${Date.now()}`;
  let mimeType = 'text/plain';

  if (format === 'md') {
    filename += '.md';
    mimeType = 'text/markdown';
  } else {
    filename += '.txt';
    // Strip markdown syntax for plain text
    fileContent = fileContent
      .replace(/[#*`_~]/g, '')
      .replace(/\[([^\]]+)\]\([^\)]+\)/g, '$1')
      .replace(/^\s*-\s+/gm, '• ')
      .trim();
  }

  const blob = new Blob([fileContent], { type: mimeType });
  const dlLink = document.createElement('a');
  dlLink.download = filename;
  dlLink.href = URL.createObjectURL(blob);
  dlLink.style.display = 'none';
  document.body.appendChild(dlLink);
  dlLink.click();
  
  setTimeout(() => {
    dlLink.remove();
    URL.revokeObjectURL(dlLink.href);
  }, 100);

      showToast(`Saved download: ${filename}`, 'success');
}

/* =========================================================================
   LOCAL STORAGE HISTORY MANAGEMENT
   ========================================================================= */
function initHistory() {
  try {
    const storedHistory = localStorage.getItem('aurawrite_history');
    if (storedHistory) {
      appState.history = JSON.parse(storedHistory);
    } else {
      appState.history = [];
    }
  } catch (err) {
    console.error('History parse failure: ', err);
    appState.history = [];
  }
  renderHistoryItems();
}

function saveToHistory(tabId, inputs, output) {
  const newItem = {
    id: 'hist_' + Date.now(),
    tabId,
    inputs: { ...inputs },
    output,
    timestamp: new Date().toISOString()
  };

  // Add to front of history queue
  appState.history.unshift(newItem);

  // Enforce maximum buffer limit of 5 entries
  if (appState.history.length > 5) {
    appState.history = appState.history.slice(0, 5);
  }

  localStorage.setItem('aurawrite_history', JSON.stringify(appState.history));
  renderHistoryItems();
}

function renderHistoryItems() {
  const container = document.getElementById('history-items-container');
  const clearBtn = document.getElementById('clear-history-btn');
  
  if (!appState.history || appState.history.length === 0) {
    clearBtn.classList.add('hidden');
    container.innerHTML = `
      <div class="text-center py-6 text-slate-400 dark:text-slate-500 text-xs italic">
        <i class="fa-regular fa-folder-open mb-1 text-lg block"></i> No history saved
      </div>
    `;
    return;
  }

  clearBtn.classList.remove('hidden');
  container.innerHTML = '';

  appState.history.forEach(item => {
    const itemBtn = document.createElement('button');
    itemBtn.className = "w-full text-left p-3 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 hover:border-slate-350 dark:hover:border-slate-700/80 transition-all duration-300 block space-y-1 group relative overflow-hidden";
    
    // Define representative Icons
    let itemIconClass = 'fa-solid fa-feather-pointed';
    if (item.tabId === 'social') itemIconClass = 'fa-brands fa-instagram-square';
    else if (item.tabId === 'email') itemIconClass = 'fa-solid fa-paper-plane';
    else if (item.tabId === 'seo') itemIconClass = 'fa-solid fa-magnifying-glass-chart';

    // Extract primary description summary text from inputs
    const summaryText = item.inputs.topic || item.inputs.subject || item.inputs.pageTopic || 'Untitled Generation';
    const formattedDate = new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    itemBtn.innerHTML = `
      <div class="flex items-center justify-between gap-2">
        <span class="text-[10px] font-bold text-brand-600 dark:text-brand-400 uppercase tracking-wide flex items-center gap-1.5">
          <i class="${itemIconClass}"></i> ${CONTENT_ENGINES[item.tabId].title.split(' ')[0]}
        </span>
        <span class="text-[9px] text-slate-400 dark:text-slate-500 font-mono">${formattedDate}</span>
      </div>
      <p class="text-xs font-semibold text-slate-700 dark:text-slate-300 truncate max-w-[210px]">${summaryText}</p>
    `;

    // Click Action: Restore generating states & data variables
    itemBtn.addEventListener('click', () => loadHistoryItem(item));

    container.appendChild(itemBtn);
  });
}

function loadHistoryItem(item) {
  if (appState.isGenerating) {
    showToast('Generation is active. Complete it first before loading items.', 'warning');
    return;
  }

  // Switch to targeted tab layout
  switchTab(item.tabId);

  // Repopulate form inputs
  setTimeout(() => {
    const config = CONTENT_ENGINES[item.tabId];
    config.fields.forEach(field => {
      const inputEl = document.getElementById(field.id);
      if (inputEl && item.inputs[field.id] !== undefined) {
        inputEl.value = item.inputs[field.id];
      }
    });

    // Set global variables
    appState.currentInputs = { ...item.inputs };
    appState.currentGeneratedMarkdown = item.output;

    // Render target output
    emptyState.classList.add('hidden');
    loadingState.classList.add('hidden');
    outputContent.classList.remove('hidden');
    outputUtilities.classList.remove('opacity-40', 'pointer-events-none');
    
    outputContent.innerHTML = marked.parse(item.output);

    resultStatusDot.className = 'w-2.5 h-2.5 rounded-full bg-emerald-500';
    resultStatusText.textContent = 'Loaded from Local History';

    showToast('Restored draft from offline history records!', 'success');
  }, 50);
}

function clearHistory() {
  if (confirm("Are you sure you want to delete all cached generation records? This action is permanent.")) {
    appState.history = [];
    localStorage.removeItem('aurawrite_history');
    renderHistoryItems();
    showToast('Generation history records cleared.', 'info');
  }
}

/* =========================================================================
   MOBILE MENU SLIDE DRAWER MANAGEMENT
   ========================================================================= */
const mobileToggleBtn = document.getElementById('sidebar-toggle-mobile');
const sidebarNav = document.getElementById('sidebar-nav');
const sidebarOverlay = document.getElementById('sidebar-overlay');

mobileToggleBtn.addEventListener('click', toggleMobileSidebar);
sidebarOverlay.addEventListener('click', closeMobileSidebar);

function toggleMobileSidebar() {
  sidebarNav.classList.toggle('-translate-x-full');
  sidebarOverlay.classList.toggle('hidden');
}

function closeMobileSidebar() {
  sidebarNav.classList.add('-translate-x-full');
  sidebarOverlay.classList.add('hidden');
}

/* =========================================================================
   APPLICATION BOOTSTRAP INITIALIZATION
   ========================================================================= */
function bootstrapApp() {
  initTheme();
  initApiKey();
  initHistory();
  
  // Default to initial view
  switchTab('blog');
}

// Launch application
window.addEventListener('DOMContentLoaded', bootstrapApp);
