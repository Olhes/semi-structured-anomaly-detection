import * as vscode from 'vscode';
import { JSDOM } from 'jsdom';
import { AnomalyAnalyzer } from './core/AnomalyAnalyzer';
import { DatasetManager } from './data/TestDatasets';
import { AnalysisConfig } from './models/StructuralModel';

const { DOMParser } = new JSDOM().window;

class Graph {
    nodes: Map<string, Set<string>>;

    constructor() {
        this.nodes = new Map();
    }

    addNode(node: string): void {
        if (!this.nodes.has(node)) {
            this.nodes.set(node, new Set());
        }
    }

    addEdge(source: string, target: string): void {
        this.addNode(source);
        this.addNode(target);
        this.nodes.get(source)?.add(target);
    }

    printGraph(): void {
        for (const [node, edges] of this.nodes.entries()) {
            console.log(`${node} -> ${Array.from(edges).join(', ')}`);
        }
    }
}

function traverseJSON(obj: any, graph: Graph, parentNode: string | null = null, targetTag?: string): void {
    for (const key in obj) {
        if (obj.hasOwnProperty(key)) {
            const currentNode = key;
            graph.addNode(currentNode);

            if (parentNode !== null) {
                graph.addEdge(parentNode, currentNode);
            }

            // Verificar si es una etiqueta destino
            if (targetTag && currentNode === targetTag) {
                console.log(`Etiqueta destino encontrada: ${currentNode}`);
                vscode.window.showInformationMessage(`Etiqueta destino encontrada: ${currentNode}`);
            }

            if (typeof obj[key] === 'object' && obj[key] !== null) {
                traverseJSON(obj[key], graph, currentNode, targetTag);
            }
        }
    }
}

function traverseXML(xmlString: string, graph: Graph, targetTag?: string): void {
    const parser = new DOMParser();
    const xmlDoc = parser.parseFromString(xmlString, "text/xml");

    function traverseNode(node: Element, parentNode: string | null = null): void {
        const currentNode = node.nodeName;
        graph.addNode(currentNode);

        if (parentNode !== null) {
            graph.addEdge(parentNode, currentNode);
        }

        // Verificar si es una etiqueta destino
        if (targetTag && currentNode === targetTag) {
            console.log(`Etiqueta destino encontrada: ${currentNode}`);
            vscode.window.showInformationMessage(`Etiqueta destino encontrada: ${currentNode}`);
        }

        // Recorrer los hijos del nodo actual
        for (let i = 0; i < node.children.length; i++) {
            traverseNode(node.children[i] as Element, currentNode);
        }
    }

    traverseNode(xmlDoc.documentElement);
}


function levenshteinDistance(s1: string, s2: string): number {
    const len1 = s1.length;
    const len2 = s2.length;
    const dp: number[][] = Array.from({ length: len1 + 1 }, () => Array(len2 + 1).fill(0));

    for (let i = 0; i <= len1; i++) dp[i][0] = i;
    for (let j = 0; j <= len2; j++) dp[0][j] = j;

    for (let i = 1; i <= len1; i++) {
        for (let j = 1; j <= len2; j++) {
            const cost = s1[i - 1] === s2[j - 1] ? 0 : 1;
            dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
        }
    }

    return dp[len1][len2];
}


