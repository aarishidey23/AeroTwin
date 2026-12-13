# AeroTwin
Phase 3 explores a fictional single-level departures concourse at Aurelia International Airport. All flight screens and locations are illustrative.

Run `python -m http.server 8080 --directory dist` from this folder and open http://localhost:8080. For Vercel use the Other preset with dist as the static output directory and no build command. No API keys required.

## Controls
Choose Explore in 3D. Drag to look, walk with WASD, arrows or touch joystick, or select a clear floor point. Overview supports rotation and zoom. Choose Tour to follow the aisle from B6 to B8. Choose Directions, a map destination or an overhead label to plot a walking route. Follow the chevrons or choose Guide me. Use Pause to stop. Manual movement takes over and recalculates directions.

## Source
- dist/app-v3.js controls interaction, the minimap, tour and audio.
- dist/world-v3.js constructs the real-time Three.js scene with a reflective floor, instanced seating, and generated signs.
- dist/software-v3.js projects simplified 3D geometry onto a canvas when WebGL 2 is unavailable. Reflections and occlusion are approximate.
- The landing artwork and exterior panorama are generated assets. The parked aircraft is part of the panorama. A distant departure is animated separately. The terminal is modeled in code.
- Third-party licenses for Three.js, Manrope and Lucide appear in dist/licenses.txt.

The A* planner in dist/routes-v3.js uses obstacle bounds and a clearance margin. Walking time assumes 1.35 m/s and excludes queues. Run `node test-routes.mjs` with Node 22 or later to check all destination pairs. All flight data and check-in transactions in Aurelia are simulated.

## Phase 3
Choose Plan journey and save a demo itinerary. Confirm the displayed reference at virtual check-in, choose a seat and baggage, and download a watermarked pass. My journey resumes the itinerary. At each simulated stop use the completion button. For a transfer, select Plan journey → Practise a layover. The demo clock repeats a 30-minute period. All flight names, times, routes and gate assignments in Aurelia are fictional.

The HYD layover guide is separate. It uses manual gate and progress updates and an India-time countdown. It links to the Hyderabad airport operator's flight board, terminal map and passenger guide. Optional browser location compares coordinates locally with the approximate airport reference point while the guide is open. AeroTwin does not retain coordinates. There is no indoor positioning or real-time gate feed. Use official airport signage, airline updates and staff instructions. Clear saved details in My journey and HYD layover on shared devices.

- dist/journey-v3.js and dist/flights-v3.js implement the local journey UI and flight schedule.
- dist/pdf.js is the bundled jsPDF library. See dist/licenses.txt.
- Generated images supply the lounge and café frontages and a stationary traveller. These are scenic assets within the geometric terminal.
- Airport resources include https://www.hyderabad.aero/flight-information and https://www.hyderabad.aero/rgia/airport-facilities/airport-terminal-maps
- Reference point from Airports Authority of India https://aim-india.aai.aero.in/eaip/eaip-v2-04-2025/eAIP/VOHS-ADC.pdf

The published dist/index.html is self-contained. Open it directly for offline practice or serve it over HTTPS for proximity access. Edit template.html and the separate source files in dist. Run python bundle.py with esbuild 0.28.2 on PATH to regenerate the standalone page.

## Guided terminal tour
Choose Watch tour to visit ten viewpoints in 54 seconds at normal speed. Use the stop selector, previous and next, speed control or timeline. Pause freezes ambient motion. Walk takes over at the current viewpoint. The tour uses the same collision-free floor as the route planner. The browser's reduced motion setting suppresses ambient movement.

The speaker button on a simulated route toggles browser speech synthesis, subject to device voice availability. It does not provide real-world directions. The walnut finish and airline wall use generated textures. dist/motion.js defines the camera stops and articulated traveller animation shared by both renderers. Run node test-tour.mjs to check clearances and camera continuity.
