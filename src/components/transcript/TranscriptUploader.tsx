'use client';

import { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';

interface TranscriptUploaderProps {
  onProcess: (transcript: string, options?: { maxTerms?: number }) => void;
  isProcessing: boolean;
  progress?: number;
}

export function TranscriptUploader({
  onProcess,
  isProcessing,
  progress = 0,
}: TranscriptUploaderProps) {
  const [transcript, setTranscript] = useState('');
  const [fileName, setFileName] = useState<string | null>(null);
  const [termLimit, setTermLimit] = useState(10);

  const handleFileUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      setTranscript(text);
    };
    reader.readAsText(file);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (!file) return;

    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      setTranscript(text);
    };
    reader.readAsText(file);
  }, []);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Upload Transcript</CardTitle>
      </CardHeader>
      <CardContent>
        <div
          className="border-2 border-dashed border-border rounded-lg p-6 mb-4 text-center hover:border-primary/50 transition-colors"
          onDrop={handleDrop}
          onDragOver={(e) => e.preventDefault()}
        >
          <input
            type="file"
            accept=".txt,.md,.vtt,.srt"
            onChange={handleFileUpload}
            className="hidden"
            id="file-upload"
          />
          <label htmlFor="file-upload" className="cursor-pointer">
            <p className="text-muted-foreground">
              Drop a file here or <span className="text-primary underline">browse</span>
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Supports .txt, .md, .vtt, .srt
            </p>
          </label>
          {fileName && (
            <p className="mt-2 text-sm font-medium">{fileName}</p>
          )}
        </div>

        <Textarea
          placeholder="Or paste transcript text here..."
          value={transcript}
          onChange={(e) => setTranscript(e.target.value)}
          className="min-h-[200px] mb-4 font-mono text-sm"
        />

        <div className="mb-4 space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Max suggested glossary terms</span>
            <span className="font-medium">{termLimit}</span>
          </div>
          <input
            type="range"
            min={3}
            max={20}
            value={termLimit}
            onChange={(e) => setTermLimit(Number(e.target.value))}
            className="w-full"
          />
          <p className="text-xs text-muted-foreground">
            Increase this to ask the extractor for more glossary candidates.
          </p>
        </div>

        {isProcessing && (
          <div className="mb-4">
            <div className="flex justify-between text-sm mb-1">
              <span>Processing...</span>
              <span>{progress}%</span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>
        )}

        <Button
          onClick={() => onProcess(transcript, { maxTerms: termLimit })}
          disabled={!transcript.trim() || isProcessing}
          className="w-full"
        >
          {isProcessing ? 'Processing...' : 'Extract Insights'}
        </Button>

        <p className="text-xs text-muted-foreground mt-2 text-center">
          {transcript.length.toLocaleString()} characters
          {transcript.length > 0 && ` (~${Math.ceil(transcript.length / 3000)} chunks)`}
        </p>
      </CardContent>
    </Card>
  );
}
