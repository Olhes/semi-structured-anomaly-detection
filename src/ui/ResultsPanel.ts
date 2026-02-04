/**
 * Panel de Visualización de Resultados
 * Interfaz de usuario para mostrar anomalías detectadas
 */

import * as vscode from 'vscode';
import { Anomaly, AnalysisConfig } from '../models/StructuralModel';

export class ResultsPanel {
    private panel: vscode.WebviewPanel | undefined;
    private _disposables: vscode.Disposable[] = [];

    constructor(private extensionUri: vscode.Uri) {}

    /**
     * Muestra el panel de resultados con las anomalías detectadas
     */
    show(anomalies: Anomaly[], config: AnalysisConfig, stats?: any): void {
        if (this.panel) {
            this.panel.dispose();
        }

        this.panel = vscode.window.createWebviewPanel(
            'anomalyResults',
            'Anomalías Estructurales Detectadas',
            vscode.ViewColumn.One,
            {
                enableScripts: true,
                retainContextWhenHidden: true
            }
        );

        this.panel.webview.html = this._getHtmlForWebview(this.panel.webview, anomalies, config, stats);

        // Manejar mensajes del webview
        this.panel.webview.onDidReceiveMessage(
            message => {
                switch (message.command) {
                    case 'exportCSV':
                        this.exportToCSV(anomalies);
                        break;
                    case 'validateAnomaly':
                        this.validateAnomaly(message.anomalyId, message.isValid);
                        break;
                    case 'showDetails':
                        this.showAnomalyDetails(message.anomalyId);
                        break;
                }
            },
            undefined,
            this._disposables
        );

        this.panel.onDidDispose(
            () => {
                this.panel = undefined;
                while (this._disposables.length) {
                    const x = this._disposables.pop();
                    if (x) {
                        x.dispose();
                    }
                }
            },
            null,
            this._disposables
        );
    }

