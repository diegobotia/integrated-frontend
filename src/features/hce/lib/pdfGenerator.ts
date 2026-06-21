import { HistoriaClinica } from '@/features/hce/types/historia'

export async function generarPDF(historia: HistoriaClinica): Promise<void> {
  const { default: jsPDF } = await import('jspdf')
  const { default: autoTable } = await import('jspdf-autotable')

  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'letter' })

  const pageW = doc.internal.pageSize.getWidth()
  const margin = 15
  const contentW = pageW - margin * 2
  let y = 15

  const addPage = () => {
    doc.addPage()
    y = 15
  }

  const checkY = (needed: number) => {
    if (y + needed > 270) addPage()
  }

  // ─── ENCABEZADO ─────────────────────────────────────────────────────────────
  doc.setFontSize(11)
  doc.setFont('helvetica', 'bold')
  doc.text('CENTRO INTEGRAL DE REHABILITACION DEL SUR S.A.S CE', pageW / 2, y, { align: 'center' })
  y += 6
  doc.setFontSize(9)
  doc.setFont('helvetica', 'normal')
  doc.text('CALLE 34 NRO 63-56 LOS CONQUISTADORES - 3209280', pageW / 2, y, { align: 'center' })
  y += 5
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(10)
  doc.text('HISTORIA CLINICA AMBULATORIO', pageW / 2, y, { align: 'center' })
  y += 7

  // Número HC y Fecha
  doc.setFontSize(9)
  doc.setFont('helvetica', 'normal')
  const fecha = historia.fechaIngreso
    ? new Date(historia.fechaIngreso).toLocaleString('es-CO')
    : new Date().toLocaleString('es-CO')
  doc.text(`No. H. C.  ${historia.numeroHC || '---'}`, margin, y)
  doc.text(`FECHA INGRESO  ${fecha}`, pageW - margin, y, { align: 'right' })
  y += 7

  // ─── IDENTIFICACIÓN DEL PACIENTE ────────────────────────────────────────────
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(9)
  doc.text('IDENTIFICACIÓN DEL PACIENTE', pageW / 2, y, { align: 'center' })
  y += 3

  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    theme: 'grid',
    styles: { fontSize: 7.5, cellPadding: 1.5 },
    headStyles: { fillColor: [255, 255, 255], textColor: [0, 0, 0] },
    body: [
      [{ content: `PACIENTE: ${historia.pacienteNombre}`, colSpan: 2 }, { content: `DOC. ID.: ${historia.docId}`, colSpan: 2 }],
      [`LUGAR NAC.: ${historia.lugarNacimiento}`, `FEC. NAC.: ${historia.fechaNacimiento}`, `E. CIVIL: ${historia.estadoCivil}`, `EDAD: ${historia.edad}`],
      [`OCUPACIÓN: ${historia.ocupacion}`, `SEXO: ${historia.sexo}`, `CIUDAD: ${historia.ciudad}`, `BARRIO: ${historia.barrio}`],
      [`DIRECCIÓN: ${historia.direccion}`, `TELÉFONO: ${historia.telefono}`, `ESTRATO: ${historia.estrato}`, `GS - RH: ${historia.grupoSanguineo}`],
      [`ACUDIENTE: ${historia.acudiente}`, `TELÉFONO: ${historia.telefonoAcudiente}`, { content: `EMPRESA: ${historia.empresa}`, colSpan: 2 }],
    ],
    columnStyles: { 0: { cellWidth: contentW / 4 }, 1: { cellWidth: contentW / 4 }, 2: { cellWidth: contentW / 4 }, 3: { cellWidth: contentW / 4 } },
  })
  y = (doc as any).lastAutoTable.finalY + 4

  // ─── MOTIVO CONSULTA / ENFERMEDAD ACTUAL ────────────────────────────────────
  checkY(30)
  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    theme: 'grid',
    styles: { fontSize: 7.5, cellPadding: 1.5 },
    body: [
      [{ content: 'MOTIVO CONSULTA', styles: { fontStyle: 'bold' } }, { content: historia.motivoConsulta }],
      [{ content: 'ENFERMEDAD ACTUAL', styles: { fontStyle: 'bold' } }, { content: historia.enfermedadActual }],
    ],
    columnStyles: { 0: { cellWidth: 42 }, 1: { cellWidth: contentW - 42 } },
  })
  y = (doc as any).lastAutoTable.finalY + 4

  // ─── REVISIÓN POR SISTEMAS ──────────────────────────────────────────────────
  checkY(30)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(8.5)
  doc.text('HALLAZGOS REVISIÓN POR SISTEMAS', pageW / 2, y, { align: 'center' })
  y += 3

  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    theme: 'grid',
    styles: { fontSize: 7.5, cellPadding: 1.5 },
    body: [
      [`1. RESPIRATORIO: ${historia.respiratorio}`, `7. PIEL Y ANEXOS: ${historia.pielAnexos}`],
      [`2. ÓRGANOS DE LOS SENTIDOS: ${historia.organosSentidos}`, `8. OSTEOMUSCULAR: ${historia.osteomuscular}`],
      [`3. CARDIOVASCULAR: ${historia.cardiovascular}`, `9. ENDOCRINO: ${historia.endocrino}`],
      [`4. GASTROINTESTINAL: ${historia.gastrointestinal}`, `10. PSICOSOCIAL: ${historia.psicosocial}`],
      [`5. GENITOURINARIO: ${historia.genitourinario}`, `11. LINFÁTICO: ${historia.linfatico}`],
      [`6. NEUROLÓGICO: ${historia.neurologico}`, `12. OTRO: ${historia.otroSistema}`],
    ],
    columnStyles: { 0: { cellWidth: contentW / 2 }, 1: { cellWidth: contentW / 2 } },
  })
  y = (doc as any).lastAutoTable.finalY + 4

  // ─── ANTECEDENTES ───────────────────────────────────────────────────────────
  if (historia.antecedentes && historia.antecedentes.length > 0) {
    checkY(20)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(8.5)
    doc.text('ANTECEDENTES', pageW / 2, y, { align: 'center' })
    y += 3

    autoTable(doc, {
      startY: y,
      margin: { left: margin, right: margin },
      theme: 'grid',
      styles: { fontSize: 7.5, cellPadding: 1.5 },
      head: [['FECHA', 'TIPO', 'DESCRIPCIÓN']],
      headStyles: { fillColor: [220, 220, 220], textColor: [0, 0, 0], fontStyle: 'bold' },
      body: historia.antecedentes.map((a: any) => [a.fecha || '', a.tipo, a.descripcion]),
      columnStyles: { 0: { cellWidth: 25 }, 1: { cellWidth: 35 }, 2: { cellWidth: contentW - 60 } },
    })
    y = (doc as any).lastAutoTable.finalY + 4
  }

  // ─── SIGNOS VITALES ─────────────────────────────────────────────────────────
  checkY(15)
  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    theme: 'grid',
    styles: { fontSize: 7.5, cellPadding: 1.5 },
    body: [[
      `P. ARTERIAL: ${historia.presionArterial}`,
      `PULSO: ${historia.pulso}`,
      `F. RESPIRATORIA: ${historia.frecuenciaRespiratoria}`,
      `TEMPERATURA: ${historia.temperatura}`,
      `PESO: ${historia.peso}`,
      `TALLA: ${historia.talla}`,
      `SpO2: ${historia.saturacion}`,
      `DOLOR: ${historia.escalaDolor}/10`,
      `IMC: ${historia.imc} kg/m²`,
      `PAM: ${historia.pam} mmHg`,
    ]],
  })
  y = (doc as any).lastAutoTable.finalY + 4

  // ─── EXAMEN FÍSICO ──────────────────────────────────────────────────────────
  checkY(50)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(8.5)
  doc.text('HALLAZGOS EXAMEN FÍSICO', pageW / 2, y, { align: 'center' })
  y += 3

  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    theme: 'grid',
    styles: { fontSize: 7.5, cellPadding: 1.5 },
    body: [
      [`1. CABEZA: ${historia.cabeza}`, `11. ABDOMEN: ${historia.abdomen}`],
      [`2. OJOS: ${historia.ojos}`, `12. PELVIS: ${historia.pelvis}`],
      [`3. OÍDOS: ${historia.oidos}`, `13. TACTO RECTAL: ${historia.tactoRectal}`],
      [`4. NARIZ: ${historia.nariz}`, `14. GENITOURINARIO: ${historia.genitourinarioExamen}`],
      [`5. BOCA: ${historia.boca}`, `15. EXTREMIDADES SUP: ${historia.extremidadesSuperiores}`],
      [`6. GARGANTA: ${historia.garganta}`, `16. EXTREMIDADES INF: ${historia.extremidadesInferiores}`],
      [`7. CUELLO: ${historia.cuello}`, `17. ESPALDA: ${historia.espalda}`],
      [`8. TÓRAX: ${historia.torax}`, `18. PIEL: ${historia.pielExamen}`],
      [`9. CORAZÓN: ${historia.corazon}`, `19. ENDOCRINO: ${historia.endocrinoExamen}`],
      [`10. PULMÓN: ${historia.pulmon}`, `20. SISTEMA NERVIOSO: ${historia.sistemaNervioso}`],
    ],
    columnStyles: { 0: { cellWidth: contentW / 2 }, 1: { cellWidth: contentW / 2 } },
  })
  y = (doc as any).lastAutoTable.finalY + 4

  // ─── EVALUACIÓN Y DIAGNÓSTICO ───────────────────────────────────────────────
  checkY(50)
  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    theme: 'grid',
    styles: { fontSize: 7.5, cellPadding: 1.5 },
    body: [
      [{ content: 'EVALUACIÓN PARACLÍNICOS', styles: { fontStyle: 'bold' } }, { content: historia.evaluacionParaclinicos }],
      [{ content: 'DX PRINCIPAL', styles: { fontStyle: 'bold' } }, { content: `${historia.codigoDx} - ${historia.descripcionDx}` }],
      [{ content: 'TIPO DX', styles: { fontStyle: 'bold' } }, { content: historia.tipoDx }],
      [{ content: 'CAUSA EXTERNA', styles: { fontStyle: 'bold' } }, { content: historia.causaExterna }],
      [{ content: 'DIAGNÓSTICO CLÍNICO', styles: { fontStyle: 'bold' } }, { content: historia.diagnosticoClinico }],
      [{ content: 'ANÁLISIS Y PLAN', styles: { fontStyle: 'bold' } }, { content: historia.analisisPlan }],
    ],
    columnStyles: { 0: { cellWidth: 42 }, 1: { cellWidth: contentW - 42 } },
  })
  y = (doc as any).lastAutoTable.finalY + 4

  // ─── SOLICITUDES ────────────────────────────────────────────────────────────
  if (historia.solicitudes && historia.solicitudes.length > 0) {
    checkY(20)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(8.5)
    doc.text('SOLICITUDES', pageW / 2, y, { align: 'center' })
    y += 3

    autoTable(doc, {
      startY: y,
      margin: { left: margin, right: margin },
      theme: 'grid',
      styles: { fontSize: 7.5, cellPadding: 1.5 },
      head: [['CÓDIGO', 'DESCRIPCIÓN', 'OBSERVACIÓN', 'FECHA - HORA', 'CANTIDAD']],
      headStyles: { fillColor: [220, 220, 220], textColor: [0, 0, 0], fontStyle: 'bold' },
      body: historia.solicitudes.map((s: any) => [s.codigo, s.descripcion, s.observacion, s.fechaHora, s.cantidad]),
    })
    y = (doc as any).lastAutoTable.finalY + 4
  }

  // ─── FÓRMULAS MÉDICAS ───────────────────────────────────────────────────────
  if (historia.formulasMedicas && historia.formulasMedicas.length > 0) {
    checkY(20)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(8.5)
    doc.text('FÓRMULAS MÉDICAS', pageW / 2, y, { align: 'center' })
    y += 3

    autoTable(doc, {
      startY: y,
      margin: { left: margin, right: margin },
      theme: 'grid',
      styles: { fontSize: 7.5, cellPadding: 1.5 },
      head: [['CÓDIGO', 'DESCRIPCIÓN', 'DOSIS', 'FECHA – HORA', 'CANTIDAD']],
      headStyles: { fillColor: [220, 220, 220], textColor: [0, 0, 0], fontStyle: 'bold' },
      body: historia.formulasMedicas.map((f: any) => [f.codigo, f.descripcion, f.dosis, f.fechaHora, f.cantidad]),
    })
    y = (doc as any).lastAutoTable.finalY + 4
  }

  // ─── INDICACIONES ───────────────────────────────────────────────────────────
  if (historia.indicaciones && historia.indicaciones.length > 0) {
    checkY(20)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(8.5)
    doc.text('INDICACIONES', pageW / 2, y, { align: 'center' })
    y += 3

    for (const ind of historia.indicaciones) {
      checkY(12)
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(7.5)
      doc.text(`Fecha: ${ind.fecha}`, margin, y)
      y += 4
      doc.setFont('helvetica', 'normal')
      const lines = doc.splitTextToSize(ind.descripcion, contentW)
      doc.text(lines, margin, y)
      y += lines.length * 4 + 2
    }
  }

  // ─── FIRMA MÉDICO ───────────────────────────────────────────────────────────
  checkY(25)
  y += 8
  doc.setFontSize(8)
  doc.setFont('helvetica', 'bold')
  doc.text(historia.medicoNombre || '', pageW / 2, y, { align: 'center' })
  y += 5
  doc.setFont('helvetica', 'normal')
  doc.text(`REGISTRO NO. ${historia.medicoRegistro || ''}   Esp. ${historia.medicoEspecialidad || ''}`, pageW / 2, y, { align: 'center' })

  // Descargar
  const nombre = `HC_${historia.numeroHC || 'nueva'}_${historia.pacienteNombre || 'paciente'}.pdf`
  doc.save(nombre)
}
