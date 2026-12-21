import io
import csv
from typing import List, Dict, Any
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, HRFlowable
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle

def generate_csv_report(data: List[Dict[str, Any]], fieldnames: List[str] = None) -> str:
    """Generates standard CSV text string from list of dict records."""
    if not data:
        return "No records available for export.\n"
    if fieldnames is None:
        fieldnames = list(data[0].keys())
        
    output = io.StringIO()
    writer = csv.DictWriter(output, fieldnames=fieldnames, extrasaction="ignore")
    writer.writeheader()
    for row in data:
        cleaned_row = {k: str(v) if v is not None else "" for k, v in row.items()}
        writer.writerow(cleaned_row)
    return output.getvalue()

def generate_placement_summary_pdf(title: str, summary_stats: Dict[str, Any], table_data: List[List[str]]) -> bytes:
    """
    Generates a professional corporate PDF report with header, summary KPIs, and tabular layout using ReportLab.
    """
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=letter, rightMargin=36, leftMargin=36, topMargin=36, bottomMargin=36)
    styles = getSampleStyleSheet()
    
    title_style = ParagraphStyle(
        'DocTitle',
        parent=styles['Heading1'],
        fontName='Helvetica-Bold',
        fontSize=20,
        leading=24,
        textColor=colors.HexColor('#0f172a'),
        spaceAfter=6
    )
    subtitle_style = ParagraphStyle(
        'DocSubtitle',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=10,
        leading=14,
        textColor=colors.HexColor('#64748b'),
        spaceAfter=14
    )
    kpi_title_style = ParagraphStyle(
        'KPITitle',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=9,
        textColor=colors.HexColor('#475569')
    )
    kpi_value_style = ParagraphStyle(
        'KPIValue',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=14,
        leading=18,
        textColor=colors.HexColor('#4338ca')
    )
    table_cell_style = ParagraphStyle(
        'Cell',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=8,
        leading=10,
        textColor=colors.HexColor('#1e293b')
    )
    table_header_style = ParagraphStyle(
        'HeaderCell',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=8,
        leading=10,
        textColor=colors.white
    )

    story = []
    # Header
    story.append(Paragraph("PlacementIQ – Campus Placement & Analytics", title_style))
    story.append(Paragraph(f"{title} | Generated Official Institutional Report", subtitle_style))
    story.append(HRFlowable(width="100%", thickness=1, color=colors.HexColor('#cbd5e1'), spaceAfter=14))
    
    # KPI Grid
    kpi_cells = []
    for k, v in summary_stats.items():
        kpi_cells.append([Paragraph(str(k).upper(), kpi_title_style), Paragraph(str(v), kpi_value_style)])
    
    if kpi_cells:
        # Wrap into chunks of 3 per row
        kpi_rows = [kpi_cells[i:i+3] for i in range(0, len(kpi_cells), 3)]
        flat_kpi_rows = []
        for row in kpi_rows:
            titles = [c[0] for c in row]
            values = [c[1] for c in row]
            flat_kpi_rows.append(titles)
            flat_kpi_rows.append(values)
            
        kpi_table = Table(flat_kpi_rows, colWidths=[180] * min(3, len(kpi_cells)))
        kpi_table.setStyle(TableStyle([
            ('BACKGROUND', (0,0), (-1,-1), colors.HexColor('#f8fafc')),
            ('PADDING', (0,0), (-1,-1), 6),
            ('BOX', (0,0), (-1,-1), 1, colors.HexColor('#e2e8f0')),
            ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ]))
        story.append(kpi_table)
        story.append(Spacer(1, 16))

    # Main Data Table
    if table_data:
        formatted_table = []
        # Header row
        formatted_table.append([Paragraph(str(cell), table_header_style) for cell in table_data[0]])
        # Body rows
        for row in table_data[1:]:
            formatted_table.append([Paragraph(str(cell), table_cell_style) for cell in row])
            
        col_count = len(table_data[0])
        col_width = 540 // col_count if col_count > 0 else 100
        data_table = Table(formatted_table, colWidths=[col_width] * col_count)
        data_table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#1e1b4b')),
            ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
            ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#cbd5e1')),
            ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, colors.HexColor('#f8fafc')]),
            ('PADDING', (0, 0), (-1, -1), 5),
            ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
        ]))
        story.append(data_table)
        
    story.append(Spacer(1, 20))
    story.append(Paragraph("PlacementIQ Decision Support Platform • Confirmed & Audited", subtitle_style))
    
    doc.build(story)
    pdf_bytes = buffer.getvalue()
    buffer.close()
    return pdf_bytes
