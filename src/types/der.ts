export type DerNodeType =
  | 'entity'             // Rectángulo: Conjunto de Entidades
  | 'weak-entity'        // Doble rectángulo: Conjunto de Entidades Débiles
  | 'relationship'       // Rombo: Conjunto de Relaciones
  | 'weak-relationship'  // Doble rombo: Relación Identificadora
  | 'attribute'          // Elipse: Atributo Simple
  | 'key-attribute'      // Elipse con texto subrayado: Atributo Clave Primaria
  | 'partial-key'        // Elipse con subrayado punteado: Clave Parcial / Determinante (entidad débil)
  | 'multivalued-attr'   // Doble elipse: Atributo Multivaluado
  | 'derived-attr'       // Elipse punteada: Atributo Derivado (calculado)
  | 'composite-attr'     // Elipse atributo compuesto (para conectar subpartes)
  | 'isa'                // Triángulo ISA / Is_A / EsUn: Generalización y Especialización
  | 'aggregation'        // Rectángulo contenedor: Agregación
  | 'text';              // Etiqueta libre (Roles, Cardinalidades, Restricciones A = B ∪ X)

export type PortSide = 'top' | 'right' | 'bottom' | 'left' | 'auto';

export type ArrowHeadType =
  | 'none'        // Línea simple sin punta (notación DER clásica)
  | 'arrow'       // Flecha triangular rellena
  | 'arrow-open'  // Flecha abierta en V
  | 'crow-many'   // Pata de gallo (muchos)
  | 'bar-one'     // Barra perpendicular (uno)
  | 'circle'      // Círculo vacío (cero / opcional)
  | 'diamond';    // Rombo

export type EdgeLineType = 'straight' | 'orthogonal' | 'curved';
export type EdgeStrokeStyle = 'solid' | 'dashed' | 'double';

export type FontFamilyOption = 'sans' | 'serif' | 'mono';
export type UnderlineStyle = 'none' | 'solid' | 'dashed';

export interface DerNode {
  id: string;
  type: DerNodeType;
  x: number;
  y: number;
  width: number;
  height: number;
  label: string;
  fontSize: number;
  fontFamily: FontFamilyOption;
  fontWeight: 'normal' | 'bold';
  fontStyle: 'normal' | 'italic';
  underline: UnderlineStyle;
  textColor: string;
  fillColor: string;
  strokeColor: string;
  strokeWidth: number;
  zIndex: number;
}

export interface DerEdge {
  id: string;
  sourceId: string;
  targetId: string;
  sourcePort: PortSide;
  targetPort: PortSide;
  startMarker: ArrowHeadType;
  endMarker: ArrowHeadType;
  lineType: EdgeLineType;
  strokeStyle: EdgeStrokeStyle;
  strokeColor: string;
  strokeWidth: number;
  cardinality: string;       // e.g. "0..1", "1", "0..N", "1..N", "N", "M"
  role: string;              // e.g. "esposa", "esposo", "director"
  labelFontSize: number;
  labelColor: string;
}

export interface DerTemplate {
  id: string;
  name: string;
  description: string;
  nodes: DerNode[];
  edges: DerEdge[];
}

