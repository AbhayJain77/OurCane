OurCane: Automated Image Captioning in Codebases for Web Accessibility

OurCane is an AI-powered codebase/repository scanner and editor that enhances image accessibility in websites.
It automatically generates and inserts WCAG-compliant alt tags for images in HTML, React, or other web projects.

✨ Features

🔍 Automated Codebase Scanning
Detects image elements across large codebases without breaking existing structure.

🧠 AI-Powered Image Captioning
Integrates BLIP for accurate image caption generation.

🤖 Context-Aware Editing
Uses Gemini LLM + Babel code parsing to insert alt attributes in a non-destructive way.

♿ Accessibility First
Ensures compliance with WCAG standards, improving inclusivity and SEO.

📂 Project Structure

OurCane/
│── src/ # Main source code
│ ├── scanner/ # Codebase scanning utilities
│ ├── captioning/ # BLIP image captioning integration
│ ├── editor/ # Babel + Gemini-powered non-destructive editing
│── examples/ # Sample projects and test cases
│── README.md # Project documentation
│── requirements.txt # Python dependencies
