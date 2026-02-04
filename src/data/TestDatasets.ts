/**
 * Datasets de Prueba para Evaluación del Sistema
 * Basados en los ejemplos del paper (DBLP, Mondial, etc.)
 */

export const DBLP_DATASET = `<?xml version="1.0"?>
<dblp>
    <inproceedings>
        <author>John Doe</author>
        <title>Machine Learning Basics</title>
        <booktitle>ICML 2020</booktitle>
        <year>2020</year>
        <number>123</number>  <!-- ANOMALÍA: number no debería estar en inproceedings -->
        <pages>1-10</pages>
    </inproceedings>
    
    <inproceedings>
        <author>Jane Smith</author>
        <title>Deep Learning Advances</title>
        <booktitle>NeurIPS 2020</booktitle>
        <year>2020</year>
        <pages>11-20</pages>
    </inproceedings>
    
    <inproceedings>
        <author>Bob Johnson</author>
        <title>Neural Networks</title>
        <booktitle>ICML 2020</booktitle>
        <year>2020</year>
        <crossref>conf/icml/2020</crossref>
        <crossref>conf/icml/2020</crossref>  <!-- ANOMALÍA: crossref duplicado -->
        <pages>21-30</pages>
    </inproceedings>
    
    <article>
        <author>Alice Brown</author>
        <title>Data Mining Techniques</title>
        <journal>TKDE</journal>
        <year>2020</year>
        <editor>John Editor</editor>  <!-- ANOMALÍA: editor en lugar de author -->
        <pages>100-120</pages>
    </article>
    
    <www>
        <author>Charlie Wilson</author>
        <title>Web Mining</title>
        <year>2020</year>
        <editor>Web Editor</editor>  <!-- ANOMALÍA: editor en lugar de author -->
        <url>http://example.com</url>
    </www>
    
    <proceedings>
        <title>ICML 2020 Proceedings</title>
        <year>2020</year>
        <publisher>ACM</publisher>
    </proceedings>
    
    <!-- Datos normales para comparación -->
    <inproceedings>
        <author>David Lee</author>
        <title>Computer Vision</title>
        <booktitle>CVPR 2020</booktitle>
        <year>2020</year>
        <pages>31-40</pages>
    </inproceedings>
    
    <article>
        <author>Eva Martinez</author>
        <title>Database Systems</title>
        <journal>VLDB</journal>
        <year>2020</year>
        <author>Frank Chen</author>
        <pages>200-220</pages>
    </article>
</dblp>`;

export const MONDIAL_DATASET = `<?xml version="1.0"?>
<mondial>
    <country id="c1" name="Brazil">
        <name>Brazil</name>
        <capital>Brasilia</capital>
        <population>211000000</population>
        <area>8510000</area>
        <continent>South America</continent>
        
        <province id="p1" name="São Paulo">
            <name>São Paulo</name>
            <capital>São Paulo</capital>
            <population>46000000</population>
            <area>248000</area>
            <district>Guarulhos</district>
            <district>Campinas</district>
        </province>
        
        <province id="p2" name="Rio de Janeiro">
            <name>Rio de Janeiro</name>
            <capital>Rio de Janeiro</capital>
            <population>17400000</population>
            <area>43700</area>
            <district>Niterói</district>
            <district>Petrópolis</district>
            <district>Duque de Caxias</district>
        </province>
        
        <province id="p3" name="Amazonas">
            <name>Amazonas</name>
            <capital>Manaus</capital>
            <population>4200000</population>
            <area>1570000</area>
            <!-- ANOMALÍA: provincia sin distritos (f0) -->
        </province>
    </country>
    
    <country id="c2" name="Argentina">
        <name>Argentina</name>
        <capital>Buenos Aires</capital>
        <population>45000000</population>
        <area>2780000</area>
        <continent>South America</continent>
        
        <province id="p4" name="Buenos Aires">
            <name>Buenos Aires</name>
            <capital>Buenos Aires</capital>
            <population>15600000</population>
            <area>307000</area>
            <district>La Plata</district>
        </province>
    </country>
    
    <mountain id="m1">
        <name>Everest</name>
        <height>8848</height>
        <coordinates>27.9881,86.9250</coordinates>
        <country>Nepal</country>
    </mountain>
    
    <mountain id="m2">
        <name>K2</name>
        <height>8611</height>
        <coordinates>35.8825,76.5133</coordinates>
        <country>Pakistan</country>
    </mountain>
    
    <mountain id="m3">
        <name>Kangchenjunga</name>
        <name>Kangchenjunga</name>  <!-- ANOMALÍA: nombre duplicado (f2) -->
        <height>8586</height>
        <coordinates>27.7025,88.1475</coordinates>
        <country>India</country>
        <country>Nepal</country>
    </mountain>
</mondial>`;

