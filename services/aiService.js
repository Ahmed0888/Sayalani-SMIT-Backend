const { GoogleGenerativeAI } = require('@google/generative-ai');

const FALLBACK_RESPONSE = {
    message: 'AI service temporarily unavailable',
    possibleConditions: [],
    riskLevel: 'Unknown',
    suggestedTests: [],
};

const analyzeSymptoms = async ({ symptoms, age, gender }) => {
    try {
        const apiKey = process.env.AI_API_KEY;

        if (!apiKey || apiKey === 'your_gemini_api_key_here') {
            console.warn('⚠️  AI_API_KEY not configured, returning fallback');
            return FALLBACK_RESPONSE;
        }

        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

        const prompt = `You are a medical AI assistant. A ${age}-year-old ${gender} patient reports the following symptoms: "${symptoms}".

Based on these symptoms, provide a clinical analysis in ONLY the following JSON format (no markdown, no code fences, ONLY valid JSON):
{
  "possibleConditions": ["condition1", "condition2", "condition3"],
  "riskLevel": "Low | Medium | High",
  "suggestedTests": ["test1", "test2", "test3"]
}

Important notes:
- Provide 2-5 possible conditions ordered by likelihood
- Risk level should be one of: Low, Medium, or High
- Suggest 2-5 relevant diagnostic tests
- This is for clinical decision support only, not a definitive diagnosis`;

        const result = await model.generateContent(prompt);
        const responseText = result.response.text().trim();

        // Try to extract JSON from the response
        let jsonStr = responseText;
        const jsonMatch = responseText.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
            jsonStr = jsonMatch[0];
        }

        const parsed = JSON.parse(jsonStr);

        return {
            possibleConditions: parsed.possibleConditions || [],
            riskLevel: ['Low', 'Medium', 'High'].includes(parsed.riskLevel) ? parsed.riskLevel : 'Unknown',
            suggestedTests: parsed.suggestedTests || [],
        };
    } catch (error) {
        console.error('❌ AI Service Error:', error.message);
        return FALLBACK_RESPONSE;
    }
};

module.exports = { analyzeSymptoms };
