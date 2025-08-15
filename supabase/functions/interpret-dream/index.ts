import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

interface DreamAnalysisRequest {
  dreamTitle: string;
  dreamDescription: string;
  mood: string;
}

interface DreamAnalysisResponse {
  interpretation: string;
  biblicalInsights: string[];
  spiritualMeaning: string;
  symbols: Array<{
    symbol: string;
    meaning: string;
    bibleVerse?: string;
  }>;
  prayer: string;
  significance: 'low' | 'medium' | 'high';
}

serve(async (req: Request) => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    console.log('🚀 Dream interpretation request received');
    
    if (req.method !== 'POST') {
      return new Response(JSON.stringify({ error: 'Method not allowed' }), {
        status: 405,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    const { dreamTitle, dreamDescription, mood }: DreamAnalysisRequest = await req.json();

    if (!dreamTitle || !dreamDescription) {
      return new Response(JSON.stringify({ 
        error: 'Missing required fields: dreamTitle and dreamDescription are required' 
      }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    console.log('📝 Analyzing dream:', { dreamTitle, mood });

    // DeepSeek API configuration
    const DEEPSEEK_API_URL = 'https://api.deepseek.com/chat/completions';
    const DEEPSEEK_API_KEY = 'sk-a65800223d43491a818e11c4f6d27dbb';

    const prompt = `Analyze this dream from a biblical and spiritual perspective:

Dream Title: ${dreamTitle}
Dream Description: ${dreamDescription}
Mood: ${mood || 'Not specified'}

Please provide a comprehensive spiritual interpretation including:
1. A spiritual interpretation of the dream (2-3 sentences)
2. 3-5 biblical insights related to the dream themes
3. The overall spiritual meaning (1-2 sentences)
4. Analysis of 2-4 key symbols with biblical references
5. A heartfelt prayer based on the dream
6. Significance level (low/medium/high)

Format the response as valid JSON with these exact keys: interpretation, biblicalInsights, spiritualMeaning, symbols, prayer, significance.

The symbols should be an array of objects with keys: symbol, meaning, bibleVerse.
The response should be spiritually uplifting and biblically grounded.`;

    console.log('🔍 Calling DeepSeek API...');

    const apiKey = Deno.env.get('DEEPSEEK_API_KEY') || 'sk-a65800223d43491a818e11c4f6d27dbb';
    
    const response = await fetch(DEEPSEEK_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'deepseek-chat',
        messages: [
          {
            role: 'user',
            content: prompt
          }
        ],
        max_tokens: 2000,
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ DeepSeek API error:', errorText);
      throw new Error(`DeepSeek API request failed: ${response.status}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;

    if (!content) {
      throw new Error('No content received from DeepSeek API');
    }

    console.log('✅ DeepSeek response received');

    // Parse JSON response
    let parsedResponse: DreamAnalysisResponse;
    try {
      parsedResponse = JSON.parse(content);
    } catch (parseError) {
      console.error('❌ JSON parsing error, using fallback');
      // Fallback interpretation
      parsedResponse = {
        interpretation: content.substring(0, 500) + '...',
        biblicalInsights: [
          'Philippians 4:6-7 - "Do not be anxious about anything, but in every situation, by prayer and petition, with thanksgiving, present your requests to God."',
          'Jeremiah 29:11 - "For I know the plans I have for you," declares the Lord, "plans to prosper you and not to harm you, plans to give you hope and a future."',
          'Psalm 16:7 - "I will praise the Lord, who counsels me; even at night my heart instructs me."'
        ],
        spiritualMeaning: 'This dream may contain important spiritual messages that require prayerful reflection.',
        symbols: [
          { symbol: 'Light', meaning: 'Represents God\'s presence and guidance', bibleVerse: 'John 8:12' },
          { symbol: 'Water', meaning: 'Symbolizes spiritual cleansing and renewal', bibleVerse: 'John 4:14' }
        ],
        prayer: 'Lord, help me understand the meaning of this dream and guide me according to Your will. In Jesus\' name, Amen.',
        significance: 'medium'
      };
    }

    // Validate and ensure all required fields are present
    const finalResponse: DreamAnalysisResponse = {
      interpretation: parsedResponse.interpretation || 'Unable to interpret dream at this time.',
      biblicalInsights: parsedResponse.biblicalInsights || ['Seek God\'s wisdom in prayer'],
      spiritualMeaning: parsedResponse.spiritualMeaning || 'The dream may have personal spiritual significance',
      symbols: parsedResponse.symbols || [],
      prayer: parsedResponse.prayer || 'Lord, help me understand the meaning of this dream',
      significance: parsedResponse.significance || 'medium'
    };

    console.log('🎉 Dream interpretation completed successfully');

    return new Response(JSON.stringify(finalResponse), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('❌ Error in dream interpretation:', error);
    
    return new Response(JSON.stringify({ 
      error: error instanceof Error ? error.message : 'Unknown error occurred',
      details: 'Failed to analyze dream. Please try again later.'
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
});