# Documentación del Proyecto: Detección de Anomalías Estructurales en Datos Semiestructurados

## 1. Título del Proyecto
**Detección de Anomalías Estructurales en Datos Semiestructurados**

## 2. Autor
Edwin Jonathan Escobedo Cárdenas

## 3. Afiliación
Departamento de Computação (DECOM), Universidade Federal de Ouro Preto (UFOP), Ouro Preto, MG, Brasil

## 4. Resumen
Este proyecto aborda el desafío de identificar anomalías estructurales en datos semiestructurados (XML y JSON) que, aunque válidos según su esquema, presentan inconsistencias semánticas. Estas anomalías pueden llevar a resultados incorrectos en consultas y decisiones basadas en datos. La metodología propuesta se basa en la extracción de expresiones de caminos de contexto, el cálculo de distribuciones de frecuencia, la identificación de anomalías α-skewed, un ranking de prioridad y la detección de duplicados mediante medidas de similitud. El sistema fue evaluado con bases de datos reales y sintéticas, mostrando una alta eficacia en la detección de anomalías.

## 5. Problema Abordado
Los esquemas (como DTD o XSD) utilizados para validar datos semiestructurados a menudo son demasiado "liberales" o flexibles. Esto permite que datos con errores semánticos, pero sintácticamente válidos, se almacenen, afectando la calidad de los datos y la fiabilidad de las consultas y decisiones. Los estudios previos se han centrado principalmente en la buena formación y validez sintáctica, dejando de lado los errores estructurales semánticos.

## 6. Metodología Propuesta

El proceso de detección se divide en las siguientes etapas:

### 6.1. Extracción de Expresiones de Caminos de Contexto
Se utilizan expresiones XPath para extraer rutas de contexto de forma recursiva, modelando un sistema genérico capaz de leer diferentes bases de datos XML.

### 6.2. Generación del Grafo de Búsqueda (G)
Se construye un grafo que representa la jerarquía de los datos, donde cada nodo representa un nivel de búsqueda. Se cuentan las ocurrencias de cada elemento en cada nodo. El usuario puede expandir el grafo por niveles o analizarlo completamente.

### 6.3. Cálculo de la Distribución de Frecuencias (f0, f1, f2)
Para cada etiqueta de destino en un sub-espacio de contexto, se calcula la frecuencia de sus ocurrencias, clasificándolas en tres grupos:
- **f0 (Cero ocurrencias):** Número de veces que una etiqueta no aparece como hijo de un elemento padre.
- **f1 (Una ocurrencia):** Número de veces que una etiqueta aparece exactamente una vez.
- **f2 (Dos o más ocurrencias):** Número de veces que una etiqueta aparece dos o más veces.

Si solo uno de los grupos tiene una cuenta diferente de cero, el modelo es consistente. Si no, se analizan los porcentajes de distribución.

### 6.4. Detección de Anomalías α-skewed
Una frecuencia `fi` se considera una anomalía potencial (α-skewed) si es menor que un umbral `α` (definido por el usuario) del total. El sistema deja de buscar modelos estructurales en un camino si la distribución es consistente o tiene soporte suficiente.

### 6.5. Ranking de Prioridad (Dg)
Para mejorar la presentación de las anomalías al usuario, se calcula una distribución global (Dg) que prioriza las anomalías con mayor probabilidad de ser errores verdaderos.
- Se calcula el porcentaje de cada valor de distribución `fi` en relación con el total de ocurrencias (`Pt`) y el porcentaje en relación con el umbral `α` (`Pα`).
- `Dg = (Pt * Pα) / T` (donde `T` es el total de ocurrencias del nodo raíz).
- Las anomalías se ordenan de forma ascendente según `Dg`.

### 6.6. Búsqueda de Duplicados
Se realiza una búsqueda de duplicados en las primeras 20 anomalías del ranking que no presentan sub-grafos (nodos hoja), centrándose en el grupo `f2`. Se utilizan dos medidas de similitud:
- **Coeficiente de Jaccard:** Mide la similitud entre conjuntos de palabras.
- **Distancia de Levenshtein:** Mide el número de operaciones necesarias para transformar una cadena en otra.

## 7. Ejemplos de Anomalías Estructurales

### 7.1. Caso: Etiqueta Incorrecta
- **Descripción:** Un artículo de conferencia (inproceedings) con un elemento `number`.
- **Por qué es un error:** El campo `number` es típico de revistas (journals), no de conferencias.

### 7.2. Caso: Redundancia
- **Descripción:** Un registro con dos elementos `crossref` con el mismo valor.
- **Por qué es un error:** Es un dato redundante que no debería existir en esa estructura.

### 7.3. Caso: Uso Semántico Erróneo
- **Descripción:** Publicaciones tipo `www` o `article` usando etiquetas `editor` en lugar de `author`.
- **Por qué es un error:** Se están confundiendo los roles de los creadores del contenido.

## 8. Resultados del Estudio

### 8.1. Bases de Datos Evaluadas
- **DBLP:** 47, 60 y 66 anomalías (α = 1%, 5%, 10%)
- **Mondial:** 10, 25 y 38 anomalías (α = 1%, 5%, 10%)
- **NASA:** 4, 15 y 25 anomalías (α = 1%, 5%, 10%)
- **Swiss-Prot:** 26, 30 y 33 anomalías (α = 1%, 5%, 10%)
- **SigmodRecord:** 0, 1 y 1 anomalías (α = 1%, 5%, 10%)

### 8.2. Base de Datos Sintética
- **Configuración:** 10,000 registros totales distribuidos en diferentes tipos de publicaciones.
- **Anomalías insertadas:** 300 anomalías (100 por cada grupo f0, f1, f2).
- **Resultados de precisión:**
  - α = 3%: Precisión ~98-100%, F1 ~76-82%
  - α = 5%: Precisión ~90-94%, F1 ~83-89%
  - α = 10%: Precisión ~81-84%, F1 ~90-91%

### 8.3. Detección de Duplicados
- **Precisión:** 100% en todos los umbrales α evaluados.
- **Revocación:** 70% (α = 3%), 100% (α = 5% y 10%)

## 9. Conclusiones

El sistema desarrollado demuestra una alta eficacia en la detección de anomalías estructurales, con precisiones promedio del 90% y F1-scores del 84%. La incorporación del ranking de prioridad y la detección de duplicados mejora significativamente la experiencia del usuario al facilitar la identificación de anomalías verdaderas.

## 10. Trabajos Futuros

- Validar el programa en más bases de datos reales
- Mejorar el algoritmo de ranking
- Optimizar el tiempo de procesamiento
- Incorporar soporte para datos JSON

## 11. Referencias

[1] S. Ying, F. Korn, B. Saha, and D. Srivastava. Treescope: finding structural anomalies in semi-structured data. Proceedings of the VLDB Endowment, 8(12):1904-1907, 2015.

## 12. Especificaciones Técnicas

### 12.1. Tecnologías Utilizadas
- **Lenguaje:** Java
- **IDE:** NetBeans IDE 8.0
- **Formatos soportados:** XML
- **Técnicas de análisis:** XPath, expresiones regulares

### 12.2. Parámetros Configurables
- **Umbral α:** Porcentaje mínimo para considerar una frecuencia como anomalía (valores típicos: 1%, 5%, 10%)
- **Límite Jaccard:** 0.8 para detección de duplicados
- **Límite Levenshtein:** 5 para detección de duplicados

### 12.3. Métricas de Evaluación
- **Precisión:** Proporción de anomalías detectadas que son realmente errores
- **Revocación:** Proporción de errores reales que fueron detectados
- **F1-Score:** Media armónica de precisión y revocación
