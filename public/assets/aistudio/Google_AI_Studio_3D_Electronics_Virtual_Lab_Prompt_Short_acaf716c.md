# PROMPT: BILINGUAL 3D ELECTRONICS VIRTUAL LABORATORY

## ROLE AND OBJECTIVE

Act as a senior multidisciplinary team with 20+ years of experience in semiconductor/electronics engineering, analog circuit design, numerical simulation, scientific instrumentation, Three.js/WebGL, React/TypeScript and technical education. Build or upgrade a **complete, reliable, university-level 3D Virtual Electronics Laboratory**. It must be a real interactive learning and simulation application—not a static mockup, decorative 3D scene or collection of inactive buttons.

The application must support **Uzbek and English throughout**. Every user-facing item must be translated: navigation, theory, terminology, circuit/device labels, controls, procedures, equations explanations, graphs, warnings, quizzes, validation messages and reports.

Create five complete laboratory modules:
1. **Semiconductor Diodes:** types, structure and operating principle.
2. **BJT and FET:** structure, operation, BJT static characteristics and temperature dependence of BJT parameters.
3. **Rectifiers:** circuits, operating principles and main characteristics.
4. **TRIAC (simistor):** structure and operating principle.
5. **Electronic Oscillators / Signal Generators:** circuits and operating principles.

Every module must include bilingual theory, rendered equations, correct circuit diagrams, detailed 3D devices, guided and interactive experiments, parameter controls, a real model-based simulation, measurements, graphs, analysis and assessment. Do not omit or reduce any module to text only.

## 1. INSPECT AND USE THE REFERENCE FILES

Before coding, inspect both supplied files completely:
- `Lab(3).html` — study its Uzbek/English switch, navigation, theory, 3D lab, formula library, problem solver, instruments, measurement controls, lab instructions, result storage and report-export workflow.
- `Bektemirov_ElectronicsMT3.zip` — inspect the actual source, dependencies and architecture. Pay particular attention to `src/scene3d/` (3D viewport and component models), `src/engine/` (MNA/DC/transient solvers, signal processing, switching and wiring validation), `src/experiments/` (catalogue, runner and instructions), `src/components/` (workbench, instruments, charts, reports), `src/i18n/` and `src/store/`; also inspect its scientific tests.

Reuse stable working code, solver logic, device models, components and interaction patterns where appropriate. Verify what is genuinely implemented; do not assume the reference already supports the five requested topics. Extend its architecture cleanly, preserve useful features and tests, and avoid unnecessary rewrites or competing solvers. Do **not** clone the reference design, branding, layout or exact styling: create a clearly distinct visual identity. First determine the existing stack and project state, make a concise implementation plan, then continue directly with implementation—do not stop at the plan.

## 2. DESIGN AND APPLICATION STRUCTURE

Create a polished, modern engineering-instrument environment with a distinctive design (for example, light/neutral graphite surfaces, navy text, controlled blue technical accents and restrained amber status colors). Use readable typography, clear hierarchy, precise spacing, subtle technical grid details and realistic 3D materials. Avoid copying the reference theme; avoid visual clutter, excessive gradients/neon, game-like styling and decorative animations.

Provide:
- Top bar: application identity, current experiment, `UZ | EN` selector, help and progress.
- Sidebar/navigation: Home, Theory, all five Labs, Formula Library, Problem Solver, Tasks, Results/Reports and About.
- Main content: theory or active experiment.
- Large interactive 3D workbench with a component/equipment tray.
- Component inspector showing selected part, terminals, model and live values.
- Simulation controls and schematic area.
- Measurement area with oscilloscope, multimeter, graphs and results.

Make the layout responsive on desktop, laptop, tablet and phone. Keep 3D and key controls usable on smaller screens. Provide meaningful loading, empty, success, warning and error states. All visible buttons, tabs, switches, sliders and inputs must work; include tooltips, keyboard focus, adequate contrast and touch support. Prevent translated text from clipping or overlapping graphs and controls.

