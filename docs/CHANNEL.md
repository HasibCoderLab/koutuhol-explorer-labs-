Build a mind-blowing home page for Koutuhol Explorer Labs.

Read docs/SPEC.md, docs/CHANNEL.md, public/brand/ and package.json first.
If anything is unclear or missing, ask me in simple Bengali before coding.
If it is all clear, start. If the Phase 1 foundation is not done, do it first.
There is no screenshot: this brief replaces the screenshot and any earlier
"match the screenshot" instruction.

Concept: the visitor is travelling through a living universe, and each scroll
is a step from Question to Explore to Discover.

3D scene (three, @react-three/fiber, drei):
- A glowing animated Sun with corona, planets orbiting it, Saturn with rings,
  Earth with its Moon, a slowly turning galaxy, layered stars and nebula.
- Asteroids (instanced) drift toward the camera and pass the sides, never
  covering text. Occasional comets.
- Camera moves gently with scroll and mouse.
- Realistic planet textures from Solar System Scope (CC BY 4.0), 2K or
  smaller, stored in public/textures/, credited in the footer. If you cannot
  download them, tell me which files to add.
- Planets keep natural colors; UI and nebula use the brand colors.

Page sections, with motion reveals:
1. Hero: big Bengali question, "Question. Explore. Discover.", buttons to
   explore and to YouTube.
2. Latest documentaries.
3. এক মিনিটের কৌতূহল (Shorts).
4. Eight categories as planet-themed cards. Show first: Human Science &
   Psychology, What If, Real-World Mysteries.
5. How we research: established fact, hypothesis, speculation.
6. Ask your question (validated form, Resend).
7. Footer.

Content: Bengali first, English via next-intl. Use the example questions in
docs/CHANNEL.md as topics marked "শীঘ্রই আসছে". No invented videos, links,
statistics or references. Do not mention my other channels.

Performance: load the 3D scene client-side after the text is visible, lower
detail on mobile, pause it off-screen or in a hidden tab, and show a static
space background for reduced motion or no WebGL.

Finish: run pnpm lint and pnpm build, check /bn and /en on mobile and desktop
widths, then report in simple Bengali and wait for my feedback.