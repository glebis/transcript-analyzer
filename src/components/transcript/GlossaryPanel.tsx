'use client';

import { useState } from 'react';
import { GlossaryTerm } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

interface GlossaryPanelProps {
  terms: GlossaryTerm[];
  suggestedTerms?: GlossaryTerm[];
  onApproveTerm?: (term: GlossaryTerm) => void;
  onRejectTerm?: (termId: string) => void;
  onAddTerm?: (term: Omit<GlossaryTerm, 'id'>) => void;
  onDeleteTerm?: (termId: string) => void;
}

export function GlossaryPanel({
  terms,
  suggestedTerms = [],
  onApproveTerm,
  onRejectTerm,
  onAddTerm,
  onDeleteTerm,
}: GlossaryPanelProps) {
  const [newTerm, setNewTerm] = useState('');
  const [newDefinition, setNewDefinition] = useState('');
  const [newAliases, setNewAliases] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);

  const handleAddTerm = () => {
    if (!newTerm || !newDefinition) return;

    onAddTerm?.({
      term: newTerm,
      definition: newDefinition,
      aliases: newAliases.split(',').map(a => a.trim()).filter(Boolean),
      firstMentioned: '',
      frequency: 1,
      approved: true,
    });

    setNewTerm('');
    setNewDefinition('');
    setNewAliases('');
    setDialogOpen(false);
  };

  return (
    <Card className="h-full">
      <CardHeader className="pb-3 space-y-3">
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button className="w-full" size="sm">
              + Add Glossary Term
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Glossary Term</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <div>
                <Label htmlFor="term">Term</Label>
                <Input
                  id="term"
                  value={newTerm}
                  onChange={(e) => setNewTerm(e.target.value)}
                  placeholder="e.g., Claude Code"
                />
              </div>
              <div>
                <Label htmlFor="definition">Definition</Label>
                <Textarea
                  id="definition"
                  value={newDefinition}
                  onChange={(e) => setNewDefinition(e.target.value)}
                  placeholder="What does this term mean?"
                />
              </div>
              <div>
                <Label htmlFor="aliases">Aliases (comma-separated)</Label>
                <Input
                  id="aliases"
                  value={newAliases}
                  onChange={(e) => setNewAliases(e.target.value)}
                  placeholder="CC, Claude CLI"
                />
              </div>
              <Button onClick={handleAddTerm} className="w-full">
                Add to Glossary
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        <CardTitle className="text-lg">Glossary</CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[calc(100vh-300px)]">
          {suggestedTerms.length > 0 && (
            <div className="mb-4">
              <h4 className="text-sm font-medium mb-2 text-muted-foreground">
                Suggested Terms ({suggestedTerms.length})
              </h4>
              {suggestedTerms.map((term) => (
                <div
                  key={term.id}
                  className="p-3 mb-2 rounded-lg border border-dashed border-primary/50 bg-primary/5"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="font-medium">{term.term}</span>
                      <Badge variant="outline" className="ml-2 text-xs">
                        new
                      </Badge>
                    </div>
                    <div className="flex gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-6 px-2 text-green-600"
                        onClick={() => onApproveTerm?.(term)}
                      >
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-6 px-2 text-red-600"
                        onClick={() => onRejectTerm?.(term.id)}
                      >
                        Reject
                      </Button>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">
                    {term.definition}
                  </p>
                </div>
              ))}
            </div>
          )}

          <div>
            <h4 className="text-sm font-medium mb-2 text-muted-foreground">
              Approved Terms ({terms.length})
            </h4>
            {terms.map((term) => (
              <div
                key={term.id}
                className="p-3 mb-2 rounded-lg border bg-card hover:bg-accent/50 transition-colors"
              >
                <div className="flex items-start justify-between">
                  <span className="font-medium">{term.term}</span>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-6 px-2 text-muted-foreground hover:text-destructive"
                    onClick={() => onDeleteTerm?.(term.id)}
                  >
                    Delete
                  </Button>
                </div>
                <p className="text-sm text-muted-foreground mt-1">
                  {term.definition}
                </p>
                {term.aliases.length > 0 && (
                  <div className="mt-1 flex flex-wrap gap-1">
                    {term.aliases.map((alias, idx) => (
                      <Badge key={idx} variant="secondary" className="text-xs">
                        {alias}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
