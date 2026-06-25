const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const History = require('./models/History');

// Load environment configurations
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/aurawrite';
const DEFAULT_API_KEY = process.env.GEMINI_API_KEY || '';

// Middlewares
app.use(cors());
app.use(express.json());

// MongoDB connection
mongoose.connect(MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(() => {
  console.log(`Successfully connected to MongoDB database at: ${MONGO_URI}`);
}).catch(err => {
  console.error('MongoDB database connection failure: ', err);
});

/* =========================================================================
   PROMPT SPECIFICATION BUILDERS
   ========================================================================= */
const PROMPT_BUILDERS = {
  blog: (inputs) => {
    return `You are a professional SEO content marketer. Write a highly structured Blog Outline on the topic: "${inputs.topic}".
    - Tone: ${inputs.tone}.
    - Target Keywords to weave in: ${inputs.keywords || 'None specified'}.
    - Target Audience: ${inputs.audience}.
    - Depth / Complexity constraints: ${inputs.depth}.
    
    Include:
    1. A suggested title (with 3 alternative titles).
    2. Suggested Target Word count.
    3. Section by section structure (Introduction, Main body headers H2/H3, and Conclusion).
    4. Brief bullet description of what to cover in each subsection.
    5. SEO optimization tips for this outline.
    
    Provide the output in beautiful clean GitHub Flavored Markdown (headings, lists, bold text, blockquotes) without any system preambles or chat conversational filler.`;
  },
  social: (inputs) => {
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
    Provide the output in clean, GFM Markdown, separating each variation clearly.`;
  },
  email: (inputs) => {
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
    
    Render the output in clean GFM Markdown formatting.`;
  },
  seo: (inputs) => {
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
};

/* =========================================================================
   EXPRESS SERVER ROUTER API
   ========================================================================= */

// GET History items (limit to 5)
app.get('/api/history', async (req, res) => {
  try {
    const historyItems = await History.find().sort({ timestamp: -1 }).limit(5);
    res.json(historyItems);
  } catch (err) {
    console.error('Fetch history error: ', err);
    res.status(500).json({ error: 'Failed to retrieve generation history from database.' });
  }
});

// DELETE History items
app.delete('/api/history', async (req, res) => {
  try {
    await History.deleteMany({});
    res.json({ success: true, message: 'All generation records cleared successfully.' });
  } catch (err) {
    console.error('Clear history error: ', err);
    res.status(500).json({ error: 'Failed to clear generation history database.' });
  }
});

// POST Generation Request to Gemini API
app.post('/api/generate', async (req, res) => {
  const { tabId, inputs } = req.body;

  // Retrieve user custom key or fall back to default backend key
  const userApiKey = req.headers['x-api-key'];
  const activeKey = (userApiKey && userApiKey.trim() !== '') ? userApiKey.trim() : DEFAULT_API_KEY;

  if (!activeKey) {
    return res.status(400).json({ error: 'Gemini API key is not configured.' });
  }

  if (!tabId || !inputs) {
    return res.status(400).json({ error: 'Missing parameters. Both tabId and inputs are required.' });
  }

  const promptBuilder = PROMPT_BUILDERS[tabId];
  if (!promptBuilder) {
    return res.status(400).json({ error: `Invalid content engine tabId: "${tabId}"` });
  }

  try {
    const prompt = promptBuilder(inputs);
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${activeKey}`;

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
      const errMsg = errorPayload.error?.message || `Gemini Engine responded with status: ${response.status}`;
      return res.status(response.status).json({ error: errMsg });
    }

    const data = await response.json();
    const generatedText = data.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!generatedText) {
      return res.status(500).json({ error: 'Gemini Core API returned an empty content candidate.' });
    }

    // Save generation results in MongoDB
    const historyRecord = new History({
      tabId,
      inputs,
      output: generatedText
    });
    await historyRecord.save();

    res.json({
      success: true,
      output: generatedText,
      historyItem: historyRecord
    });

  } catch (err) {
    console.error('Content generation failure: ', err);
    res.status(500).json({ error: `Network error or API failure: ${err.message}` });
  }
});

// Health check route
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'AuraWrite Backend Service is operational.' });
});

// Boot listening server
app.listen(PORT, () => {
  console.log(`AuraWrite Express Server running at: http://localhost:${PORT}`);
});
