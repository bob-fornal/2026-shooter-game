/**
 * utils.js
 * Math utilities and helpers for Space Shooter
 */

class Utils {
    // Generate random float between min and max
    static randomRange(min, max) {
        return Math.random() * (max - min) + min;
    }

    // Generate random integer between min and max (inclusive)
    static randomInt(min, max) {
        return Math.floor(Math.random() * (max - min + 1) + min);
    }

    // Convert degrees to radians
    static toRadians(degrees) {
        return degrees * (Math.PI / 180);
    }

    // Calculate distance between two points
    static distance(x1, y1, x2, y2) {
        const dx = x2 - x1;
        const dy = y2 - y1;
        return Math.sqrt(dx * dx + dy * dy);
    }

    // Wrap coordinates when an entity goes off screen
    static wrapCoordinates(entity, canvasWidth, canvasHeight) {
        if (entity.x < 0) entity.x = canvasWidth;
        else if (entity.x > canvasWidth) entity.x = 0;
        
        if (entity.y < 0) entity.y = canvasHeight;
        else if (entity.y > canvasHeight) entity.y = 0;
    }
}
