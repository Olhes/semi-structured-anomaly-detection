/**
 * Analizador Principal de Anomalías Estructurales
 * Orquesta todos los componentes del sistema
 */

import * as vscode from 'vscode';
import { JSDOM } from 'jsdom';
import { XPathExtractor } from './XPathExtractor';
import { AnomalyDetector } from './AnomalyDetector';
import { RankingSystem } from './RankingSystem';
import { DuplicateDetector } from './DuplicateDetector';
import { ResultsPanel } from '../ui/ResultsPanel';
import { DatasetManager } from '../data/TestDatasets';
import { Anomaly, AnalysisConfig, StructuralModel } from '../models/StructuralModel';

export class AnomalyAnalyzer {
    private xpathExtractor: XPathExtractor;
    private anomalyDetector: AnomalyDetector;
    private rankingSystem: RankingSystem;
    private duplicateDetector: DuplicateDetector;
    private resultsPanel: ResultsPanel;
    private config: AnalysisConfig;

    constructor(extensionUri: vscode.Uri, config?: Partial<AnalysisConfig>) {
        this.config = {
            alpha: 0.05,              // 5%
            jaccardThreshold: 0.8,    // 80%
            levenshteinThreshold: 5,   // 5 operaciones
            maxDepth: 5,              // 5 niveles
            maxAnomaliesToShow: 100,  // Máximo 100 anomalías
            ...config
        };

        this.xpathExtractor = new XPathExtractor();
        this.anomalyDetector = new AnomalyDetector(this.config);
        this.rankingSystem = new RankingSystem(this.config, 0); // Se actualizará después
        this.duplicateDetector = new DuplicateDetector(this.config);
        this.resultsPanel = new ResultsPanel(extensionUri);
    }

    /**
     * Analiza un documento XML en busca de anomalías estructurales
     */
    async analyzeXML(xmlString: string, datasetName?: string): Promise<{
        anomalies: Anomaly[];
        stats: any;
        executionTime: number;
    }> {
        const startTime = Date.now();

        try {
            // Paso 1: Extraer caminos de contexto y generar grafo de búsqueda
            console.log('🔍 Extrayendo caminos de contexto...');
            const searchGraph = this.xpathExtractor.generateSearchGraph(xmlString, this.config.maxDepth);
            const graphStats = this.xpathExtractor.getGraphStats();
            
            // Actualizar el total de ocurrencias del nodo raíz para el ranking
            const rootOccurrences = this.getRootOccurrences(xmlString);
            this.rankingSystem.updateTotalRootOccurrences(rootOccurrences);

            // Paso 2: Generar modelos estructurales
            console.log('📊 Generando modelos estructurales...');
            const models = this.xpathExtractor.generateStructuralModels(xmlString, this.config.maxDepth);
            
            // Paso 3: Detectar anomalías α-skewed
            console.log('⚠️ Detectando anomalías α-skewed...');
            let anomalies = this.anomalyDetector.detectAnomalies(models);
            
            // Paso 4: Aplicar ranking de prioridad
            console.log('🏆 Aplicando ranking de prioridad...');
            anomalies = this.rankingSystem.rankAnomalies(anomalies);
            
            // Paso 5: Buscar duplicados en las primeras anomalías
            console.log('🔄 Buscando duplicados...');
            anomalies = this.duplicateDetector.findDuplicatesInAnomalies(anomalies, xmlString);
            
            // Paso 6: Limitar número de anomalías a mostrar
            const topAnomalies = this.rankingSystem.getTopAnomalies(anomalies, this.config.maxAnomaliesToShow);
            
            // Generar estadísticas
            const stats = this.generateStats(topAnomalies, graphStats, datasetName);
            
            const executionTime = Date.now() - startTime;
            
            console.log(`✅ Análisis completado en ${executionTime}ms`);
            console.log(`📈 Se detectaron ${topAnomalies.length} anomalías`);
            
            return {
                anomalies: topAnomalies,
                stats,
                executionTime
            };

        } catch (error) {
            console.error('❌ Error durante el análisis:', error);
            throw error;
        }
    }

    /**
     * Analiza un dataset de prueba
     */
    async analyzeDataset(datasetName: string): Promise<any> {
        try {
            const xmlData = DatasetManager.getDataset(datasetName);
            const datasetInfo = DatasetManager.getDatasetInfo(datasetName);
            
            console.log(`📂 Analizando dataset: ${datasetInfo?.name}`);
            
            const result = await this.analyzeXML(xmlData, datasetName);
            
            // Agregar información del dataset
            return {
                ...result,
                datasetInfo
            };

        } catch (error) {
            console.error(`❌ Error analizando dataset ${datasetName}:`, error);
            throw error;
        }
    }

    /**
     * Muestra los resultados en el panel de visualización
     */
    showResults(anomalies: Anomaly[], stats: any): void {
        this.resultsPanel.show(anomalies, this.config, stats);
    }

