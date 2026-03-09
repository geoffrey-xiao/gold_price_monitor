import { css } from '@emotion/react';
export const globalStyles = css `
  :root {
    color-scheme: light;
    --bg: #f4efe5;
    --bg-strong: #fbf7ef;
    --surface: rgba(255, 250, 242, 0.8);
    --surface-strong: rgba(255, 252, 246, 0.94);
    --surface-dark: rgba(59, 41, 16, 0.96);
    --border: rgba(95, 68, 24, 0.14);
    --border-strong: rgba(108, 79, 28, 0.24);
    --text: #1d150b;
    --muted: #6e5b44;
    --accent: #a46f1e;
    --accent-strong: #cf9736;
    --accent-soft: rgba(164, 111, 30, 0.12);
    --success: #17724b;
    --danger: #bc4b2b;
    --shadow: 0 24px 70px rgba(66, 46, 16, 0.09);
    --shadow-soft: 0 14px 30px rgba(66, 46, 16, 0.06);
    --radius-xl: 30px;
    --radius-lg: 22px;
    --radius-md: 16px;
    font-family: "Space Grotesk", "Avenir Next", "Segoe UI", sans-serif;
    background:
      radial-gradient(circle at top left, rgba(234, 194, 102, 0.22), transparent 30%),
      radial-gradient(circle at 80% 18%, rgba(255, 255, 255, 0.75), transparent 22%),
      linear-gradient(135deg, #f4eedf 0%, #efe6d7 42%, #eadfcd 100%);
  }

  * {
    box-sizing: border-box;
  }

  body {
    margin: 0;
    min-width: 320px;
    color: var(--text);
    background: transparent;
    font-feature-settings: "liga", "kern";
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
