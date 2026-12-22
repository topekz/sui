# Source analysis

The app covers three subjects:

- **Mechanics of Machines & Vibration (SEMM2223 / SKMM2223, UTM), Test 2.** Seven past papers and schemes from four semesters: 2020/21-1, 2021/22-1 (sets A and B), 2022/23-1 and 2022/23-2. Lecture notes: Chapter 5 (rotors), Chapter 6 (reciprocating masses), Flywheel and Vibration.
- **Differential Equations.** Notes for Chapters 1 to 5 with worked examples.
- **Applied Thermodynamics.** Lecture slides on steam and gas cycles, compressors, engines, refrigeration and psychrometry.

The files are not stored in this repository. The first part of this page is about balancing and flywheels; free vibration, Differential Equations and Applied Thermodynamics follow at the end.

## What the Test 2 papers show

- Every paper has three questions of 15 marks. The time is 90 minutes, except the online 2021/22 test (9.00 to 11.20).
- Q1 is always rotating balance, Q2 reciprocating engines (V or radial), Q3 turning moment and flywheels.
- Prerequisites used without explanation: moments, vector components, rpm to rad/s, area under a graph, disc inertia.

## What was not supplied

- An official course outline or topic weightings. The notes do state two learning outcomes, CLO3 (balancing) and CLO4 (flywheels).
- A formula sheet. Formulas are taken from the worked schemes and the lecture notes. The few standard results added to explain them are labelled "supporting theory" in the app.
- The topics of your Test 2. None of the seven past papers contains a vibration question. The app follows your message that vibration is in Test 2, so the default test mixes balancing, a flywheel and vibration. That mix is a guess: check it with your lecturer.
- Notes on forced vibration, isolation, two degrees of freedom and absorbers. The course outline lists them.

If you have any of these, compare them with the lesson list below before relying on the app for full coverage.

## Lessons and where they come from

| Id | Lesson | Level | Source |
|---|---|---|---|
| r1 | Unbalance and the rotating force | Foundation | 2020/21-1 Q1, 2022/23-2 Q1 |
| r2 | Dynamic forces on two bearings | Intermediate | 2020/21-1 Q1(i), 2021/22-1 Q1(a), 2022/23-1 Q1(i), 2022/23-2 Q1(a) |
| r3 | Balancing with two added masses | Exam level | 2021/22-1 Q1(b) |
| r4 | Total bearing load and safe speed | Exam level | 2022/23-1 Q1(ii), 2022/23-2 Q1(b)–(c), 2020/21-1 Q1(ii) |
| e1 | Primary and secondary forces | Foundation | Q2 of every paper, Chapter 6 notes |
| e4 | In-line engines and firing order | Exam level | Chapter 6 notes, in-line Examples 1 to 5 and Exercise Question 2 |
| e3 | Radial engines | Intermediate | 2021/22-1 Q2, 2022/23-2 Q2(A), Chapter 6 notes |
| e2 | V engines with direct and reverse cranks | Exam level | 2020/21-1 Q2, 2022/23-1 Q2, 2022/23-2 Q2(B) |
| f1 | Turning-moment diagrams and mean torque | Foundation | 2020/21-1 Q3(i), 2021/22-1 Q3(i), 2022/23-2 Q3(i)–(ii) |
| f2 | Energy fluctuation and inertia | Exam level | 2021/22-1 Q3(ii), 2022/23-1 Q3(i), 2022/23-2 Q3(iii)–(iv) |
| f3 | Sizing the flywheel | Intermediate | 2022/23-1 Q3, 2021/22-1 Q3(iii), 2022/23-2 Q3(v) |

## Formulas

| Formula | Expression | Source |
|---|---|---|
| Speed conversion | $\omega = \frac{2\pi N}{60}$ | All schemes |
| Rotating unbalance force | $F = mr\omega^2$ | 2020/21-1 Q1 |
| Eccentric rotor | $mr = M e$ | 2022/23-2 Q1 |
| Couple balance | $\sum mrd = 0$ | 2020/21-1 Q1, 2021/22-1 Q1 |
| Force balance | $\sum mr = 0$ | 2020/21-1 Q1 |
| Resultant and direction | $R = \sqrt{R_x^2 + R_y^2},\quad \theta = \tan^{-1}\left\|\frac{R_y}{R_x}\right\|$ | 2020/21-1 Q1 |
| Static bearing reactions | $\sum M = 0,\quad \sum F_y = 0,\quad W = mg$ | 2022/23-1 Q1, 2022/23-2 Q1 |
| Maximum total bearing force | $F_{max} = F_{dynamic} + R_{static}$ | 2022/23-2 Q1(b) |
| Limiting speed | $\omega_{max} = \sqrt{\frac{F_{max}}{mr}}$ | 2020/21-1 Q1(ii) |
| Crank radius and rod ratio | $r = \frac{\text{stroke}}{2},\qquad n = \frac{l}{r}$ | 2020/21-1 Q2 |
| Primary imaginary cranks | $F_{PD} = F_{PR} = \frac{mr\omega^2}{2}$ | 2021/22-1 Q2 |
| Secondary imaginary cranks | $F_{SD} = F_{SR} = \frac{mr\omega^2}{2n}$ | 2021/22-1 Q2 |
| Where to draw the four cranks | $\begin{array}{ll}PD: \theta & PR: 2\varphi - \theta\\ SD: 2\theta - \varphi & SR: 3\varphi - 2\theta\end{array}$ | Read from the diagrams in 2020/21-1 Q2 and 2021/22-1 Q2 |
| Angle between firings | $\theta = \frac{720^\circ}{N}\ \text{(4-stroke)},\qquad \theta = \frac{360^\circ}{N}\ \text{(2-stroke)}$ | Chapter 6 notes, Angle Interval |
| In-line engine forces | $F_P = \omega^2\left\|\sum mr\angle\theta\right\|,\qquad F_S = \frac{\omega^2}{n}\left\|\sum mr\angle2\theta\right\|$ | Chapter 6 notes, in-line examples |
| In-line engine couples | $M_P = \omega^2\left\|\sum mrd\angle\theta\right\|,\qquad M_S = \frac{\omega^2}{n}\left\|\sum mrd\angle2\theta\right\|$ | Chapter 6 notes, in-line examples |
| Radial engine unbalanced force | $F = k\,\frac{mr\omega^2}{2}$ | 2021/22-1 Q2, 2022/23-2 Q2 |
| Cycle time and production rate | $T_{cycle} = \frac{3600}{\text{products per hour}}$ | 2022/23-1 Q3, 2020/21-1 Q3 |
| Mean torque | $T_{mean} = \frac{\text{area under } T\text{–}\theta \text{ for one cycle}}{\theta_{cycle}}$ | 2021/22-1 Q3 |
| Power | $P = T_{mean}\,\omega$ | 2021/22-1 Q3(i), 2022/23-2 Q3(ii) |
| Coefficient of speed fluctuation | $\alpha = \frac{\omega_{max} - \omega_{min}}{\omega_{mean}},\quad \omega_{mean} = \frac{\omega_{max}+\omega_{min}}{2}$ | 2022/23-1 Q3(iii), 2020/21-1 Q3 |
| Highest and lowest speed | $\omega_{max} = \omega_{mean}\left(1 + \frac{\alpha}{2}\right),\quad \omega_{min} = \omega_{mean}\left(1 - \frac{\alpha}{2}\right)$ | Flywheel notes, Question 2(iii); 2022/23-2 Q3(iv) |
| Coefficient of fluctuation of energy | $\beta = \frac{E_{max} - E_{min}}{T_{mean}\,\theta_{cycle}}$ | Flywheel notes, Terms and Definition |
| Inertia from radius of gyration | $I = mk^2$ | Flywheel notes, second Type 1 example |
| Maximum fluctuation of energy | $\beta E = E_{max} - E_{min}$ | 2021/22-1 Q3(ii) |
| Inertia needed | $I = \frac{\beta E}{\alpha\,\omega_{mean}^2}$ | 2021/22-1 Q3(ii) |
| Flywheel share of the inertia | $I_{flywheel} = I_{overall} - I_{machine}$ | 2022/23-1 Q3(i) |
| Solid-disc flywheel | $I = \tfrac12 mr^2 = \tfrac12\,\rho\pi r^4 t$ | 2021/22-1 Q3(iii) |

