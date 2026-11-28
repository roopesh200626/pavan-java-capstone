package com.foodrescue.util;

public final class DistanceCalculator {

    private static final int EARTH_RADIUS_KM = 6371;

    private DistanceCalculator() {}

    /**
     * Calculate great-circle distance between two points using Haversine formula
     * @param lat1 Latitude of point 1 in degrees
     * @param lon1 Longitude of point 1 in degrees
     * @param lat2 Latitude of point 2 in degrees
     * @param lon2 Longitude of point 2 in degrees
     * @return Distance in kilometers
     */
    public static double haversine(double lat1, double lon1, double lat2, double lon2) {
        double dLat = Math.toRadians(lat2 - lat1);
        double dLon = Math.toRadians(lon2 - lon1);

        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                   Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2)) *
                   Math.sin(dLon / 2) * Math.sin(dLon / 2);

        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return Math.round((EARTH_RADIUS_KM * c) * 100.0) / 100.0;
    }

    /**
     * Estimated driving duration in minutes assuming average urban speed (30 km/h)
     */
    public static int estimateDurationMinutes(double distanceKm) {
        if (distanceKm <= 0.1) return 5;
        double hours = distanceKm / 30.0; // 30 km/h urban delivery
        return (int) Math.max(10, Math.round(hours * 60 + 5)); // +5 mins buffer
    }
}
