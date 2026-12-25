# dsh-a11y-wcag-doctor

Zero-token WCAG 2.2 accessibility static auditor: flags <img> tags missing alt attributes, clickable <div onClick> / <span onClick> inaccessible to keyboards, outline:none removing focus rings without :focus-visible, <html> without lang, and user-scalable=no blocking zoom.

Built for **DeepSeek Harness (`dsh`)**: zero npm dependencies, zero LLM tokens, owner-only API routes.

## Agent tools

- `a11y_wcag_doctor_scan`: Scan HTML/JSX/TSX/CSS for missing img alt, non-semantic clickable divs, outline:none focus removal, missing html lang, and user-scalable=no.
- `a11y_wcag_doctor_generate_css`: Generate WCAG 2.2 AA focus-visible & skip-link stylesheet snippet from 'focusColor=#0071E3 ringWidthPx=2'.

## Develop

```bash
npm run check
```

## License

MIT
