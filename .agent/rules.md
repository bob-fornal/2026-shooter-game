# 4. Development Rules
1. **No Placeholders:** Fully implement any required logic. If asked to create an asteroid class, handle splitting and physics entirely; do not leave `// TODO` comments.
2. **Performance First:** 
   - Pre-calculate mathematically heavy operations where possible.
   - Use simple arrays with proper garbage collection for entities. Object pooling is optional for MVP but recommended for particles.
   - Canvas glows (e.g., `shadowBlur`) can be an expensive operation. If frame rates drop, provide toggles or optimizations.
3. **Physics Model:** Use Newtonian physics (Velocity + Acceleration). There is no friction in space. Implement screen wrapping (objects leaving the screen appear on the opposite side).
4. **Commenting:** Comment complex logic, especially rendering context state saves/restores (`ctx.save()`, `ctx.restore()`), math formulas, and collision resolution.
5. **Robust Input:** Ensure keyboard inputs are checked constantly without relying on repeated DOM events in the main loop (e.g., keep track of keys currently pressed).
