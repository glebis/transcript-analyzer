'use client';

import { Extraction } from '@/types';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';

const TYPE_COLORS: Record<string, string> = {
  decision: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
  action: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
  opinion: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
  question: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200',
  term: 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200',
};

const TYPE_LABELS: Record<string, string> = {
  decision: 'Decision',
  action: 'Action Item',
  opinion: 'Opinion',
  question: 'Question',
  term: 'Term',
};

interface ExtractionCardProps {
  extraction: Extraction;
  onTermClick?: (term: string) => void;
}

export function ExtractionCard({ extraction, onTermClick }: ExtractionCardProps) {
  const confidenceColor = extraction.confidence >= 80
    ? 'bg-green-500'
    : extraction.confidence >= 60
      ? 'bg-yellow-500'
      : 'bg-red-500';

  return (
    <Card className="mb-3 hover:shadow-md transition-shadow">
      <CardContent className="pt-4">
        <div className="flex items-start justify-between gap-3 mb-2">
          <Badge className={TYPE_COLORS[extraction.type] || TYPE_COLORS.opinion}>
            {TYPE_LABELS[extraction.type] || extraction.type}
          </Badge>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>{extraction.confidence}%</span>
            <Progress
              value={extraction.confidence}
              className={`w-16 h-2 ${confidenceColor}`}
            />
          </div>
        </div>

        <p className="text-foreground mb-2">{extraction.content}</p>

        {extraction.speaker && (
          <p className="text-sm text-muted-foreground mb-2">
            Speaker: <span className="font-medium">{extraction.speaker}</span>
          </p>
        )}

        <div className="bg-muted/50 rounded p-2 text-sm text-muted-foreground italic">
          &ldquo;{extraction.sourceSnippet}&rdquo;
        </div>

        {extraction.relatedTerms && extraction.relatedTerms.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1">
            {extraction.relatedTerms.map((term, idx) => (
              <Badge
                key={idx}
                variant="outline"
                className="cursor-pointer hover:bg-accent"
                onClick={() => onTermClick?.(term)}
              >
                {term}
              </Badge>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