## Check of the answer schemes

Each past question was recalculated independently. `match` means agreement within rounding, `corrected` means the scheme contains a mistake, `note` means the question itself is ambiguous. The numerical checks are in `tests/sources.test.ts`.

| Paper | Q | Asks for | Scheme | Recalculated | Status | Note |
|---|---|---|---|---|---|---|
| 2020/21-1 | Q1 | Dynamic bearing forces; speed at which a bearing fails | F_X 705.83 N, F_Y 315.81 N; 6387.5 rpm | F_X 706.2 N, F_Y 315.8 N; 6386 rpm | match | Rounding only. The scheme prints 0.00447 once where 0.0447 kg·m is meant. |
| 2020/21-1 | Q2 | V-10 out-of-balance forces; prediction for V-8 | 1768.6 N up at A, C, E; 3537.3 N down at B, D | 1768.6 N up; 3537.3 N down | match | These are forces **at the crank position drawn**. The true peak primary force during a turn is larger; see the V-engine lesson. |
| 2020/21-1 | Q3 | Unknown time, products per hour, inertia, disc size | t 0.2 s, 4500/h, I 5.73 kg·m², r 0.2926 m | t 0.2 s, 4500/h, total I needed 5.73 kg·m² | note | The question says the machine already has 10 kg·m². Only 5.73 kg·m² is needed **in total**, so no flywheel would be required. The scheme leaves the 10 kg·m² out, although the 2022/23-1 scheme does subtract the machine inertia. Ask your lecturer which reading is expected. |
| 2021/22-1 (A) | Q1 | Bearing forces with overhung discs; two balancing masses | F_P 271.4 N, F_Q 147.35 N; m_C 0.1795 kg at 261.8°, m_E 0.074 kg at 33.4° | F_P 271.3 N, F_Q 147.1 N; 0.1795 kg at 261.8°, 0.0745 kg at 33.4° | match |  |
| 2021/22-1 (A) | Q2 | 8-cylinder radial engine | F_PD 11 106.2 N, all others zero | 11 103 N, all others zero | match | Rounding of ω only. |
| 2021/22-1 (A) | Q3 | Mean torque, power, inertia, radius | 60 N·m, 3770 W, 19.1 kg·m², r 0.356 m | 60 N·m, 3770 W, 19.10 kg·m², r 0.356 m | match |  |
| 2021/22-1 (B) | Q1 | As set A with different numbers | Typed F_Q 1028.1 N and m_E 1.71 kg; red ink 585.9 N, 0.3577 kg at 26.56° | F_P 867.0 N, F_Q 585.6 N; m_C 0.85 kg at 268.1°, m_E 0.3606 kg at 26.3° | corrected | The typed values contain a slip (0.00126 used for 0.0126). The handwritten corrections are right. |
| 2021/22-1 (B) | Q2 | 8-cylinder radial engine | F_PD 15 349.9 N | 15 349 N | match |  |
| 2021/22-1 (B) | Q3 | Mean torque, power, inertia, radius | 60 N·m, 3141.6 W, 15.28 kg·m², r 0.345 m | 60 N·m, 3142 W, 15.28 kg·m², r 0.345 m | match |  |
| 2022/23-1 | Q1 | Dynamic and maximum total bearing forces | F_X 222.5 N, F_Y 1447.5 N; totals 609.6 N and 1830.5 N | F_X 222.1 N, F_Y 1447.2 N; totals 609.2 N and 1840.0 N | corrected | In the vertical-force line the scheme uses 19.5 kg for disc D. Mass was **added**, so it should be 20.5 kg, giving a static reaction of 392.8 N at Y rather than 383.0 N. |
| 2022/23-1 | Q2 | V-10 out-of-balance forces | 5263.8 N up at B, D; 10 527.6 N down at A, C, E | 5263.8 N up; 10 527.6 N down | match |  |
| 2022/23-1 | Q3 | Flywheel inertia, size, extra inertia for a tighter speed range | 3.34 kg·m², r 0.253 m, t 0.0633 m; add 7.3 kg·m² | 3.343 kg·m², r 0.2531 m, t 0.0633 m; add 7.29 kg·m² | match |  |
| 2022/23-2 | Q1 | Bearing forces, totals, choice of bearing | F_L 939.6 N, F_R 663.2 N; totals 1135.8 N and 859.4 N | F_L 937.7 N, F_R 668.1 N; totals 1133.9 N and 864.3 N | match | Rounding of mr to two figures only. Same bearing choice. |
| 2022/23-2 | Q2 | 6-cylinder radial against V-6 | Radial 18.90 kN; V-6 planes ¼ and −¾ mrω² | Radial 18.09 kN; V-6 planes ¼ and −¾ mrω² | corrected | With the stroke of 250 mm in the question, $6 \times \tfrac12 mr\omega^2 = 18\,094$ N, so 18.90 looks like swapped digits. The scheme’s typed text also says 125 mm stroke, but its working uses $n = 2$, which needs 250 mm. |
| 2022/23-2 | Q3 | Mean torque, power, inertia, max/min speed, disc size | 68 N·m, 17 090 W, 13.114 kg·m², r 0.291 m | 68 N·m, 17 090 W, 12.96 kg·m², r 0.2903 m, t 0.1452 m | corrected | The scheme’s own energy list gives $E_{max} - E_{min} = 3360\pi + 1849.6\pi = 5209.6\pi$ J, but it then uses the sum of the areas, $5273.6\pi$. It also labels $80.8\pi$ rad/s as the minimum speed; that is the **maximum** (253.8 rad/s). The minimum is $79.2\pi$ = 248.8 rad/s. |