    /**
     * Genera el HTML para el webview
     */
    private _getHtmlForWebview(webview: vscode.Webview, anomalies: Anomaly[], config: AnalysisConfig, stats?: any): string {
        return `<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Anomalías Estructurales</title>
    <style>
        body {
            font-family: var(--vscode-font-family);
            font-size: var(--vscode-font-size);
            color: var(--vscode-foreground);
            background-color: var(--vscode-editor-background);
            margin: 0;
            padding: 20px;
        }
        
        .header {
            border-bottom: 1px solid var(--vscode-panel-border);
            padding-bottom: 20px;
            margin-bottom: 20px;
        }
        
        .stats {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 15px;
            margin-bottom: 20px;
        }
        
        .stat-card {
            background-color: var(--vscode-editor-background);
            border: 1px solid var(--vscode-panel-border);
            border-radius: 4px;
            padding: 15px;
        }
        
        .stat-value {
            font-size: 24px;
            font-weight: bold;
            color: var(--vscode-textLink-foreground);
        }
        
        .stat-label {
            font-size: 12px;
            color: var(--vscode-descriptionForeground);
            margin-top: 5px;
        }
        
        .controls {
            margin-bottom: 20px;
            display: flex;
            gap: 10px;
            flex-wrap: wrap;
        }
        
        .btn {
            background-color: var(--vscode-button-background);
            color: var(--vscode-button-foreground);
            border: none;
            padding: 8px 16px;
            border-radius: 4px;
            cursor: pointer;
            font-size: 13px;
        }
        
        .btn:hover {
            background-color: var(--vscode-button-hoverBackground);
        }
        
        .anomaly-table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 20px;
        }
        
        .anomaly-table th,
        .anomaly-table td {
            border: 1px solid var(--vscode-panel-border);
            padding: 8px 12px;
            text-align: left;
        }
        
        .anomaly-table th {
            background-color: var(--vscode-editor-lineHighlightBackground);
            font-weight: bold;
        }
        
        .anomaly-table tr:hover {
            background-color: var(--vscode-list-hoverBackground);
        }
        
        .priority-high {
            color: var(--vscode-errorForeground);
            font-weight: bold;
        }
        
        .priority-medium {
            color: var(--vscode-warningForeground);
        }
        
        .priority-low {
            color: var(--vscode-descriptionForeground);
        }
        
        .duplicate-badge {
            background-color: var(--vscode-badge-background);
            color: var(--vscode-badge-foreground);
            padding: 2px 6px;
            border-radius: 3px;
            font-size: 11px;
            margin-left: 5px;
        }
        
        .details {
            margin-top: 10px;
            padding: 10px;
            background-color: var(--vscode-textBlockQuote-background);
            border-left: 4px solid var(--vscode-textBlockQuote-border);
            font-size: 12px;
        }
        
        .frequency-bar {
            display: flex;
            height: 20px;
            margin-top: 5px;
        }
        
        .freq-f0 { background-color: var(--vscode-charts-red); }
        .freq-f1 { background-color: var(--vscode-charts-blue); }
        .freq-f2 { background-color: var(--vscode-charts-green); }
    </style>
</head>
<body>
    <div class="header">
        <h1>🔍 Anomalías Estructurales Detectadas</h1>
        <p>Configuración: α=${(config.alpha * 100).toFixed(1)}%, Jaccard≥${config.jaccardThreshold}, Levenshtein≤${config.levenshteinThreshold}</p>
    </div>

    ${stats ? this._renderStats(stats) : ''}

    <div class="controls">
        <button class="btn" onclick="exportCSV()">📊 Exportar CSV</button>
        <button class="btn" onclick="filterByPriority('high')">🔴 Alta Prioridad</button>
        <button class="btn" onclick="filterByPriority('medium')">🟡 Media Prioridad</button>
        <button class="btn" onclick="filterByPriority('low')">🟢 Baja Prioridad</button>
        <button class="btn" onclick="showAll()">📋 Mostrar Todas</button>
    </div>

    ${this._renderAnomaliesTable(anomalies)}

    <script>
        const vscode = acquireVsCodeApi();
        let currentAnomalies = ${JSON.stringify(anomalies)};

        function exportCSV() {
            vscode.postMessage({ command: 'exportCSV' });
        }

        function filterByPriority(priority) {
            const filtered = currentAnomalies.filter(a => {
                if (priority === 'high') return a.priority <= Math.ceil(currentAnomalies.length * 0.1);
                if (priority === 'medium') return a.priority > Math.ceil(currentAnomalies.length * 0.1) && a.priority <= Math.ceil(currentAnomalies.length * 0.5);
                if (priority === 'low') return a.priority > Math.ceil(currentAnomalies.length * 0.5);
            });
            renderAnomaliesTable(filtered);
        }

        function showAll() {
            renderAnomaliesTable(currentAnomalies);
        }

        function validateAnomaly(anomalyId, isValid) {
            vscode.postMessage({ 
                command: 'validateAnomaly', 
                anomalyId, 
                isValid 
            });
        }

        function showDetails(anomalyId) {
            vscode.postMessage({ 
                command: 'showDetails', 
                anomalyId 
            });
        }

        function renderFrequencyBar(anomaly) {
            const total = anomaly.frequency.total;
            const f0Percent = (anomaly.frequency.f0 / total) * 100;
            const f1Percent = (anomaly.frequency.f1 / total) * 100;
            const f2Percent = (anomaly.frequency.f2 / total) * 100;

            return \`
                <div class="frequency-bar">
                    <div class="freq-f0" style="width: \${f0Percent}%" title="f0: \${anomaly.frequency.f0}"></div>
                    <div class="freq-f1" style="width: \${f1Percent}%" title="f1: \${anomaly.frequency.f1}"></div>
                    <div class="freq-f2" style="width: \${f2Percent}%" title="f2: \${anomaly.frequency.f2}"></div>
                </div>
            \`;
        }

        function renderAnomaliesTable(anomalies) {
            const tbody = document.querySelector('.anomaly-table tbody');
            if (!tbody) return;

            tbody.innerHTML = anomalies.map((anomaly, index) => {
                const priorityClass = anomaly.priority <= Math.ceil(anomalies.length * 0.1) ? 'priority-high' :
                                   anomaly.priority <= Math.ceil(anomalies.length * 0.5) ? 'priority-medium' : 'priority-low';

                return \`
                    <tr class="\${priorityClass}">
                        <td>\${anomaly.priority}</td>
                        <td>
                            <code>\${anomaly.contextPath}</code>
                            <br>
                            <strong>\${anomaly.targetTag}</strong>
                            \${anomaly.hasDuplicates ? '<span class="duplicate-badge">DUPLICADO</span>' : ''}
                        </td>
                        <td>\${anomaly.alphaSkewedGroup || 'N/A'}</td>
                        <td>
                            f0: \${anomaly.frequency.f0}<br>
                            f1: \${anomaly.frequency.f1}<br>
                            f2: \${anomaly.frequency.f2}<br>
                            Total: \${anomaly.frequency.total}
                            \${renderFrequencyBar(anomaly)}
                        </td>
                        <td>\${anomaly.rankingScore.toFixed(6)}</td>
                        <td>
                            <button class="btn" onclick="showDetails('\${anomaly.contextPath}/\${anomaly.targetTag}')">📋 Detalles</button>
                            <button class="btn" onclick="validateAnomaly('\${anomaly.contextPath}/\${anomaly.targetTag}', true)">✅ Válido</button>
                            <button class="btn" onclick="validateAnomaly('\${anomaly.contextPath}/\${anomaly.targetTag}', false)">❌ Error</button>
                        </td>
                    </tr>
                \`;
            }).join('');
        }
    </script>
</body>
</html>`;
    }

