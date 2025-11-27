'use client';

import { useState } from 'react';
import { Extraction, ExtractionType } from '@/types';
import { ExtractionCard } from './ExtractionCard';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';

interface ExtractionListProps {
  extractions: Extraction[];
  onTermClick?: (term: string) => void;
}

const TABS: { value: ExtractionType | 'all'; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'decision', label: 'Decisions' },
  { value: 'action', label: 'Actions' },
  { value: 'opinion', label: 'Opinions' },
  { value: 'question', label: 'Questions' },
];

export function ExtractionList({ extractions, onTermClick }: ExtractionListProps) {
  const [activeTab, setActiveTab] = useState<string>('all');
  const [minConfidence, setMinConfidence] = useState(0);

  const filteredExtractions = extractions.filter((ext) => {
    if (activeTab !== 'all' && ext.type !== activeTab) return false;
    if (ext.confidence < minConfidence) return false;
    return true;
  });

  const countByType = (type: ExtractionType | 'all') => {
    if (type === 'all') return extractions.length;
    return extractions.filter((e) => e.type === type).length;
  };

  return (
    <div className="h-full flex flex-col">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold">Extractions</h2>
        <div className="flex items-center gap-2 text-sm">
          <span className="text-muted-foreground">Min confidence:</span>
          <select
            value={minConfidence}
            onChange={(e) => setMinConfidence(Number(e.target.value))}
            className="border rounded px-2 py-1 text-sm bg-background"
          >
            <option value={0}>All</option>
            <option value={60}>60%+</option>
            <option value={70}>70%+</option>
            <option value={80}>80%+</option>
            <option value={90}>90%+</option>
          </select>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
        <TabsList className="grid w-full grid-cols-5">
          {TABS.map((tab) => (
            <TabsTrigger key={tab.value} value={tab.value} className="relative">
              {tab.label}
              <Badge variant="secondary" className="ml-1 h-5 px-1.5 text-xs">
                {countByType(tab.value)}
              </Badge>
            </TabsTrigger>
          ))}
        </TabsList>

        <ScrollArea className="flex-1 mt-4">
          <TabsContent value={activeTab} className="m-0">
            {filteredExtractions.length === 0 ? (
              <div className="text-center text-muted-foreground py-8">
                No extractions found
              </div>
            ) : (
              filteredExtractions.map((extraction) => (
                <ExtractionCard
                  key={extraction.id}
                  extraction={extraction}
                  onTermClick={onTermClick}
                />
              ))
            )}
          </TabsContent>
        </ScrollArea>
      </Tabs>
    </div>
  );
}
