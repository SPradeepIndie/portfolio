import { useRef, useState } from 'react';
import {
  Box,
  Button,
  Chip,
  Divider,
  IconButton,
  Paper,
  Popover,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import {
  FormatBold,
  FormatItalic,
  FormatStrikethrough,
  FormatListBulleted,
  FormatListNumbered,
  FormatQuote,
  Code,
  DataObject,
  InsertLink,
  Image as ImageIcon,
  FormatColorText,
  BorderColor,
  HorizontalRule,
  Visibility,
  Edit as EditIcon,
} from '@mui/icons-material';
import { BlogContentRenderer } from './BlogContentRenderer';

interface BlogEditorProps {
  value: string;
  onChange: (value: string) => void;
  title?: string;
  excerpt?: string;
  author?: string;
  category?: string;
  tags?: string[];
  previewMode?: boolean;
  onPreviewModeChange?: (preview: boolean) => void;
}

const TEXT_COLORS = [
  '#ef4444',
  '#f97316',
  '#eab308',
  '#22c55e',
  '#06b6d4',
  '#3b82f6',
  '#8b5cf6',
  '#ec4899',
];

const HIGHLIGHT_COLORS = [
  '#fef08a',
  '#bbf7d0',
  '#bae6fd',
  '#e9d5ff',
  '#fbcfe8',
  '#fed7aa',
];

export const BlogEditor = ({
  value,
  onChange,
  title,
  excerpt,
  author,
  category,
  tags = [],
  previewMode,
  onPreviewModeChange,
}: BlogEditorProps) => {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const [internalPreview, setInternalPreview] = useState(false);
  const isPreview = previewMode !== undefined ? previewMode : internalPreview;

  const setPreview = (next: boolean) => {
    if (onPreviewModeChange) {
      onPreviewModeChange(next);
    } else {
      setInternalPreview(next);
    }
  };

  // Popover states
  const [colorAnchor, setColorAnchor] = useState<HTMLElement | null>(null);
  const [highlightAnchor, setHighlightAnchor] = useState<HTMLElement | null>(null);
  const [linkAnchor, setLinkAnchor] = useState<HTMLElement | null>(null);
  const [imageAnchor, setImageAnchor] = useState<HTMLElement | null>(null);

  const [customColor, setCustomColor] = useState('#3b82f6');
  const [customHighlight, setCustomHighlight] = useState('#fef08a');
  const [linkText, setLinkText] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [imageAlt, setImageAlt] = useState('');
  const [imageCaption, setImageCaption] = useState('');

  const getSelectionRange = () => {
    const el = textareaRef.current;
    if (!el) return { start: value.length, end: value.length, selected: '' };
    const start = el.selectionStart ?? value.length;
    const end = el.selectionEnd ?? value.length;
    return { start, end, selected: value.slice(start, end) };
  };

  const replaceRange = (
    replacement: string,
    start: number,
    end: number,
    cursorOffsetFromStart?: number
  ) => {
    const next = value.slice(0, start) + replacement + value.slice(end);
    onChange(next);
    requestAnimationFrame(() => {
      const el = textareaRef.current;
      if (!el) return;
      el.focus();
      const pos =
        cursorOffsetFromStart !== undefined
          ? start + cursorOffsetFromStart
          : start + replacement.length;
      el.setSelectionRange(pos, pos);
    });
  };

  const wrapSelection = (before: string, after: string, placeholder: string) => {
    const { start, end, selected } = getSelectionRange();
    const inner = selected || placeholder;
    const text = `${before}${inner}${after}`;
    replaceRange(text, start, end, before.length + inner.length);
  };

  const prefixLine = (prefix: string, placeholder: string) => {
    const { start, end, selected } = getSelectionRange();
    const lineStart = value.lastIndexOf('\n', Math.max(0, start - 1)) + 1;
    const inner = selected || placeholder;
    if (selected) {
      const lines = selected
        .split('\n')
        .map((line) => `${prefix}${line}`)
        .join('\n');
      replaceRange(lines, start, end);
    } else {
      const needsNewline = start > lineStart && value[start - 1] !== '\n';
      const insertion = `${needsNewline ? '\n' : ''}${prefix}${inner}`;
      replaceRange(insertion, start, end);
    }
  };

  const applyTextColor = (color: string) => {
    wrapSelection(`<span style="color: ${color}">`, '</span>', 'colored text');
    setColorAnchor(null);
  };

  const applyHighlightColor = (color: string) => {
    wrapSelection(
      `<mark style="background-color: ${color}; color: #111827">`,
      '</mark>',
      'highlighted text'
    );
    setHighlightAnchor(null);
  };

  const handleInsertLink = () => {
    if (!linkUrl.trim()) return;
    const { start, end, selected } = getSelectionRange();
    const label = linkText.trim() || selected || 'link text';
    replaceRange(`[${label}](${linkUrl.trim()})`, start, end);
    setLinkText('');
    setLinkUrl('');
    setLinkAnchor(null);
  };

  const handleInsertImage = () => {
    if (!imageUrl.trim()) return;
    const { start, end } = getSelectionRange();
    const alt = imageAlt.trim() || 'Blog image';
    const url = imageUrl.trim();
    const caption = imageCaption.trim();
    const block = caption
      ? `\n<figure>\n  <img src="${url}" alt="${alt}" />\n  <figcaption>${caption}</figcaption>\n</figure>\n`
      : `\n![${alt}](${url})\n`;
    replaceRange(block, start, end);
    setImageUrl('');
    setImageAlt('');
    setImageCaption('');
    setImageAnchor(null);
  };

  return (
    <Box>
      {/* Toolbar */}
      <Paper
        variant="outlined"
        sx={{
          p: 0.75,
          mb: 1,
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: 0.5,
        }}
      >
        <Tooltip title="Heading 1">
          <span>
            <Button
              size="small"
              disabled={isPreview}
              onClick={() => prefixLine('# ', 'Heading 1')}
              sx={{ minWidth: 34, px: 1, py: 0.25, fontWeight: 700 }}
            >
              H1
            </Button>
          </span>
        </Tooltip>
        <Tooltip title="Heading 2">
          <span>
            <Button
              size="small"
              disabled={isPreview}
              onClick={() => prefixLine('## ', 'Heading 2')}
              sx={{ minWidth: 34, px: 1, py: 0.25, fontWeight: 700 }}
            >
              H2
            </Button>
          </span>
        </Tooltip>
        <Tooltip title="Heading 3">
          <span>
            <Button
              size="small"
              disabled={isPreview}
              onClick={() => prefixLine('### ', 'Heading 3')}
              sx={{ minWidth: 34, px: 1, py: 0.25, fontWeight: 700 }}
            >
              H3
            </Button>
          </span>
        </Tooltip>

        <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />

        <Tooltip title="Bold">
          <span>
            <IconButton
              size="small"
              disabled={isPreview}
              onClick={() => wrapSelection('**', '**', 'bold text')}
            >
              <FormatBold fontSize="small" />
            </IconButton>
          </span>
        </Tooltip>
        <Tooltip title="Italic">
          <span>
            <IconButton
              size="small"
              disabled={isPreview}
              onClick={() => wrapSelection('*', '*', 'italic text')}
            >
              <FormatItalic fontSize="small" />
            </IconButton>
          </span>
        </Tooltip>
        <Tooltip title="Strikethrough">
          <span>
            <IconButton
              size="small"
              disabled={isPreview}
              onClick={() => wrapSelection('~~', '~~', 'strikethrough')}
            >
              <FormatStrikethrough fontSize="small" />
            </IconButton>
          </span>
        </Tooltip>

        <Tooltip title="Text Color">
          <span>
            <IconButton
              size="small"
              disabled={isPreview}
              onClick={(e) => setColorAnchor(e.currentTarget)}
            >
              <FormatColorText fontSize="small" />
            </IconButton>
          </span>
        </Tooltip>
        <Tooltip title="Highlight Color">
          <span>
            <IconButton
              size="small"
              disabled={isPreview}
              onClick={(e) => setHighlightAnchor(e.currentTarget)}
            >
              <BorderColor fontSize="small" />
            </IconButton>
          </span>
        </Tooltip>

        <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />

        <Tooltip title="Bullet List">
          <span>
            <IconButton
              size="small"
              disabled={isPreview}
              onClick={() => prefixLine('- ', 'List item')}
            >
              <FormatListBulleted fontSize="small" />
            </IconButton>
          </span>
        </Tooltip>
        <Tooltip title="Numbered List">
          <span>
            <IconButton
              size="small"
              disabled={isPreview}
              onClick={() => prefixLine('1. ', 'List item')}
            >
              <FormatListNumbered fontSize="small" />
            </IconButton>
          </span>
        </Tooltip>
        <Tooltip title="Blockquote">
          <span>
            <IconButton
              size="small"
              disabled={isPreview}
              onClick={() => prefixLine('> ', 'Quote')}
            >
              <FormatQuote fontSize="small" />
            </IconButton>
          </span>
        </Tooltip>
        <Tooltip title="Inline Code">
          <span>
            <IconButton
              size="small"
              disabled={isPreview}
              onClick={() => wrapSelection('`', '`', 'code')}
            >
              <Code fontSize="small" />
            </IconButton>
          </span>
        </Tooltip>
        <Tooltip title="Code Block">
          <span>
            <IconButton
              size="small"
              disabled={isPreview}
              onClick={() => wrapSelection('\n```ts\n', '\n```\n', '// code here')}
            >
              <DataObject fontSize="small" />
            </IconButton>
          </span>
        </Tooltip>
        <Tooltip title="Divider">
          <span>
            <IconButton
              size="small"
              disabled={isPreview}
              onClick={() => {
                const { start, end } = getSelectionRange();
                replaceRange('\n---\n', start, end);
              }}
            >
              <HorizontalRule fontSize="small" />
            </IconButton>
          </span>
        </Tooltip>

        <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />

        <Tooltip title="Insert Link">
          <span>
            <IconButton
              size="small"
              disabled={isPreview}
              onClick={(e) => {
                const { selected } = getSelectionRange();
                if (selected) setLinkText(selected);
                setLinkAnchor(e.currentTarget);
              }}
            >
              <InsertLink fontSize="small" />
            </IconButton>
          </span>
        </Tooltip>
        <Tooltip title="Insert Image">
          <span>
            <IconButton
              size="small"
              disabled={isPreview}
              onClick={(e) => setImageAnchor(e.currentTarget)}
            >
              <ImageIcon fontSize="small" />
            </IconButton>
          </span>
        </Tooltip>

        <Box sx={{ flexGrow: 1 }} />

        <Button
          size="small"
          variant={isPreview ? 'contained' : 'outlined'}
          startIcon={isPreview ? <EditIcon /> : <Visibility />}
          onClick={() => setPreview(!isPreview)}
          sx={{ py: 0.4, px: 1.5 }}
        >
          {isPreview ? 'Back to Edit' : 'Preview'}
        </Button>
      </Paper>

      {/* Editor or Live Preview */}
      {isPreview ? (
        <Paper
          variant="outlined"
          sx={{
            p: { xs: 2, sm: 3 },
            minHeight: 280,
            maxHeight: 460,
            overflowY: 'auto',
          }}
        >
          <Typography variant="overline" color="primary" fontWeight={700}>
            Live Blog Preview
          </Typography>
          <Typography variant="h4" component="h1" fontWeight="bold" gutterBottom sx={{ mt: 0.5 }}>
            {title || 'Untitled Blog Post'}
          </Typography>
          {(author || category) && (
            <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" sx={{ mb: 2 }}>
              {author && (
                <Typography variant="body2" color="text.secondary">
                  By {author}
                </Typography>
              )}
              {category && <Chip label={category} size="small" color="primary" />}
              {tags.map((tag, idx) => (
                <Chip key={idx} label={tag} size="small" variant="outlined" />
              ))}
            </Stack>
          )}
          {excerpt && (
            <Typography variant="subtitle1" color="text.secondary" sx={{ mb: 2, fontStyle: 'italic' }}>
              {excerpt}
            </Typography>
          )}
          <Divider sx={{ mb: 2.5 }} />
          {value.trim() ? (
            <BlogContentRenderer content={value} />
          ) : (
            <Typography color="text.secondary">Nothing written yet.</Typography>
          )}
        </Paper>
      ) : (
        <TextField
          label="Content"
          fullWidth
          multiline
          minRows={10}
          maxRows={18}
          inputRef={textareaRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Write your post using the toolbar above (Headings, Colors, Images, Code, Lists)..."
        />
      )}

      {/* Text Color Popover */}
      <Popover
        open={Boolean(colorAnchor)}
        anchorEl={colorAnchor}
        onClose={() => setColorAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
      >
        <Box sx={{ p: 1.5, width: 220 }}>
          <Typography variant="caption" fontWeight={600} display="block" sx={{ mb: 1 }}>
            Text Color
          </Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, mb: 1.5 }}>
            {TEXT_COLORS.map((color) => (
              <Box
                key={color}
                onClick={() => applyTextColor(color)}
                sx={{
                  width: 24,
                  height: 24,
                  bgcolor: color,
                  borderRadius: 1,
                  cursor: 'pointer',
                  border: '1px solid rgba(0,0,0,0.2)',
                }}
              />
            ))}
          </Box>
          <Stack direction="row" spacing={1} alignItems="center">
            <input
              type="color"
              value={customColor}
              onChange={(e) => setCustomColor(e.target.value)}
              style={{ width: 32, height: 28, border: 'none', cursor: 'pointer' }}
            />
            <Button size="small" variant="outlined" onClick={() => applyTextColor(customColor)}>
              Apply
            </Button>
          </Stack>
        </Box>
      </Popover>

      {/* Highlight Color Popover */}
      <Popover
        open={Boolean(highlightAnchor)}
        anchorEl={highlightAnchor}
        onClose={() => setHighlightAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
      >
        <Box sx={{ p: 1.5, width: 220 }}>
          <Typography variant="caption" fontWeight={600} display="block" sx={{ mb: 1 }}>
            Highlight Color
          </Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, mb: 1.5 }}>
            {HIGHLIGHT_COLORS.map((color) => (
              <Box
                key={color}
                onClick={() => applyHighlightColor(color)}
                sx={{
                  width: 24,
                  height: 24,
                  bgcolor: color,
                  borderRadius: 1,
                  cursor: 'pointer',
                  border: '1px solid rgba(0,0,0,0.2)',
                }}
              />
            ))}
          </Box>
          <Stack direction="row" spacing={1} alignItems="center">
            <input
              type="color"
              value={customHighlight}
              onChange={(e) => setCustomHighlight(e.target.value)}
              style={{ width: 32, height: 28, border: 'none', cursor: 'pointer' }}
            />
            <Button
              size="small"
              variant="outlined"
              onClick={() => applyHighlightColor(customHighlight)}
            >
              Apply
            </Button>
          </Stack>
        </Box>
      </Popover>

      {/* Link Popover */}
      <Popover
        open={Boolean(linkAnchor)}
        anchorEl={linkAnchor}
        onClose={() => setLinkAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
      >
        <Stack spacing={1.5} sx={{ p: 2, width: 280 }}>
          <Typography variant="subtitle2">Insert Link</Typography>
          <TextField
            label="Link Text"
            size="small"
            value={linkText}
            onChange={(e) => setLinkText(e.target.value)}
          />
          <TextField
            label="URL (https://...)"
            size="small"
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
          />
          <Button variant="contained" size="small" onClick={handleInsertLink} disabled={!linkUrl.trim()}>
            Insert Link
          </Button>
        </Stack>
      </Popover>

      {/* Image Popover */}
      <Popover
        open={Boolean(imageAnchor)}
        anchorEl={imageAnchor}
        onClose={() => setImageAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
      >
        <Stack spacing={1.5} sx={{ p: 2, width: 310 }}>
          <Typography variant="subtitle2">Insert Image</Typography>
          <TextField
            label="Image URL (https://...)"
            size="small"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
          />
          <TextField
            label="Alt Text"
            size="small"
            value={imageAlt}
            onChange={(e) => setImageAlt(e.target.value)}
          />
          <TextField
            label="Caption (Optional)"
            size="small"
            value={imageCaption}
            onChange={(e) => setImageCaption(e.target.value)}
          />
          {imageUrl.trim() && (
            <Box
              component="img"
              src={imageUrl.trim()}
              alt={imageAlt || 'Preview'}
              sx={{ maxHeight: 120, width: '100%', objectFit: 'contain', borderRadius: 1 }}
            />
          )}
          <Button variant="contained" size="small" onClick={handleInsertImage} disabled={!imageUrl.trim()}>
            Insert Image
          </Button>
        </Stack>
      </Popover>
    </Box>
  );
};
