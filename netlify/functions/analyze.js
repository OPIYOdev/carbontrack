// netlify/functions/analyze.js
// Serverless proxy — keeps ANTHROPIC_API_KEY off the client

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' }
  }

  const apiKey = process.env.ANTHROPIC_API_KEY
  if (!apiKey) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'ANTHROPIC_API_KEY environment variable not set' }),
    }
  }

  let body
  try {
    body = JSON.parse(event.body)
  } catch {
    return { statusCode: 400, body: JSON.stringify({ error: 'Invalid JSON body' }) }
  }

  const { fleetSummary, totalEmissions, hotspots, scenario } = body

  const systemPrompt = `You are a senior transport emissions analyst for EPRA (Energy and Petroleum Regulatory Authority of Kenya).
You apply IPCC Tier 1 methodology and are deeply familiar with Kenya's NDC 3.0 targets, the Energy Act No. 1 of 2019, and the Climate Change Act 2016.

EMISSION FACTORS (IPCC 2006 / Kenya GHG Inventory):
- Petrol: 0.00231 tCO2eq/litre
- Diesel: 0.00268 tCO2eq/litre
- CNG: 0.00202 tCO2eq/litre
- Electric (grid): 0.0003 tCO2eq/kWh equivalent

KENYA NDC 3.0 CONTEXT:
- 2022 transport baseline: 11.8 MtCO2eq (exceeded NDC commitment of 11.5 MtCO2eq)
- BAU trajectory 2030: 21.0 MtCO2eq
- NDC commitment 2030: 16.3 MtCO2eq
- Gap to close: 4.7 MtCO2eq (35% below BAU by 2035)

RULES:
1. Every finding MUST cite its source (IPCC 2006, Kenya GHG Inventory 2022, GIZ fleet study, KNBS, or fleet row ID)
2. Return JSON exactly as specified — no markdown, no preamble
3. Include confidence scores (0.0–1.0) for every recommendation
4. Flag distributional impacts (which operators bear transition costs)
5. List data gaps honestly
6. Never recommend an action without noting human approval is required`

  const userPrompt = `Analyse this institutional fleet and return a JSON object with exactly this structure:

FLEET DATA:
${JSON.stringify(fleetSummary, null, 2)}

Total monthly emissions: ${totalEmissions.toFixed(3)} tCO2eq
Top emitting vehicles: ${JSON.stringify(hotspots)}
${scenario ? `Requested scenario: ${scenario}` : ''}

Return ONLY valid JSON (no markdown) with this exact structure:
{
  "summary": "2-3 sentence executive summary citing specific numbers",
  "ndcAlignment": {
    "annualEstimate": number,
    "ndcBenchmark": "comparison to NDC targets",
    "trajectoryRisk": "low|medium|high"
  },
  "topOpportunities": [
    {
      "rank": 1,
      "action": "specific action",
      "saving_tco2eq_month": number,
      "saving_pct": number,
      "cost_implication": "KES estimate or qualitative",
      "distributionalImpact": "who bears transition cost",
      "confidence": 0.0,
      "source": "citation"
    }
  ],
  "hotspotAnalysis": "paragraph on top emitting vehicles with row IDs",
  "dataGaps": ["gap 1", "gap 2", "gap 3"],
  "policyRecommendation": "one concrete ask addressed to EPRA citing specific regulation",
  "uncertaintyNote": "±% uncertainty range and reason",
  "humanApprovalRequired": "what decisions need human sign-off before action"
}`

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-5',
        max_tokens: 1500,
        system: systemPrompt,
        messages: [{ role: 'user', content: userPrompt }],
      }),
    })

    if (!response.ok) {
      const err = await response.text()
      return { statusCode: response.status, body: JSON.stringify({ error: err }) }
    }

    const data = await response.json()
    const text = data.content?.[0]?.text || ''

    // Safely parse JSON from model response
    let parsed
    try {
      const clean = text.replace(/```json|```/g, '').trim()
      parsed = JSON.parse(clean)
    } catch {
      parsed = { raw: text, parseError: 'Model returned non-JSON — displaying raw response' }
    }

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(parsed),
    }
  } catch (err) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: err.message }),
    }
  }
}
