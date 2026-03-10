/**
 * collision.js
 * Mathematics and circle-based collision detection
 */

class Collision {
    /**
     * Checks collision between two circles using their radii and center points
     * @param {Entity} entity1 
     * @param {Entity} entity2 
     * @returns {boolean} True if colliding
     */
    static checkCircleCollision(entity1, entity2) {
        // Optimization: rough bounding box check first
        const dx = entity1.x - entity2.x;
        const dy = entity1.y - entity2.y;
        
        // Sum of radii
        const radiusSum = entity1.radius + entity2.radius;
        
        // If squared distance is less than squared radius sum, they are colliding
        // (Comparing squares is faster than running Math.sqrt)
        return (dx * dx + dy * dy) <= (radiusSum * radiusSum);
    }
}