    /**
     * Evalúa el rendimiento del sistema con múltiples datasets
     */
    async evaluatePerformance(): Promise<{
        summary: any;
        detailedResults: Array<{
            dataset: string;
            anomalies: number;
            precision: number;
            recall: number;
            f1Score: number;
            executionTime: number;
        }>;
    }> {
        const datasets = ['dblp', 'mondial', 'nasa', 'synthetic'];
        const detailedResults = [];

        for (const datasetName of datasets) {
            try {
                console.log(`🧪 Evaluando dataset: ${datasetName}`);
                const result = await this.analyzeDataset(datasetName);
                
                const datasetInfo = DatasetManager.getDatasetInfo(datasetName);
                const expectedAnomalies = datasetInfo?.anomalies.expected || 0;
                
                // Métricas de evaluación (simplificadas)
                const detectedAnomalies = result.anomalies.length;
                const precision = expectedAnomalies > 0 ? 
                    Math.min(detectedAnomalies / expectedAnomalies, 1) : 0;
                const recall = expectedAnomalies > 0 ? 
                    Math.min(detectedAnomalies / expectedAnomalies, 1) : 0;
                const f1Score = precision + recall > 0 ? 
                    2 * (precision * recall) / (precision + recall) : 0;

                detailedResults.push({
                    dataset: datasetName,
                    anomalies: detectedAnomalies,
                    precision,
                    recall,
                    f1Score,
                    executionTime: result.executionTime
                });

            } catch (error) {
                console.error(`Error evaluando ${datasetName}:`, error);
                detailedResults.push({
                    dataset: datasetName,
                    anomalies: 0,
                    precision: 0,
                    recall: 0,
                    f1Score: 0,
                    executionTime: 0
                });
            }
        }

        // Calcular resumen
        const summary = {
            totalDatasets: datasets.length,
            averagePrecision: detailedResults.reduce((sum, r) => sum + r.precision, 0) / datasets.length,
            averageRecall: detailedResults.reduce((sum, r) => sum + r.recall, 0) / datasets.length,
            averageF1Score: detailedResults.reduce((sum, r) => sum + r.f1Score, 0) / datasets.length,
            averageExecutionTime: detailedResults.reduce((sum, r) => sum + r.executionTime, 0) / datasets.length
        };

        return { summary, detailedResults };
    }

    /**
     * Obtiene el número de ocurrencias del elemento raíz
     */
    private getRootOccurrences(xmlString: string): number {
        try {
            const dom = new JSDOM(xmlString);
            const document = dom.window.document;
            const rootElement = document.documentElement;
            
            // Contar el número total de elementos en el documento
            const allElements = document.getElementsByTagName('*');
            return allElements.length;
        } catch (error) {
            console.error('Error obteniendo ocurrencias del raíz:', error);
            return 1;
        }
    }

    /**
     * Genera estadísticas completas del análisis
     */
    private generateStats(anomalies: Anomaly[], graphStats: any, datasetName?: string): any {
        const anomalyStats = this.anomalyDetector.getAnomalyStats(anomalies);
        const rankingStats = this.rankingSystem.getRankingStats(anomalies);
        const duplicateStats = this.duplicateDetector.getDuplicateStats(anomalies);

        return {
            dataset: datasetName || 'Custom XML',
            analysis: {
                totalAnomalies: anomalies.length,
                executionTime: Date.now(),
                config: this.config
            },
            graph: graphStats,
            anomalies: anomalyStats,
            ranking: rankingStats,
            duplicates: duplicateStats,
            distribution: this.getDistributionByType(anomalies)
        };
    }

    /**
     * Obtiene la distribución de anomalías por tipo
     */
    private getDistributionByType(anomalies: Anomaly[]): any {
        const distribution = {
            f0: 0,
            f1: 0,
            f2: 0,
            withDuplicates: 0
        };

        for (const anomaly of anomalies) {
            if (anomaly.alphaSkewedGroup) {
                distribution[anomaly.alphaSkewedGroup]++;
            }
            if (anomaly.hasDuplicates) {
                distribution.withDuplicates++;
            }
        }

        return distribution;
    }

    /**
     * Actualiza la configuración del analizador
     */
    updateConfig(newConfig: Partial<AnalysisConfig>): void {
        this.config = { ...this.config, ...newConfig };
        this.anomalyDetector.updateConfig(newConfig);
        this.duplicateDetector.updateConfig(newConfig);
    }

    /**
     * Obtiene la configuración actual
     */
    getConfig(): AnalysisConfig {
        return { ...this.config };
    }

    /**
     * Exporta resultados a formato CSV
     */
    exportToCSV(anomalies: Anomaly[]): string {
        return this.rankingSystem.exportToCSV(anomalies);
    }

    /**
     * Limpia recursos
     */
    dispose(): void {
        this.resultsPanel.dispose();
    }
}
