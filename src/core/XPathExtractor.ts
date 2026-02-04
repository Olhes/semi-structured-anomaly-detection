/**
 * Extractor de Expresiones XPath y Generador de Grafo de Búsqueda
 * Implementación basada en el paper de detección de anomalías estructurales
 */

import { JSDOM } from 'jsdom';
import { Graph, SearchGraphNode, StructuralModel, FrequencyDistribution } from '../models/StructuralModel';

export class XPathExtractor {
    private dom!: JSDOM;
    private graph: Graph;
    private searchGraph: Map<string, SearchGraphNode>;

    constructor() {
        this.graph = new Graph();
        this.searchGraph = new Map();
    }

    /**
     * Extrae expresiones de caminos de contexto de un documento XML
     */
    extractContextPaths(xmlString: string): string[] {
        this.dom = new JSDOM(xmlString);
        const document = this.dom.window.document;
        const paths: string[] = [];

        const traverse = (node: Element, currentPath: string = ''): void => {
            const tagName = node.tagName.toLowerCase();
            const newPath = currentPath ? `${currentPath}/${tagName}` : tagName;
            
            paths.push(newPath);

            for (let i = 0; i < node.children.length; i++) {
                const child = node.children[i] as Element;
                if (child.nodeType === 1) { // Element node
                    traverse(child, newPath);
                }
            }
        };

        traverse(document.documentElement);
        return paths;
    }

    /**
     * Genera el grafo de búsqueda G a partir de las rutas de contexto
     */
    generateSearchGraph(xmlString: string, maxDepth: number = 10): SearchGraphNode {
        this.dom = new JSDOM(xmlString);
        const document = this.dom.window.document;
        this.searchGraph.clear();

        const root: SearchGraphNode = {
            path: '',
            tag: document.documentElement.tagName.toLowerCase(),
            level: 0,
            children: new Map(),
            frequency: 1
        };

        this.searchGraph.set(root.path, root);

        const traverse = (node: Element, parentNode: SearchGraphNode, currentPath: string = ''): void => {
            if (parentNode.level >= maxDepth) return;

            const tagName = node.tagName.toLowerCase();
            const newPath = currentPath ? `${currentPath}/${tagName}` : tagName;

            // Crear o obtener el nodo hijo
            let childNode = parentNode.children.get(tagName);
            if (!childNode) {
                childNode = {
                    path: newPath,
                    tag: tagName,
                    level: parentNode.level + 1,
                    children: new Map(),
                    frequency: 0,
                    parent: parentNode
                };
                parentNode.children.set(tagName, childNode);
                this.searchGraph.set(newPath, childNode);
            }

            childNode.frequency++;

            // Agregar al grafo simple
            this.graph.addEdge(parentNode.path || parentNode.tag, tagName);

            // Recorrer hijos
            for (let i = 0; i < node.children.length; i++) {
                const child = node.children[i] as Element;
                if (child.nodeType === 1) {
                    traverse(child, childNode, newPath);
                }
            }
        };

        // Iniciar el recorrido desde el elemento raíz
        for (let i = 0; i < document.documentElement.children.length; i++) {
            const child = document.documentElement.children[i] as Element;
            if (child.nodeType === 1) {
                traverse(child, root, root.tag);
            }
        }

        return root;
    }

    /**
     * Calcula la distribución de frecuencias f0, f1, f2 para una etiqueta en un contexto
     */
    calculateFrequencyDistribution(xmlString: string, contextPath: string, targetTag: string): FrequencyDistribution {
        this.dom = new JSDOM(xmlString);
        const document = this.dom.window.document;

        // Obtener todos los elementos que coinciden con el camino de contexto
        const contextElements = this.evaluateXPath(document, contextPath);
        
        const distribution: FrequencyDistribution = {
            f0: 0,
            f1: 0,
            f2: 0,
            total: contextElements.length
        };

        for (const element of contextElements) {
            const targetElements = element.getElementsByTagName(targetTag);
            const count = targetElements.length;

            if (count === 0) {
                distribution.f0++;
            } else if (count === 1) {
                distribution.f1++;
            } else {
                distribution.f2++;
            }
        }

        return distribution;
    }

    /**
     * Evalúa una expresión XPath en el documento
     */
    private evaluateXPath(document: Document, xpath: string): Element[] {
        try {
            const result = document.evaluate(
                xpath,
                document,
                null,
                XPathResult.ORDERED_NODE_SNAPSHOT_TYPE,
                null
            );

            const elements: Element[] = [];
            for (let i = 0; i < result.snapshotLength; i++) {
                const node = result.snapshotItem(i);
                if (node && node.nodeType === 1) { // Element node
                    elements.push(node as Element);
                }
            }
            return elements;
        } catch (error) {
            console.error(`Error evaluating XPath: ${xpath}`, error);
            return [];
        }
    }

    /**
     * Genera modelos estructurales para todas las combinaciones de contexto y etiqueta
     */
    generateStructuralModels(xmlString: string, maxDepth: number = 5): StructuralModel[] {
        const paths = this.extractContextPaths(xmlString);
        const models: StructuralModel[] = [];
        const uniqueTags = new Set<string>();

        // Recolectar todas las etiquetas únicas
        for (const path of paths) {
            const tags = path.split('/').filter(tag => tag);
            tags.forEach(tag => uniqueTags.add(tag));
        }

        // Generar modelos para cada combinación de contexto y etiqueta
        for (const contextPath of paths) {
            const contextDepth = contextPath.split('/').length - 1;
            if (contextDepth > maxDepth) continue;

            for (const targetTag of uniqueTags) {
                const distribution = this.calculateFrequencyDistribution(xmlString, contextPath, targetTag);
                
                const model: StructuralModel = {
                    contextPath,
                    targetTag,
                    frequency: distribution,
                    isConsistent: this.isConsistent(distribution),
                    isAlphaSkewed: false
                };

                models.push(model);
            }
        }

        return models;
    }

    /**
     * Determina si una distribución es consistente (solo un grupo tiene cuenta != 0)
     */
    private isConsistent(distribution: FrequencyDistribution): boolean {
        const nonZeroGroups = [
            distribution.f0 > 0,
            distribution.f1 > 0,
            distribution.f2 > 0
        ].filter(Boolean).length;

        return nonZeroGroups === 1;
    }

    /**
     * Expande el grafo de búsqueda a un nivel específico
     */
    expandGraphLevel(rootNode: SearchGraphNode, targetLevel: number): SearchGraphNode[] {
        const nodesAtLevel: SearchGraphNode[] = [];

        const traverse = (node: SearchGraphNode): void => {
            if (node.level === targetLevel) {
                nodesAtLevel.push(node);
                return;
            }

            for (const child of node.children.values()) {
                traverse(child);
            }
        };

        traverse(rootNode);
        return nodesAtLevel;
    }

    /**
     * Obtiene estadísticas del grafo de búsqueda
     */
    getGraphStats(): { totalNodes: number; maxDepth: number; totalPaths: number } {
        let maxDepth = 0;
        let totalNodes = 0;

        for (const node of this.searchGraph.values()) {
            totalNodes++;
            maxDepth = Math.max(maxDepth, node.level);
        }

        return {
            totalNodes,
            maxDepth,
            totalPaths: this.graph.getStats().edgeCount
        };
    }

    /**
     * Obtiene el grafo generado
     */
    getGraph(): Graph {
        return this.graph;
    }

    /**
     * Obtiene el grafo de búsqueda
     */
    getSearchGraph(): Map<string, SearchGraphNode> {
        return this.searchGraph;
    }
}
