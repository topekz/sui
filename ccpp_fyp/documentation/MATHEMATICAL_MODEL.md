# Mathematical model

Symbols: `T` K, `P` Pa, `h` J/kg, `s` J/(kg K), `m` kg/s, `W` and `Q` W, `w` and `q` J/kg.

## 1. Properties

**Gases** (`properties.py`). NASA 7-coefficient polynomials, TM-4513, 200-6000 K:

$$\frac{c_p}{R}=a_1+a_2T+a_3T^2+a_4T^3+a_5T^4,\qquad
\frac{h}{RT}=a_1+\frac{a_2T}{2}+\frac{a_3T^2}{3}+\frac{a_4T^3}{4}+\frac{a_5T^4}{5}+\frac{a_6}{T}$$

$$\frac{s^0}{R}=a_1\ln T+a_2T+\frac{a_3T^2}{2}+\frac{a_4T^3}{3}+\frac{a_5T^4}{4}+a_7,\qquad
s=s^0-R\ln\frac{P}{P^0}-R\sum x_i\ln x_i$$

Enthalpy includes formation enthalpy, so heating values and flame temperatures follow from the first law.
Humid air: $x_w=\phi P_{sat}(T)/P$.

**Water and steam.** CoolProp, IAPWS-95 by default, IAPWS-IF97 selectable.

## 2. Gas turbine (`brayton_cycle.py`)

Isentropic end states use variable specific heat: $s^0(T_{2s})=s^0(T_1)+R\ln(P_2/P_1)$.

| Item | Equation |
|---|---|
| Compressor | $w_c=(h_{2s}-h_1)/\eta_c$ |
| Turbine | $w_t=\eta_t(h_3-h_{4s})$ |
| Pressures | $P_1=P_a-\Delta p_{in}$, $P_2=rP_1$, $P_3=P_2(1-\pi_b)$, $P_4=P_a+\Delta p_{ex}$ |
| Combustor | $m_ah_a+m_fh_f-(1-\eta_b)m_fLHV=(m_a+m_f)h_g(T_3)$ |
| Mass | $m_{ex}=m_a+m_f$ |
| Electrical output | $W_{el}=(W_t-W_c)\,\eta_m\eta_g$ |
| Efficiency, heat rate | $\eta=W_{el}/(m_fLHV)$, $HR=3600/\eta$ kJ/kWh |

Combustion: $C_xH_y+(x+\tfrac y4)O_2\to xCO_2+\tfrac y2H_2O$.

**Calibration.** Published power, exhaust flow and exhaust temperature fix the fuel flow through the overall energy balance:

$$m_ah_a(T_1)+m_fh_f-(1-\eta_b)m_fLHV=\frac{W_{el}}{\eta_m\eta_g}+m_{ex}h_{ex}(T_{ex})$$

This needs no pressure ratio, $T_3$, $\eta_c$ or $\eta_t$, so the resulting efficiency is a **prediction** that can be
compared with the published one. $T_3$ then follows from the combustor balance and $\eta_t$ from the power. These two
are **fitted**.

Published ratings exclude intake and exhaust losses, so calibration sets both to zero. The site losses are applied
afterwards with $T_3$, $\eta_t$ and pressure ratio unchanged and exhaust flow scaled by $P_1/P_a$. This lowers GT
output from 50.0 to 48.6 MW and raises exhaust temperature from 560 to 567 degC.

**Choice of T3 definition.** `gt.cooling_fraction` sends compressor air around the turbine without doing work. Its
effect on the fitted values (compressor efficiency 87 %):

| Bypass | T3, degC | Fitted turbine efficiency | GT efficiency | Plant net efficiency |
|---:|---:|---:|---:|---:|
| 0 % | 1245 | 89.8 % | 38.75 % | 53.17 % |
| 5 % | 1282 | 91.9 % | 38.75 % | 53.17 % |
| 12 % | 1339 | 95.2 % | 38.75 % | 53.17 % |

95.2 % is not realistic, because real cooling air does do some work. The default is therefore 0 %, which is the ISO 2314
mixed turbine inlet temperature. It is lower than the real firing temperature. The heat balance is almost unaffected.

