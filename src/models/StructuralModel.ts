/**
 * Modelo Estructural para Detección de Anomalías
 * Basado en el paper: "Busca de Anomalias Estruturais em Dados Semiestruturados"
 */

export interface FrequencyDistribution {
    f0: number;  // Cero ocurrencias
    f1: number;  // Una ocurrencia
    f2: number;  // Dos o más ocurrencias
    total: number;
}

export interface StructuralModel {
    contextPath: string;     // Camino de contexto (XPath)
    targetTag: string;       // Etiqueta de destino
    frequency: FrequencyDistribution;
    isConsistent: boolean;  // Si solo un grupo tiene cuenta != 0
    isAlphaSkewed: boolean; // Si alguna frecuencia < α del total
    alphaSkewedGroup?: 'f0' | 'f1' | 'f2';
}

export interface Anomaly extends StructuralModel {
    rankingScore: number;    // Distribución global Dg
    priority: number;        // Posición en el ranking
    hasDuplicates: boolean;  // Si se detectaron duplicados
    duplicateScore?: number; // Peso final Wf para duplicados
    examples?: AnomalyExample[];
}

export interface AnomalyExample {
    elementId: string;
    content: string;
    occurrenceCount: number;
    isDuplicate: boolean;
}

export interface SearchGraphNode {
    path: string;
    tag: string;
    level: number;
    children: Map<string, SearchGraphNode>;
    frequency: number;
    parent?: SearchGraphNode;
}

export interface SimilarityResult {
    jaccardScore: number;
    levenshteinDistance: number;
    isDuplicate: boolean;
    combinedScore: number;
}

export interface AnalysisConfig {
    alpha: number;           // Umbral para α-skewed (ej: 0.05 = 5%)
    jaccardThreshold: number; // Umbral para duplicados (ej: 0.8)
    levenshteinThreshold: number; // Umbral para duplicados (ej: 5)
    maxDepth: number;        // Profundidad máxima del grafo
    maxAnomaliesToShow: number; // Máximo de anomalías a mostrar
}

export class Graph {
    nodes: Map<string, Set<string>>;
    nodeFrequencies: Map<string, number>;

    constructor() {
        this.nodes = new Map();
        this.nodeFrequencies = new Map();
    }

    addNode(node: string): void {
        if (!this.nodes.has(node)) {
            this.nodes.set(node, new Set());
            this.nodeFrequencies.set(node, 0);
        }
    }

    addEdge(source: string, target: string): void {
        this.addNode(source);
        this.addNode(target);
        this.nodes.get(source)?.add(target);
        this.nodeFrequencies.set(target, (this.nodeFrequencies.get(target) || 0) + 1);
    }

    getNodeFrequency(node: string): number {
        return this.nodeFrequencies.get(node) || 0;
    }

    getChildren(node: string): Set<string> {
        return this.nodes.get(node) || new Set();
    }

    printGraph(): void {
        for (const [node, edges] of this.nodes.entries()) {
            console.log(`${node} -> ${Array.from(edges).join(', ')}`);
        }
    }

    getStats(): { nodeCount: number; edgeCount: number } {
        let edgeCount = 0;
        for (const edges of this.nodes.values()) {
            edgeCount += edges.size;
        }
        return {
            nodeCount: this.nodes.size,
            edgeCount
        };
    }
}
