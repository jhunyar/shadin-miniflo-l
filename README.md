\# shadin-miniflo-l

The Spartan Executive Modern cockpit includes a Shadin Miniflo-L fuel computer. Learn more about this instrument here: https://www.emfk.se/wp-content/uploads/2018/04/Fuel\_management\_system\_Miniflo\_L.pdf



This mod improves the rendition of the instrument in the following ways:



Version 0.1.1:

\- Updated to work with latest version of the Spartan 7W



Version 0.1.0:

\- Replaces the font used with a proper seven segment LCD font

\- Changes the font color to red with a subtle glow and faint background segment behind each character

\- Corrects sim values that were breaking the display by rendering more text than the displays were meant to render

\- Adds a new test process that accurately mimics the real unit

\- Prevents events from interrupting the test process

\- Fixes the broken Gal. Reserve function to show you your reserve fuel upon reaching your waypoint

\- If you hold the GAL. REM./GAL. USED toggle and quickly toggle in the opposite direction, nothing will happen. Return it to center to let it reset to its default value first.



Known issues:

\- There may be remaining instances where nAn (not a number) is displayed. I am hunting these down and replacing them as I find them

\- The fuel flow calculation is refreshed slowly (\~3 seconds) on all but one mode. I am unsure how fast it should be and will attempt to make all modes refresh the fuel flow calculation at the same rate.



Troubleshooting:

\- If your Miniflo's right display reads ---, it usually means you do not have a waypoint entered into your flight plan/GPS. The first two modes of the unit require this in order to correctly calculate Fuel to Destination and Fuel Reserve.

\- If your fuel flow reads zero in flight, ensure the magnetos are both on

\- If your are seeing 0 or --- for calculations on the right screen, this typically means no fuel has been added to the fuel flow computer. Use the switch labeled ADD/FULL to add some or all usable fuel to the computer.



What's not simulated:

\- Ramping. You can only set max fuel or add 1 gallon at a time, both will be come the new value, you cannot yet add a value to your remaining fuel total as you can on the real unit.

\- K-factor (as we get accurate values directly from the sim, K-factor is likely not needed)

\- Brightness control (you had to take the unit out of your panel to adjust this, so not something you'd often do!)

\- Initial programming. This is largely done to set the maximum fuel value which has been done for you.



Planned improvements:

\- Corrections to the unit 3D model to make both screens the same size

\- Animated power-on welcome message

\- Ramping