## Check of the lecture notes

The worked examples used in the app were recalculated too. These slides contain a slip, and the app uses the corrected value. Checks are in `tests/notes.test.ts`.

| Where | Slide | Corrected | Why |
|---|---|---|---|
| Chapter 5, Example 1(b): dynamic force at X | 595 N at 74.4° | 512.1 N at 88.8° | The slide **adds** $(mr)_Y$ when it finds $(mr)_X$. The two bearings share the load, so Y must be **subtracted**. Quick check: the total of the loads is only 0.557 kg·m, so 0.603 at one bearing is impossible with both loads between the bearings. The lecturer’s own “Final question” (15.95 N at 315°) and all the past-paper schemes agree with subtracting. |
| Chapter 5, Example 1(b): static and maximum force | R_X 26.98 N, R_Y 12.26 N; maximum 622 N and 93.3 N | R_X 18.39 N, R_Y 11.04 N; maximum 530.5 N and 91.9 N | The free-body diagram uses 3g at A, but the question says 2 kg. |
| Chapter 6, in-line Example 3: primary couple | 0.002 kg·m², 87.73 N·m | 0.003464 kg·m², 152 N·m | The vertical sum is $-0.005 + 0.001\cos60^\circ + 0.003\cos60^\circ = -0.003$. The slide writes $-0.001$. The diagrams and the rest of the method are right. |
| Flywheel notes, second Type 2 example: flywheel inertia | 0.812 kg·m² | 0.182 kg·m² | Swapped digits: $0.614 - 0.432 = 0.182$. The next line of the slide uses the right value. |
| Flywheel notes, same example: disc size | d = 0.191 m, t = 0.0956 m | d = 0.220 m, t = 0.110 m for a solid disc | The slide uses $I = mr^2$ but takes the volume of a solid disc. Every past-paper scheme uses $I = \tfrac12mr^2$ for a disc. Ask your lecturer which one to use if the question does not say. |
| Flywheel notes, Terms and Definition | Work done per cycle = Tθ = P/ω = P/n | Work done per cycle = Tθ = P/n | $P/\omega$ is the mean **torque**, not the work per cycle. |
| Flywheel notes, Question 3(ii) | Asks for the coefficient of fluctuation of energy, answers 0.127 | α = 0.127 is the speed coefficient; β = 0.47 | Energy swing $40\omega$ over work per cycle $50 \times 1.7\omega = 85\omega$ gives $\beta = 0.47$. |

In-line Example 4, Example 2 (five cylinders) and the 15-mark exercise agree with the slides. For a four-stroke six-cylinder engine the order 1-2-3-6-5-4 balances fully; the other order written on that slide, 1-2-3-5-6-4, leaves both couples.

### Exercises the notes leave unanswered

| Exercise | Calculated answer |
|---|---|
| Chapter 5, Example 2 | (a) $m_C = 3.20$ kg at 128.7°, $m_D = 2.50$ kg at 323.1°. (b) On the bearings, X 39.8 N at 299.7° and Y 24.7 N at 216.9°. (c) Zero. Angles use the slide’s axes: 0° at the top, clockwise. |
| Chapter 5, Example 3 | $m_L = 0.142$ kg at 73.0°, $m_R = 0.110$ kg at 11.3°. |
| Chapter 5, Final question | (a) $m_C = 0.101$ kg at 108.4°, $m_E = 0.113$ kg at 351.9°. (b) $m_B = 0.20$ kg, removed at 90°. |
| Chapter 6, in-line Example 5 | Two-stroke, so 90° apart. $F_P = 0$, $F_S = 0$, $M_S = 0$, $M_P = 0.712\,r\omega^2$ N·m with $r$ in metres. |
| Chapter 6, radial Example 1 (6 cylinders) | $F_{PD} = 5552$ N along the crank; the other three sets are balanced. |
| Flywheel, Question 1 | $T_{mean} = 133.3$ N·m, power 8378 W, $I = 70.7$ kg·m². |
| Flywheel, Exercise 1 | 500 rpm, $\alpha = 0.02$, $T_{mean} = 20$ N·m, power 1047 W, $r = 0.289$ m. |
| Flywheel, Exercise 2 | $\Delta t = 0.1$ s, 6000 per hour, $\alpha = 0.0575$, 514.4 and 485.6 rpm, add 5.62 kg·m². |

### Ask the lecturer

1. **2020/21-1 Q3:** should the 10 kg·m² machine inertia be subtracted? If it is, no flywheel is needed.
2. **V-engine questions:** the schemes report forces at the crank position drawn. The peak primary force over a full turn is larger (1.5 mrω² for a 60° bank angle, at crank angle 90°). Does "maximum" mean the drawn position? The app follows the schemes and says so.
3. **Flywheel shape:** the notes use I = mr² in one disc example, the past-paper schemes use ½mr². Which one is expected when the question only says "disc"?

## The six practice questions

They are new questions with the past-paper structure, not copies. Each has five sets of numbers; the table shows the first.