## 3. HRSG (`heat_transfer.py`)

Gas passes superheater, evaporator, economizer. With pinch $\Delta T_{pp}$ and approach $\Delta T_{ap}$:

$$T_{g,pp}=T_{sat}+\Delta T_{pp},\qquad T_{eco}=T_{sat}-\Delta T_{ap}$$

$$m_g(h_{g,in}-h_{g,pp})(1-L)=m_s(h_s-h_{eco})+m_{bd}(h_f-h_{eco})$$

$$m_g(1-L)(h_{g,pp}-h_{g,stack})=m_{fw}(h_{eco}-h_{fw}),\qquad UA=\frac{Q}{\Delta T_{lm}}$$

$$\eta_{HRSG}=\frac{Q_{total}}{m_g\,(h_{g,in}-h_g(T_a))}$$

Effectiveness-NTU for counter-flow, used in section 7:

$$\varepsilon=\frac{1-e^{-NTU(1-C_r)}}{1-C_re^{-NTU(1-C_r)}},\qquad C_r=0:\ \varepsilon=1-e^{-NTU}$$

## 4. Steam cycle (`rankine_cycle.py`)

| Item | Equation |
|---|---|
| Turbine | $w_t=\eta_s(h_5-h_{7s})$ |
| Pump | $w_p=(h_{2s}-h_1)/\eta_p$ |
| Deaerator | $y=(h_3-h_2)/(h_6-h_2)$ |
| Efficiency | $\eta=(w_t-w_p)/q_{in}$ |
| Condenser pressure | $P_c=P_{sat}(T_{cw,in}+\Delta T_{cw}+TTD)$ |
| Cooling water | $m_{cw}=Q_c/(h_{cw,out}-h_{cw,in})$ |

Extraction and exhaust both use $\eta_s$ measured from the turbine inlet.

## 5. Fluid flow (`fluid_flow.py`)

$$\Delta p=\left(f\frac LD+K\right)\frac{\rho V^2}{2}+\rho g\Delta z,\qquad
\frac1{\sqrt f}=-2\log_{10}\left(\frac{e}{3.7D}+\frac{2.51}{Re\sqrt f}\right),\qquad
W_p=\frac{m\,\Delta p}{\rho\,\eta_p\,\eta_{motor}}$$

## 6. Plant closure (`energy_balance.py`)

Fuel energy must equal the sum of net output, condenser heat, stack loss and all other losses. Each is calculated
from its own component, so the sum is a real check. The error at design is below $10^{-9}$ of fuel energy.

## 7. Equipment at part load (Stage 2, `equipment/`, `simulation/plant_model.py`)

Every component is sized once at the design point. Subscript $d$ means design.

**Compressor** (constant speed, guide-vane flow fraction $g$, vertical speed lines):

$$\phi=\frac{m\sqrt{RT_1}/P_1}{(m\sqrt{RT_1}/P_1)_d}=g\left(\sqrt{\frac{R_dT_{1,d}}{RT_1}}\right)^{k},\qquad
\eta_c=\eta_{c,d}\left[1-c(1-\phi)^2\right]$$

**GT turbine** (choked first nozzle; parabolic efficiency over velocity ratio at constant speed):

$$\frac{m_3\sqrt{R_3T_3}}{P_3}=\text{const},\qquad \frac{\eta_t}{\eta_{t,d}}=2\nu-\nu^2,\quad \nu=\sqrt{\frac{\Delta h_{s,d}}{\Delta h_s}}$$

**GT load control.** Guide vanes close from 100 % flow to their minimum while firing is limited by $T_3\le T_{3,d}$ and
$T_4\le T_{4,max}$, whichever is reached first. In hot air the corrected speed $s$ falls and the vanes must stay partly closed
to keep surge margin: $g_{max}=1-a\max(0,\,s_{lim}-s)$ with $s=\sqrt{R_dT_{1,d}/(RT_1)}$. The constants $k$, $s_{lim}$ and $a$
are fitted to a published output curve [9]. Below the minimum vane position only fuel is reduced.

**HRSG.** Gas passes HP superheater, HP evaporator, LP superheater, HP economizer, LP evaporator, common economizer,
condensate preheater. In each section

