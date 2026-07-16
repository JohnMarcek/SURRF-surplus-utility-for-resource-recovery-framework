/**
 * SURF Agent Dashboard
 * 
 * Main interface for agents to:
 * - View cases for evaluation
 * - See automatic engine assessment
 * - Make manual interventions
 * - Track audit trail
 */

'use client';

import React, { useState, useEffect } from 'react';
import { AlertCircle, CheckCircle, Clock, User, FileText, Send, ChevronDown, ExternalLink } from 'lucide-react';
import Link from 'next/link';
import CaseCard from './CaseCard';
import AgentAlertPanel from './AgentAlertPanel';
import AuditTrailViewer from './AuditTrailViewer';

interface Case {
  caseId: string;
  apn: string;
  county: string;
  overbidAmount: number;
  status: 'PENDING' | 'EVALUATED' | 'AGENT_REVIEW' | 'COMPLETED';
  evaluationResult: any;
  agentNotes: string[];
  timestamp: string;
}

interface Agent {
  id: string;
  name: string;
  tier: 'SENIOR' | 'STANDARD' | 'JUNIOR';
  caseload: number;
}

export default function AgentDashboard() {
  // State
  const [cases, setCases] = useState<Case[]>([]);
  const [selectedCase, setSelectedCase] = useState<Case | null>(null);
  const [agentAction, setAgentAction] = useState<'APPROVED' | 'REJECTED' | 'NEEDS_CLARIFICATION' | 'ESCALATE'>('APPROVED');
  const [agentNotes, setAgentNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [auditLog, setAuditLog] = useState<any[]>([]);
  const [showAuditTrail, setShowAuditTrail] = useState(false);

  // Current agent (hardcoded for demo, replace with auth)
  const currentAgent: Agent = {
    id: 'agent-001',
    name: 'Sarah Chen',
    tier: 'SENIOR',
    caseload: 12,
  };

  // Load cases from server
  useEffect(() => {
    // In production, fetch from /api/cases
    // For now, load from localStorage or demo data
    const demoCase: Case = {
      caseId: 'SURF-252401234',
      apn: '123-456-789',
      county: 'Los Angeles',
      overbidAmount: 125000,
      status: 'EVALUATED',
      evaluationResult: {
        status: 'Eligible',
        qualificationStatus: 'QUALIFIED',
        caseClassification: {
          tier: 'TIER_1',
          advanceEligible: true,
          intakeRequired: true,
        },
        deadlineStatus: 'HIGH',
        daysRemaining: 180,
      },
      agentNotes: [],
      timestamp: new Date().toISOString(),
    };

    setCases([demoCase]);
    if (cases.length === 0) {
      setSelectedCase(demoCase);
    }
  }, []);

  // Handle agent decision
  const handleAgentDecision = async () => {
    if (!selectedCase) return;

    setLoading(true);
    try {
      // Unified single-server — all API routes on same origin, no port needed
      const response = await fetch('/api/agent-intervention', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          caseId: selectedCase.caseId,
          agentId: currentAgent.id,
          action: agentAction,
          notes: agentNotes,
        }),
      });

      const data = await response.json();

      if (data.success) {
        // Update case status
        const updatedCases = cases.map((c) =>
          c.caseId === selectedCase.caseId
            ? { ...c, status: 'AGENT_REVIEW' as const, agentNotes: [...c.agentNotes, agentNotes] }
            : c
        );
        setCases(updatedCases);

        // Show confirmation
        alert(`✅ Decision recorded: ${agentAction}`);

        // Reset form
        setAgentNotes('');
        setAgentAction('APPROVED');
      }
    } catch (error) {
      alert('❌ Error recording decision');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  // Get status badge color
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING':
        return 'bg-yellow-100 text-yellow-800';
      case 'EVALUATED':
        return 'bg-blue-100 text-blue-800';
      case 'AGENT_REVIEW':
        return 'bg-purple-100 text-purple-800';
      case 'COMPLETED':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  // Get tier color
  const getTierColor = (tier: string) => {
    switch (tier) {
      case 'TIER_1':
        return 'text-red-600 font-bold';
      case 'TIER_2':
        return 'text-orange-600 font-semibold';
      case 'TIER_3':
        return 'text-gray-600';
      default:
        return 'text-gray-600';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-slate-900">SURF Agent Dashboard</h1>
              <p className="text-sm text-slate-500 mt-1">Case evaluation & agent intervention</p>
            </div>
            <div className="flex items-center gap-4">
              <Link
                href="/reachout"
                className="flex items-center gap-2 text-sm font-medium text-amber-700 bg-amber-50 hover:bg-amber-100 border border-amber-200 px-4 py-2 rounded-lg transition"
              >
                <ExternalLink className="w-4 h-4" />
                Generate Packet
              </Link>
              <div className="text-right">
                <p className="font-semibold text-slate-900">{currentAgent.name}</p>
                <p className="text-xs text-slate-500">{currentAgent.tier} Agent</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center">
                <User className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Cases List */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
              <div className="bg-gradient-to-r from-amber-50 to-orange-50 px-6 py-4 border-b border-slate-200">
                <h2 className="font-semibold text-slate-900 flex items-center gap-2">
                  <Clock className="w-5 h-5 text-orange-600" />
                  Pending Cases ({cases.length})
                </h2>
              </div>

              <div className="divide-y divide-slate-200 max-h-96 overflow-y-auto">
                {cases.map((case_) => (
                  <button
                    key={case_.caseId}
                    onClick={() => setSelectedCase(case_)}
                    className={`w-full text-left p-4 hover:bg-slate-50 transition ${
                      selectedCase?.caseId === case_.caseId ? 'bg-amber-50 border-l-4 border-l-amber-600' : ''
                    }`}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <p className="font-semibold text-slate-900 text-sm">{case_.caseId}</p>
                      <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(case_.status)}`}>
                        {case_.status}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mb-1">{case_.apn}</p>
                    <p className="text-xs text-slate-500">${case_.overbidAmount.toLocaleString()}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Case Details & Agent Panel */}
          <div className="lg:col-span-2 space-y-6">
            {/* Case Details Card */}
            {selectedCase && (
              <>
                <CaseCard case_={selectedCase} />

                {/* Engine Assessment */}
                <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
                  <div className="bg-gradient-to-r from-blue-50 to-cyan-50 px-6 py-4 border-b border-slate-200">
                    <h3 className="font-semibold text-slate-900 flex items-center gap-2">
                      <CheckCircle className="w-5 h-5 text-blue-600" />
                      Engine Assessment
                    </h3>
                  </div>

                  <div className="p-6 space-y-4">
                    {/* Status */}
                    <div>
                      <label className="text-sm font-semibold text-slate-700 block mb-2">Overall Status</label>
                      <div className="flex items-center gap-3">
                        {selectedCase.evaluationResult.status === 'Eligible' ? (
                          <CheckCircle className="w-6 h-6 text-green-600" />
                        ) : (
                          <AlertCircle className="w-6 h-6 text-red-600" />
                        )}
                        <span className="text-lg font-semibold text-slate-900">{selectedCase.evaluationResult.status}</span>
                      </div>
                    </div>

                    {/* Tier */}
                    <div>
                      <label className="text-sm font-semibold text-slate-700 block mb-2">Classification Tier</label>
                      <p className={`text-lg font-bold ${getTierColor(selectedCase.evaluationResult.caseClassification.tier)}`}>
                        {selectedCase.evaluationResult.caseClassification.tier}
                      </p>
                    </div>

                    {/* Details */}
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-semibold text-slate-600 block mb-1">Overbid Amount</label>
                        <p className="text-lg font-semibold text-slate-900">
                          ${selectedCase.overbidAmount.toLocaleString()}
                        </p>
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-slate-600 block mb-1">Deadline Status</label>
                        <p className="text-lg font-semibold text-slate-900">
                          {selectedCase.evaluationResult.deadlineStatus}
                        </p>
                      </div>
                    </div>

                    {/* Advance Eligible */}
                    {selectedCase.evaluationResult.caseClassification.advanceEligible && (
                      <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                        <p className="text-sm font-semibold text-green-800">✅ Advance Eligible</p>
                        <p className="text-xs text-green-700 mt-1">This case qualifies for advance funding</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Agent Intervention Panel */}
                <AgentAlertPanel
                  caseId={selectedCase.caseId}
                  agentId={currentAgent.id}
                  agentName={currentAgent.name}
                />

                {/* Agent Decision Form */}
                <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
                  <div className="bg-gradient-to-r from-purple-50 to-pink-50 px-6 py-4 border-b border-slate-200">
                    <h3 className="font-semibold text-slate-900 flex items-center gap-2">
                      <User className="w-5 h-5 text-purple-600" />
                      Your Decision
                    </h3>
                  </div>

                  <div className="p-6 space-y-4">
                    {/* Action Type */}
                    <div>
                      <label className="text-sm font-semibold text-slate-700 block mb-2">Action</label>
                      <select
                        value={agentAction}
                        onChange={(e) => setAgentAction(e.target.value as any)}
                        className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      >
                        <option value="APPROVED">✅ Approve</option>
                        <option value="REJECTED">❌ Reject</option>
                        <option value="NEEDS_CLARIFICATION">❓ Needs Clarification</option>
                        <option value="ESCALATE">🚨 Escalate to Manager</option>
                      </select>
                    </div>

                    {/* Notes */}
                    <div>
                      <label className="text-sm font-semibold text-slate-700 block mb-2">Notes</label>
                      <textarea
                        value={agentNotes}
                        onChange={(e) => setAgentNotes(e.target.value)}
                        placeholder="Enter your assessment, concerns, or recommendations..."
                        className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
                        rows={4}
                      />
                    </div>

                    {/* Submit Button */}
                    <button
                      onClick={handleAgentDecision}
                      disabled={loading || !agentNotes.trim()}
                      className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold py-3 rounded-lg hover:from-purple-700 hover:to-pink-700 disabled:opacity-50 disabled:cursor-not-allowed transition flex items-center justify-center gap-2"
                    >
                      <Send className="w-4 h-4" />
                      {loading ? 'Submitting...' : 'Submit Decision'}
                    </button>
                  </div>
                </div>

                {/* Audit Trail Toggle */}
                <button
                  onClick={() => setShowAuditTrail(!showAuditTrail)}
                  className="w-full bg-slate-100 hover:bg-slate-200 text-slate-900 font-semibold py-3 rounded-lg transition flex items-center justify-center gap-2"
                >
                  <FileText className="w-4 h-4" />
                  {showAuditTrail ? 'Hide' : 'Show'} Audit Trail
                  <ChevronDown className={`w-4 h-4 transition ${showAuditTrail ? 'rotate-180' : ''}`} />
                </button>

                {/* Audit Trail */}
                {showAuditTrail && <AuditTrailViewer caseId={selectedCase.caseId} />}
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