| # | Question | Level | Modelled on | Marks | Final answers |
|---|---|---|---|---|---|
| 1 | Reading an unbalance | Basic concept | Concepts behind Q1 and Q2 of the past papers | 4 | (a) 270°; (b) two masses in different planes; (c) one common crank, one plane, no moment arm |
| 2 | Pick the flywheel formula | Formula choice | As the inertia step in Q3 of the past papers | 5 | (a) βE = Iαω²; (b) $I = \beta E/(\alpha\omega^2)$; (c) 28.5 kg·m² |
| 3 | Radial engine: unbalanced force | Basic calculation | As 2021/22-1 Q2 and 2022/23-2 Q2(A) | 6 | (a) n = 4; (b) 1918.7 N; (c) 5756 N, along the crank; (d) zero |
| 4 | V-6 engine: out-of-balance forces | Intermediate, several steps | As 2020/21-1 Q2 and 2022/23-1 Q2 | 15 | (a) 3; (b) 6632.4 N; (c) 3316.2 N up; (d) -1105.4 N (down); (e) -4421.6 N (down); (f) -6632.4 N (down); (g) No couple |
| 5 | Stamping press flywheel | Application | As 2022/23-1 Q3 and 2020/21-1 Q3 | 15 | (a) 0.15 s; (b) 43.33 N·m; (c) 541.1 J; (d) 3.534 kg·m²; (e) 0.2585 m; (f) 0.06462 m |
| 6 | Four-disc shaft: forces, loads and speed limit | Examination level | Combines 2022/23-1 Q1, 2022/23-2 Q1 and 2020/21-1 Q1(ii) | 15 | (a) 0.03617 kg·m; (b) 192.5°; (c) 892.4 N; (d) 1426.3 N; (e) 243.5 N; (f) 1669.8 N; (g) 2808.5 rpm, bearing X fails first |

## Free vibration (SEMM2223)

### Lessons

| Id | Lesson | Level | Source |
|---|---|---|---|
| v1 | Oscillation and natural frequency | Foundation | vibration notes, simple harmonic motion and free vibration |
| v2 | Finding the equation of motion | Intermediate | vibration notes, Example 1 by two methods |
| v3 | Equivalent systems | Exam level | vibration notes, equivalent system method |
| v4 | Damped free vibration | Exam level | vibration notes, Example 2 and Questions 4 and 5 |

### Formulas

| Formula | Expression | Source |
|---|---|---|
| Simple harmonic motion | $x = A\sin\omega t,\quad T = \frac{2\pi}{\omega},\quad f = \frac1T$ | Vibration notes |
| Natural frequency | $\omega_n = \sqrt{\frac{K}{M}} = \sqrt{\frac{g}{\delta}}$ | Vibration notes |
| Equation of motion | $M\ddot x + C\dot x + Kx = 0 \;\Leftrightarrow\; \ddot x + 2\zeta\omega_n\dot x + \omega_n^2x = 0$ | Vibration notes |
| Moments about the pivot | $\sum M_O = I_O\ddot\theta,\qquad x = a\theta$ | Vibration notes |
| Conservation of energy | $\frac{d}{dt}\left(\tfrac12M\dot x^2 + \tfrac12Kx^2\right) = 0$ | Vibration notes |
| Moving k, c or m along a lever | $K_{eq} = K\frac{a^2}{b^2},\quad C_{eq} = C\frac{a^2}{b^2},\quad M_{eq} = m\frac{a^2}{b^2}$ | Vibration notes |
| Beams and discs as a point mass | $\begin{gathered}M_{eq} = \frac{I_O}{b^2}\\ \text{beam hinged at end: } \frac m3;\quad \text{disc at rim: } \frac m2\end{gathered}$ | Vibration notes |
| Springs together | $\text{parallel: } K = K_1 + K_2 \qquad \text{series: } \frac1K = \frac1{K_1} + \frac1{K_2}$ | Vibration notes |
| Critical damping and damping ratio | $C_c = 2\sqrt{KM} = 2M\omega_n,\qquad \zeta = \frac{C}{C_c}$ | Vibration notes |
| Damped frequency and period | $\omega_d = \omega_n\sqrt{1-\zeta^2},\qquad T_d = \frac{2\pi}{\omega_d}$ | Vibration notes |
| Logarithmic decrement | $\ln\frac{X_0}{X_n} = \frac{n\,2\pi\zeta}{\sqrt{1-\zeta^2}}$ | Vibration notes |
| Quick estimate of damping | $\zeta \approx \frac{0.11}{n_{50\%}}$ | Vibration notes |

### Slips found in the files

The app uses the corrected value. Checks are in `tests/vibration.test.ts`.

| Where | File says | Corrected | Why |
|---|---|---|---|
| Vibration, Example 2 by Newton’s method | ωd 21.1 rad/s, Td 0.298 s, X₀/X₁ 11.45 | ωd 24.24 rad/s, Td 0.259 s, X₀/X₁ 8.35 | $25.58\sqrt{1-0.32^2} = 24.24$. The equivalent-system slides for the same example have the right values. |
| Vibration, Example 2, last line of Newton’s method | 16.36C and 654.5K | 16.36 and 654.5 | The values of C and K are already multiplied in, so the letters should have gone. |
| Vibration, Question 5(d) | a₀/a₁ = 0.027 | a₁/a₀ = 0.027 | The question asks for a₁/a₀, and a later peak must be smaller. The number is right; the label is upside down. |

### Exercise answers

| Exercise | Answer |
|---|---|
| Vibration, Question 4 | c = 179.3 N·s/m, as printed. |
| Vibration, Question 5 | 20 rad/s, 0.5, 0.363 s, $a_1/a_0 = 0.0266$, and 20 rad/s again for h = 0.2 m. |
| Vibration, past examination Q5(b) | $\omega_n = 11.18$ rad/s, $T_d = 0.678$ s, critical damping 894.4 N·s/m at D. |
| Past examination 2019/20-2 Q4(A): prove C = 2√(KM) | Start from $C = 2M\zeta\omega_n$. At critical damping $\zeta = 1$, and $\omega_n = \sqrt{K/M}$. So $C = 2M\sqrt{K/M} = 2\sqrt{KM}$. |

### Not covered

