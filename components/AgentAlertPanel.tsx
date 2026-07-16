/**
 * Agent Alert Panel
 * Shows alerts and needs attention items
 */

import React from 'react';
import { AlertTriangle, CheckCircle, Clock } from 'lucide-react';

interface AgentAlertPanelProps {
  caseId: string;
  agentId: string;
  agentName: string;
}

export default function AgentAlertPanel({ caseId, agentId, agentName }: AgentAlertPanelProps) {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
      <div className="bg-gradient-to-r from-red-50 to-orange-50 px-6 py-4 border-b border-slate-200">
        <h3 className="font-semibold text-slate-900 flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-red-600" />
          Flags & Notes
        </h3>
      </div>

      <div className="p-6 space-y-3">
        {/* Agent Assigned */}
        <div className="flex items-start gap-3">
          <CheckCircle className="w-5 h-5 text-green-600 mt-1 flex-shrink-0" />
          <div>
            <p className="text-sm font-semibold text-slate-900">Assigned to Agent</p>
            <p className="text-xs text-slate-600">{agentName}</p>
          </div>
        </div>

        {/* Deadline Approach */}
        <div className="flex items-start gap-3">
          <Clock className="w-5 h-5 text-orange-600 mt-1 flex-shrink-0" />
          <div>
            <p className="text-sm font-semibold text-slate-900">High Priority</p>
            <p className="text-xs text-slate-600">Case deadline approaching within 90 days</p>
          </div>
        </div>

        {/* Advance Eligible Flag */}
        <div className="bg-green-50 border border-green-200 rounded p-3">
          <p className="text-sm font-semibold text-green-800">💰 Advance Eligible</p>
          <p className="text-xs text-green-700 mt-1">Case qualifies for advance funding - prioritize</p>
        </div>

        {/* Intake Required */}
        <div className="bg-blue-50 border border-blue-200 rounded p-3">
          <p className="text-sm font-semibold text-blue-800">📞 Intake Call Required</p>
          <p className="text-xs text-blue-700 mt-1">Contact claimant to begin intake process</p>
        </div>
      </div>
    </div>
  );
}
