/**
 * Sistema de Ranking con Distribución Global Dg
 * Implementación del algoritmo de priorización del paper
 */

import { Anomaly, AnalysisConfig } from '../models/StructuralModel';

export class RankingSystem {
    private config: AnalysisConfig;
    private totalRootOccurrences: number;

    constructor(config: AnalysisConfig, totalRootOccurrences: number) {
        this.config = config;
        this.totalRootOccurrences = totalRootOccurrences;
    }

    /**
     * Calcula la distribución global Dg para una anomalía
     * Fórmula: Dg = (Pt * Pα) / T
     * donde:
     * - Pt = porcentaje del valor de distribución en relación al total
     * - Pα = porcentaje en relación al umbral α
     * - T = total de ocurrencias del nodo raíz
     */
    calculateGlobalDistribution(anomaly: Anomaly): number {
        const alpha = this.config.alpha;
        const total = anomaly.frequency.total;
        
        let fi = 0; // valor de la frecuencia α-skewed
        
        // Obtener el valor de la frecuencia que es α-skewed
        if (anomaly.alphaSkewedGroup === 'f0') {
            fi = anomaly.frequency.f0;
        } else if (anomaly.alphaSkewedGroup === 'f1') {
            fi = anomaly.frequency.f1;
        } else if (anomaly.alphaSkewedGroup === 'f2') {
            fi = anomaly.frequency.f2;
        }

        // Calcular Pt = (fi / total) * 100
        const Pt = (fi / total) * 100;
        
        // Calcular Pα = (fi / (alpha * total)) * 100
        const alphaThreshold = alpha * total;
        const Pα = (fi / alphaThreshold) * 100;
        
        // Calcular Dg = (Pt * Pα) / T
        const Dg = (Pt * Pα) / this.totalRootOccurrences;
        
        return Dg;
    }

    /**
     * Asigna rankings a todas las anomalías
     */
    rankAnomalies(anomalies: Anomaly[]): Anomaly[] {
        // Calcular Dg para cada anomalía
        const anomaliesWithScore = anomalies.map(anomaly => ({
            ...anomaly,
            rankingScore: this.calculateGlobalDistribution(anomaly)
        }));

        // Ordenar por Dg ascendente (menor Dg = mayor prioridad)
        anomaliesWithScore.sort((a, b) => a.rankingScore - b.rankingScore);

        // Asignar prioridades
        anomaliesWithScore.forEach((anomaly, index) => {
            anomaly.priority = index + 1;
        });

        return anomaliesWithScore;
    }

    /**
     * Filtra anomalías por ranking (top N)
     */
    getTopAnomalies(anomalies: Anomaly[], topN: number): Anomaly[] {
        return anomalies
            .sort((a, b) => a.rankingScore - b.rankingScore)
            .slice(0, topN);
    }

    /**
     * Agrupa anomalías por rango de ranking
     */
    groupByRankingRange(anomalies: Anomaly[]): {
        high: Anomaly[];    // Top 10%
        medium: Anomaly[];  // 10%-50%
        low: Anomaly[];     // Bottom 50%
    } {
        const sorted = anomalies.sort((a, b) => a.rankingScore - b.rankingScore);
        const total = sorted.length;

        const highThreshold = Math.ceil(total * 0.1);
        const mediumThreshold = Math.ceil(total * 0.5);

        return {
            high: sorted.slice(0, highThreshold),
            medium: sorted.slice(highThreshold, mediumThreshold),
            low: sorted.slice(mediumThreshold)
        };
    }

    /**
     * Obtiene estadísticas del ranking
     */
    getRankingStats(anomalies: Anomaly[]): {
        totalAnomalies: number;
        averageScore: number;
        minScore: number;
        maxScore: number;
        scoreDistribution: Map<string, number>;
    } {
        if (anomalies.length === 0) {
            return {
                totalAnomalies: 0,
                averageScore: 0,
                minScore: 0,
                maxScore: 0,
                scoreDistribution: new Map()
            };
        }

        const scores = anomalies.map(a => a.rankingScore);
        const totalScore = scores.reduce((sum, score) => sum + score, 0);
        
        // Crear distribución de scores en rangos
        const scoreDistribution = new Map<string, number>();
        const ranges = [
            { label: '0-0.001', min: 0, max: 0.001 },
            { label: '0.001-0.01', min: 0.001, max: 0.01 },
            { label: '0.01-0.1', min: 0.01, max: 0.1 },
            { label: '0.1-1', min: 0.1, max: 1 },
            { label: '1+', min: 1, max: Infinity }
        ];

        ranges.forEach(range => {
            const count = scores.filter(score => 
                score >= range.min && score < range.max
            ).length;
            scoreDistribution.set(range.label, count);
        });

        return {
            totalAnomalies: anomalies.length,
            averageScore: totalScore / anomalies.length,
            minScore: Math.min(...scores),
            maxScore: Math.max(...scores),
            scoreDistribution
        };
    }

    /**
     * Compara dos rankings
     */
    compareRankings(original: Anomaly[], updated: Anomaly[]): {
        improvements: number;
        degradations: number;
        unchanged: number;
        averageChange: number;
    } {
        const originalMap = new Map(original.map(a => [`${a.contextPath}/${a.targetTag}`, a.priority]));
        const updatedMap = new Map(updated.map(a => [`${a.contextPath}/${a.targetTag}`, a.priority]));

        let improvements = 0;
        let degradations = 0;
        let unchanged = 0;
        let totalChange = 0;
        let changes = 0;

        for (const [key, originalPriority] of originalMap) {
            const updatedPriority = updatedMap.get(key);
            if (updatedPriority) {
                const change = originalPriority - updatedPriority;
                if (change > 0) {
                    improvements++;
                } else if (change < 0) {
                    degradations++;
                } else {
                    unchanged++;
                }
                
                totalChange += Math.abs(change);
                changes++;
            }
        }

        return {
            improvements,
            degradations,
            unchanged,
            averageChange: changes > 0 ? totalChange / changes : 0
        };
    }

    /**
     * Actualiza el total de ocurrencias del nodo raíz
     */
    updateTotalRootOccurrences(total: number): void {
        this.totalRootOccurrences = total;
    }

    /**
     * Obtiene el total de ocurrencias del nodo raíz
     */
    getTotalRootOccurrences(): number {
        return this.totalRootOccurrences;
    }

    /**
     * Exporta el ranking a formato CSV
     */
    exportToCSV(anomalies: Anomaly[]): string {
        const headers = [
            'Priority',
            'Context Path',
            'Target Tag',
            'Alpha Skewed Group',
            'f0',
            'f1',
            'f2',
            'Total',
            'Ranking Score (Dg)',
            'Has Duplicates'
        ];

        const rows = anomalies
            .sort((a, b) => a.priority - b.priority)
            .map(anomaly => [
                anomaly.priority,
                anomaly.contextPath,
                anomaly.targetTag,
                anomaly.alphaSkewedGroup || 'N/A',
                anomaly.frequency.f0,
                anomaly.frequency.f1,
                anomaly.frequency.f2,
                anomaly.frequency.total,
                anomaly.rankingScore.toFixed(6),
                anomaly.hasDuplicates ? 'Yes' : 'No'
            ]);

        return [headers, ...rows]
            .map(row => row.join(','))
            .join('\n');
    }
}
