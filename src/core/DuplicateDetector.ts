/**
 * Detector de Duplicados con Medidas de Similitud
 * Implementación de Jaccard y Levenshtein del paper
 */

import { JSDOM } from 'jsdom';
import { Anomaly, SimilarityResult, AnalysisConfig, AnomalyExample } from '../models/StructuralModel';

export class DuplicateDetector {
    private config: AnalysisConfig;

    constructor(config: AnalysisConfig) {
        this.config = config;
    }

    /**
     * Calcula el coeficiente de Jaccard entre dos cadenas
     * Jaccard(s, t) = |s ∩ t| / |s ∪ t|
     */
    calculateJaccard(str1: string, str2: string): number {
        const words1 = new Set(str1.toLowerCase().split(/\s+/).filter(word => word.length > 0));
        const words2 = new Set(str2.toLowerCase().split(/\s+/).filter(word => word.length > 0));
        
        const intersection = new Set([...words1].filter(word => words2.has(word)));
        const union = new Set([...words1, ...words2]);
        
        return union.size === 0 ? 0 : intersection.size / union.size;
    }

    /**
     * Calcula la distancia de Levenshtein entre dos cadenas
     * Número mínimo de operaciones de inserción, eliminación y sustitución
     */
    calculateLevenshtein(s1: string, s2: string): number {
        const len1 = s1.length;
        const len2 = s2.length;
        const dp: number[][] = Array.from({ length: len1 + 1 }, () => Array(len2 + 1).fill(0));

        // Inicializar primera fila y columna
        for (let i = 0; i <= len1; i++) dp[i][0] = i;
        for (let j = 0; j <= len2; j++) dp[0][j] = j;

        // Llenar la matriz
        for (let i = 1; i <= len1; i++) {
            for (let j = 1; j <= len2; j++) {
                const cost = s1[i - 1] === s2[j - 1] ? 0 : 1;
                dp[i][j] = Math.min(
                    dp[i - 1][j] + 1,        // Eliminación
                    dp[i][j - 1] + 1,        // Inserción
                    dp[i - 1][j - 1] + cost  // Sustitución
                );
            }
        }

        return dp[len1][len2];
    }

    /**
     * Determina si dos cadenas son duplicados basado en umbrales
     */
    areDuplicates(str1: string, str2: string): SimilarityResult {
        const jaccardScore = this.calculateJaccard(str1, str2);
        const levenshteinDistance = this.calculateLevenshtein(str1, str2);
        
        const isDuplicate = 
            jaccardScore >= this.config.jaccardThreshold && 
            levenshteinDistance <= this.config.levenshteinThreshold;
        
        // Peso combinado Wf = Ljacc + Lleven
        const combinedScore = jaccardScore + (1 - levenshteinDistance / Math.max(str1.length, str2.length));

        return {
            jaccardScore,
            levenshteinDistance,
            isDuplicate,
            combinedScore
        };
    }

    /**
     * Busca duplicados en anomalías del grupo f2
     */
    findDuplicatesInAnomalies(anomalies: Anomaly[], xmlString: string): Anomaly[] {
        const anomaliesWithDuplicates = anomalies.map(anomaly => {
            // Solo buscar duplicados en anomalías f2 que no tienen sub-grafos (nodos hoja)
            if (anomaly.alphaSkewedGroup !== 'f2' || this.hasSubGraphs(anomaly)) {
                return { ...anomaly, hasDuplicates: false };
            }

            const examples = this.extractAnomalyExamples(anomaly, xmlString);
            const duplicatePairs = this.findDuplicatePairs(examples);

            return {
                ...anomaly,
                hasDuplicates: duplicatePairs.length > 0,
                duplicateScore: this.calculateDuplicateScore(duplicatePairs),
                examples
            };
        });

        // Reordenar anomalías con duplicados al principio
        return this.reorderWithDuplicates(anomaliesWithDuplicates);
    }

