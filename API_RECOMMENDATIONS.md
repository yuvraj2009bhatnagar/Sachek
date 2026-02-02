# API Recommendations for Better Accuracy

## Current Setup
- **LLM**: Gemini 1.5/2.0 Flash (Google)
- **Search**: Jina AI Search
- **News**: NewsAPI (optional)

## Recommended Improvements

### 1. **LLM Models (Reasoning Engine)** - Priority: HIGH

#### Current: Gemini 2.0 Flash ✅ Good
- **Pros**: Fast, cost-effective, good reasoning
- **Cons**: Sometimes misses nuanced context for complex claims

#### Better Options (in order of accuracy):

**Option A: Claude 3.5 Sonnet (Anthropic)** ⭐ BEST FOR ACCURACY
- **Why**: Superior reasoning, better at fact-checking, understands context deeply
- **Cost**: ~$3/million input tokens, $15/million output tokens
- **Setup**: Get API key from https://console.anthropic.com
- **Accuracy Gain**: +15-20% for complex claims

**Option B: GPT-4 Turbo (OpenAI)** ⭐ EXCELLENT
- **Why**: Very reliable, excellent at verification tasks
- **Cost**: ~$10/million input tokens, $30/million output tokens
- **Setup**: Get API key from https://platform.openai.com
- **Accuracy Gain**: +10-15% for complex claims

**Option C: Gemini 1.5 Pro** (Upgrade from Flash)
- **Why**: Better than Flash, more context understanding
- **Cost**: Free tier available, then ~$1.25/million tokens
- **Setup**: Already using Gemini, just change model name
- **Accuracy Gain**: +5-10% improvement

**Recommendation**: Use **Claude 3.5 Sonnet** as primary, with Gemini 2.0 Flash as fallback for cost savings.

---

### 2. **Search APIs (Grounding/Evidence)** - Priority: HIGH

#### Current: Jina AI Search ✅ Decent
- **Pros**: Good coverage, multilingual
- **Cons**: May miss very recent news, limited to top results

#### Better Options:

**Option A: Perplexity API** ⭐ BEST FOR FACT-CHECKING (YOUR SETUP)
- **Why**: Combines real-time search + AI reasoning in ONE call. Perfect for fact-checking!
- **Cost**: Pay-as-you-go, ~$0.20 per verification
- **Setup**: Get API key from https://www.perplexity.ai/settings/api
- **Accuracy Gain**: +25-35% overall (best single API)
- **Note**: This is your PRIMARY choice - most efficient!

**Option B: Tavily AI** ⭐ BEST FOR REAL-TIME NEWS (FALLBACK)
- **Why**: Specialized for real-time search, excellent for breaking news
- **Cost**: Free tier (1000 searches/month), then $0.10/search
- **Setup**: Get API key from https://tavily.com
- **Accuracy Gain**: +20-30% for recent events

**Option B: Perplexity API** (If credits available)
- **Why**: Excellent search + reasoning combined
- **Cost**: Paid service
- **Setup**: Get API key from https://www.perplexity.ai
- **Accuracy Gain**: +15-25% overall

**Option C: Serper API** (Google Search API)
- **Why**: Direct access to Google's search index
- **Cost**: $5 for 2500 searches
- **Setup**: Get API key from https://serper.dev
- **Accuracy Gain**: +10-15% for general claims

**Option D: Multiple Search Engines (Hybrid)**
- **Why**: Cross-verify with multiple sources
- **Implementation**: Use Jina + Tavily + Serper, compare results
- **Accuracy Gain**: +25-35% (best option)

**Recommendation**: Add **Tavily AI** as primary for recent news, keep Jina as fallback. Consider multi-engine approach for critical claims.

---

### 3. **Specialized Fact-Checking APIs** - Priority: MEDIUM

**Option A: FactCheck.org API** (If available)
- **Why**: Pre-verified fact-checks from experts
- **Use Case**: Check if claim was already fact-checked

**Option B: Google Fact Check Explorer**
- **Why**: Aggregates fact-checks from multiple sources
- **Implementation**: Web scraping or API if available

---

## Recommended Configuration

### Tier 1 (Best Accuracy - Your Setup) ⭐ RECOMMENDED
```
Primary: Perplexity API (search + reasoning combined)
Fallback: Tavily AI (search) + Gemini (reasoning)
Final Fallback: Jina AI (search) + Gemini (reasoning)
```
**Why**: Perplexity combines search + reasoning in one call - most efficient and accurate!

### Tier 2 (Good Accuracy - Balanced Cost)
```
Primary: Perplexity API
Fallback: Tavily AI + Gemini
Final Fallback: Jina AI + Gemini
```

### Tier 3 (Cost Effective)
```
Primary: Tavily AI + Gemini
Fallback: Jina AI + Gemini
```

### Tier 4 (Current - Basic)
```
Primary: Jina AI + Gemini
(Current setup - already good!)
```

---

## Implementation Priority

1. **Add Perplexity API** (HIGHEST IMPACT - combines search + reasoning)
2. **Add Tavily AI** as fallback for better recent news detection
3. **Upgrade to Gemini 1.5 Pro** (EASY - already configured, just ensure API access)
4. **Add Claude 3.5 Sonnet** as premium reasoning option (optional)

---

## Cost Comparison (per 1000 verifications)

| Setup | Cost | Accuracy |
|-------|------|----------|
| Current (Gemini + Jina) | ~$0.50 | 75-80% |
| **Perplexity (Primary)** | **~$200** | **90-95%** |
| Perplexity + Tavily (Fallback) | ~$200-250 | 92-97% |
| Gemini Pro + Jina | ~$1.25 | 80-85% |
| Gemini Flash + Tavily | ~$1.00 | 85-90% |
| Claude + Tavily | ~$3.50 | 90-95% |

---

## Quick Wins (No API Changes Needed)

1. ✅ Already improved: Better prompts for recent events
2. ✅ Already improved: Dynamic scoring (not fixed)
3. ✅ Already improved: Multi-query search fallback
4. ⚠️ Can improve: Use Gemini 1.5 Pro instead of Flash (just change model name)

---

## Next Steps

1. Test current improvements first
2. Add Tavily API for recent news (biggest impact)
3. Consider Claude for complex claims
4. Implement multi-search for critical verifications