- Past examination 2019/20-2 Q4(B) is printed without a solution. A pulley with mass sits between two springs, so the lever and that pulley can move separately. Treating it as one degree of freedom needs an assumption the question does not state, so it is not solved here. Ask your lecturer.
- The course outline also lists forced vibration, vibration isolation, two degrees of freedom and absorbers. No notes for these were supplied, so they are not taught here.

### Practice questions

New questions in the style of the files. Each has several sets of numbers; the table shows the first.

| # | Question | Level | Modelled on | Marks | Final answers |
|---|---|---|---|---|---|
| 1 | What controls the vibration | Foundation | Concept check | 4 | (a) 2 times larger; (b) returns without oscillating; (c) the damper dissipates energy, so KE + PE is not constant |
| 2 | Machine on a spring | Foundation | Short calculation | 5 | (a) $k = mg/\delta$; (b) 19620 N/m; (c) 40.44 rad/s; (d) 0.1554 s |
| 3 | Beam on two springs | Intermediate | Like Example 1 in the notes | 6 | (a) 960 N/m; (b) 2.54 kg; (c) 3.094 Hz |
| 4 | Lever with a disc, springs and dampers | Exam level | Like Example 2 in the notes | 15 | (a) 11250 N/m; (b) 15.63 kg; (c) 26.83 rad/s; (d) 0.322; (e) 0.2473 s; (f) 8.474 |
| 5 | Damper size from a measured decay | Exam level | Like Question 4 in the notes | 15 | (a) 24 kg; (b) 1500 N/m; (c) 379.5 N·s/m; (d) 0.476; (e) 144.5 N·s/m |
| 6 | Crank lever with a pulley | Exam level | Like the past examination question in the notes | 15 | (a) 6125 N/m; (b) 35.13 kg; (c) 13.21 rad/s; (d) 0.4716; (e) 0.5396 s; (f) 927.7 N·s/m |

## Differential Equations

### Lessons

| Id | Lesson | Level | Source |
|---|---|---|---|
| d1 | Separable equations | Foundation | Chapter 1, separable equations and past Test 1 |
| d2 | Homogeneous equations | Intermediate | Chapter 1, homogeneous equations |
| d3 | Exact equations | Intermediate | Chapter 1, exact equations |
| d4 | Linear equations | Intermediate | Chapter 1, linear equations |
| d5 | Bernoulli equations | Exam level | Chapter 1, Bernoulli equations |
| d6 | First-order applications | Intermediate | Chapter 1, applications |
| d7 | Characteristic equation | Foundation | Chapter 2, homogeneous equations with constant coefficients |
| d8 | Undetermined coefficients | Intermediate | Chapter 2, method of undetermined coefficients |
| d9 | Variation of parameters | Exam level | Chapter 2, variation of parameters |
| d10 | Vibration and RLC circuits | Exam level | Chapter 2, applications |
| d11 | Laplace transforms | Intermediate | Chapter 3, transforms |
| d12 | Inverse transforms | Intermediate | Chapter 3, inverse transforms |
| d13 | Solving equations with Laplace | Exam level | Chapter 3, initial-value problems and systems |
| d14 | Fourier series | Intermediate | Chapter 4, Fourier series |
| d15 | Half-range series | Intermediate | Chapter 4, half-range series |
| d16 | Heat and wave equations | Exam level | Chapter 5, partial differential equations |

### Formulas