export const NASA_DATASET = `<?xml version="1.0"?>
<nasa>
    <mission id="m1">
        <name>Apollo 11</name>
        <launch_date>1969-07-16</launch_date>
        <landing_date>1969-07-20</landing_date>
        <duration>8d 3h 18m</duration>
        <crew>
            <astronaut>Neil Armstrong</astronaut>
            <astronaut>Buzz Aldrin</astronaut>
            <astronaut>Michael Collins</astronaut>
        </crew>
        <objectives>
            <objective>Lunar landing</objective>
            <objective>Lunar sample collection</objective>
            <objective>Deploy scientific instruments</objective>
        </objectives>
    </mission>
    
    <mission id="m2">
        <name>Voyager 1</name>
        <launch_date>1977-09-05</launch_date>
        <duration>43+ years</duration>
        <status>Active</status>
        <destination>Interstellar space</destination>
        <instruments>
            <instrument>Imaging Science Subsystem</instrument>
            <instrument>Ultraviolet Spectrometer</instrument>
            <instrument>Triaxial Fluxgate Magnetometer</instrument>
        </instruments>
    </mission>
    
    <mission id="m3">
        <name>Mars Rover 2020</name>
        <launch_date>2020-07-30</launch_date>
        <landing_date>2021-02-18</landing_date>
        <duration>687 days (planned)</duration>
        <status>Active</status>
        <destination>Mars</destination>
        <crew>
            <rover>Perseverance</rover>
            <rover>Ingenuity</rover>  <!-- ANOMALÍA: rover no debería estar en crew -->
        </crew>
        <instruments>
            <instrument>Mastcam-Z</instrument>
            <instrument>SHERLOC</instrument>
            <instrument>PIXL</instrument>
            <instrument>MOXIE</instrument>
            <instrument>RIMFAX</instrument>
        </instruments>
    </mission>
    
    <astronaut id="a1">
        <name>Neil Armstrong</name>
        <birth_date>1930-08-05</birth_date>
        <death_date>2012-08-25</death_date>
        <nationality>American</nationality>
        <missions>
            <mission_ref>Apollo 11</mission_ref>
        </missions>
    </astronaut>
    
    <astronaut id="a2">
        <name>Buzz Aldrin</name>
        <birth_date>1930-01-20</birth_date>
        <nationality>American</nationality>
        <missions>
            <mission_ref>Apollo 11</mission_ref>
            <mission_ref>Gemini 12</mission_ref>
        </missions>
    </astronaut>
</nasa>`;

export const SYNTHETIC_DATASET = `<?xml version="1.0"?>
<dataset>
    <!-- 1000 articles normales -->
    <article id="a1">
        <author>Author One</author>
        <author>Author Two</author>
        <title>Normal Article Title</title>
        <journal>Journal Name</journal>
        <year>2020</year>
        <volume>10</volume>
        <pages>1-10</pages>
    </article>
    
    <!-- 100 articles con anomalía f0 (sin author) -->
    <article id="a101">
        <title>Article Without Author</title>
        <journal>Journal Name</journal>
        <year>2020</year>
        <volume>10</volume>
        <pages>101-110</pages>
    </article>
    
    <!-- 100 articles con anomalía f1 (solo un author cuando deberían ser múltiples) -->
    <article id="a201">
        <author>Single Author</author>
        <title>Single Author Article</title>
        <journal>Multi-author Journal</journal>
        <year>2020</year>
        <volume>10</volume>
        <pages>201-210</pages>
    </article>
    
    <!-- 100 articles con anomalía f2 (múltiples volumes) -->
    <article id="a301">
        <author>Author One</author>
        <author>Author Two</author>
        <title>Multiple Volume Article</title>
        <journal>Journal Name</journal>
        <year>2020</year>
        <volume>10</volume>
        <volume>11</volume>  <!-- ANOMALÍA: volume duplicado -->
        <pages>301-310</pages>
    </article>
    
    <!-- 1800 inproceedings normales -->
    <inproceedings id="ip1">
        <author>Conference Author</author>
        <title>Conference Paper Title</title>
        <booktitle>Conference Name</booktitle>
        <year>2020</year>
        <pages>1-10</pages>
    </inproceedings>
    
    <!-- 100 inproceedings con anomalía (con number) -->
    <inproceedings id="ip1801">
        <author>Conference Author</author>
        <title>Conference with Number</title>
        <booktitle>Conference Name</booktitle>
        <year>2020</year>
        <number>123</number>  <!-- ANOMALÍA: number en inproceedings -->
        <pages>1801-1810</pages>
    </inproceedings>
    
    <!-- 1400 proceedings normales -->
    <proceedings id="p1">
        <title>Proceedings Title</title>
        <year>2020</year>
        <publisher>Publisher Name</publisher>
    </proceedings>
    
    <!-- 1200 incollection normales -->
    <incollection id="ic1">
        <author>Book Chapter Author</author>
        <title>Chapter Title</title>
        <booktitle>Book Title</booktitle>
        <year>2020</year>
        <pages>1-20</pages>
    </incollection>
    
    <!-- 1400 book normales -->
    <book id="b1">
        <author>Book Author</author>
        <title>Book Title</title>
        <publisher>Publisher Name</publisher>
        <year>2020</year>
        <isbn>123-456-789</isbn>
    </book>
    
    <!-- 1200 phdthesis normales -->
    <phdthesis id="phd1">
        <author>PhD Student</author>
        <title>Thesis Title</title>
        <school>University Name</school>
        <year>2020</year>
    </phdthesis>
    
    <!-- 1200 www normales -->
    <www id="w1">
        <author>Web Author</author>
        <title>Web Page Title</title>
        <year>2020</year>
        <url>http://example.com</url>
    </www>
    
    <!-- 200 mastersthesis normales -->
    <mastersthesis id="m1">
        <author>Master Student</author>
        <title>Master Thesis Title</title>
        <school>University Name</school>
        <year>2020</year>
    </mastersthesis>
</dataset>`;

