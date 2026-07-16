/**
 * Audit Trail Viewer
 * Shows complete engine evaluation trail
 */

import React from 'react';
import { FileText } from 'lucide-react';

interface AuditTrailViewerProps {
  caseId: string;
}

export default function AuditTrailViewer({ caseId }: AuditTrailViewerProps) {
  // Demo audit trail
  const auditEntries = [
    { timestamp: '2025-03-10T10:15:23Z', stage: 'VALIDATE', level: 'INFO', message: 'Validating inputs' },
    { timestamp: '2025-03-10T10:15:23Z', stage: 'VALIDATE', level: 'INFO', message: 'All inputs valid' },
    { timestamp: '2025-03-10T10:15:24Z', stage: 'OVERBID', level: 'INFO', message: 'Calculating overbid' },
    { timestamp: '2025-03-10T10:15:24Z', stage: 'OVERBID', level: 'INFO', message: 'Overbid calculated: $125,000' },
    { timestamp: '2025-03-10T10:15:24Z', stage: 'DEADLINE', level: 'INFO', message: 'Checking deadline status' },
    { timestamp: '2025-03-10T10:15:24Z', stage: 'DEADLINE', level: 'INFO', message: 'Deadline status: HIGH' },
    { timestamp: '2025-03-10T10:15:24Z', stage: 'COUNTY_RULES', level: 'INFO', message: 'Checking county compliance' },
    { timestamp: '2025-03-10T10:15:24Z', stage: 'COUNTY_RULES', level: 'INFO', message: 'County compliance passed' },
    { timestamp: '2025-03-10T10:15:24Z', stage: 'CLASSIFY', level: 'INFO', message: 'Classifying case' },
    { timestamp: '2025-03-10T10:15:24Z', stage: 'CLASSIFY', level: 'INFO', message: 'Case classified as TIER_1' },
    { timestamp: '2025-03-10T10:15:24Z', stage: 'COMPLETE', level: 'INFO', message: 'Case evaluation completed' },
  ];

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'ERROR':
        return 'text-red-600 bg-red-50';
      case 'WARN':
        return 'text-orange-600 bg-orange-50';
      case 'INFO':
        return 'text-blue-600 bg-blue-50';
      case 'DEBUG':
        return 'text-gray-600 bg-gray-50';
      default:
        return 'text-gray-600 bg-gray-50';
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
      <div className="bg-gradient-to-r from-slate-50 to-slate-100 px-6 py-4 border-b border-slate-200">
        <h3 className="font-semibold text-slate-900 flex items-center gap-2">
          <FileText className="w-5 h-5 text-slate-600" />
          Evaluation Audit Trail
        </h3>
      </div>

      <div className="p-4">
        <div className="space-y-2 max-h-96 overflow-y-auto">
          {auditEntries.map((entry, idx) => (
            <div key={idx} className="flex gap-4 text-xs border-l-2 border-slate-200 pl-4 py-2">
              <div className="flex-shrink-0 font-mono text-slate-400 min-w-max">
                {new Date(entry.timestamp).toLocaleTimeString()}
              </div>
              <div className="flex-shrink-0">
                <span className={`px-2 py-1 rounded text-xs font-semibold ${getLevelColor(entry.level)}`}>
                  {entry.stage}
                </span>
              </div>
              <div className="flex-grow text-slate-600">{entry.message}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