| Formula | Expression | Source |
|---|---|---|
| Separable equation | $\frac{dy}{dx} = g(x)h(y) \;\Rightarrow\; \int\frac{dy}{h(y)} = \int g(x)\,dx + C$ | Chapter 1 |
| Homogeneous substitution | $y = vx,\qquad \frac{dy}{dx} = v + x\frac{dv}{dx}$ | Chapter 1 |
| Test for an exact equation | $M\,dx + N\,dy = 0 \text{ is exact if } \frac{\partial M}{\partial y} = \frac{\partial N}{\partial x}$ | Chapter 1 |
| Linear equation, integrating factor | $y' + p(x)y = q(x),\quad \mu = e^{\int p\,dx},\quad \mu y = \int\mu q\,dx$ | Chapter 1 |
| Bernoulli substitution | $\begin{gathered}y' + b(x)y = c(x)y^n,\quad z = y^{1-n}\\ \Rightarrow\; z' + (1-n)bz = (1-n)c\end{gathered}$ | Chapter 1 |
| Newton’s law of cooling | $\frac{dT}{dt} = -k(T - T_s) \;\Rightarrow\; T = T_s + (T_0 - T_s)e^{-kt}$ | Chapter 1, applications |
| Growth and decay | $\frac{dx}{dt} = kx \;\Rightarrow\; x = x_0e^{kt}$ | Chapter 1, applications |
| RL circuit | $L\frac{dI}{dt} + RI = E \;\Rightarrow\; I = \frac ER + Ce^{-Rt/L}$ | Chapter 1, applications |
| Characteristic equation | $ay'' + by' + cy = 0 \;\to\; am^2 + bm + c = 0$ | Chapter 2 |
| General solution | $y = y_h + y_p$ | Chapter 2 |
| Undetermined coefficients | $\begin{array}{c\|c} f(x) & \text{try } y_p\\\hline \text{polynomial, degree } n & x^r(B_nx^n+\dots+B_0)\\ Ce^{\alpha x} & x^r(Pe^{\alpha x})\\ C\cos\beta x\text{ or }C\sin\beta x & x^r(P\cos\beta x+Q\sin\beta x)\end{array}$ | Chapter 2 |
| Variation of parameters | $y_p = uy_1 + vy_2,\quad u = -\int\frac{y_2f}{aW}dx,\quad v = \int\frac{y_1f}{aW}dx$ | Chapter 2 |
| Spring–mass equation | $my'' + by' + ky = f(t)$ | Chapter 2, applications |
| RLC circuit | $L\frac{d^2q}{dt^2} + R\frac{dq}{dt} + \frac qC = E(t),\qquad I = \frac{dq}{dt}$ | Chapter 2, applications |
| Transform table | $\begin{array}{c\|c\|c\|c} f & F(s) & f & F(s)\\\hline a & a/s & \sin at & \frac{a}{s^2+a^2}\\ t^n & n!/s^{n+1} & \cos at & \frac{s}{s^2+a^2}\\ e^{at} & \frac{1}{s-a} & \sinh at & \frac{a}{s^2-a^2}\\ & & \cosh at & \frac{s}{s^2-a^2}\end{array}$ | Chapter 3 |
| First shift | $\mathcal L\{e^{at}f(t)\} = F(s-a)$ | Chapter 3 |
| Multiplying by t | $\mathcal L\{t^nf(t)\} = (-1)^n\frac{d^nF}{ds^n}$ | Chapter 3 |
| Unit step and second shift | $\mathcal L\{f(t-a)H(t-a)\} = e^{-as}F(s),\qquad \mathcal L\{H(t-a)\} = \frac{e^{-as}}{s}$ | Chapter 3 |
| Dirac delta | $\mathcal L\{\delta(t-a)\} = e^{-as},\quad \mathcal L\{f(t)\delta(t-a)\} = e^{-as}f(a)$ | Chapter 3 |
| Partial fractions | $\frac{P(s)}{(s-a)(s^2+b^2)} = \frac{A}{s-a} + \frac{Bs+C}{s^2+b^2}$ | Chapter 3 |
| Convolution | $\mathcal L^{-1}\{F(s)G(s)\} = \int_0^t f(u)\,g(t-u)\,du$ | Chapter 3 |
| Transform of a derivative | $\mathcal L\{y'\} = sY - y(0),\qquad \mathcal L\{y''\} = s^2Y - sy(0) - y'(0)$ | Chapter 3 |
| Fourier coefficients | $\begin{gathered}f = \frac{a_0}2 + \sum_{n=1}^\infty\left(a_n\cos\frac{n\pi x}l + b_n\sin\frac{n\pi x}l\right)\\ a_n = \tfrac1l\textstyle\int_{-l}^{l}f\cos\tfrac{n\pi x}l\,dx\\ b_n = \tfrac1l\textstyle\int_{-l}^{l}f\sin\tfrac{n\pi x}l\,dx\end{gathered}$ | Chapter 4 |
| Even and odd shortcut | $\begin{gathered}\text{even: } b_n = 0,\ a_n = \tfrac2l\int_0^lf\cos\tfrac{n\pi x}l\,dx\\ \text{odd: } a_n = 0,\ b_n = \tfrac2l\int_0^lf\sin\tfrac{n\pi x}l\,dx\end{gathered}$ | Chapter 4 |
| Half-range series | $\begin{gathered}\text{cosine: } a_n = \tfrac2l\int_0^lf\cos\tfrac{n\pi x}l\,dx\\ \text{sine: } b_n = \tfrac2l\int_0^lf\sin\tfrac{n\pi x}l\,dx\end{gathered}$ | Chapter 4 |
| Heat equation, ends at zero | $u_t = \alpha^2u_{xx} \;\Rightarrow\; u = \sum_{n=1}^\infty B_n\sin\frac{n\pi x}L\,e^{-(n\pi\alpha/L)^2t}$ | Chapter 5 |
| Wave equation, fixed ends | $\begin{gathered}u_{tt} = c^2u_{xx} \;\Rightarrow\\ u = \sum_{n=1}^\infty\left(A_n\cos\frac{n\pi ct}L + B_n\sin\frac{n\pi ct}L\right)\sin\frac{n\pi x}L\end{gathered}$ | Chapter 5 |
| D’Alembert’s formula | $u = \tfrac12\left[f(x+ct) + f(x-ct)\right] + \frac1{2c}\int_{x-ct}^{x+ct}g(s)\,ds$ | Chapter 5 |

### Slips found in the files

The app uses the corrected value. Checks are in `tests/de.test.ts`.

| Where | File says | Corrected | Why |
|---|---|---|---|
| Chapter 1, linear equations, handwritten solution of Example 1 | ∫e^(2x) dx = 2e^(2x), so y = 2e^x/x + … | ∫e^(2x) dx = ½e^(2x), so y = e^x/(2x) + C/(xe^x) | Integration divides by the number in the power. The printed answer is right. |
| Techniques sheet, partial fractions example | ln(x + 2) appears twice | The second one should be ln(x − 2) | The two brackets are (x + 2) and (x − 2), so each logarithm takes its own bracket. |

### Exercise answers

| Exercise | Answer |
|---|---|
| Chapter 1, population: 25 000 in 1960, 30 000 in 1970, in 2000? | $25\,000\times1.2^4 = 51\,840$. |
| Chapter 1, buttermilk: 25 to 15 °C in 20 min at 0 °C, when 5 °C? | After 63.0 minutes. |
| Chapter 1, time of death: room 70 °F, 80 °F at noon, 75 °F at 1 pm, 98.6 °F when alive | $k = \ln2$ per hour. $28.6 = 10e^{kt}$ gives 1.52 h before noon, about 10:29 am. |
| Chapter 1, porridge: 25 °C room, 80 to 40 °C in 15 min, after 1 hour? | $25+55(15/55)^4 = 25.3$ °C. |
| Chapter 1, cake: 24 °C room, 180 to 60 °C in 30 min, when 38 °C? | After 49.3 minutes. |
| Chapter 1, bacteria: 200 growing at rate 0.37 per hour, when 1000? | $t = \ln5/0.37 = 4.35$ hours. |
| Chapter 1, y′ = ky²: 60 g to 20 g in ½ hour, after 1 hour? | $1/y = 1/60+t/15$, so 12 g is left. |
| Chapter 5, Example 1 | Worked in full, because the notes leave the steps blank. |
| Chapter 5, Example 5 | Worked in full. |
| Chapter 5, Example 2 (insulated ends, u(x, 0) = x) | $u = \dfrac L2+\sum\dfrac{2L}{n^2\pi^2}\left((-1)^n-1\right)\cos\dfrac{n\pi x}L\,e^{-(n\pi\alpha/L)^2t}$. |
| Chapter 5, exercise: separate the wave and Laplace equations | Wave: $X''-\lambda X = 0$, $T''-c^2\lambda T = 0$. Laplace: $X''-\lambda X = 0$, $Y''+\lambda Y = 0$. |

### Not covered

- The files give no marks or weightings for this course, so the 60-mark set is this app’s own balance of the five chapters.
- Many chapter exercises have no printed answer. The answers here were worked out for this app and checked by substituting back.
- Laplace’s equation on a plate (Chapter 5, Example 6), Lotka–Volterra and falling with resistance are in the notes but do not have an animation here.

### Practice questions

New questions in the style of the files. Each has several sets of numbers; the table shows the first.

| # | Question | Level | Modelled on | Marks | Final answers |
|---|---|---|---|---|---|
| 1 | Which method? | Foundation | Naming the type | 4 | (a) separable; (b) $x^{3}$; (c) $z = y^{-3}$ |
| 2 | Cooling | Foundation | Like the cooling exercises in Chapter 1 | 5 | (a) 55 °C; (b) 0.08662 per min; (c) 29.09 °C; (d) 21.9 min |
| 3 | First-order initial-value problem | Intermediate | Short full solution | 6 | (a) $e^{2x}$; (b) $e^{5x}$; (c) 4; (d) $y = e^{3x}+4e^{-2x}$ |
| 4 | Damped spring with a constant push | Exam level | Like the vibration problems in Chapter 2 | 15 | (a) $\alpha = -3$; (b) $\beta = 4$; (c) 0.2 m; (d) 0.1 m; (e) 0.025 m; (f) 0.2081 m |
| 5 | Initial-value problem by Laplace transform | Exam level | Like Example 24 in Chapter 3 | 15 | (a) $\frac{2}{s-3}$; (b) $4s-7$; (c) 4; (d) -1; (e) 1; (f) $y = 4e^{t}-e^{2t}+e^{3t}$ |
| 6 | Heat in a rod | Exam level | Like Example 1 in Chapter 5 | 15 | (a) zero or positive values give only X = 0; (b) 1.571 per m; (c) 22.21 per s; (d) 3.82 °C; (e) -1.91 °C; (f) 1.406 °C |

## Applied Thermodynamics

### Lessons

| Id | Lesson | Level | Source |
|---|---|---|---|
| t1 | The Rankine cycle | Foundation | Steam cycles part 1, Example 10-1 |
| t2 | Real turbines, superheat and reheat | Intermediate | Steam cycles parts 1 and 2 |
| t3 | Regeneration: feed heaters | Exam level | Steam cycles part 2 |
| g1 | Simple gas turbine | Foundation | Gas turbine cycles, Example 9.1 |
| g2 | Improving the gas turbine | Exam level | Gas turbine cycles parts 2 and 3 |
| c1 | Reciprocating compressor | Foundation | Positive displacement machines part 1 |
| c2 | Clearance volume | Intermediate | Positive displacement machines part 2 |
| c3 | Multistage compression | Intermediate | Positive displacement machines part 3 |
| i1 | Otto and Diesel cycles | Intermediate | Internal combustion engines part 1 |
| i2 | Engine performance and the Morse test | Intermediate | Internal combustion engines part 2 |
| h1 | Vapour-compression refrigeration | Foundation | Refrigeration parts 1 and 2 |
| h2 | Flash chamber and two-stage compression | Exam level | Refrigeration part 2 |
| p1 | Moist air | Foundation | Psychrometry part 1 and additional notes |
| p2 | Air-conditioning processes | Intermediate | Psychrometry part 2 |

### Formulas

| Formula | Expression | Source |
|---|---|---|
| State after expansion | $x = \frac{s - s_f}{s_{fg}},\qquad h = h_f + x\,h_{fg}$ | Steam cycles |
| Pump work | $w_p = v(P_2 - P_1)$ | Steam cycles |
| Rankine cycle | $w_T = h_3 - h_4,\quad q_{in} = h_3 - h_2,\quad \eta = \frac{w_T - w_p}{q_{in}}$ | Steam cycles |
| Specific steam consumption, work ratio | $ssc = \frac{3600}{w_{net}},\qquad WR = \frac{w_{net}}{w_T}$ | Steam cycles |
| Isentropic efficiency | $\eta_T = \frac{h_{in}-h_{out}}{h_{in}-h_{out,s}},\qquad \eta_C = \frac{h_{out,s}-h_{in}}{h_{out}-h_{in}}$ | Steam cycles |
| Reheat | $w_T = (h_1-h_2)+(h_3-h_4),\qquad q_{in} = (h_1-h_6)+(h_3-h_2)$ | Steam cycles |
| Bleed to an open feed heater | $y\,h_{bleed} + (1-y)h_{in} = h_{out},\quad y = \frac{h_{out}-h_{in}}{h_{bleed}-h_{in}}$ | Steam cycles |
| Isentropic temperature change of a gas | $\frac{T_2}{T_1} = r_p^{(\gamma-1)/\gamma}$ | Gas turbine cycles |
| Gas turbine performance | $w_{net} = c_{pg}(T_3-T_4) - c_{pa}(T_2-T_1),\quad \eta = \frac{w_{net}}{c_{pg}(T_3-T_2)}$ | Gas turbine cycles |
| Work ratio | $WR = \frac{w_{net}}{w_T}$ | Gas turbine cycles |
| Heat exchanger (thermal ratio) | $TR = \frac{T_5-T_4}{T_9-T_4}$ | Gas turbine cycles |
| Polytropic compression | $\frac{T_2}{T_1} = \left(\frac{p_2}{p_1}\right)^{(n-1)/n}$ | Positive displacement machines |
| Indicated power of a compressor | $\dot W = \frac{n}{n-1}\dot mR(T_2-T_1)$ | Positive displacement machines |
| Isothermal power and efficiency | $\dot W_{iso} = \dot mRT_1\ln\frac{p_2}{p_1},\qquad \eta_{iso} = \frac{\dot W_{iso}}{\dot W}$ | Positive displacement machines |
| Volumetric efficiency | $\eta_v = 1 - \frac{V_c}{V_s}\left[\left(\frac{p_2}{p_1}\right)^{1/n}-1\right]$ | Positive displacement machines |
| Multistage compression | $\text{ratio per stage} = \left(\frac{p_{z+1}}{p_1}\right)^{1/z},\qquad \dot W = z\frac{n}{n-1}\dot mR(T_i-T_1)$ | Positive displacement machines |
| Otto cycle | $\eta = 1-\frac{1}{r_v^{\gamma-1}},\qquad r_v = \frac{V_s+V_c}{V_c}$ | Internal combustion engines |
| Diesel cycle | $q_{in} = c_p(T_3-T_2),\quad q_{out} = c_v(T_4-T_1),\quad \eta = 1-\frac{q_{out}}{q_{in}}$ | Internal combustion engines |
| Brake power and brake mean effective pressure | $bp = 2\pi NT,\quad T = WR,\qquad p_{b} = \frac{bp}{A\,L\,n\,N/2}$ | Internal combustion engines |
| Engine efficiencies | $\eta_{BT} = \frac{bp}{\dot m_f Q_{net}},\quad sfc = \frac{\dot m_f}{bp},\quad \eta_M = \frac{bp}{ip}$ | Internal combustion engines |
| Morse test | $I = nB - \sum_{i=1}^{n}B_i$ | Internal combustion engines |
| Vapour-compression cycle | $\begin{gathered}q_L = h_1-h_4,\ \ w = h_2-h_1,\ \ h_4 = h_3\\ COP_R = \frac{q_L}{w},\quad COP_{HP} = \frac{h_2-h_3}{w}\end{gathered}$ | Refrigeration and heat pumps |
| Refrigeration capacity | $\dot Q_L = \dot m(h_1-h_4),\qquad \dot m = \frac{b\,e\,N\,\eta_vV_s}{v_1}$ | Refrigeration and heat pumps |
| Flash chamber | $\begin{gathered}x = \frac{h_6-h_f}{h_{fg}},\quad q_L = (1-x)(h_1-h_8)\\ h_9 = xh_g+(1-x)h_2\end{gathered}$ | Refrigeration and heat pumps |
| Humidity | $\phi = \frac{P_v}{P_g},\qquad \omega = 0.622\frac{P_v}{P-P_v}$ | Psychrometry |
| Enthalpy of moist air | $h = 1.005\,T + \omega h_g$ | Psychrometry |
| Balance on an air-conditioning process | $\dot Q = \dot m_a(h_2-h_1),\qquad \dot m_w = \dot m_a(\omega_2-\omega_1),\qquad \dot m_a = \frac{\dot V}{v}$ | Psychrometry |
| Adiabatic mixing | $\omega_3 = \frac{\dot m_{a1}\omega_1+\dot m_{a2}\omega_2}{\dot m_{a1}+\dot m_{a2}},\qquad h_3 = \frac{\dot m_{a1}h_1+\dot m_{a2}h_2}{\dot m_{a1}+\dot m_{a2}}$ | Psychrometry |

### Slips found in the files

The app uses the corrected value. Checks are in `tests/thermo.test.ts`.

| Where | File says | Corrected | Why |
|---|---|---|---|
| Gas turbine exercise (ratio 5, 550 °C) | Power 374.46 MW, and 363.22 MW after 97% | Net output about 506 kW | The slide multiplies the flow by the whole turbine work, and prints MW for kW. The compressor takes 214.9 of the 249.6 kJ/kg, so only the difference reaches the generator. |
| Three-stage compressor example | 24.2 kW | 25.6 kW | The suction is at 32 °C (305 K). The slide puts the outside temperature, 288 K, in the power formula. See “Three stages, suction warmer than outside” in the animated tutor. |
| Refrigeration, Example 14.5 (iii) | Motor power 22.8 kW | 25.4 kW | The question gives a mechanical efficiency of 90%. The slide does not divide by it. |
| Steam cycles, Example 10-3 | h₂ = 198.83 kJ/kg | 194.83 kJ/kg | $191.81+3.02 = 194.83$. |
| Refrigeration, ammonia example (iv) | 1077.2 kJ/kg on one slide | 1087.2 kJ/kg | The other slides of the same example use 1087.2, and the printed COP agrees with that. |

### Exercise answers

| Exercise | Answer |
|---|---|
| Steam, 4 MPa and 30 kPa: ideal, 80% turbine, superheated, open heater | 30.0%, 24.0%, 33.3% and about 35%. |
| Three-stage compressor, ratio 8: ratio of each stage? | $8^{1/3} = 2$. |
| Two-shaft gas turbine | 1.65 bar between the turbines, net 74 kJ/kg, work ratio 0.20, efficiency 19%. |
| Refrigeration, Example 14.5 | 0.787 kg/s, 122.4 kW, motor 25.4 kW. |
| Psychrometry, dew point at 20 °C and 75% | $P_v = 0.75(2.3392) = 1.754$ kPa, so 15.4 °C. |
| Psychrometry, wet bulb 15 °C, dry bulb 25 °C, 101.325 kPa | $\omega_2 = 0.01065$, $\omega_1 = 0.00653$, $\phi = 33.2\%$, $h = 41.8$ kJ/kg. |

### Not covered

- No past test papers, marks or course outline for Applied Thermodynamics were in the files. The 60-mark set is this app’s own balance of the slides.
- The app does not contain full steam or refrigerant tables. Each question prints the values it needs. Practise reading the tables from your own copy.
- Closed feed heaters with several bleeds, two-shaft plants with reheat and absorption refrigeration are described but not animated.

### Practice questions

New questions in the style of the files. Each has several sets of numbers; the table shows the first.

| # | Question | Level | Modelled on | Marks | Final answers |
|---|---|---|---|---|---|
| 1 | Three quick ideas | Foundation | Concept check | 4 | (a) 4.2; (b) 4; (c) keeps the steam dry and protects the blades |
| 2 | Single-stage air compressor | Foundation | Short calculation | 5 | (a) 1.807 kg/min; (b) 441.7 K; (c) 5.57 kW |
| 3 | Moist air in a room | Intermediate | Like the room example in the slides | 6 | (a) 2.548 kPa; (b) 0.01626 kg/kg; (c) 71.71 kJ/kg; (d) 67.24 kg |
| 4 | Steam plant with real machines | Exam level | Like the 4 MPa example and Example 10-2 in the slides | 15 | (a) 0.901; (b) 2393.4 kJ/kg; (c) 894.7 kJ/kg; (d) 5.072 kJ/kg; (e) 28.2%; (f) 4.047 kg/kWh; (g) 17.79 MW |
| 5 | Open-cycle gas turbine | Exam level | Like Example 9.1 in the slides | 15 | (a) 530.8 K; (b) 582.9 K; (c) 694.8 K; (d) 128.4 kJ/kg; (e) 2568.7 kW; (f) 23.6% |
| 6 | Refrigerator with a real compressor | Exam level | Like the R-134a examples in the slides | 15 | (a) 143.7 kJ/kg; (b) 284.4 kJ/kg; (c) 3.623 kW; (d) 11.5 kW; (e) 15.12 kW; (f) 3.17 |
