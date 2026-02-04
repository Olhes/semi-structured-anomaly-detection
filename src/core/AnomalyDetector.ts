/**
 * Detector de Anomalías Estructurales α-skewed
 * Implementación del algoritmo principal del paper
 */

import { StructuralModel, Anomaly, FrequencyDistribution, AnalysisConfig } from '../models/StructuralModel';

export class AnomalyDetector {
    private config: AnalysisConfig;

    constructor(config: AnalysisConfig) {
        this.config = config;
    }

    /**
     * Detecta anomalías α-skewed en los modelos estructurales
     */
    detectAnomalies(models: StructuralModel[]): Anomaly[] {
        const anomalies: Anomaly[] = [];

        for (const model of models) {
            const anomaly = this.evaluateModelForAnomaly(model);
            if (anomaly) {
                anomalies.push(anomaly);
            }
        }

        return anomalies;
    }

    /**
     * Evalúa si un modelo estructural representa una anomalía
     */
    private evaluateModelForAnomaly(model: StructuralModel): Anomaly | null {
        // Si el modelo es consistente, no es una anomalía
        if (model.isConsistent) {
            return null;
        }

        // Verificar si alguna frecuencia es α-skewed
        const alphaThreshold = this.config.alpha;
        const total = model.frequency.total;

        const alphaSkewedGroups: Array<{ group: 'f0' | 'f1' | 'f2'; value: number; percentage: number }> = [];

        // Evaluar f0
        if (model.frequency.f0 > 0) {
            const percentage = model.frequency.f0 / total;
            if (percentage < alphaThreshold) {
                alphaSkewedGroups.push({
                    group: 'f0',
                    value: model.frequency.f0,
                    percentage
                });
            }
        }

        // Evaluar f1
        if (model.frequency.f1 > 0) {
            const percentage = model.frequency.f1 / total;
            if (percentage < alphaThreshold) {
                alphaSkewedGroups.push({
                    group: 'f1',
                    value: model.frequency.f1,
                    percentage
                });
            }
        }

        // Evaluar f2
        if (model.frequency.f2 > 0) {
            const percentage = model.frequency.f2 / total;
            if (percentage < alphaThreshold) {
                alphaSkewedGroups.push({
                    group: 'f2',
                    value: model.frequency.f2,
                    percentage
                });
            }
        }

        // Si no hay grupos α-skewed, no es una anomalía
        if (alphaSkewedGroups.length === 0) {
            return null;
        }

        // Crear anomalía con el grupo más significativo
        const mostSignificantGroup = alphaSkewedGroups.reduce((prev, current) => 
            current.percentage < prev.percentage ? current : prev
        );

        const anomaly: Anomaly = {
            ...model,
            isAlphaSkewed: true,
            alphaSkewedGroup: mostSignificantGroup.group,
            rankingScore: 0, // Se calculará después
            priority: 0,      // Se calculará después
            hasDuplicates: false
        };

        return anomaly;
    }

    /**
     * Filtra anomalías por soporte mínimo
     */
    filterBySupport(anomalies: Anomaly[], minSupport: number): Anomaly[] {
        return anomalies.filter(anomaly => 
            anomaly.frequency.total >= minSupport
        );
    }

    /**
     * Filtra anomalías por nivel de profundidad del contexto
     */
    filterByDepth(anomalies: Anomaly[], maxDepth: number): Anomaly[] {
        return anomalies.filter(anomaly => {
            const depth = anomaly.contextPath.split('/').length - 1;
            return depth <= maxDepth;
        });
    }

    /**
     * Agrupa anomalías por etiqueta de destino
     */
    groupByTargetTag(anomalies: Anomaly[]): Map<string, Anomaly[]> {
        const grouped = new Map<string, Anomaly[]>();

        for (const anomaly of anomalies) {
            const tag = anomaly.targetTag;
            if (!grouped.has(tag)) {
                grouped.set(tag, []);
            }
            grouped.get(tag)!.push(anomaly);
        }

        return grouped;
    }

    /**
     * Obtiene estadísticas de las anomalías detectadas
     */
    getAnomalyStats(anomalies: Anomaly[]): {
        total: number;
        byGroup: { f0: number; f1: number; f2: number };
        byTargetTag: Map<string, number>;
        averageSupport: number;
        averageDepth: number;
    } {
        const stats = {
            total: anomalies.length,
            byGroup: { f0: 0, f1: 0, f2: 0 },
            byTargetTag: new Map<string, number>(),
            averageSupport: 0,
            averageDepth: 0
        };

        let totalSupport = 0;
        let totalDepth = 0;

        for (const anomaly of anomalies) {
            // Contar por grupo
            if (anomaly.alphaSkewedGroup) {
                stats.byGroup[anomaly.alphaSkewedGroup]++;
            }

            // Contar por etiqueta
            const tag = anomaly.targetTag;
            stats.byTargetTag.set(tag, (stats.byTargetTag.get(tag) || 0) + 1);

            // Acumular para promedios
            totalSupport += anomaly.frequency.total;
            totalDepth += anomaly.contextPath.split('/').length - 1;
        }

        if (anomalies.length > 0) {
            stats.averageSupport = totalSupport / anomalies.length;
            stats.averageDepth = totalDepth / anomalies.length;
        }

        return stats;
    }

    /**
     * Valida una anomalía manualmente (para interacción con usuario)
     */
    validateAnomaly(anomaly: Anomaly, isValid: boolean): void {
        // Este método podría extenderse para guardar validaciones del usuario
        console.log(`Anomalía ${anomaly.contextPath}/${anomaly.targetTag} marcada como ${isValid ? 'válida' : 'inválida'}`);
    }

    /**
     * Actualiza la configuración del detector
     */
    updateConfig(newConfig: Partial<AnalysisConfig>): void {
        this.config = { ...this.config, ...newConfig };
    }

    /**
     * Obtiene la configuración actual
     */
    getConfig(): AnalysisConfig {
        return { ...this.config };
    }
}