$$Q=\varepsilon C_{min}(T_{g,in}-T_{c,in}),\qquad UA=UA_d\left(\frac{m_g}{m_{g,d}}\right)^n,\qquad C=\frac{Q}{\Delta T}$$

$C$ is iterated with real steam properties, which makes the result identical to $Q=UA\,\Delta T_{lm}$. Steam flow follows from
$m_{ev}=[Q_{ev}-m_{fw}(h_f-h_{fw})]/(h_g-h_f)$. Spray water limits HP steam temperature:

$$m_{sp}=m_{ev}\frac{h_{s}-h_{max}}{h_{max}-h_{w}}$$

**Steam turbine.** Stodola's ellipse for each section and Baumann's wetness correction with mean moisture $\bar y$:

$$m=K\sqrt{\frac{P_{in}^2-P_{out}^2}{P_{in}v_{in}}},\qquad \eta=\eta_{dry}(1-a\bar y)$$

Pressure slides with flow down to a set minimum, then control valves throttle at constant enthalpy.

**Condenser** (coolant is air or water):

$$T_c=T_{in}+\frac{Q}{\varepsilon C},\qquad \varepsilon=1-e^{-UA/C}$$

**Pumps and fans** (speed ratio $n$, flow ratio $q$):

$$\Delta p=n^2\Delta p_0-(\Delta p_0-\Delta p_d)q^2,\qquad \eta=\eta_d\left[2\frac qn-\left(\frac qn\right)^2\right],\qquad P_{fan}\propto\rho n^3$$

Feedwater and condensate pumps run at constant speed. The surplus head is lost in the control valve and stays in the water
as heat.

**Generator** (load ratio $x$): $L=L_{mech}+L_{gen}(1+x^2)/2$.

**Plant solution.** Eight unknowns per operating point: HP and LP steam flow, economizer outlet temperature, HP and LP
pressure, condensing temperature, deaerator steam and spray flow. They are solved together (Powell hybrid method) to a
scaled residual below $10^{-7}$. The first law is not one of the equations, so its closure is an independent check.

## 8. Assumptions

Every parameter's value, limits and basis are in `data/reference_plant.json` and `data/ccgt_2x2x1.json`
(`python main.py --plant --list`). Model assumptions:
steady flow, negligible kinetic and potential energy, ideal gases, complete combustion, dry saturated steam leaving the
drum, make-up water at condensate temperature.

**Effect of complete combustion.** Compared with Cantera 3.2 for methane and air at 700 K inlet, 15 bar and fuel/air
ratio 0.025: the same species set gives a difference of 0.02 K with identical property data. Allowing full equilibrium
(NO, OH, CO) with GRI-Mech 3.0 lowers the flame temperature by about 4.7 K.

## 9. References

1. McBride, B.J., Gordon, S., Reno, M.A. *Coefficients for Calculating Thermodynamic and Transport Properties of
   Individual Species*. NASA TM-4513, 1993. https://ntrs.nasa.gov/citations/19940013151
2. IAPWS. *Revised Release on the IAPWS Industrial Formulation 1997*. http://www.iapws.org/relguide/IF97-Rev.html
3. CoolProp. http://www.coolprop.org
4. Cengel, Y.A., Boles, M.A. *Thermodynamics: An Engineering Approach*. McGraw-Hill. Confirm example numbers in your edition.
5. Siemens Energy. *Industrial gas turbine SGT-800* (poster), 27 January 2023. Link in `data/reference_plant.json` [S1].
6. Siemens Energy. *Gas turbines at combined-cycle power plants, technical data*, 21 January 2025. Same file [S2].
7. ISO 2314, ISO 3977-2, ISO 6976. Named from general knowledge; consult the standards before citing.
8. Stodola's ellipse law, Baumann's rule, Zukauskas's tube-bank correlation and the pump affinity laws are quoted from
   general knowledge. Find and check a textbook source for each before citing it (status: `to confirm`).
9. Siemens AG. *Industrial gas turbine SGT-800* (presentation, marked Unrestricted), September 2017, pages 11 and 17.
   Points read from the chart are in `data/published_gt_ambient.csv`. Copy held by the author; add a public link if found.
