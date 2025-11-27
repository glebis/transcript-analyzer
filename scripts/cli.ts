#!/usr/bin/env node
import path from 'path';
import { promises as fs } from 'fs';
import { processTranscript } from '@/lib/extract-service';
import {
  buildFullDocument
} from '@/lib/markdown';
import { Extraction, GlossaryTerm } from '@/types';

interface CLIOptions {
  file?: string;
  glossaryPath?: string;
  skipGlossary?: boolean;
  noExtractions?: boolean;
  noGlossary?: boolean;
  output?: string;
  maxTerms?: number;
  chunkSize?: number;
}

async function main() {
  const options = parseArgs(process.argv.slice(2));

  if (!options.file) {
    printHelp();
    process.exit(1);
  }

  const transcriptPath = path.resolve(options.file);
  const transcript = await fs.readFile(transcriptPath, 'utf-8');
  const glossary = await loadGlossary(options);

  const result = await processTranscript({
    transcript,
    glossary,
    chunkSize: options.chunkSize,
    maxTerms: options.maxTerms
  });

  const markdown = buildFullDocument({
    transcript,
    extractions: result.extractions,
    glossaryTerms: glossary,
    suggestedTerms: result.suggestedTerms,
    stats: result.stats,
    includeExtractions: !options.noExtractions,
    includeGlossary: !options.noGlossary
  });

  if (options.output) {
    const outputPath = path.resolve(options.output);
    await fs.writeFile(outputPath, markdown, 'utf-8');
    console.log(`Exported to ${outputPath}`);
  } else {
    console.log(markdown);
  }
}

function parseArgs(argv: string[]): CLIOptions {
  const options: CLIOptions = {};
  const args = [...argv];

  while (args.length > 0) {
    const arg = args.shift()!;

    if (!arg.startsWith('-') && !options.file) {
      options.file = arg;
      continue;
    }

    switch (arg) {
      case '--file':
      case '-f':
        options.file = args.shift();
        break;
      case '--glossary':
        options.glossaryPath = args.shift();
        break;
      case '--skip-glossary':
        options.skipGlossary = true;
        break;
      case '--no-extractions':
        options.noExtractions = true;
        break;
      case '--no-glossary':
        options.noGlossary = true;
        break;
      case '--output':
      case '-o':
        options.output = args.shift();
        break;
      case '--max-terms':
        options.maxTerms = Number(args.shift());
        break;
      case '--chunk-size':
        options.chunkSize = Number(args.shift());
        break;
      case '--help':
      case '-h':
        printHelp();
        process.exit(0);
      default:
        if (!options.file) {
          options.file = arg;
        }
        break;
    }
  }

  return options;
}

async function loadGlossary(options: CLIOptions): Promise<GlossaryTerm[]> {
  if (options.skipGlossary) return [];

  const defaultPath = path.join(process.cwd(), 'data', 'glossary.json');
  const target = options.glossaryPath
    ? path.resolve(options.glossaryPath)
    : defaultPath;

  try {
    const data = await fs.readFile(target, 'utf-8');
    return JSON.parse(data);
  } catch {
    return [];
  }
}

function printHelp() {
  console.log(`Usage: npm run cli -- --file <transcript.txt> [options]

Outputs a Markdown document with transcript, metadata, extractions, and glossary.

Options:
  --file, -f           Transcript file to analyze (required)
  --output, -o <path>  Write markdown to a file instead of stdout
  --glossary <path>    Path to glossary JSON (defaults to data/glossary.json)
  --skip-glossary      Do not preload glossary terms
  --no-extractions     Exclude extractions section from output
  --no-glossary        Exclude glossary section from output
  --max-terms <num>    Maximum glossary suggestions
  --chunk-size <num>   Override chunk size for processing
  --help, -h           Show this help message

Output includes:
  - YAML frontmatter with processing metadata (chunks, tokens, model)
  - Full transcript
  - Extractions (decisions, actions, opinions, questions, terms) [default: on]
  - Glossary terms (approved + suggested) [default: on]
`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
