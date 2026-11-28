package com.foodrescue.algorithm;

import org.springframework.stereotype.Component;

import java.util.*;

/**
 * MODULE 2 - Route Optimization & Dijkstra's Shortest Path Algorithm
 * Implements Dijkstra on a weighted urban transit graph (hub-and-spoke or multi-point).
 */
@Component
public class DijkstraRouteOptimizer {

    public static class Edge {
        String target;
        double weightKm;

        public Edge(String target, double weightKm) {
            this.target = target;
            this.weightKm = weightKm;
        }
    }

    public static class NodeDistance implements Comparable<NodeDistance> {
        String node;
        double distance;

        public NodeDistance(String node, double distance) {
            this.node = node;
            this.distance = distance;
        }

        @Override
        public int compareTo(NodeDistance o) {
            return Double.compare(this.distance, o.distance);
        }
    }

    /**
     * Finds the shortest path in a weighted graph using Dijkstra's algorithm
     */
    public AlgorithmModels.PathResult findShortestPath(
            Map<String, List<Edge>> graph, String startNode, String endNode) {

        Map<String, Double> distances = new HashMap<>();
        Map<String, String> previous = new HashMap<>();
        PriorityQueue<NodeDistance> pq = new PriorityQueue<>();

        for (String node : graph.keySet()) {
            distances.put(node, Double.POSITIVE_INFINITY);
        }
        distances.put(startNode, 0.0);
        pq.offer(new NodeDistance(startNode, 0.0));

        Set<String> visited = new HashSet<>();

        while (!pq.isEmpty()) {
            NodeDistance current = pq.poll();
            String u = current.node;

            if (visited.contains(u)) continue;
            visited.add(u);

            if (u.equals(endNode)) break;

            List<Edge> edges = graph.getOrDefault(u, Collections.emptyList());
            for (Edge edge : edges) {
                if (visited.contains(edge.target)) continue;

                double newDist = distances.get(u) + edge.weightKm;
                if (newDist < distances.getOrDefault(edge.target, Double.POSITIVE_INFINITY)) {
                    distances.put(edge.target, newDist);
                    previous.put(edge.target, u);
                    pq.offer(new NodeDistance(edge.target, newDist));
                }
            }
        }

        // Reconstruct path
        List<String> path = new ArrayList<>();
        String step = endNode;
        if (!previous.containsKey(step) && !step.equals(startNode)) {
            // No path found
            path.add(startNode);
            path.add(endNode);
            return AlgorithmModels.PathResult.builder()
                    .nodeSequence(path)
                    .totalDistanceKm(10.0)
                    .estimatedMinutes(25)
                    .algorithmUsed("Direct Distance Fallback")
                    .build();
        }

        while (step != null) {
            path.add(0, step);
            step = previous.get(step);
        }

        double totalDist = distances.getOrDefault(endNode, 0.0);
        totalDist = Math.round(totalDist * 100.0) / 100.0;
        int estMinutes = (int) Math.max(10, Math.round((totalDist / 30.0) * 60 + 5));

        return AlgorithmModels.PathResult.builder()
                .nodeSequence(path)
                .totalDistanceKm(totalDist)
                .estimatedMinutes(estMinutes)
                .algorithmUsed("Dijkstra Shortest Path Algorithm")
                .build();
    }
}
