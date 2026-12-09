# PRISM test scripts (Python + Playwright)

Install once: `pip install playwright && playwright install chromium`, and for audit.py `npm install axe-core` (set the AX path inside the file).

- `fuzz.py <url> <width> <seed>`: 260 random actions (keys, buttons, sliders, tabs) with a sample clip; reports runtime errors and invalid clip values (NaN, negative length). Options as environment variables: STEPS (default 260), SCHEME (dark or light), LANGSEL (language code, for example ar), TOUCH=1 (phone emulation). Use an http address when you set LANGSEL.
- `monkey.py <url> <width>`: clicks every button and dropdown in every editor tab.
- `layout.py <url> <width> <langs>`: switches languages and reports clipped or off-screen controls. Serve the app over http first (languages do not load from file://).
- `audit.py <url>`: axe-core accessibility audit of 20 screens in dark and light.
- `persist.py <url> <width> <seed>`: same random actions as fuzz.py, then saves, reloads the page and checks every clip is identical afterwards (finds data loss). Same options as fuzz.py.
