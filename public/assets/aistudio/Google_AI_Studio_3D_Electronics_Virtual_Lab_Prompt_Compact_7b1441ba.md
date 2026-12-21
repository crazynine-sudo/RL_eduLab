# PROMPT — 3D ELECTRONICS VIRTUAL LABORATORY

Act as an experienced electronics engineer, physics educator and senior React/TypeScript/Three.js developer. Build a **complete, working, university-level 3D virtual electronics laboratory**. It must be an interactive simulator, not a static design or mock-up.

## 1. Reference files
First inspect both attached examples: `Lab(3).html` and `Bektemirov_ElectronicsMT3.zip`. Understand their interface, code structure, 3D components, simulation engine, experiments, instruments, translations and tests. Reuse sound, working code where useful, but create a **clearly different visual design**. Do not assume a feature works until you verify it. Extend the project without unnecessary rewrites. After inspection, implement the solution; do not stop at a plan.

## 2. Five required laboratories
Create a separate, complete laboratory for each topic:
1. **Semiconductor diodes:** types, PN-junction structure, forward/reverse bias, operation and I–V characteristics. Include rectifier, Zener, Schottky, LED and photodiode examples.
2. **BJT and FET transistors:** NPN/PNP, JFET/MOSFET, structure, operation, operating regions, input/output/transfer characteristics. Include BJT static characteristics and a dedicated experiment showing how temperature changes parameters such as V_BE, I_C, leakage current and gain; explain bias drift, self-heating and thermal runaway.
3. **Rectifiers:** half-wave, full-wave and bridge circuits; operation, output waveforms, average/RMS voltage, ripple and capacitor filtering.
4. **TRIAC (simistor):** structure, terminals, triggering, latching/holding behavior and phase control; show how firing angle changes the output waveform.
5. **Electronic oscillators/generators:** RC, LC, Wien bridge and 555-based examples; explain feedback/oscillation and show how circuit values affect frequency and waveform.

## 3. Theory and experiment workflow
Every lab must provide, in both languages: objectives, prerequisites, clearly explained theory, terminology, device structure and operating principle, accurate circuit diagram, equations, symbol/unit definitions, model limitations, equipment, numbered procedure, adjustable parameters, expected observations, measurement table, live graphs, worked calculation, analysis, review questions and conclusion. Explain concepts before formulas. Render equations with KaTeX/MathJax; never display raw LaTeX. Keep circuit symbols, polarity, labels and connections technically correct.

Guide students step by step: what to connect or change, which control/instrument to use, what to observe and record, and why. Steps must relate to actual experiment actions. Include theory-versus-simulation comparison and explain possible errors.

## 4. Real 3D workbench and instruments
Create realistic, recognizable 3D models of the relevant diodes, transistors, TRIACs, resistors, capacitors, inductors, sources, breadboard, wires and test equipment. Show correct packages, terminals, polarity and component labels. Let users rotate/zoom the scene, select and inspect parts, place components, connect terminals, move/rotate components and assemble circuits. Provide a schematic linked to the 3D circuit.

Include functional DC/power sources, function generator, **oscilloscope and digital multimeter**. Users must be able to change voltage, resistance, capacitance, frequency, temperature and other relevant parameters; run, pause and reset experiments; take measurements; and see values and graphs update. The oscilloscope should show actual simulated waveforms with usable time/voltage scales and basic measurements (amplitude, period, frequency, RMS). Invalid wiring or probe placement must show a clear error, not a fabricated reading.

## 5. Scientific simulation
Use documented, topic-appropriate mathematical models: diode I–V (Shockley, with suitable limits); BJT operating-region and temperature model; FET output/transfer model; rectifier and capacitor charge/discharge behavior; TRIAC gate triggering and phase-control behavior; oscillator frequency and waveform based on circuit values. Show the model assumptions and limitations. A full SPICE engine is not required, but the implemented models must be physically meaningful and respond correctly to user changes.

Use SI units internally. Validate inputs and handle invalid values, polarity errors, division by zero and solver failures. Clearly distinguish **theoretical values**, **simulated results**, **instrument readings** and **conceptual illustrations**. Never use fake measurements, decorative static graphs or claim unsupported accuracy.

## 6. Uzbek and English
Provide a complete `UZ | EN` language switch for all navigation, theory, controls, component names, procedures, graphs, warnings, quizzes and reports. Use accurate natural Uzbek and English. Switching language must not reset the current lab, circuit, component positions, parameters, simulation or measurements. Use centralized translation data and preserve the selected language after reload.

## 7. Interface and learning tools
Create a distinctive, modern engineering-lab design—not a copy of either reference. Include navigation for Home, Theory, five Labs, Formula Library, Problem Solver, Tasks, Results/Reports and About. Use a clear workbench layout with 3D viewport, component tray, circuit area, parameter panel and measurement panels. Make it responsive and usable on desktop, tablet and phone. All buttons, sliders, tabs and controls must work; provide clear loading, empty, success and error states.

Add a searchable Formula Library and a Problem Solver with step-by-step calculations, units and Basic/Intermediate/Advanced levels. Add pre-lab questions, experiment tasks, quizzes and result analysis. Save experiment settings, measurements, graphs, observations and conclusions. Support CSV data export and reliable HTML/PDF lab reports.

## 8. Quality and delivery
Use the existing project stack when suitable; otherwise use maintainable React, TypeScript and Three.js. Keep components, experiments, physics models, diagrams, instruments, translations and reports modular. Test all five labs, model calculations, parameter-to-graph updates, circuit connections, instruments, language switching, saving/exporting and responsive layouts. Run available tests and production build; fix errors rather than hiding them.

**Strict requirements:** no unfinished placeholders, inactive buttons, fake data, generic inaccurate 3D parts, missing lab topics or raw LaTeX. Do not omit BJT temperature dependence or TRIAC firing-angle experiments. Preserve useful reference features while making the new design original. Do not truncate files or stop after writing a plan. State honestly any model simplifications and limitations.

Use isolated low-voltage experiments by default. Treat mains-voltage work as theory only and show appropriate warnings.

**Final deliverable:** a runnable application with complete source code, five fully working bilingual labs, realistic interactive 3D equipment, correct schematics, responsive simulations/graphs, functional instruments, detailed theory and procedures, formula/problem tools, assessments, saved results and working report exports. Begin by inspecting both reference files, then build and verify the complete application.
