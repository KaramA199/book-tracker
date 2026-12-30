# Support PDF and EPUB, and never reflow PDFs

Users want to customize how they read, but a PDF's layout is fixed. v2.0 reads both formats: PDFs are shown as their own pages, and font and text size can be changed only in EPUBs. The cost is a second format to render, with its own notion of position, since EPUB pages depend on screen and text size.

## Considered Options

- PDF only, with EPUB later: rejected because changing fonts is wanted in v2.0.
- Extracting PDF text and laying it out again: rejected because it breaks on columns, tables, images and scanned pages.
