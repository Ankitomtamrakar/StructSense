# **App Name**: SlabDesign Pro

## Core Features:

- Module & Input Management: Enables seamless switching between one-way and two-way slab design modules, manages collapsible input cards for geometry, material properties, and load definitions, and includes real-time input validation to prevent unrealistic data entries.
- Real-time Load Summary: Automatically calculates the self-weight of the slab and provides a dynamic, live-updating summary of total dead load, total live load, and factored design load.
- IS 456/SP-16 Design Engine: Performs all core client-side structural calculations, including bending moment, required steel reinforcement (Ast), deflection checks, and shear stress checks strictly adhering to IS 456:2000 and SP-16 guidelines for both slab types.
- Interactive Results & Checks Display: Presents comprehensive calculated design parameters, required and provided reinforcement details, and detailed deflection and shear check statuses in a clean, engineering-style table with color-coded (green/red) feedback for pass/fail conditions.
- AI Design Explainer Tool: A generative AI tool that analyzes calculation results and specific design checks (e.g., deflection or shear status) to provide clear, pedagogical explanations, clarify relevant IS 456/SP-16 code clauses, or offer context-specific design insights for learning purposes.
- Engineering Diagrams: Automatically generates and displays visual representations including Shear Force Diagrams, Bending Moment Diagrams, and a basic reinforcement layout schematic for improved understanding and verification.
- A4 PDF Design Report & Local Save: Allows users to generate and export a professional A4 PDF design report detailing project information, all inputs, calculation steps, and final results, and provides functionality to save and load project data locally using browser storage.

## Style Guidelines:

- Primary color: A professional steel blue (#476680) to be used for headers, interactive elements, and key visual accents, evoking a sense of reliability and engineering precision.
- Background color: A very light, subtle off-white with a hint of blue (#F8FAFB), providing a clean canvas that visually connects to the primary color while ensuring excellent readability for a light scheme.
- Accent color: A soft, cool gray-blue (#99B2B2) for secondary accents like subtle borders, dividers, or muted interactive states, providing gentle contrast and maintaining professionalism.
- Status indicators: Bright green (#26D926) for 'OK' or 'Safe' checks and clear red (#D92626) for 'Not OK' or 'Unsafe' conditions, providing immediate and unambiguous visual feedback.
- Headline and body font: 'Inter' (sans-serif) for its modern, neutral, and highly legible characteristics, suitable for detailed technical information and professional appearance.
- Use a set of professional, line-based, and minimal icons that are geometrically aligned with the engineering theme, providing clear visual cues without being overly decorative.
- Implement a fully responsive, card-based layout structure with ample spacing, subtle shadows on cards, and section headers underscored with the primary steel blue color to create a clean, organized, and modern interface adaptable to desktop and tablet.
- Incorporate subtle, smooth transitions for UI changes (e.g., module switching, card expansion) and a clear, elegant animated indicator when calculations are being performed after a button click, enhancing the interactive experience.