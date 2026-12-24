package com.irving.pos.venta;

import com.irving.pos.comun.RecursoNoEncontradoException;
import com.lowagie.text.*;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.ByteArrayOutputStream;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.format.DateTimeFormatter;

@Service
public class TicketPdfService {

    private static final float ANCHO_80MM = 226f;   // 80 mm en puntos PDF
    private static final Font NORMAL = FontFactory.getFont(FontFactory.COURIER, 8);
    private static final Font NEGRITA = FontFactory.getFont(FontFactory.COURIER_BOLD, 8);
    private static final Font TITULO = FontFactory.getFont(FontFactory.COURIER_BOLD, 11);
    private static final DateTimeFormatter FORMATO_FECHA = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm");

    private final VentaRepository ventaRepository;
    private final String nombreNegocio;
    private final String nit;
    private final String direccion;
    private final String telefono;

    public TicketPdfService(VentaRepository ventaRepository,
                            @Value("${app.negocio.nombre}") String nombreNegocio,
                            @Value("${app.negocio.nit}") String nit,
                            @Value("${app.negocio.direccion}") String direccion,
                            @Value("${app.negocio.telefono}") String telefono) {
        this.ventaRepository = ventaRepository;
        this.nombreNegocio = nombreNegocio;
        this.nit = nit;
        this.direccion = direccion;
        this.telefono = telefono;
    }

    @Transactional(readOnly = true)
    public TicketPdf generar(Long ventaId) {
        Venta venta = ventaRepository.findById(ventaId)
                .orElseThrow(() -> new RecursoNoEncontradoException("No existe la venta con id " + ventaId));

        // El alto del ticket crece con la cantidad de productos
        float alto = 330f + venta.getDetalles().size() * 24f;
        Document documento = new Document(new Rectangle(ANCHO_80MM, alto), 10, 10, 12, 12);
        ByteArrayOutputStream salida = new ByteArrayOutputStream();

        try {
            PdfWriter.getInstance(documento, salida);
            documento.open();

            centrado(documento, nombreNegocio, TITULO);
            centrado(documento, "NIT: " + nit, NORMAL);
            centrado(documento, direccion, NORMAL);
            centrado(documento, "Tel. " + telefono, NORMAL);
            separador(documento);

            documento.add(new Paragraph("Ticket: " + venta.getNumero(), NEGRITA));
            documento.add(new Paragraph("Fecha:  " + venta.getFecha().format(FORMATO_FECHA), NORMAL));
            documento.add(new Paragraph("Cajero: " + venta.getCajero().getNombre(), NORMAL));
            separador(documento);

            PdfPTable productos = new PdfPTable(new float[]{4f, 1.2f, 2f});
            productos.setWidthPercentage(100);
            productos.addCell(celda("Producto", NEGRITA, Element.ALIGN_LEFT));
            productos.addCell(celda("Cant", NEGRITA, Element.ALIGN_RIGHT));
            productos.addCell(celda("Total", NEGRITA, Element.ALIGN_RIGHT));
            for (DetalleVenta d : venta.getDetalles()) {
                productos.addCell(celda(d.getNombreProducto() + "\n  @ " + dinero(d.getPrecioUnitario()),
                        NORMAL, Element.ALIGN_LEFT));
                productos.addCell(celda(String.valueOf(d.getCantidad()), NORMAL, Element.ALIGN_RIGHT));
                productos.addCell(celda(dinero(d.getSubtotal()), NORMAL, Element.ALIGN_RIGHT));
            }
            documento.add(productos);
            separador(documento);

            PdfPTable totales = new PdfPTable(new float[]{3f, 2f});
            totales.setWidthPercentage(100);
            fila(totales, "Subtotal (sin IVA)", dinero(venta.getSubtotal()), NORMAL);
            fila(totales, "IVA 13%", dinero(venta.getIva()), NORMAL);
            fila(totales, "TOTAL", dinero(venta.getTotal()), TITULO);
            fila(totales, "Efectivo", dinero(venta.getEfectivoRecibido()), NORMAL);
            fila(totales, "Cambio", dinero(venta.getCambio()), NEGRITA);
            documento.add(totales);
            separador(documento);

            centrado(documento, "Precios incluyen IVA", NORMAL);
            centrado(documento, "¡Gracias por su compra!", NEGRITA);
        } catch (DocumentException e) {
            throw new IllegalStateException("No se pudo generar el ticket", e);
        } finally {
            documento.close();
        }

        return new TicketPdf(venta.getNumero(), salida.toByteArray());
    }

    public record TicketPdf(String numero, byte[] contenido) {}

    private static void centrado(Document documento, String texto, Font fuente) throws DocumentException {
        Paragraph parrafo = new Paragraph(texto, fuente);
        parrafo.setAlignment(Element.ALIGN_CENTER);
        documento.add(parrafo);
    }

    private static void separador(Document documento) throws DocumentException {
        documento.add(new Paragraph("-".repeat(42), NORMAL));
    }

    private static PdfPCell celda(String texto, Font fuente, int alineacion) {
        PdfPCell celda = new PdfPCell(new Phrase(texto, fuente));
        celda.setBorder(Rectangle.NO_BORDER);
        celda.setHorizontalAlignment(alineacion);
        celda.setPaddingBottom(3f);
        return celda;
    }

    private static void fila(PdfPTable tabla, String etiqueta, String valor, Font fuente) {
        tabla.addCell(celda(etiqueta, fuente, Element.ALIGN_LEFT));
        tabla.addCell(celda(valor, fuente, Element.ALIGN_RIGHT));
    }

    private static String dinero(BigDecimal valor) {
        return "$" + valor.setScale(2, RoundingMode.HALF_UP);
    }
}
