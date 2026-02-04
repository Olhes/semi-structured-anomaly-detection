# 🔍 Semi-estructurado - Detección de Anomalías Estructurales

Sistema de detección de anomalías estructurales en datos semiestructurados (XML/JSON) basado en el paper **"Busca de Anomalias Estruturais em Dados Semiestruturados"** de Edwin Jonathan Escobedo Cárdenas.

## 🎯 Características Principales

### 📊 **Detección Inteligente de Anomalías**
- **Anomalías α-skewed**: Identifica frecuencias anómalas basadas en umbral α
- **Análisis de frecuencias f0, f1, f2**: Clasificación automática de patrones estructurales
- **Ranking de prioridad**: Sistema de distribución global Dg para priorizar anomalías más probables

### 🔄 **Detección de Duplicados**
- **Coeficiente de Jaccard**: Medida de similitud basada en palabras
- **Distancia de Levenshtein**: Medida de similitud basada en operaciones de edición
- **Ponderación automática**: Las anomalías con duplicados se posicionan en el top del ranking

### 🎨 **Interfaz de Usuario Avanzada**
- **Panel de visualización interactivo**: Resultados organizados por prioridad
- **Filtros dinámicos**: Por nivel de prioridad (alta, media, baja)
- **Exportación de resultados**: Formato CSV para análisis externos

### 🧪 **Evaluación de Rendimiento**
- **Datasets de prueba**: DBLP, Mondial, NASA, y datasets sintéticos
- **Métricas automáticas**: Precisión, revocación, F1-score
- **Comparación de rendimiento**: Evaluación contra múltiples datasets

## 🚀 Comandos Disponibles

### 🔍 **Análisis Principal**
- **🔍 Analizar Documento Actual**: Analiza el XML/JSON abierto en el editor
- **🧪 Probar con Datasets**: Ejecuta análisis sobre datasets de prueba predefinidos
- **📊 Evaluar Rendimiento**: Mide el rendimiento del sistema con todos los datasets

### ⚙️ **Configuración**
- **⚙️ Configurar Parámetros**: Ajusta el umbral α y otros parámetros del sistema
- **📋 Exportar Resultados**: Exporta los resultados del análisis actual a CSV

### 🧮 **Herramientas**
- **🧮 Calcular Coeficiente Jaccard**: Calcula similitud entre dos cadenas
- **🧮 Calcular Distancia Levenshtein**: Calcula distancia de edición entre cadenas

## 📈 **Metodología Implementada**

### 1. **Extracción de Expresiones XPath**
```typescript
// Generación del grafo de búsqueda G
const searchGraph = xpathExtractor.generateSearchGraph(xmlString, maxDepth);
```

### 2. **Cálculo de Distribución de Frecuencias**
```typescript
// Análisis f0, f1, f2 para cada etiqueta en contexto
const distribution = calculateFrequencyDistribution(contextPath, targetTag);
```

### 3. **Detección de Anomalías α-skewed**
```typescript
// Identificación de frecuencias por debajo del umbral α
const anomalies = anomalyDetector.detectAnomalies(models);
```

### 4. **Ranking con Distribución Global Dg**
```typescript
// Fórmula: Dg = (Pt * Pα) / T
const rankedAnomalies = rankingSystem.rankAnomalies(anomalies);
```

### 5. **Búsqueda de Duplicados**
```typescript
// Detección con Jaccard + Levenshtein
const withDuplicates = duplicateDetector.findDuplicatesInAnomalies(anomalies);
```

## 📊 **Resultados Esperados**

Basados en la evaluación del paper original:

| Dataset | Anomalías Esperadas | Precisión | F1-Score |
|---------|-------------------|-----------|----------|
| DBLP | 4-66 | ~90% | ~82-91% |
| Mondial | 10-38 | ~90% | ~82-91% |
| NASA | 4-25 | ~90% | ~82-91% |
| Synthetic | 300 | ~90% | ~82-91% |

## 🛠️ **Requisitos**

- **VS Code**: ^1.97.0
- **Node.js**: 20.x
- **Dependencias principales**:
  - `jsdom`: Para parsing de XML
  - `typescript`: Para desarrollo tipado

## 📦 **Instalación**

1. Clona este repositorio
2. Ejecuta `npm install`
3. Compila con `npm run compile`
4. Presiona F5 para ejecutar en modo debug

## 🎯 **Ejemplo de Uso**

### Analizar un documento XML:
1. Abre un archivo XML en VS Code
2. Ejecuta el comando `🔍 Analizar Documento Actual`
3. Revisa los resultados en el panel interactivo

### Probar con datasets:
1. Ejecuta `🧪 Probar con Datasets`
2. Selecciona un dataset (DBLP, Mondial, NASA, Synthetic)
3. Visualiza las anomalías detectadas

### Evaluar rendimiento:
1. Ejecuta `📊 Evaluar Rendimiento`
2. Espera la evaluación completa
3. Revisa el reporte generado automáticamente

## 🔧 **Configuración**

### Parámetros Ajustables:
- **α (alpha)**: Umbral para detección de anomalías (1%, 3%, 5%, 10%, 15%)
- **Jaccard Threshold**: Umbral de similitud para duplicados (default: 0.8)
- **Levenshtein Threshold**: Umbral de distancia para duplicados (default: 5)
- **Max Depth**: Profundidad máxima del grafo de búsqueda (default: 5)

## 📚 **Referencias**

- **Paper Base**: "Busca de Anomalias Estruturais em Dados Semiestruturados" - Edwin Jonathan Escobedo Cárdenas
- **TREESCOPE**: Sistema original de detección de anomalías
- **XPath**: Lenguaje de consulta para XML
- **Jaccard/Levenshtein**: Medidas de similitud de cadenas

## 🚀 **Mejoras sobre TREESCOPE**

1. **Ranking Inteligente**: Sistema Dg para priorizar anomalías
2. **Detección de Duplicados**: No presente en TREESCOPE
3. **Interfaz Moderna**: Panel web interactivo
4. **Evaluación Automática**: Métricas de rendimiento integradas
5. **Exportación de Resultados**: CSV y reportes automáticos

## 🤝 **Contribuciones**

Este proyecto implementa la metodología del paper original con mejoras significativas en usabilidad y rendimiento.

## 📄 **Licencia**

ISC License

---

**¡Disfruta detectando anomalías estructurales! 🎉**