## 3. COMPLETE UZBEK–ENGLISH LOCALIZATION

Use a visible global `UZ | EN` switch. Switching must be immediate, persist after reload and **must not reset or alter** the active experiment, circuit topology, component positions, selected device, parameters, simulation time/state, graph data or measurements. Use centralized typed translation dictionaries/content (or the project's existing i18n system), not scattered inline language conditions. Translate static and dynamic content, including errors, warnings, tooltips, chart legends, instructions, terminal labels, quiz feedback and reports. Use natural, technically accurate Uzbek and English; keep symbols, units and equation notation consistent. Do not mix languages except for standard symbols, units and device identifiers.

Use these exact topic labels:
- **UZ:** Yarimo‘tkazgichli diodlar: turlari, tuzilishi va ishlash prinsipi; Bipolyar va maydon tranzistorlari. Bipolyar tranzistorlarning statik xarakteristikalari va parametrlarining temperaturaga bog‘liqligi; To‘g‘rilagichlar: sxemasi, ishlash prinsipi va asosiy xarakteristikalari; Simistor: tuzilishi va ishlash prinsipi; Elektron generatorlar: sxemasi va ishlash prinsipi.
- **EN:** Semiconductor Diodes: Types, Structure and Operating Principle; Bipolar Junction and Field-Effect Transistors: BJT Static Characteristics and Temperature Dependence of Parameters; Rectifiers: Circuit Diagrams, Operating Principles and Main Characteristics; TRIAC: Structure and Operating Principle; Electronic Oscillators and Signal Generators: Circuit Diagrams and Operating Principles.

## 4. FIVE REQUIRED LABORATORY MODULES

### LAB 01 — SEMICONDUCTOR DIODES

**Theory:** Explain conductors/insulators/semiconductors; intrinsic/extrinsic materials; P/N doping, donors/acceptors, majority/minority carriers; PN-junction formation, diffusion, recombination, depletion region, built-in field and barrier; forward/reverse bias; I–V curve, leakage, breakdown, static/dynamic resistance and temperature effects. Cover rectifier, signal/switching, Zener, Schottky, LED, photodiode and varactor diodes. For each, show structure/distinction, symbol, polarity/current direction, characteristic curve, applications and limitations. Do not treat all types as electrically identical.

**Equations (render as mathematical notation):**
\[
I_D=I_S\left(e^{V_D/(nV_T)}-1\right),\quad V_T=\frac{kT}{q},\quad r_d\approx\frac{nV_T}{I_D},\quad P_D=V_DI_D
\]
For an LED series resistor: \(R=(V_S-V_F)/I_F\). Define every symbol, SI unit, assumption and validity range. Explain that Shockley is an idealized junction model; series resistance, high-level injection and breakdown need additional modeling.

**Experiments:**
1. **PN junction and bias:** interactive 3D cutaway showing P/N regions, depletion zone, fixed ions and carriers. Switch unbiased/forward/reverse states; adjust voltage; illustrate barrier and depletion-width changes. Distinguish conceptual carrier animation from quantitative transport simulation.
2. **Diode I–V:** build a controllable DC supply–resistor–diode circuit; vary voltage/resistance; measure forward and supported reverse behavior; plot model-driven I–V curves; show voltage, current, power and dynamic resistance; compare silicon, Schottky and Zener models where implemented. Curves must respond to model parameters.
3. **Zener regulator and LED:** adjustable Zener shunt regulator with series resistor/load; vary supply and load; show input/output voltage, Zener/load currents and power. Provide a separate LED circuit whose brightness follows simulated current. Warn on current/power limits; never imply an overstressed device is safe.

**3D assets:** realistic diode packages (polarity band), LED, photodiode, Zener, breadboard, resistors, DC supply, wires, probes, multimeter and oscilloscope. Show anode/cathode, symbol, model, ratings (only if known) and live values.

### LAB 02 — BIPOLAR AND FIELD-EFFECT TRANSISTORS

**Theory:** For BJT explain NPN/PNP structures, emitter/base/collector, doping, junction bias, carrier transport, cutoff/active/saturation, common-emitter (compare common-base/common-collector), input/output/transfer characteristics, gain and power. For FET explain JFET/MOSFET, N/P channels, enhancement/depletion modes where relevant, gate/drain/source, channel control, high input impedance, cutoff/linear(ohmic)/saturation regions and transfer/output curves. Compare BJT/FET according to application and conditions; do not claim one is universally better.

**BJT equations and curves:**
\[
I_B=f(V_{BE})\ (V_{CE}\text{ fixed}),\quad I_C=f(V_{CE})\ (I_B\text{ fixed}),\quad \beta=\frac{I_C}{I_B},\quad \alpha=\frac{I_C}{I_E}
\]
\[
I_E=I_C+I_B,\qquad P_D\approx V_{CE}I_C
\]
Let the student vary base current, collector-emitter voltage and temperature; generate input curves and output curve families for several base-current values. Show operating regions and selected graph-point values.

**Mandatory temperature-dependence study:** quantify and explain changes in \(V_{BE}\), \(I_C\), \(\beta\), leakage current, junction behavior, transconductance and saturation voltage when supported by the model. State that silicon \(V_{BE}\) often falls by roughly 2 mV/°C near typical operating points at approximately constant current—an approximate rule, not a universal constant. Explain leakage growth, device/current dependence of beta, bias-point shifts, power/self-heating, positive feedback and thermal runaway; explain stabilization with emitter resistance/bias networks. Provide a configurable educational 0–100 °C control (not a device rating), keep selected electrical conditions fixed for comparison, show at least two temperature curves and a table of temperature, \(V_{BE}\), \(I_B\), \(I_C\), beta, \(V_{CE}\), power and warnings. If self-heating is modeled, document \(\Delta T_J\approx P_D\theta_{JA}\), thermal resistance and limitations. Never claim full electrothermal/SPICE fidelity unless implemented and tested.

**Experiments:**
1. 3D NPN/PNP structure and operating modes; label terminals/junctions and show cutoff, active and saturation, with correct conventional-current/carrier directions.
2. Common-emitter BJT input/output static-characteristic test circuit, independent controls, parameter sweeps, measured curves and operating-region labels.
3. Temperature-dependence experiment with a documented transistor model; compare theoretical trends and simulated values; identify unstable/over-limit operation and compare an unstabilized bias circuit with emitter-resistor stabilization.
4. FET output curves by sweeping \(V_{DS}\) at fixed \(V_{GS}\), and transfer curves by sweeping \(V_{GS}\); identify cutoff/linear/saturation; show gate control, drain current, voltage and power. Distinguish MOSFET threshold voltage from the gate drive needed for low on-resistance.

**3D assets:** distinct realistic TO-92/TO-220-style BJT, MOSFET and JFET packages with correct or clearly documented pin layouts, breadboard/PCB, bias sources, resistors, probes and instruments. Do not use one generic 3-pin model for all transistors.

### LAB 03 — RECTIFIERS

**Theory:** explain AC/DC, sine waves, peak/peak-to-peak/average/RMS, rectification, half-wave, full-wave, center-tapped and bridge topologies, diode conduction paths/drops, ripple frequency/voltage, capacitor filtering, load effects, efficiency and limitations. Distinguish ideal equations from non-ideal diode/filter results.

For an ideal sinusoidal source of peak \(V_m\):
\[
\text{Half-wave: }V_{DC}=\frac{V_m}{\pi},\quad V_{RMS}=\frac{V_m}{2}
\]
\[
\text{Full-wave: }V_{DC}=\frac{2V_m}{\pi},\quad V_{RMS}=\frac{V_m}{\sqrt2}
\]
\[
f_r=f_{in}\ (\text{half-wave}),\quad f_r=2f_{in}\ (\text{full-wave}),\quad \Delta V_{pp}\approx\frac{I_{load}}{Cf_r}
\]
Explain ripple approximation assumptions. In a bridge, account for two conducting diode drops; do not apply the same drop count to every topology.

**Experiments:**
1. Half-wave: interactive low-voltage AC source, diode, load and probes; show both half-cycles and conduction interval; plot input/output voltage and load current; calculate average/RMS and compare with simulation.
2. Full-wave: center-tapped and bridge configurations where supported; highlight current paths for each half-cycle; compare waveforms, ripple frequency and average output.
3. Bridge + capacitor filter: vary capacitor, load and frequency; show capacitor charging/discharging; measure ripple, average/peak DC and load current; compare filtered/unfiltered outputs and show correct capacitance/load trends.

**3D assets:** AC source, diodes, bridge assembly, transformer if used, correctly polarized electrolytic capacitor, load, PCB/breadboard and instruments. Use isolated low-voltage AC by default—never live mains. State that this simulation is not instructions for working on mains circuits.

### LAB 04 — TRIAC (SIMISTOR)

**Theory:** explain bidirectional AC control, semiconductor structure, MT1/MT2/G terminals, bidirectional conduction, relation to antiparallel SCRs (while clarifying a TRIAC is one integrated device), gate triggering, triggering quadrants/polarity where modeled, latching/holding current, commutation near current zero, phase-angle control of resistive loads, applications and limitations. Do not confuse TRIAC with DIAC, SCR or diode.

For symmetrical phase control of a resistive load:
\[
V_{out,RMS}=V_{s,RMS}\sqrt{\frac{\pi-\alpha+\frac12\sin(2\alpha)}{\pi}},\quad V_{s,RMS}=\frac{V_m}{\sqrt2},\quad 0\leq\alpha\leq\pi
\]
\[P_{load}=\frac{V_{out,RMS}^2}{R_{load}}\]
State the symmetric-trigger/resistive-load assumptions; do not apply this formula uncritically to inductive or asymmetric cases.

**Experiments:**
1. 3D TRIAC package/structure, correctly labelled MT1/MT2/G, current directions in both half-cycles, triggering/latching/holding and educational I–V curve.
2. Low-voltage AC phase-control circuit with TRIAC, resistive load and gate trigger; vary firing angle, trigger timing and load; show source/load voltage and current, conduction intervals, trigger events and zero crossings; calculate RMS voltage/power from simulated waveform. Verify latching/holding/commutation. If model is simplified, label it event-driven/educational—not full SPICE.

**3D assets:** recognizable three-terminal TRIAC package (e.g. TO-220 form), gate circuit, low-voltage AC source, resistive lamp/load, oscilloscope and probes. Load brightness must follow simulated RMS power.

### LAB 05 — ELECTRONIC OSCILLATORS / SIGNAL GENERATORS

**Theory:** explain conversion of DC energy to periodic signals, positive feedback, frequency-selective networks, loop gain/phase, Barkhausen criterion, start-up, amplitude stabilization, frequency-setting elements, sinusoidal/non-sinusoidal circuits, RC/LC and relaxation oscillators, multivibrators, frequency, period, amplitude, phase, duty cycle, loading, tolerances and stability.

Provide these topologies as functional simulations where supported (otherwise label unsupported circuit as conceptual, never fake a live simulation):
- Wien-bridge RC oscillator: lead-lag network and gain condition.
- RC phase-shift oscillator: amplifier and phase-shift sections.
- At least one LC topology: Colpitts or Hartley, showing tank/feedback.
- RC relaxation oscillator or 555 astable: charging/discharging and switching.

**Equations:**
\[
|A\beta|=1,\quad \angle(A\beta)=2\pi m
\]
\[
f_{Wien}=\frac{1}{2\pi RC}\quad(\text{equal }R,C;\text{ ideal gain approx. }3)
\]
\[
f_{phase}\approx\frac{1}{2\pi RC\sqrt6}\quad(\text{three equal ideal RC sections})
\]
\[
f_{LC}=\frac{1}{2\pi\sqrt{LC_{eq}}},\qquad C_{eq}=\frac{C_1C_2}{C_1+C_2}\quad(\text{Colpitts})
\]
For 555 astable where that topology is implemented:
\[
f\approx\frac{1.44}{(R_A+2R_B)C},\quad T_H\approx0.693(R_A+R_B)C,\quad T_L\approx0.693R_BC
\]
Explain start-up and amplitude control, define symbols/units/assumptions, and note loading and real amplifier effects.

**Experiments:** Wien bridge (adjust R/C/gain; show stabilization if implemented; measure waveform, frequency, period, amplitude and theory/simulation difference); LC Colpitts/Hartley (change L/C; show tank/feedback and modeled waveform/frequency, loss/start-up assumptions); relaxation/555 astable (vary timing R/C/supply; animate capacitor charge/discharge and show output, high/low time, period, frequency and duty cycle). Include realistic function generator, oscillator board, IC/amplifier, R/C/L parts, controls, power supply and oscilloscope.

## 5. INTERACTIVE 3D WORKBENCH AND CIRCUITS

Use Three.js/WebGL or the existing 3D stack. The workbench must be a functional scene, not a background image. Support rotate/orbit, zoom, pan, select/tap, highlight, inspect, move, rotate, place/remove from tray, connect/disconnect compatible terminals, snap to pins and reset. Provide guided/preassembled and manual assembly modes, Auto Assemble, Reset, Clear (confirmation), Connection Check, Run, Pause, Stop/Reset and Single Step where meaningful.

Make detailed, recognizable component-specific models with appropriate shape, scale, pins, polarity markings, labels and materials (plastic, metal, glass, PCB). Include all diode types, BJT/FET packages, rectifier/transformer, TRIAC, R/C/L/potentiometer, breadboard/PCB, DC/AC supplies, function generator, multimeter, oscilloscope, wires and probes. Procedural geometry is acceptable; generic boxes, flat icons, emoji or placeholder spheres/cylinders are not final equipment. Keep performance suitable for ordinary student laptops.

Wires must attach to real terminals, snap correctly, show valid/invalid connections and avoid passing through parts where possible. Use consistent wire colors but never rely on color alone. Animate current direction only when known from the solver; never show current through an open/invalid circuit. Validate missing ground/reference, open/short circuits, incompatible terminals, incorrect meter placement and invalid values, and explain how to fix them. Schematic and 3D component selection should synchronize where feasible.

## 6. INSTRUMENTS AND MEASUREMENTS

Instruments must read the active simulation, never unrelated placeholder values.

**Digital multimeter:** realistic 3D device and supported DC voltage/current, AC voltage/current (true RMS only if implemented), resistance on de-energized circuits and continuity if implemented. Show range, units, resolution and overload/error. Enforce voltmeter-in-parallel, ammeter-in-series and ohmmeter only on isolated/de-energized circuits. Disconnected or incorrectly placed probes must produce an error, not plausible readings.

**Oscilloscope:** usable 3D device/UI with at least two channels (four if feasible), channel controls, V/div, time/div, trigger source/level/edge where implemented, pause/resume, zoom/pan, cursors, peak/peak-to-peak/average/RMS, frequency/period, and CSV waveform export. Display actual simulated time-domain data. Allow simultaneous relevant signals in rectifier/TRIAC experiments, terminal quantities in transistor experiments, and output/timing signals in oscillators.

**Supplies/function generator:** adjustable virtual sources with limits; function waveforms (sine/square/triangle etc.) only when supported by the source model; adjustable frequency, amplitude and DC offset. Show valid ranges and limits.

## 7. SIMULATION ENGINE AND SCIENTIFIC RELIABILITY

Extend the existing engine where sound. Keep clear separation of component models/validation, circuit topology or netlist, DC operating point, transient analysis, device equations, measurements, graphs, 3D interaction, experiment content and translations. Implement relevant DC analysis, sweeps and time-domain simulation. Required model behavior:
- Diodes: Shockley with numerical limiting; series resistance and Zener breakdown where required.
- BJT: documented nonlinear or piecewise model (e.g. simplified Ebers–Moll) for cutoff/active/saturation and temperature-dependent behavior; fixed-beta ideal switch is insufficient.
- FET: documented model (e.g. long-channel Shichman–Hodges) with correct cutoff/linear/saturation behavior.
- Rectifiers: diode-based source/load transient response and real capacitor charge/discharge.
- TRIAC: documented event-driven gate triggering, latching/holding and current-zero commutation.
- Oscillators: calculate/generate response from the selected circuit and R/C/L/gain/supply parameters.

A full SPICE engine is not mandatory if the architecture cannot support it; analytical, piecewise, numerical or event-driven educational models are acceptable **only when assumptions and limits are clearly shown**. Do not claim a higher fidelity than implemented. Use SI internally, validate inputs, handle zero/negative values, prevent division by zero/NaN/Infinity, choose suitable integration steps/tolerances, detect floating nodes, singularities and non-convergence, and show meaningful diagnostics. Do not silently invent values, measurements, ratings or physical behavior.

Label outputs distinctly as **Theoretical calculation**, **Numerical simulation**, **Virtual instrument measurement** or **Conceptual illustration**. Never present an illustration as measured or simulated data.

## 8. THEORY, PROCEDURES, EQUATIONS AND GRAPHS

Every experiment in both languages must include: introduction/objectives, prerequisites, terms, detailed beginner-friendly theory, device structure/principle, schematic, equations, variable meanings and SI units, assumptions/model limits, equipment, numbered procedure, parameter guidance, expected behavior, measurement table, graphs, worked calculation with units, theory-vs-simulation comparison, error sources, instrument/safety notes, review questions and conclusion task.

Explain the physical reason before introducing equations. Define every symbol, unit, approximation and applicability; include worked examples and connect formulas to controls/measurements. Render equations with KaTeX/MathJax or equivalent—never expose raw LaTeX. Preserve subscripts, superscripts and Greek symbols.

Circuit diagrams must use standard symbols, correct polarity, terminal/component labels and ground/reference, with valid wires and values. Link schematic and 3D components. Guided steps must state what to connect/change, which instrument/control to use, what to observe and record, and why. Let students mark steps complete only after relevant interaction or explicit confirmation—not merely opening a page.

Generate model/data-based graphs with labelled axes/units, legends, grid, readable scales, point inspection, zoom/reset and CSV export. Parameter changes and reruns must update results. Support theoretical-vs-simulated comparisons. Required curves/waveforms: diode I–V; BJT input/output curve families and temperature comparison; FET output and transfer curves; rectifier input/output/current and filtered/unfiltered ripple; TRIAC source/load waveforms at several firing angles; oscillator output and timing/capacitor waveforms.

## 9. FORMULA LIBRARY, PROBLEM SOLVER, ASSESSMENT AND REPORTS

Create a searchable Formula Library grouped by the five topics. Each entry needs a rendered equation, name, variable definitions, SI units, assumptions, applicability, short worked example and link to its experiment.

Create a Problem Solver for diode, BJT, FET, rectifier, TRIAC and oscillator problems. Show substitutions, conversions, intermediate steps and final units; do not skip important algebra. Include Basic, Intermediate and Advanced difficulty levels, consistent with implemented theory/models.

Each module needs a pre-lab check, conceptual questions, characteristic-curve interpretation, calculations, observation tasks and end-of-lab questions. Store records with experiment, date/time, circuit configuration, parameters, theoretical values, simulated measurements, graphs/data, observations and conclusion. Allow records to be reviewed, measurements exported to CSV and a structured HTML/PDF report generated reliably. Report sections: title, objective, theory, schematic, equipment, procedure, parameters, measurement table, graphs, sample calculations, theory/simulation comparison, discussion and conclusion. Do not claim saving/export succeeded unless it actually did; provide a clear empty state.

## 10. IMPLEMENTATION, STATE AND PERFORMANCE

Use the existing stack if suitable; otherwise use maintainable React + TypeScript + Vite + Three.js (or equivalent supported tools). Keep modules reusable and separated. Suggested organization (adapt to existing code rather than blindly restructuring):

```text
src/
  app/ components/ scene3d/ laboratories/
  simulation/ schematics/ instruments/ graphs/
  theory/ formulas/ assessments/ reports/
  i18n/ store/ utils/ tests/
```

Maintain one coherent state source for language, active lab/experiment, topology, components/wires, parameters, selection, instruments, simulation time/state, graphs/measurements, completed steps, assessment and records. Avoid mismatched duplicated state. Persist language and suitable progress/records locally. Keep the 3D scene responsive; avoid unnecessary rerenders, dispose unused Three.js resources, pause inactive animation loops and limit graph history. Do not store secrets or unnecessary personal data.

## 11. SAFETY

Use isolated low-voltage supplies by default; never use live mains as a default experiment. Label mains-related material as theory only. Warn on polarity mistakes, excess current/voltage/power, device-limit violations and invalid measurements. Show correct electrolytic capacitor and diode polarity. Make clear that simulation does not replace supervised real laboratory training and is not instruction for working on energized mains circuits.

## 12. VERIFICATION AND STRICT ACCEPTANCE RULES

Run available type checks, lint, production build and tests; fix implementation errors rather than suppressing them. Add scientific tests against analytical cases and stated approximations for: diode current/polarity/reverse behavior; BJT operating regions, curves and temperature response; FET regions/curves; ideal half/full-wave average/RMS; bridge diode-drop path; capacitor ripple trends; TRIAC firing-angle boundary/intermediate cases; oscillator frequencies; and invalid/non-convergent solver cases.

Test all five modules, experiments, camera/device interactions, component selection/movement/rotation, terminal connections, invalid wiring, parameter-to-output response, Run/Pause/Reset, graph updates, instrument readings, save/export, and language switching without losing experiment state. Inspect desktop/laptop/tablet/mobile layouts for clipping, overlap, equation/label readability, graph scaling and missing assets.

**Mandatory rules:**
- Build actual functionality, not just a mockup or static scene.
- All major controls must work; no dummy buttons, blank pages, fake data or unfinished placeholders.
- No fake measurements or static graphs unrelated to parameters.
- No generic placeholder 3D devices; use recognizable component-specific models.
- Do not omit BJT temperature-dependence or TRIAC firing-angle experiments.
- Do not replace correct schematics with decorative illustrations.
- Render equations; do not show raw LaTeX.
- Fully localize the application; language switching must preserve state.
- Preserve useful reference code/tests and do not truncate or half-write files.
- State simplifications and unsupported features honestly; provide a working scientifically valid alternative rather than pretending.
- Do not stop after a plan: implement, run checks, fix errors and report actual status.

## 13. FINAL DELIVERABLES

Deliver a runnable application and complete source code; five fully accessible bilingual modules; realistic interactive 3D equipment/workbench; correct schematics and supported wiring; documented model-based simulations; working oscilloscope/multimeter; detailed theory, rendered formulas, procedures and assessments; Formula Library and Problem Solver; responsive graphs, measurement tables, saved records and CSV/HTML/PDF exports; test/build results; and a concise list of genuine limitations distinguishing quantitative simulation from conceptual visualization.

**Begin by inspecting both supplied reference files and confirming their actual architecture. Then implement the complete application. Prioritize scientific correctness, device realism, real interactivity, clear beginner-friendly teaching and reliable Uzbek/English operation over decorative complexity.**
