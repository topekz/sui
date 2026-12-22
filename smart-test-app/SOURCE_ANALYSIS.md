# Source analysis

Everything the app teaches comes from the seven supplied PDFs: Test 2 papers and answer schemes for SEMM2223 / SKMM2223 Mechanics of Machines & Vibration (UTM). They cover four semesters: 2020/21-1, 2021/22-1 (sets A and B), 2022/23-1 and 2022/23-2.

## What the papers show

- Every paper has three questions of 15 marks. The time is 90 minutes, except the online 2021/22 test (9.00 to 11.20).
- Q1 is always rotating balance, Q2 reciprocating engines (V or radial), Q3 turning moment and flywheels.
- Prerequisites used without explanation: moments, vector components, rpm to rad/s, area under a graph, disc inertia.

## What was not supplied

- An official syllabus or course outline, learning outcomes, or topic weightings.
- A formula sheet. Formulas are taken from the worked schemes. The few standard results added to explain them are labelled "supporting theory" in the app.
- Any vibration question. The course title includes vibration, but past Test 2 papers do not test it, so the app does not teach it.

If you have any of these, compare them with the lesson list below before relying on the app for full coverage.

## Lessons and where they come from

| Id | Lesson | Level | Source |
|---|---|---|---|
| r1 | Unbalance and the rotating force | Foundation | 2020/21-1 Q1, 2022/23-2 Q1 |
| r2 | Dynamic forces on two bearings | Intermediate | 2020/21-1 Q1(i), 2021/22-1 Q1(a), 2022/23-1 Q1(i), 2022/23-2 Q1(a) |
| r3 | Balancing with two added masses | Exam level | 2021/22-1 Q1(b) |
| r4 | Total bearing load and safe speed | Exam level | 2022/23-1 Q1(ii), 2022/23-2 Q1(b)–(c), 2020/21-1 Q1(ii) |
| e1 | Primary and secondary forces | Foundation | Q2 of every paper |
| e2 | V engines with direct and reverse cranks | Exam level | 2020/21-1 Q2, 2022/23-1 Q2, 2022/23-2 Q2(B) |
| e3 | Radial engines | Intermediate | 2021/22-1 Q2, 2022/23-2 Q2(A) |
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
| Radial engine unbalanced force | $F = k\,\frac{mr\omega^2}{2}$ | 2021/22-1 Q2, 2022/23-2 Q2 |
| Cycle time and production rate | $T_{cycle} = \frac{3600}{\text{products per hour}}$ | 2022/23-1 Q3, 2020/21-1 Q3 |
| Mean torque | $T_{mean} = \frac{\text{area under } T\text{–}\theta \text{ for one cycle}}{\theta_{cycle}}$ | 2021/22-1 Q3 |
| Power | $P = T_{mean}\,\omega$ | 2021/22-1 Q3(i), 2022/23-2 Q3(ii) |
| Coefficient of speed fluctuation | $\alpha = \frac{\omega_{max} - \omega_{min}}{\omega_{mean}},\quad \omega_{mean} = \frac{\omega_{max}+\omega_{min}}{2}$ | 2022/23-1 Q3(iii), 2020/21-1 Q3 |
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

### Ask the lecturer

1. **2020/21-1 Q3:** should the 10 kg·m² machine inertia be subtracted? If it is, no flywheel is needed.
2. **V-engine questions:** the schemes report forces at the crank position drawn. The peak primary force over a full turn is larger (1.5 mrω² for a 60° bank angle, at crank angle 90°). Does "maximum" mean the drawn position? The app follows the schemes and says so.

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
