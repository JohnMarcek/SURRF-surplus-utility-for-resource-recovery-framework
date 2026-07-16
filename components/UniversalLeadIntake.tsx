"use client";

/**
 * SURRF Universal Lead Intake
 *
 * Replaces the CA-only import flow with a universal intake that auto-detects
 * any state's surplus list format and normalizes to what the engine expects.
 *
 * Input methods: Upload (CSV/XLSX/PDF/DOCX/TXT/JSON) + Manual + Paste + Drag-Drop
 * Output: UniversalLead[] → toEngineInput() → engine's LeadInput
 *
 * ENGINE FILES: UNTOUCHED. This component only produces data the engine already consumes.
 */

import { useState, useRef, useCallback, useEffect } from "react";
import {
  Upload, ClipboardPaste, PenLine, FileText, CheckCircle2, AlertTriangle,
  ChevronDown, ChevronUp, X, Plus, Globe, MapPin, DollarSign, Calendar,
  User, Building2, Hash, Search, Trash2,
} from "lucide-react";
import { parseUniversalList, toEngineInput } from "@/lib/universal";
import type { UniversalLead, FormatDetectionResult, EngineLeadInput } from "@/lib/universal";
import { US_STATES, getCountiesForState } from "@/lib/universal/stateRegistry";

// ═══════════════════════════════════════════════════════════════════════════════
//  PROPS
// ═══════════════════════════════════════════════════════════════════════════════

interface UniversalLeadIntakeProps {
  /** Called when leads are parsed and ready for the carousel / pipeline */
  onLeadsParsed: (leads: UniversalLead[], engineInputs: EngineLeadInput[]) => void;
  /** Called when detection completes (for status display) */
  onDetection?: (result: FormatDetectionResult) => void;
}

type IntakeMode = 'upload' | 'paste' | 'manual';

// ═══════════════════════════════════════════════════════════════════════════════
//  COMPONENT
// ═══════════════════════════════════════════════════════════════════════════════

