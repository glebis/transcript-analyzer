import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';
import { GlossaryTerm } from '@/types';

const GLOSSARY_PATH = path.join(process.cwd(), 'data', 'glossary.json');

async function ensureDataDir() {
  const dataDir = path.dirname(GLOSSARY_PATH);
  try {
    await fs.mkdir(dataDir, { recursive: true });
  } catch {
    // Directory exists
  }
}

async function loadGlossary(): Promise<GlossaryTerm[]> {
  try {
    await ensureDataDir();
    const data = await fs.readFile(GLOSSARY_PATH, 'utf-8');
    return JSON.parse(data);
  } catch {
    return [];
  }
}

async function saveGlossary(terms: GlossaryTerm[]): Promise<void> {
  await ensureDataDir();
  await fs.writeFile(GLOSSARY_PATH, JSON.stringify(terms, null, 2));
}

export async function GET() {
  const glossary = await loadGlossary();
  return NextResponse.json({ terms: glossary });
}

export async function POST(request: NextRequest) {
  const { term, definition, aliases = [] } = await request.json();

  if (!term || !definition) {
    return NextResponse.json({ error: 'Term and definition required' }, { status: 400 });
  }

  const glossary = await loadGlossary();

  const newTerm: GlossaryTerm = {
    id: `term-${Date.now()}`,
    term,
    definition,
    aliases,
    firstMentioned: '',
    frequency: 1,
    approved: true
  };

  glossary.push(newTerm);
  await saveGlossary(glossary);

  return NextResponse.json({ term: newTerm, total: glossary.length });
}

export async function PUT(request: NextRequest) {
  const { id, ...updates } = await request.json();

  if (!id) {
    return NextResponse.json({ error: 'Term ID required' }, { status: 400 });
  }

  const glossary = await loadGlossary();
  const index = glossary.findIndex(t => t.id === id);

  if (index === -1) {
    return NextResponse.json({ error: 'Term not found' }, { status: 404 });
  }

  glossary[index] = { ...glossary[index], ...updates };
  await saveGlossary(glossary);

  return NextResponse.json({ term: glossary[index] });
}

export async function DELETE(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');

  if (!id) {
    return NextResponse.json({ error: 'Term ID required' }, { status: 400 });
  }

  const glossary = await loadGlossary();
  const filtered = glossary.filter(t => t.id !== id);
  await saveGlossary(filtered);

  return NextResponse.json({ deleted: id, remaining: filtered.length });
}
