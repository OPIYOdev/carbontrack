// src/components/AIAnalyst.jsx
import React, { useState } from 'react'
import { FLEET, getFleetSummary } from '../data/fleet'

export default function AIAnalyst() {
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)
  const [scenario, setScenario] = useState('')

  const summary = getFleetSummary()

  const fleetSummary = {
    totalVehicles: FLEET.length,
    byType: summary.byType,
    totalMonthlyEmissions: summary.total,
    totalAnnualEstimate: +(summary.total * 12).toFixed(2),
    oldVehicles: FLEET.filter((v) => v.age > 8).length,
    dieselVehicles: FLEET.filter((v) => v.fuel === 'diesel').length,
    avgAge: +(FLEET.reduce((s, v) => s + v.age, 0) / FLEET.length).toFixed(1),
    topRoutes: [...new Set(FLEET.map((v) => v.route))].slice(0, 5),
    fuelBreakdown: {
      petrol: FLEET.filter((v) => v.fuel === 'petrol').length,
      diesel: FLEET.filter((v) => v.fuel === 'diesel').length,
    },
  }

  const hotspots = summary.hotspots.map((v) => ({
    id: v.id, type: v.type, fuel: v.fuel, age: v.age,
    route: v.route, emPerMonth: v.emPerMonth,
  }))

  async function runAnalysis() {
    setLoading(true)
    setError(null)
    setResult(null)

    try {
      const res = await fetch('/.netlify/functions/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fleetSummary, hotspots, totalEmissions: summary.total, scenario }),
      })

      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error || `HTTP ${res.status}`)
      }

      const data = await res.json()
      setResult(data)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  const riskColor = { high: '#A32D2D', medium: '#854F0B', low: '#3B6D11' }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
      <div>
        <h2>AI Transport Analyst</h2>
        <p style={{ fontSize: '13px', color: 'var(--text-2)', marginTop: '4px' }}>
          Claude acts as a senior EPRA transport emissions analyst · every finding is cited · human approval required for all actions
        </p>
      </div>

      <div className="alert alert-warn">
        <strong>Governance note:</strong> AI analysis supports decisions — humans make them. Every recommendation
        requires institutional sign-off before action. Confidence scores indicate data quality, not certainty.
        This tool never triggers actions automatically.
      </div>

      {/* Prompt controls */}
      <div className="card">
        <h3 style={{ marginBottom: '12px', fontSize: '12px', color: 'var(--text-2)', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
          Analysis request
        </h3>
        <div style={{ marginBottom: '12px' }}>
          <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-2)', marginBottom: '5px' }}>
            Optional: focus scenario
          </label>
          <select
            value={scenario}
            onChange={(e) => setScenario(e.target.value)}
            style={{ width: '100%', padding: '8px 10px', border: '0.5px solid var(--border-md)', borderRadius: '6px',
              background: 'var(--surface)', color: 'var(--text-1)', fontSize: '13px' }}
          >
            <option value="">General fleet analysis</option>
            <option value="EV fleet conversion">EV fleet conversion feasibility</option>
            <option value="route consolidation">Route consolidation opportunities</option>
            <option value="modal shift BRT">Modal shift to BRT/rail</option>
            <option value="high-emitter intervention">High-emitter vehicle intervention</option>
          </select>
        </div>

        <div style={{ background: 'var(--surface-2)', borderRadius: '8px', padding: '12px', fontSize: '12px', color: 'var(--text-2)', marginBottom: '14px', lineHeight: 1.7 }}>
          <strong style={{ display: 'block', marginBottom: '4px', color: 'var(--text-1)' }}>Sending to analyst:</strong>
          Fleet: {fleetSummary.totalVehicles} vehicles · Monthly: {summary.total.toFixed(2)} tCO₂eq ·
          Annual: {fleetSummary.totalAnnualEstimate} tCO₂eq ·
          Avg age: {fleetSummary.avgAge}yr ·
          Old vehicles (&gt;8yr): {fleetSummary.oldVehicles} ·
          Diesel: {fleetSummary.fuelBreakdown.diesel} ·
          Top emitter: {hotspots[0]?.id} ({hotspots[0]?.emPerMonth.toFixed(3)} tCO₂eq/mo)
          {scenario && <span> · Scenario focus: <strong style={{ color: 'var(--text-1)' }}>{scenario}</strong></span>}
        </div>

        <button className="btn btn-primary" onClick={runAnalysis} disabled={loading}
          style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {loading && <span className="spinner" />}
          {loading ? 'Analysing fleet…' : 'Run AI Analysis ↗'}
        </button>
      </div>

      {error && (
        <div className="alert alert-danger">
          <strong>Error:</strong> {error}.{' '}
          {error.includes('ANTHROPIC_API_KEY') ?
            'Set ANTHROPIC_API_KEY in Netlify → Site settings → Environment variables.' :
            'Check Netlify function logs for details.'}
        </div>
      )}

      {result && !result.parseError && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {/* Summary */}
          <div className="card">
            <h3 style={{ marginBottom: '8px', fontSize: '12px', color: 'var(--text-2)', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
              Executive summary
            </h3>
            <p style={{ fontSize: '13px', lineHeight: 1.7 }}>{result.summary}</p>
            {result.ndcAlignment && (
              <div style={{ marginTop: '10px', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <span className="tag" style={{
                  background: riskColor[result.ndcAlignment.trajectoryRisk] + '22',
                  color: riskColor[result.ndcAlignment.trajectoryRisk],
                }}>
                  NDC risk: {result.ndcAlignment.trajectoryRisk}
                </span>
                <span className="tag tag-gray">{result.ndcAlignment.ndcBenchmark}</span>
              </div>
            )}
          </div>

          {/* Top opportunities */}
          {result.topOpportunities && (
            <div className="card">
              <h3 style={{ marginBottom: '12px', fontSize: '12px', color: 'var(--text-2)', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
                Top reduction opportunities
              </h3>
              {result.topOpportunities.map((op) => (
                <div key={op.rank} style={{ borderBottom: '0.5px solid var(--border)', paddingBottom: '12px', marginBottom: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '6px' }}>
                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flex: 1 }}>
                      <span style={{ background: 'var(--green-50)', color: 'var(--green-800)', width: '22px', height: '22px',
                        borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '11px', fontWeight: 600, flexShrink: 0 }}>
                        {op.rank}
                      </span>
                      <span style={{ fontSize: '13px', fontWeight: 500 }}>{op.action}</span>
                    </div>
                    <span style={{ fontSize: '11px', background: 'var(--surface-2)', padding: '2px 6px', borderRadius: '4px', flexShrink: 0, marginLeft: '8px' }}>
                      confidence: {op.confidence?.toFixed ? (op.confidence * 100).toFixed(0) : op.confidence}%
                    </span>
                  </div>
                  <div style={{ marginLeft: '30px', fontSize: '12px', color: 'var(--text-2)', lineHeight: 1.7 }}>
                    <div>Saving: <span className="mono" style={{ color: 'var(--green-600)', fontWeight: 500 }}>
                      −{op.saving_tco2eq_month} tCO₂eq/mo (−{op.saving_pct}%)
                    </span></div>
                    <div>Cost: {op.cost_implication}</div>
                    <div style={{ color: '#854F0B' }}>⚠ Distributional: {op.distributionalImpact}</div>
                    <div style={{ fontSize: '10px', color: 'var(--text-3)', marginTop: '2px' }}>Source: {op.source}</div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Hotspot analysis */}
          {result.hotspotAnalysis && (
            <div className="card">
              <h3 style={{ marginBottom: '8px', fontSize: '12px', color: 'var(--text-2)', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
                Hotspot vehicle analysis
              </h3>
              <p style={{ fontSize: '13px', lineHeight: 1.7 }}>{result.hotspotAnalysis}</p>
            </div>
          )}

          {/* Data gaps + uncertainty */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            {result.dataGaps && (
              <div className="card">
                <h3 style={{ marginBottom: '8px', fontSize: '12px', color: 'var(--text-2)', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
                  Data gaps
                </h3>
                <ul style={{ paddingLeft: '16px', fontSize: '12px', color: 'var(--text-2)', lineHeight: 1.8 }}>
                  {result.dataGaps.map((g, i) => <li key={i}>{g}</li>)}
                </ul>
              </div>
            )}
            <div className="card">
              <h3 style={{ marginBottom: '8px', fontSize: '12px', color: 'var(--text-2)', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
                Governance
              </h3>
              {result.uncertaintyNote && (
                <p style={{ fontSize: '12px', color: '#854F0B', marginBottom: '8px' }}>
                  ⚠ {result.uncertaintyNote}
                </p>
              )}
              {result.humanApprovalRequired && (
                <p style={{ fontSize: '12px', color: 'var(--text-2)' }}>
                  <strong>Human approval needed for:</strong> {result.humanApprovalRequired}
                </p>
              )}
            </div>
          </div>

          {/* Policy recommendation */}
          {result.policyRecommendation && (
            <div style={{ background: 'var(--green-50)', border: '0.5px solid var(--green-100)', borderRadius: '10px', padding: '14px' }}>
              <h3 style={{ marginBottom: '8px', fontSize: '12px', color: 'var(--green-800)', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
                Policy recommendation for EPRA
              </h3>
              <p style={{ fontSize: '13px', color: 'var(--green-800)', lineHeight: 1.7 }}>{result.policyRecommendation}</p>
            </div>
          )}
        </div>
      )}

      {result?.parseError && (
        <div className="card">
          <h3 style={{ marginBottom: '8px' }}>Raw response</h3>
          <pre style={{ fontSize: '11px', whiteSpace: 'pre-wrap', color: 'var(--text-2)' }}>{result.raw}</pre>
        </div>
      )}
    </div>
  )
}
