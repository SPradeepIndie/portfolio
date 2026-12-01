import ReactMarkdown from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import rehypeSanitize, { defaultSchema } from 'rehype-sanitize';
import { Box, useTheme } from '@mui/material';

interface BlogContentRendererProps {
  content: string;
}

const sanitizeSchema = {
  ...defaultSchema,
  tagNames: [
    ...(defaultSchema.tagNames || []),
    'mark',
    'figure',
    'figcaption',
    'span',
    'div',
  ],
  attributes: {
    ...defaultSchema.attributes,
    '*': [...(defaultSchema.attributes?.['*'] || []), 'style', 'className'],
    img: ['src', 'alt', 'title', 'width', 'height', 'style'],
    a: ['href', 'title', 'target', 'rel'],
  },
};

export const BlogContentRenderer = ({ content }: BlogContentRendererProps) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  return (
    <Box
      sx={{
        typography: 'body1',
        lineHeight: 1.8,
        color: 'text.primary',
        wordBreak: 'break-word',
        '& h1': {
          fontSize: 'clamp(1.75rem, 3.5vw, 2.4rem)',
          fontWeight: 700,
          mt: 4,
          mb: 2,
          lineHeight: 1.25,
          borderBottom: '1px solid',
          borderColor: 'divider',
          pb: 1,
        },
        '& h2': {
          fontSize: 'clamp(1.4rem, 2.8vw, 1.9rem)',
          fontWeight: 600,
          mt: 3.5,
          mb: 1.5,
          lineHeight: 1.3,
        },
        '& h3': {
          fontSize: 'clamp(1.15rem, 2.2vw, 1.45rem)',
          fontWeight: 600,
          mt: 2.5,
          mb: 1,
          lineHeight: 1.35,
        },
        '& p': {
          mb: 2,
          mt: 0,
        },
        '& ul, & ol': {
          pl: 3,
          mb: 2,
        },
        '& li': {
          mb: 0.75,
        },
        '& blockquote': {
          borderLeft: '4px solid',
          borderColor: 'primary.main',
          pl: 2.5,
          py: 0.5,
          my: 2.5,
          mx: 0,
          bgcolor: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.03)',
          color: 'text.secondary',
          fontStyle: 'italic',
        },
        '& code': {
          fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
          fontSize: '0.88em',
          px: 0.75,
          py: 0.25,
          borderRadius: 1,
          bgcolor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)',
        },
        '& pre': {
          p: 2,
          my: 2.5,
          borderRadius: 2,
          overflowX: 'auto',
          bgcolor: isDark ? '#111827' : '#1e293b',
          color: '#f8fafc',
          '& code': {
            bgcolor: 'transparent',
            p: 0,
            color: 'inherit',
            fontSize: '0.9rem',
          },
        },
        '& a': {
          color: 'primary.main',
          textDecoration: 'underline',
          textUnderlineOffset: '3px',
          '&:hover': {
            opacity: 0.85,
          },
        },
        '& img': {
          maxWidth: '100%',
          height: 'auto',
          display: 'block',
          my: 2.5,
          borderRadius: 2,
        },
        '& figure': {
          my: 3,
          mx: 0,
          textAlign: 'center',
          '& img': {
            mx: 'auto',
            mb: 1,
          },
        },
        '& figcaption': {
          fontSize: '0.875rem',
          color: 'text.secondary',
          fontStyle: 'italic',
        },
        '& hr': {
          border: 'none',
          borderTop: '1px solid',
          borderColor: 'divider',
          my: 3.5,
        },
        '& mark': {
          px: 0.5,
          borderRadius: 0.5,
        },
      }}
    >
      <ReactMarkdown rehypePlugins={[rehypeRaw, [rehypeSanitize, sanitizeSchema]]}>
        {content || ''}
      </ReactMarkdown>
    </Box>
  );
};
