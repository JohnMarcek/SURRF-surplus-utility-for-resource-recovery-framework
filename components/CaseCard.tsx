/**
 * Case Card Component
 * Displays case details in a card format
 */

import React from 'react';
import { MapPin, DollarSign, Calendar } from 'lucide-react';

interface CaseCardProps {
  case_: any;
}

export default function CaseCard({ case_ }: CaseCardProps) {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
      <div className="bg-gradient-to-r from-amber-50 to-orange-50 px-6 py-4 border-b border-slate-200">
        <h2 className="font-semibold text-slate-900">Case Details</h2>
        <p className="text-xs text-slate-500 mt-1">{case_.caseId}</p>
      </div>

      <div className="p-6 space-y-4">
        {/* APN */}
        <div className="flex items-start gap-4">
          <MapPin className="w-5 h-5 text-slate-400 mt-1 flex-shrink-0" />
          <div>
            <label className="text-xs font-semibold text-slate-600 block">APN</label>
            <p className="text-lg font-semibold text-slate-900">{case_.apn}</p>
          </div>
        </div>

        {/* County */}
        <div className="flex items-start gap-4">
          <MapPin className="w-5 h-5 text-slate-400 mt-1 flex-shrink-0" />
          <div>
            <label className="text-xs font-semibold text-slate-600 block">County</label>
            <p className="text-lg font-semibold text-slate-900">{case_.county}</p>
          </div>
        </div>

        {/* Overbid */}
        <div className="flex items-start gap-4">
          <DollarSign className="w-5 h-5 text-slate-400 mt-1 flex-shrink-0" />
          <div>
            <label className="text-xs font-semibold text-slate-600 block">Overbid Amount</label>
            <p className="text-lg font-bold text-green-600">${case_.overbidAmount.toLocaleString()}</p>
          </div>
        </div>

        {/* Timestamp */}
        <div className="flex items-start gap-4">
          <Calendar className="w-5 h-5 text-slate-400 mt-1 flex-shrink-0" />
          <div>
            <label className="text-xs font-semibold text-slate-600 block">Created</label>
            <p className="text-sm text-slate-700">{new Date(case_.timestamp).toLocaleString()}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