export function activate(context: vscode.ExtensionContext) {
    console.log('Congratulations, your extension "semi-estructurado" is now active!');

    // Inicializar el analizador de anomalías
    const analyzer = new AnomalyAnalyzer(context.extensionUri);

    // Comando para analizar el XML/JSON actual
    const disposableAnalyze = vscode.commands.registerCommand('semi-estructurado.analyzeCurrent', async () => {
        const editor = vscode.window.activeTextEditor;
        if (!editor) {
            vscode.window.showErrorMessage('No hay ningún archivo abierto');
            return;
        }

        const document = editor.document;
        const content = document.getText();

        try {
            // Determinar si es XML o JSON por el contenido
            const isXML = content.trim().startsWith('<');
            
            if (!isXML) {
                vscode.window.showWarningMessage('Por ahora solo se soporta XML');
                return;
            }

            vscode.window.showInformationMessage('🔍 Analizando documento en busca de anomalías estructurales...');
            
            const result = await analyzer.analyzeXML(content);
            
            analyzer.showResults(result.anomalies, result.stats);
            
            vscode.window.showInformationMessage(
                `✅ Análisis completado: ${result.anomalies.length} anomalías detectadas en ${result.executionTime}ms`
            );

        } catch (error) {
            vscode.window.showErrorMessage(`❌ Error durante el análisis: ${error}`);
        }
    });

    // Comando para analizar datasets de prueba
    const disposableTestDatasets = vscode.commands.registerCommand('semi-estructurado.testDatasets', async () => {
        const datasets = DatasetManager.listDatasets();
        const datasetNames = datasets.map(d => d.info.name);
        
        const selected = await vscode.window.showQuickPick(datasetNames, {
            placeHolder: 'Selecciona un dataset de prueba'
        });
        
        if (!selected) return;

        const dataset = datasets.find(d => d.info.name === selected);
        if (!dataset) return;

        try {
            vscode.window.showInformationMessage(`🧪 Analizando dataset: ${selected}`);
            
            const result = await analyzer.analyzeDataset(dataset.name);
            
            analyzer.showResults(result.anomalies, result.stats);
            
            const expected = result.datasetInfo?.anomalies.expected || 0;
            const detected = result.anomalies.length;
            
            vscode.window.showInformationMessage(
                `✅ Dataset analizado: ${detected}/${expected} anomalías detectadas en ${result.executionTime}ms`
            );

        } catch (error) {
            vscode.window.showErrorMessage(`❌ Error analizando dataset: ${error}`);
        }
    });

    // Comando para evaluación de rendimiento
    const disposableEvaluate = vscode.commands.registerCommand('semi-estructurado.evaluatePerformance', async () => {
        try {
            vscode.window.showInformationMessage('🧪 Evaluando rendimiento del sistema...');
            
            const evaluation = await analyzer.evaluatePerformance();
            
            // Mostrar resultados en un nuevo documento
            const summary = `
# Evaluación de Rendimiento - Sistema de Detección de Anomalías

## Resumen
- **Datasets evaluados:** ${evaluation.summary.totalDatasets}
- **Precisión promedio:** ${(evaluation.summary.averagePrecision * 100).toFixed(1)}%
- **Revocación promedio:** ${(evaluation.summary.averageRecall * 100).toFixed(1)}%
- **F1-Score promedio:** ${(evaluation.summary.averageF1Score * 100).toFixed(1)}%
- **Tiempo de ejecución promedio:** ${evaluation.summary.averageExecutionTime.toFixed(0)}ms

## Resultados Detallados

| Dataset | Anomalías | Precisión | Revocación | F1-Score | Tiempo (ms) |
|---------|-----------|-----------|------------|----------|-------------|
${evaluation.detailedResults.map(r => 
    `| ${r.dataset} | ${r.anomalies} | ${(r.precision * 100).toFixed(1)}% | ${(r.recall * 100).toFixed(1)}% | ${(r.f1Score * 100).toFixed(1)}% | ${r.executionTime} |`
).join('\n')}

## Conclusión
${evaluation.summary.averageF1Score > 0.8 ? 
    '🎉 El sistema muestra un rendimiento excelente con F1-score > 80%' :
    evaluation.summary.averageF1Score > 0.6 ?
    '👍 El sistema muestra un rendimiento bueno con F1-score > 60%' :
    '⚠️ El sistema necesita mejoras, F1-score < 60%'
}
            `.trim();

            const doc = await vscode.workspace.openTextDocument({
                content: summary,
                language: 'markdown'
            });
            
            await vscode.window.showTextDocument(doc);
            
            vscode.window.showInformationMessage('✅ Evaluación completada');

        } catch (error) {
            vscode.window.showErrorMessage(`❌ Error en evaluación: ${error}`);
        }
    });

    // Comando para configurar parámetros
    const disposableConfig = vscode.commands.registerCommand('semi-estructurado.configure', async () => {
        const config = analyzer.getConfig();
        
        const alphaOptions = ['1%', '3%', '5%', '10%', '15%'];
        const selectedAlpha = await vscode.window.showQuickPick(alphaOptions, {
            placeHolder: `Umbral α actual: ${(config.alpha * 100).toFixed(1)}%`
        });
        
        if (selectedAlpha) {
            const newAlpha = parseFloat(selectedAlpha.replace('%', '')) / 100;
            analyzer.updateConfig({ alpha: newAlpha });
            vscode.window.showInformationMessage(`✅ Umbral α actualizado a ${selectedAlpha}`);
        }
    });

    // Comando para exportar resultados
    const disposableExport = vscode.commands.registerCommand('semi-estructurado.exportResults', async () => {
        try {
            const editor = vscode.window.activeTextEditor;
            if (!editor) {
                vscode.window.showErrorMessage('No hay ningún archivo abierto');
                return;
            }

            const content = editor.document.getText();
            const result = await analyzer.analyzeXML(content);
            const csv = analyzer.exportToCSV(result.anomalies);
            
            await vscode.env.clipboard.writeText(csv);
            vscode.window.showInformationMessage('📊 Resultados exportados al portapapeles en formato CSV');

        } catch (error) {
            vscode.window.showErrorMessage(`❌ Error exportando resultados: ${error}`);
        }
    });

    // Mantener los comandos existentes para compatibilidad
    const disposableHelloWorld = vscode.commands.registerCommand('semi-estructurado.helloWorld', () => {
        // Ejemplo de JSON
        const jsonData = {
            "name": "John",
            "age": 30,
            "address": {
                "street": "123 Main St",
                "city": "New York"
            },
            "phoneNumbers": [
                {"type": "home", "number": "212 555-1234"},
                {"type": "work", "number": "646 555-4567"}
            ]
        };

        const graphJSON = new Graph();
        traverseJSON(jsonData, graphJSON, null, "number"); // Buscar la etiqueta "number"
        graphJSON.printGraph();

        // Ejemplo de XML
        const xmlData = `
        <person>
            <name>John</name>
            <age>30</age>
            <address>
                <street>123 Main St</street>
                <city>New York</city>
            </address>
            <phoneNumbers>
                <phone>
                    <type>home</type>
                    <number>212 555-1234</number>
                </phone>
                <phone>
                    <type>work</type>
                    <number>646 555-4567</number>
                </phone>
            </phoneNumbers>
        </person>
        `;

        const graphXML = new Graph();
        traverseXML(xmlData, graphXML, "number"); // Buscar la etiqueta "number"
        graphXML.printGraph();

        vscode.window.showInformationMessage('Hello World from Semi-estructurado!');
    });

    // Nuevo comando para calcular el Coeficiente de Jaccard
    const disposableJaccard = vscode.commands.registerCommand('semi-estructurado.calcularJaccard', async () => {
        // Solicitar al usuario que ingrese las dos cadenas
        const cadena1 = await vscode.window.showInputBox({ prompt: 'Ingresa la primera cadena' });
        const cadena2 = await vscode.window.showInputBox({ prompt: 'Ingresa la segunda cadena' });

        if (cadena1 && cadena2) {
            // Calcular el Coeficiente de Jaccard
            const coeficiente = jaccardCoeficiente(cadena1, cadena2);
            vscode.window.showInformationMessage(`Coeficiente de Jaccard: ${coeficiente.toFixed(2)}`);
        } else {
            vscode.window.showErrorMessage('Debes ingresar ambas cadenas.');
        }
    });

    const disposableLevenshtein = vscode.commands.registerCommand('semi-estructurado.calcularLevenshtein', async () => {
        const cadena1 = await vscode.window.showInputBox({ prompt: 'Ingresa la primera cadena' });
        const cadena2 = await vscode.window.showInputBox({ prompt: 'Ingresa la segunda cadena' });
    
        if (cadena1 && cadena2) {
            const distancia = levenshteinDistance(cadena1, cadena2);
            vscode.window.showInformationMessage(`Distancia de Levenshtein: ${distancia}`);
        } else {
            vscode.window.showErrorMessage('Debes ingresar ambas cadenas.');
        }
    });

    // Agregar todos los comandos al contexto de la extensión
    context.subscriptions.push(
        disposableAnalyze,
        disposableTestDatasets,
        disposableEvaluate,
        disposableConfig,
        disposableExport,
        disposableHelloWorld,
        disposableJaccard,
        disposableLevenshtein
    );

    // Limpiar recursos al desactivar
    context.subscriptions.push({
        dispose: () => {
            analyzer.dispose();
        }
    });
}

// Función para calcular el Coeficiente de Jaccard
function jaccardCoeficiente(str1: string, str2: string): number {
    const words1 = new Set(str1.split(/\s+/).filter(word => word.length > 0));
    const words2 = new Set(str2.split(/\s+/).filter(word => word.length > 0));
    const intersection = new Set([...words1].filter(word => words2.has(word)));
    const union = new Set([...words1, ...words2]);
    return union.size === 0 ? 0 : intersection.size / union.size;
}



export function deactivate() {}