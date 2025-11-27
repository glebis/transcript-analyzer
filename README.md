# Transcript Analyzer

AI-powered transcript analysis tool that extracts decisions, action items, opinions, questions, and key terminology from meeting transcripts. Built with Next.js and Claude API.

## Features

- **Smart Extraction**: Automatically identifies and categorizes:
  - Decisions made during meetings
  - Action items and assigned tasks
  - Opinions and viewpoints expressed
  - Unresolved questions
  - Domain-specific terminology

- **Glossary Management**: Builds and maintains a glossary of technical terms with automatic deduplication

- **CLI Tool**: Process transcripts from the command line and export to Markdown

- **Web UI**: Interactive interface for uploading and analyzing transcripts

- **Metadata Tracking**: Full visibility into processing statistics (chunks, tokens, model used)

## Installation

### Prerequisites

- Node.js 18+
- npm or yarn
- Anthropic API key ([get one here](https://console.anthropic.com/))

### Setup

1. Clone the repository:
```bash
git clone https://github.com/yourusername/transcript-analyzer.git
cd transcript-analyzer
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables:
```bash
cp .env.example .env
```

4. Edit `.env` and add your Anthropic API key:
```
ANTHROPIC_API_KEY=sk-ant-api03-xxxxxxxxxxxxx
```

## Usage

### Command Line Interface

Process a transcript and export to Markdown:

```bash
npm run cli -- transcript.txt -o output.md
```

**Options:**
- `<file>` - Transcript file to analyze (first positional argument)
- `-o, --output <path>` - Write markdown to file instead of stdout
- `--glossary <path>` - Path to glossary JSON (defaults to data/glossary.json)
- `--skip-glossary` - Don't preload existing glossary terms
- `--no-extractions` - Exclude extractions section from output
- `--no-glossary` - Exclude glossary section from output
- `--max-terms <num>` - Maximum glossary suggestions
- `--chunk-size <num>` - Override chunk size for processing
- `-h, --help` - Show help message

**Examples:**

```bash
# Basic usage
npm run cli -- meeting-notes.txt -o analysis.md

# Exclude glossary section
npm run cli -- meeting-notes.txt -o analysis.md --no-glossary

# Just transcript and extractions (no glossary)
npm run cli -- meeting-notes.txt --no-glossary -o analysis.md

# Custom chunk size for large transcripts
npm run cli -- large-transcript.txt -o output.md --chunk-size 5000
```

### Output Format

The CLI generates a Markdown document with:

1. **YAML Frontmatter** - Processing metadata:
   - Number of chunks processed
   - Total extractions and breakdown by type
   - New terms discovered
   - Model used
   - Token usage (input/output/total)

2. **Full Transcript** - Original transcript text

3. **Extractions** (optional) - Categorized findings:
   - Decisions
   - Action Items
   - Opinions
   - Questions
   - Terms

4. **Glossary** (optional):
   - Approved terms (from existing glossary)
   - Suggested new terms

### Web Interface

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to access the web UI.

Features:
- Upload transcript files
- View extractions organized by category
- Browse and manage glossary terms
- Export results to Markdown

## Project Structure

```
transcript-analyzer/
├── src/
│   ├── app/              # Next.js app router pages
│   ├── components/       # React components
│   ├── lib/              # Core logic
│   │   ├── extract-service.ts   # AI processing
│   │   ├── markdown.ts          # Markdown generation
│   │   └── term-utils.ts        # Term deduplication
│   └── types/            # TypeScript type definitions
├── scripts/
│   └── cli.ts            # Command-line interface
├── data/
│   └── glossary.json     # Persistent glossary storage
└── public/               # Static assets
```

## Development

Build for production:
```bash
npm run build
```

Run linting:
```bash
npm run lint
```

## How It Works

1. **Chunking**: Large transcripts are split into manageable chunks (default 3000 chars)
2. **AI Processing**: Each chunk is analyzed by Claude API for:
   - Extractions (decisions, actions, opinions, questions)
   - Terminology identification
3. **Deduplication**: Results are merged and deduplicated across chunks
4. **Output**: Structured Markdown document with metadata

## Configuration

### Chunk Size
Default: 3000 characters. Adjust with `--chunk-size` flag for longer/shorter chunks.

### Max Terms
Limit suggested glossary terms with `--max-terms <number>`.

### Mock Mode
For testing without API calls, set in `.env`:
```
MOCK_TRANSCRIPT_PROCESSOR=true
```

## License

MIT

## Contributing

Contributions welcome! Please open an issue or submit a pull request.