export default function UniversalLeadIntake({ onLeadsParsed, onDetection }: UniversalLeadIntakeProps) {
  // ── State ──
  const [mode, setMode] = useState<IntakeMode>('upload');
  const [isDragOver, setIsDragOver] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [pasteText, setPasteText] = useState('');
  const [detection, setDetection] = useState<FormatDetectionResult | null>(null);
  const [parsedLeads, setParsedLeads] = useState<UniversalLead[]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  const [showPreview, setShowPreview] = useState(false);
  const [overrideState, setOverrideState] = useState('');
  const [overrideCounty, setOverrideCounty] = useState('');
  const [fileName, setFileName] = useState('');

  // Manual entry state
  const [manualName, setManualName] = useState('');
  const [manualCounty, setManualCounty] = useState('');
  const [manualState, setManualState] = useState('');
  const [manualApn, setManualApn] = useState('');
  const [manualSurplus, setManualSurplus] = useState('');
  const [manualDate, setManualDate] = useState('');
  const [manualAddress, setManualAddress] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);
  const dropZoneRef = useRef<HTMLDivElement>(null);

  // Counties for selected state
  const countyOptions = overrideState ? getCountiesForState(overrideState) : [];
  const manualCountyOptions = manualState ? getCountiesForState(manualState) : [];

  // ── Mammoth loader (for DOCX) ──
  const mammothRef = useRef<any>(null);
  async function loadMammoth(): Promise<any> {
    if (mammothRef.current) return mammothRef.current;
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.6.0/mammoth.browser.min.js';
      script.onload = () => { mammothRef.current = (window as any).mammoth; resolve(mammothRef.current); };
      script.onerror = () => reject(new Error('Failed to load mammoth.js'));
      document.head.appendChild(script);
    });
  }

  // ── PDF.js loader ──
  const pdfjsRef = useRef<any>(null);
  async function loadPdfJs(): Promise<any> {
    if (pdfjsRef.current) return pdfjsRef.current;
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
      script.onload = () => {
        const pdfjs = (window as any).pdfjsLib;
        pdfjs.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
        pdfjsRef.current = pdfjs;
        resolve(pdfjs);
      };
      script.onerror = () => reject(new Error('Failed to load PDF.js'));
      document.head.appendChild(script);
    });
  }

  // ── Text extraction from files ──
  async function extractText(file: File): Promise<string> {
    const ext = file.name.split('.').pop()?.toLowerCase() ?? '';

    if (ext === 'pdf') {
      const pdfjs = await loadPdfJs();
      const arrayBuffer = await file.arrayBuffer();
      const doc = await pdfjs.getDocument({ data: arrayBuffer }).promise;
      const pages: string[] = [];
      for (let i = 1; i <= doc.numPages; i++) {
        const page = await doc.getPage(i);
        const content = await page.getTextContent();
        pages.push(content.items.map((item: any) => item.str).join(' '));
      }
      return pages.join('\n');
    }

    if (ext === 'docx') {
      const mammoth = await loadMammoth();
      const arrayBuffer = await file.arrayBuffer();
      const result = await mammoth.extractRawText({ arrayBuffer });
      return result.value;
    }

    if (ext === 'xlsx' || ext === 'xls') {
      // SheetJS may be available at runtime via CDN or node_modules
      try {
        const XLSX = (window as any).XLSX ?? (await import(/* webpackIgnore: true */ 'https://cdn.sheetjs.com/xlsx-0.20.1/package/xlsx.mjs' as any));
        const data = await file.arrayBuffer();
        const wb = XLSX.read(data, { type: 'array' });
        const ws = wb.Sheets[wb.SheetNames[0]];
        return XLSX.utils.sheet_to_csv(ws);
      } catch {
        throw new Error('XLSX support: save as CSV and re-upload, or install the xlsx package.');
      }
    }

    // CSV, JSON, TXT — plain text
    return await file.text();
  }

  // ── Core parse function ──
  async function processText(text: string, source: string) {
    setIsProcessing(true);
    setErrors([]);

    try {
      const result = parseUniversalList(
        text,
        overrideCounty || undefined,
        overrideState || undefined,
      );

      setDetection(result.detection);
      setParsedLeads(result.leads);
      setErrors(result.errors.concat(result.detection.warnings));
      onDetection?.(result.detection);

      if (result.leads.length > 0) {
        setShowPreview(true);
      } else {
        setErrors(prev => [...prev, `No leads detected from ${source}. Try adding column headers or selecting a different format.`]);
      }
    } catch (e: any) {
      setErrors([`Parse error: ${e.message}`]);
    } finally {
      setIsProcessing(false);
    }
  }

  // ── File handler ──
  async function handleFile(file: File) {
    setFileName(file.name);
    try {
      const text = await extractText(file);
      if (!text.trim()) {
        setErrors([`${file.name} — no readable text found. For PDFs, make sure the file is not scanned/image-only. For Excel, save as CSV first.`]);
        return;
      }
      await processText(text, file.name);
    } catch (e: any) {
      setErrors([`Failed to read ${file.name}: ${e.message}`]);
    }
  }

  // ── Drag & Drop ──
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) handleFile(files[0]);
  }, [overrideCounty, overrideState]);

  // ── Paste handler ──
  function handlePasteSubmit() {
    if (!pasteText.trim()) return;
    processText(pasteText, 'pasted text');
  }

  // ── Manual entry handler ──
  function handleManualAdd() {
    if (!manualName.trim()) return;

    const lead: UniversalLead = {
      ownerName: manualName, ownerAddress: manualAddress, ownerCity: '', ownerState: manualState, ownerZip: '',
      apn: manualApn, propertyAddress: '', legalDescription: '',
      surplus: parseFloat(manualSurplus.replace(/[$,]/g, '')) || 0,
      purchasePrice: 0,
      saleDate: manualDate, claimDeadline: '',
      county: manualCounty, state: manualState,
      caseNumber: '', tdaNumber: '', certNumber: '', item: '', court: '',
      _sourceFormat: 'manual_entry', _rawRow: '', _parseConfidence: 'HIGH', _leadIndex: parsedLeads.length,
    };

    const updated = [...parsedLeads, lead];
    setParsedLeads(updated);
    setShowPreview(true);

    // Reset manual fields
    setManualName(''); setManualApn(''); setManualSurplus(''); setManualDate(''); setManualAddress('');
  }

  // ── Confirm and send to pipeline ──
  function confirmLeads() {
    const engineInputs = parsedLeads.map(toEngineInput);
    onLeadsParsed(parsedLeads, engineInputs);
    setShowPreview(false);
  }

  // ── Remove a lead from preview ──
  function removeLead(idx: number) {
    setParsedLeads(prev => prev.filter((_, i) => i !== idx));
  }

  // ═══════════════════════════════════════════════════════════════════════════════
  //  RENDER
  // ═══════════════════════════════════════════════════════════════════════════════

  const confidenceColor = (c: string) =>
    c === 'HIGH' ? 'text-emerald-400' : c === 'MEDIUM' ? 'text-amber-400' : 'text-red-400';

  const confidenceBg = (c: string) =>
    c === 'HIGH' ? 'bg-emerald-400/10 border-emerald-400/30'
    : c === 'MEDIUM' ? 'bg-amber-400/10 border-amber-400/30'
    : 'bg-red-400/10 border-red-400/30';

  return (
    <div className="w-full">
      {/* ── Mode tabs ── */}
      <div className="flex gap-1 mb-4">
        {([
          { key: 'upload' as IntakeMode, icon: Upload, label: 'Upload / Drop' },
          { key: 'paste'  as IntakeMode, icon: ClipboardPaste, label: 'Paste' },
          { key: 'manual' as IntakeMode, icon: PenLine, label: 'Manual Entry' },
        ]).map(({ key, icon: Icon, label }) => (
          <button
            key={key}
            onClick={() => setMode(key)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-[11px] tracking-wider uppercase font-medium transition-all duration-200 ${
              mode === key
                ? 'bg-gold-400/15 text-gold-300 border border-gold-400/40'
                : 'text-gold-400/40 border border-transparent hover:text-gold-400/60 hover:border-executive-border/30'
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            {label}
          </button>
        ))}
      </div>

      {/* ── Override jurisdiction (optional) ── */}
      <div className="flex gap-2 mb-4">
        <div className="flex-1">
          <label className="flex items-center gap-1.5 text-[10px] tracking-[0.15em] uppercase text-gold-400/40 mb-1.5 font-medium">
            <Globe className="w-3 h-3" />
            State Override (optional)
          </label>
          <select
            value={overrideState}
            onChange={(e) => { setOverrideState(e.target.value); setOverrideCounty(''); }}
            className="w-full bg-executive-dark/80 border border-executive-border/50 rounded-lg px-3 py-2 text-xs text-cream/80 hover:border-gold-400/30 transition-all"
          >
            <option value="">Auto-detect</option>
            {US_STATES.map(s => (
              <option key={s.code} value={s.code}>{s.name} ({s.code})</option>
            ))}
          </select>
        </div>
        <div className="flex-1">
          <label className="flex items-center gap-1.5 text-[10px] tracking-[0.15em] uppercase text-gold-400/40 mb-1.5 font-medium">
            <MapPin className="w-3 h-3" />
            County Override (optional)
          </label>
          <select
            value={overrideCounty}
            onChange={(e) => setOverrideCounty(e.target.value)}
            className="w-full bg-executive-dark/80 border border-executive-border/50 rounded-lg px-3 py-2 text-xs text-cream/80 hover:border-gold-400/30 transition-all"
            disabled={!overrideState}
          >
            <option value="">Auto-detect</option>
            {countyOptions.map(c => (
              <option key={c} value={c}>{c} County</option>
            ))}
          </select>
        </div>
      </div>

      {/* ── Upload / Drop zone ── */}
      {mode === 'upload' && (
        <div
          ref={dropZoneRef}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`relative cursor-pointer rounded-xl border-2 border-dashed p-8 text-center transition-all duration-300 ${
            isDragOver
              ? 'border-gold-400/60 bg-gold-400/5 shadow-lg shadow-gold-400/10'
              : 'border-executive-border/40 hover:border-gold-400/30 bg-executive-dark/40'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,.tsv,.txt,.json,.xlsx,.xls,.pdf,.docx"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleFile(f);
              e.target.value = '';
            }}
          />
          <Upload className={`w-8 h-8 mx-auto mb-3 transition-colors ${isDragOver ? 'text-gold-400' : 'text-gold-400/30'}`} />
          <p className="text-sm text-cream/60 mb-1">
            {isDragOver ? 'Drop it here' : 'Drop a surplus list or click to browse'}
          </p>
          <p className="text-[10px] text-gold-400/30 tracking-wider">
            CSV · XLSX · PDF · DOCX · TXT · JSON — any state, any format
          </p>
          {fileName && (
            <p className="mt-2 text-[11px] text-gold-400/50">
              Last file: {fileName}
            </p>
          )}
        </div>
      )}

      {/* ── Paste zone ── */}
      {mode === 'paste' && (
        <div>
          <textarea
            value={pasteText}
            onChange={(e) => setPasteText(e.target.value)}
            placeholder={'Paste surplus list text here...\n\nExamples:\n• CSV rows with headers\n• Raw PDF text from any county\n• JSON array\n• "County vs Owner" case text from TX'}
            rows={10}
            className="w-full bg-executive-dark/80 border border-executive-border/50 rounded-xl px-4 py-3 text-xs text-cream/80 font-mono leading-relaxed hover:border-gold-400/30 focus:border-gold-400/40 transition-all resize-none placeholder:text-executive-highlight/60"
          />
          <button
            onClick={handlePasteSubmit}
            disabled={!pasteText.trim() || isProcessing}
            className={`mt-2 w-full rounded-lg px-4 py-3 text-xs font-semibold tracking-wider uppercase transition-all ${
              pasteText.trim() && !isProcessing
                ? 'bg-gold-400/15 text-gold-300 border border-gold-400/40 hover:bg-gold-400/25'
                : 'bg-executive-highlight/30 text-cream/20 cursor-not-allowed'
            }`}
          >
            <Search className="w-3.5 h-3.5 inline mr-2" />
            {isProcessing ? 'Detecting format...' : 'Parse & Detect Format'}
          </button>
        </div>
      )}

      {/* ── Manual entry ── */}
      {mode === 'manual' && (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <div className="col-span-2">
              <label className="flex items-center gap-1 text-[10px] tracking-[0.12em] uppercase text-gold-400/40 mb-1 font-medium">
                <User className="w-3 h-3" /> Owner Name *
              </label>
              <input
                value={manualName}
                onChange={(e) => setManualName(e.target.value)}
                placeholder="William Jackson"
                className="w-full bg-executive-dark/80 border border-executive-border/50 rounded-lg px-3 py-2 text-xs text-cream/80 hover:border-gold-400/30 transition-all placeholder:text-executive-highlight/50"
              />
            </div>
            <div>
              <label className="flex items-center gap-1 text-[10px] tracking-[0.12em] uppercase text-gold-400/40 mb-1 font-medium">
                <Globe className="w-3 h-3" /> State *
              </label>
              <select
                value={manualState}
                onChange={(e) => { setManualState(e.target.value); setManualCounty(''); }}
                className="w-full bg-executive-dark/80 border border-executive-border/50 rounded-lg px-3 py-2 text-xs text-cream/80"
              >
                <option value="">Select State...</option>
                {US_STATES.map(s => <option key={s.code} value={s.code}>{s.name}</option>)}
              </select>
            </div>
            <div>
              <label className="flex items-center gap-1 text-[10px] tracking-[0.12em] uppercase text-gold-400/40 mb-1 font-medium">
                <MapPin className="w-3 h-3" /> County *
              </label>
              <select
                value={manualCounty}
                onChange={(e) => setManualCounty(e.target.value)}
                className="w-full bg-executive-dark/80 border border-executive-border/50 rounded-lg px-3 py-2 text-xs text-cream/80"
                disabled={!manualState}
              >
                <option value="">Select County...</option>
                {manualCountyOptions.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="flex items-center gap-1 text-[10px] tracking-[0.12em] uppercase text-gold-400/40 mb-1 font-medium">
                <DollarSign className="w-3 h-3" /> Surplus Amount
              </label>
              <input
                value={manualSurplus}
                onChange={(e) => setManualSurplus(e.target.value)}
                placeholder="43,165.98"
                className="w-full bg-executive-dark/80 border border-executive-border/50 rounded-lg px-3 py-2 text-xs text-cream/80 hover:border-gold-400/30 transition-all placeholder:text-executive-highlight/50"
              />
            </div>
            <div>
              <label className="flex items-center gap-1 text-[10px] tracking-[0.12em] uppercase text-gold-400/40 mb-1 font-medium">
                <Hash className="w-3 h-3" /> APN / Property ID
              </label>
              <input
                value={manualApn}
                onChange={(e) => setManualApn(e.target.value)}
                placeholder="41614200006"
                className="w-full bg-executive-dark/80 border border-executive-border/50 rounded-lg px-3 py-2 text-xs text-cream/80 hover:border-gold-400/30 transition-all placeholder:text-executive-highlight/50"
              />
            </div>
            <div>
              <label className="flex items-center gap-1 text-[10px] tracking-[0.12em] uppercase text-gold-400/40 mb-1 font-medium">
                <Calendar className="w-3 h-3" /> Sale Date
              </label>
              <input
                value={manualDate}
                onChange={(e) => setManualDate(e.target.value)}
                placeholder="09/23/2024"
                className="w-full bg-executive-dark/80 border border-executive-border/50 rounded-lg px-3 py-2 text-xs text-cream/80 hover:border-gold-400/30 transition-all placeholder:text-executive-highlight/50"
              />
            </div>
            <div>
              <label className="flex items-center gap-1 text-[10px] tracking-[0.12em] uppercase text-gold-400/40 mb-1 font-medium">
                <Building2 className="w-3 h-3" /> Known Address
              </label>
              <input
                value={manualAddress}
                onChange={(e) => setManualAddress(e.target.value)}
                placeholder="285 Exeter St, Brooklyn, NY 11235"
                className="w-full bg-executive-dark/80 border border-executive-border/50 rounded-lg px-3 py-2 text-xs text-cream/80 hover:border-gold-400/30 transition-all placeholder:text-executive-highlight/50"
              />
            </div>
          </div>
          <button
            onClick={handleManualAdd}
            disabled={!manualName.trim()}
            className={`w-full rounded-lg px-4 py-3 text-xs font-semibold tracking-wider uppercase transition-all ${
              manualName.trim()
                ? 'bg-gold-400/15 text-gold-300 border border-gold-400/40 hover:bg-gold-400/25'
                : 'bg-executive-highlight/30 text-cream/20 cursor-not-allowed'
            }`}
          >
            <Plus className="w-3.5 h-3.5 inline mr-2" />
            Add Lead to Queue
          </button>
        </div>
      )}

      {/* ── Processing indicator ── */}
      {isProcessing && (
        <div className="mt-4 flex items-center gap-3 px-4 py-3 rounded-lg bg-gold-400/5 border border-gold-400/20">
          <svg className="w-4 h-4 animate-spin text-gold-400" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          <span className="text-xs text-gold-300">Auto-detecting format and parsing leads...</span>
        </div>
      )}

      {/* ── Detection result ── */}
      {detection && !isProcessing && (
        <div className={`mt-4 rounded-lg border px-4 py-3 ${confidenceBg(detection.confidence)}`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {detection.confidence === 'HIGH' ? <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                : <AlertTriangle className="w-4 h-4 text-amber-400" />}
              <span className="text-xs text-cream/80 font-medium">
                Format: <span className="text-gold-300">{detection.format.replace(/_/g, ' ').toUpperCase()}</span>
              </span>
            </div>
            <span className={`text-[10px] tracking-wider uppercase font-medium ${confidenceColor(detection.confidence)}`}>
              {detection.confidence} confidence
            </span>
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {detection.county && (
              <span className="px-2 py-0.5 rounded text-[10px] bg-executive-dark/60 text-cream/60 border border-executive-border/30">
                {detection.county} County
              </span>
            )}
            {detection.state && (
              <span className="px-2 py-0.5 rounded text-[10px] bg-executive-dark/60 text-cream/60 border border-executive-border/30">
                {detection.state}
              </span>
            )}
            {detection.sampleFields.map(f => (
              <span key={f} className="px-2 py-0.5 rounded text-[10px] bg-gold-400/5 text-gold-400/60 border border-gold-400/20">
                {f}
              </span>
            ))}
            <span className="px-2 py-0.5 rounded text-[10px] bg-executive-dark/60 text-cream/60 border border-executive-border/30">
              {parsedLeads.length} leads
            </span>
          </div>
        </div>
      )}

      {/* ── Errors ── */}
      {errors.length > 0 && (
        <div className="mt-3 space-y-1">
          {errors.map((err, i) => (
            <div key={i} className="flex items-start gap-2 px-3 py-2 rounded-lg bg-red-400/5 border border-red-400/20">
              <AlertTriangle className="w-3.5 h-3.5 text-red-400 mt-0.5 shrink-0" />
              <span className="text-[11px] text-red-300/80">{err}</span>
            </div>
          ))}
        </div>
      )}

      {/* ── Preview table ── */}
      {showPreview && parsedLeads.length > 0 && (
        <div className="mt-4">
          <div className="flex items-center justify-between mb-2">
            <button
              onClick={() => setShowPreview(!showPreview)}
              className="flex items-center gap-1.5 text-[11px] text-gold-400/60 hover:text-gold-400 transition-colors"
            >
              {showPreview ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              Preview ({parsedLeads.length} leads)
            </button>
            <button
              onClick={confirmLeads}
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold tracking-wider uppercase bg-gradient-to-r from-gold-500 via-gold-400 to-gold-500 text-executive-black hover:shadow-lg hover:shadow-gold-400/20 transition-all"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              Load {parsedLeads.length} Leads into Pipeline
            </button>
          </div>

          <div className="max-h-[300px] overflow-y-auto rounded-lg border border-executive-border/30 bg-executive-dark/60">
            <table className="w-full text-[11px]">
              <thead className="sticky top-0 bg-executive-dark/95 border-b border-executive-border/30">
                <tr>
                  <th className="px-3 py-2 text-left text-gold-400/50 font-medium tracking-wider uppercase">#</th>
                  <th className="px-3 py-2 text-left text-gold-400/50 font-medium tracking-wider uppercase">Owner</th>
                  <th className="px-3 py-2 text-left text-gold-400/50 font-medium tracking-wider uppercase">Surplus</th>
                  <th className="px-3 py-2 text-left text-gold-400/50 font-medium tracking-wider uppercase">County / State</th>
                  <th className="px-3 py-2 text-left text-gold-400/50 font-medium tracking-wider uppercase">APN</th>
                  <th className="px-3 py-2 text-left text-gold-400/50 font-medium tracking-wider uppercase">Confidence</th>
                  <th className="px-3 py-2 w-8"></th>
                </tr>
              </thead>
              <tbody>
                {parsedLeads.slice(0, 50).map((lead, i) => (
                  <tr key={i} className="border-b border-executive-border/10 hover:bg-gold-400/5 transition-colors">
                    <td className="px-3 py-2 text-cream/40">{i + 1}</td>
                    <td className="px-3 py-2 text-cream/80 font-medium max-w-[200px] truncate">
                      {lead.ownerName || <span className="text-cream/30 italic">no name</span>}
                    </td>
                    <td className="px-3 py-2 text-emerald-400 font-mono">
                      {lead.surplus > 0 ? `$${lead.surplus.toLocaleString('en-US', { minimumFractionDigits: 2 })}` : '—'}
                    </td>
                    <td className="px-3 py-2 text-cream/60">
                      {[lead.county, lead.state].filter(Boolean).join(', ') || '—'}
                    </td>
                    <td className="px-3 py-2 text-cream/50 font-mono">{lead.apn || '—'}</td>
                    <td className="px-3 py-2">
                      <span className={`text-[10px] tracking-wider uppercase font-medium ${confidenceColor(lead._parseConfidence)}`}>
                        {lead._parseConfidence}
                      </span>
                    </td>
                    <td className="px-3 py-2">
                      <button onClick={() => removeLead(i)} className="text-red-400/40 hover:text-red-400 transition-colors">
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {parsedLeads.length > 50 && (
              <div className="px-3 py-2 text-[10px] text-gold-400/40 text-center border-t border-executive-border/20">
                Showing 50 of {parsedLeads.length} leads. All will be loaded into pipeline.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
