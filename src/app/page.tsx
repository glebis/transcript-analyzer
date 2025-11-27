'use client';

import { useState, useCallback, useEffect } from 'react';
import { Extraction, GlossaryTerm } from '@/types';
import { TranscriptUploader } from '@/components/transcript/TranscriptUploader';
import { ExtractionList } from '@/components/transcript/ExtractionList';
import { GlossaryPanel } from '@/components/transcript/GlossaryPanel';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  buildCombinedMarkdown,
  buildExtractionsMarkdown,
  buildGlossaryMarkdown
} from '@/lib/markdown';

export default function Home() {
  const [extractions, setExtractions] = useState<Extraction[]>([]);
  const [glossary, setGlossary] = useState<GlossaryTerm[]>([]);
  const [suggestedTerms, setSuggestedTerms] = useState<GlossaryTerm[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [stats, setStats] = useState<Record<string, number> | null>(null);

  // Load glossary on mount
  useEffect(() => {
    fetch('/api/glossary')
      .then((res) => res.json())
      .then((data) => setGlossary(data.terms || []))
      .catch(console.error);
  }, []);

  const handleProcess = useCallback(async (
    transcript: string,
    options?: { maxTerms?: number }
  ) => {
    setIsProcessing(true);
    setProgress(10);

    try {
      const response = await fetch('/api/extract', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transcript, glossary, maxTerms: options?.maxTerms }),
      });

      setProgress(90);
      const data = await response.json();

      if (data.error) {
        throw new Error(data.error);
      }

      setExtractions(data.extractions || []);
      setSuggestedTerms(data.suggestedTerms || []);
      setStats(data.stats?.byType || null);
      setProgress(100);
    } catch (error) {
      console.error('Processing failed:', error);
      alert('Processing failed: ' + String(error));
    } finally {
      setIsProcessing(false);
      setTimeout(() => setProgress(0), 1000);
    }
  }, [glossary]);

  const handleApproveTerm = useCallback(async (term: GlossaryTerm) => {
    try {
      const response = await fetch('/api/glossary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(term),
      });

      const data = await response.json();
      if (data.term) {
        setGlossary((prev) => [...prev, data.term]);
        setSuggestedTerms((prev) => prev.filter((t) => t.id !== term.id));
      }
    } catch (error) {
      console.error('Failed to approve term:', error);
    }
  }, []);

  const handleRejectTerm = useCallback((termId: string) => {
    setSuggestedTerms((prev) => prev.filter((t) => t.id !== termId));
  }, []);

  const handleAddTerm = useCallback(async (term: Omit<GlossaryTerm, 'id'>) => {
    try {
      const response = await fetch('/api/glossary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(term),
      });

      const data = await response.json();
      if (data.term) {
        setGlossary((prev) => [...prev, data.term]);
      }
    } catch (error) {
      console.error('Failed to add term:', error);
    }
  }, []);

  const handleDeleteTerm = useCallback(async (termId: string) => {
    try {
      await fetch(`/api/glossary?id=${termId}`, { method: 'DELETE' });
      setGlossary((prev) => prev.filter((t) => t.id !== termId));
    } catch (error) {
      console.error('Failed to delete term:', error);
    }
  }, []);

  const handleTermClick = useCallback((term: string) => {
    console.log('Term clicked:', term);
  }, []);

  const downloadMarkdown = useCallback((content: string, filename: string) => {
    const blob = new Blob([content], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }, []);

  const handleExport = useCallback((mode: 'extractions' | 'glossary' | 'both') => {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');

    if (mode === 'extractions') {
      const content = buildExtractionsMarkdown(extractions);
      downloadMarkdown(content, `extractions-${timestamp}.md`);
      return;
    }

    if (mode === 'glossary') {
      const content = buildGlossaryMarkdown(glossary, suggestedTerms);
      downloadMarkdown(content, `glossary-${timestamp}.md`);
      return;
    }

    const content = buildCombinedMarkdown(extractions, glossary, suggestedTerms);
    downloadMarkdown(content, `transcript-analysis-${timestamp}.md`);
  }, [downloadMarkdown, extractions, glossary, suggestedTerms]);

  return (
    <main className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Transcript Analyzer</h1>
              <p className="text-sm text-muted-foreground">
                Extract decisions, actions, and knowledge from meeting transcripts
              </p>
            </div>
            <div className="flex flex-col items-end gap-2">
              {stats && (
                <div className="flex gap-2 flex-wrap justify-end">
                  {Object.entries(stats).map(([type, count]) => (
                    <Badge key={type} variant="outline">
                      {type}: {count}
                    </Badge>
                  ))}
                </div>
              )}
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleExport('extractions')}
                  disabled={extractions.length === 0}
                >
                  Export Extractions
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleExport('glossary')}
                  disabled={glossary.length === 0 && suggestedTerms.length === 0}
                >
                  Export Glossary
                </Button>
                <Button
                  size="sm"
                  onClick={() => handleExport('both')}
                  disabled={extractions.length === 0 && glossary.length === 0 && suggestedTerms.length === 0}
                >
                  Export Both
                </Button>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6">
        <div className="grid grid-cols-12 gap-6">
          {/* Left column: Upload + Results */}
          <div className="col-span-8 space-y-6">
            <TranscriptUploader
              onProcess={handleProcess}
              isProcessing={isProcessing}
              progress={progress}
            />

            {extractions.length > 0 && (
              <>
                <Separator />
                <ExtractionList
                  extractions={extractions}
                  onTermClick={handleTermClick}
                />
              </>
            )}
          </div>

          {/* Right column: Glossary */}
          <div className="col-span-4">
            <GlossaryPanel
              terms={glossary}
              suggestedTerms={suggestedTerms}
              onApproveTerm={handleApproveTerm}
              onRejectTerm={handleRejectTerm}
              onAddTerm={handleAddTerm}
              onDeleteTerm={handleDeleteTerm}
            />
          </div>
        </div>
      </div>
    </main>
  );
}