    /**
     * Renderiza las estadísticas
     */
    private _renderStats(stats: any): string {
        return `
        <div class="stats">
            <div class="stat-card">
                <div class="stat-value">${stats.totalAnomalies || 0}</div>
                <div class="stat-label">Total Anomalías</div>
            </div>
            <div class="stat-card">
                <div class="stat-value">${stats.anomaliesWithDuplicates || 0}</div>
                <div class="stat-label">Con Duplicados</div>
            </div>
            <div class="stat-card">
                <div class="stat-value">${(stats.duplicatePercentage || 0).toFixed(1)}%</div>
                <div class="stat-label">Porcentaje Duplicados</div>
            </div>
            <div class="stat-card">
                <div class="stat-value">${(stats.averageScore || 0).toFixed(3)}</div>
                <div class="stat-label">Score Promedio</div>
            </div>
        </div>`;
    }

    /**
     * Renderiza la tabla de anomalías
     */
    private _renderAnomaliesTable(anomalies: Anomaly[]): string {
        if (anomalies.length === 0) {
            return '<p>No se detectaron anomalías estructurales.</p>';
        }

        return `
        <table class="anomaly-table">
            <thead>
                <tr>
                    <th>Prioridad</th>
                    <th>Ruta / Etiqueta</th>
                    <th>Tipo</th>
                    <th>Frecuencias</th>
                    <th>Score (Dg)</th>
                    <th>Acciones</th>
                </tr>
            </thead>
            <tbody>
                ${anomalies.map((anomaly, index) => this._renderAnomalyRow(anomaly, index)).join('')}
            </tbody>
        </table>`;
    }

    /**
     * Renderiza una fila de anomalía
     */
    private _renderAnomalyRow(anomaly: Anomaly, index: number): string {
        const priorityClass = anomaly.priority <= 10 ? 'priority-high' :
                           anomaly.priority <= 50 ? 'priority-medium' : 'priority-low';

        return `
        <tr class="${priorityClass}">
            <td>${anomaly.priority}</td>
            <td>
                <code>${anomaly.contextPath}</code>
                <br>
                <strong>${anomaly.targetTag}</strong>
                ${anomaly.hasDuplicates ? '<span class="duplicate-badge">DUPLICADO</span>' : ''}
            </td>
            <td>${anomaly.alphaSkewedGroup || 'N/A'}</td>
            <td>
                f0: ${anomaly.frequency.f0}<br>
                f1: ${anomaly.frequency.f1}<br>
                f2: ${anomaly.frequency.f2}<br>
                Total: ${anomaly.frequency.total}
            </td>
            <td>${anomaly.rankingScore.toFixed(6)}</td>
            <td>
                <button class="btn" onclick="showDetails('${anomaly.contextPath}/${anomaly.targetTag}')">📋 Detalles</button>
                <button class="btn" onclick="validateAnomaly('${anomaly.contextPath}/${anomaly.targetTag}', true)">✅ Válido</button>
                <button class="btn" onclick="validateAnomaly('${anomaly.contextPath}/${anomaly.targetTag}', false)">❌ Error</button>
            </td>
        </tr>`;
    }

    /**
     * Exporta anomalías a CSV
     */
    private exportToCSV(anomalies: Anomaly[]): void {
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

        const csvContent = [headers, ...rows]
            .map(row => row.join(','))
            .join('\n');

        vscode.env.clipboard.writeText(csvContent);
        vscode.window.showInformationMessage('CSV copiado al portapapeles');
    }

    /**
     * Valida una anomalía
     */
    private validateAnomaly(anomalyId: string, isValid: boolean): void {
        vscode.window.showInformationMessage(
            `Anomalía ${anomalyId} marcada como ${isValid ? 'válida' : 'error'}`,
            'OK'
        );
    }

    /**
     * Muestra detalles de una anomalía
     */
    private showAnomalyDetails(anomalyId: string): void {
        vscode.window.showInformationMessage(
            `Mostrando detalles de: ${anomalyId}`,
            'OK'
        );
    }

    /**
     * Cierra el panel
     */
    dispose(): void {
        if (this.panel) {
            this.panel.dispose();
        }
        while (this._disposables.length) {
            const x = this._disposables.pop();
            if (x) {
                x.dispose();
            }
        }
    }
}