    /**
     * Extrae ejemplos de una anomalía del documento XML
     */
    private extractAnomalyExamples(anomaly: Anomaly, xmlString: string): AnomalyExample[] {
        const dom = new JSDOM(xmlString);
        const document = dom.window.document;
        const examples: AnomalyExample[] = [];

        try {
            const contextElements = document.evaluate(
                anomaly.contextPath,
                document,
                null,
                XPathResult.ORDERED_NODE_SNAPSHOT_TYPE,
                null
            );

            for (let i = 0; i < contextElements.snapshotLength; i++) {
                const contextElement = contextElements.snapshotItem(i) as Element;
                if (!contextElement) continue;

                const targetElements = contextElement.getElementsByTagName(anomaly.targetTag);
                
                if (targetElements.length >= 2) { // Solo elementos con 2+ ocurrencias
                    const contents: string[] = [];
                    for (let j = 0; j < targetElements.length; j++) {
                        contents.push(targetElements[j].textContent || '');
                    }

                    examples.push({
                        elementId: `${anomaly.contextPath}_${i}`,
                        content: contents.join(' | '),
                        occurrenceCount: targetElements.length,
                        isDuplicate: false
                    });
                }
            }
        } catch (error) {
            console.error(`Error extracting examples for ${anomaly.contextPath}/${anomaly.targetTag}:`, error);
        }

        return examples;
    }

    /**
     * Encuentra pares de duplicados entre los ejemplos
     */
    private findDuplicatePairs(examples: AnomalyExample[]): Array<{i: number, j: number, similarity: SimilarityResult}> {
        const duplicatePairs: Array<{i: number, j: number, similarity: SimilarityResult}> = [];

        for (let i = 0; i < examples.length; i++) {
            for (let j = i + 1; j < examples.length; j++) {
                const similarity = this.areDuplicates(examples[i].content, examples[j].content);
                if (similarity.isDuplicate) {
                    duplicatePairs.push({ i, j, similarity });
                    examples[i].isDuplicate = true;
                    examples[j].isDuplicate = true;
                }
            }
        }

        return duplicatePairs;
    }

    /**
     * Calcula el puntaje de duplicados para una anomalía
     */
    private calculateDuplicateScore(duplicatePairs: Array<{i: number, j: number, similarity: SimilarityResult}>): number {
        if (duplicatePairs.length === 0) return 0;

        const totalScore = duplicatePairs.reduce((sum, pair) => sum + pair.similarity.combinedScore, 0);
        return totalScore / duplicatePairs.length;
    }

    /**
     * Verifica si una anomalía tiene sub-grafos (no es nodo hoja)
     */
    private hasSubGraphs(anomaly: Anomaly): boolean {
        // Simplificación: si el contexto tiene profundidad > 3, asumimos que tiene sub-grafos
        const depth = anomaly.contextPath.split('/').length - 1;
        return depth > 3;
    }

    /**
     * Reordena las anomalías poniendo las que tienen duplicados al principio
     */
    private reorderWithDuplicates(anomalies: Anomaly[]): Anomaly[] {
        const withDuplicates = anomalies.filter(a => a.hasDuplicates);
        const withoutDuplicates = anomalies.filter(a => !a.hasDuplicates);

        // Ordenar las con duplicados por puntaje descendente
        withDuplicates.sort((a, b) => (b.duplicateScore || 0) - (a.duplicateScore || 0));

        // Ordenar las sin duplicados por ranking score ascendente
        withoutDuplicates.sort((a, b) => a.rankingScore - b.rankingScore);

        return [...withDuplicates, ...withoutDuplicates];
    }

    /**
     * Obtiene estadísticas de duplicados
     */
    getDuplicateStats(anomalies: Anomaly[]): {
        totalAnomalies: number;
        anomaliesWithDuplicates: number;
        duplicatePercentage: number;
        averageDuplicateScore: number;
        totalDuplicatePairs: number;
    } {
        const anomaliesWithDuplicates = anomalies.filter(a => a.hasDuplicates);
        const duplicatePairs = anomaliesWithDuplicates.reduce((sum, a) => 
            sum + (a.examples?.filter(e => e.isDuplicate).length || 0), 0) / 2;

        const averageDuplicateScore = anomaliesWithDuplicates.length > 0
            ? anomaliesWithDuplicates.reduce((sum, a) => sum + (a.duplicateScore || 0), 0) / anomaliesWithDuplicates.length
            : 0;

        return {
            totalAnomalies: anomalies.length,
            anomaliesWithDuplicates: anomaliesWithDuplicates.length,
            duplicatePercentage: (anomaliesWithDuplicates.length / anomalies.length) * 100,
            averageDuplicateScore,
            totalDuplicatePairs: Math.floor(duplicatePairs)
        };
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