export const DATASET_INFO = {
    dblp: {
        name: 'DBLP Computer Science Bibliography',
        description: 'Dataset bibliográfico de ciencias de la computación con anomalías estructurales',
        size: 'Small',
        anomalies: {
            expected: 4,
            types: ['f0', 'f1', 'f2', 'semantic']
        }
    },
    mondial: {
        name: 'Mondial Geographic Database',
        description: 'Dataset geográfico con información de países, provincias y montañas',
        size: 'Small',
        anomalies: {
            expected: 3,
            types: ['f0', 'f2']
        }
    },
    nasa: {
        name: 'NASA Space Missions',
        description: 'Dataset de misiones espaciales y astronautas',
        size: 'Small',
        anomalies: {
            expected: 1,
            types: ['semantic']
        }
    },
    synthetic: {
        name: 'Synthetic Test Dataset',
        description: 'Dataset sintético con 300 anomalías controladas para evaluación',
        size: 'Large',
        anomalies: {
            expected: 300,
            types: ['f0', 'f1', 'f2']
        }
    }
};

export class DatasetManager {
    /**
     * Obtiene un dataset por nombre
     */
    static getDataset(name: string): string {
        switch (name.toLowerCase()) {
            case 'dblp':
                return DBLP_DATASET;
            case 'mondial':
                return MONDIAL_DATASET;
            case 'nasa':
                return NASA_DATASET;
            case 'synthetic':
                return SYNTHETIC_DATASET;
            default:
                throw new Error(`Dataset '${name}' no encontrado`);
        }
    }

    /**
     * Obtiene información de un dataset
     */
    static getDatasetInfo(name: string): any {
        return DATASET_INFO[name as keyof typeof DATASET_INFO] || null;
    }

    /**
     * Lista todos los datasets disponibles
     */
    static listDatasets(): Array<{name: string, info: any}> {
        return Object.entries(DATASET_INFO).map(([name, info]) => ({
            name,
            info
        }));
    }

    /**
     * Genera un dataset personalizado con anomalías específicas
     */
    static generateCustomDataset(config: {
        totalRecords: number;
        anomalyTypes: Array<'f0' | 'f1' | 'f2'>;
        anomalyRate: number; // 0.0 a 1.0
    }): string {
        const { totalRecords, anomalyTypes, anomalyRate } = config;
        const anomalyCount = Math.floor(totalRecords * anomalyRate);
        const anomaliesPerType = Math.floor(anomalyCount / anomalyTypes.length);
        
        let xml = '<?xml version="1.0"?><dataset>';
        
        // Generar registros normales
        const normalRecords = totalRecords - anomalyCount;
        for (let i = 0; i < normalRecords; i++) {
            xml += this.generateNormalRecord(i);
        }
        
        // Generar anomalías
        let anomalyIndex = 0;
        for (const type of anomalyTypes) {
            for (let i = 0; i < anomaliesPerType; i++) {
                xml += this.generateAnomalousRecord(normalRecords + anomalyIndex++, type);
            }
        }
        
        xml += '</dataset>';
        return xml;
    }

    private static generateNormalRecord(index: number): string {
        return `
        <record id="r${index}">
            <author>Author ${index}</author>
            <title>Title ${index}</title>
            <year>${2020 + (index % 5)}</year>
        </record>`;
    }

    private static generateAnomalousRecord(index: number, type: 'f0' | 'f1' | 'f2'): string {
        switch (type) {
            case 'f0': // Sin author
                return `
                <record id="r${index}">
                    <title>Title ${index}</title>
                    <year>${2020 + (index % 5)}</year>
                </record>`;
            case 'f1': // Solo un author
                return `
                <record id="r${index}">
                    <author>Single Author ${index}</author>
                    <title>Title ${index}</title>
                    <year>${2020 + (index % 5)}</year>
                </record>`;
            case 'f2': // Múltiples años
                return `
                <record id="r${index}">
                    <author>Author ${index}</author>
                    <title>Title ${index}</title>
                    <year>${2020 + (index % 5)}</year>
                    <year>${2021 + (index % 5)}</year>
                </record>`;
            default:
                return this.generateNormalRecord(index);
        }
    }
}
