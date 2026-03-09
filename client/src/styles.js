import { css } from '@emotion/react';
export const globalStyles = css `
  :root {
    color-scheme: light;
    --bg: #f5efe1;
    --bg-strong: #fffaf0;
    --surface: rgba(255, 252, 247, 0.9);
    --surface-strong: rgba(255, 249, 240, 0.98);
    --border: rgba(84, 58, 24, 0.12);
    --text: #20160b;
    --muted: #74614a;
    --accent: #9b6b20;
    --accent-strong: #c48b2f;
    --success: #18794e;
    --danger: #bf4d28;
    --shadow: 0 18px 60px rgba(80, 55, 18, 0.08);
    --radius-xl: 28px;
    --radius-lg: 20px;
    --radius-md: 14px;
    font-family: "Space Grotesk", "Avenir Next", "Segoe UI", sans-serif;
    background:
      radial-gradient(circle at top left, rgba(236, 203, 139, 0.34), transparent 28%),
      radial-gradient(circle at top right, rgba(132, 180, 160, 0.18), transparent 24%),
      linear-gradient(180deg, #f3ead8 0%, #efe4d4 100%);
  }

  * {
    box-sizing: border-box;
  }

  body {
    margin: 0;
    min-width: 320px;
    color: var(--text);
    background: transparent;
  }

  button,
  input,
  textarea,
  select {
    font: inherit;
  }

  #root {
    min-height: 100vh;
  }
`;
export const breakpoints = {
    mobile: 640,
    tablet: 960
};
