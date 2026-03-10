# 3. Game Balance Parameters
When implementing gameplay code, rely on the following tuning values:
- Initial Asteroids: 4 (Increases by 1 per level, max 12)
- Player Acceleration: 0.15 px/frame
- Player Rotation Speed: 0.1 radians/frame
- Bullet Speed: 7 px/frame
- Bullet Lifetime: 60 frames (~1 sec)
- Fire Cooldown: 250ms
- Asteroid Speed Range: 0.5 - 2.0 (Increases with level)
- Enemy Spawn Interval: 20s (Decreases by 1s per level, min 10s)
- Invulnerability Period: 120 frames (~2 secs)
