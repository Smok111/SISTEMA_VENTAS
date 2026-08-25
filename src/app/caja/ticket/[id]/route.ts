import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const cajaId = parseInt(id);
    if (isNaN(cajaId)) {
      return new NextResponse('ID de caja inválido', { status: 400 });
    }

    const caja = await prisma.caja.findUnique({
      where: { id: cajaId },
      include: { movimientos: true },
    });

    if (!caja) {
      return new NextResponse('Caja no encontrada', { status: 404 });
    }

    const config = await prisma.configuracion.findFirst();
    const nombreEmpresa = config?.nombreEmpresa || 'Mi Empresa';

    const ingresos = caja.movimientos.filter((m) => m.tipo === 'INGRESO').reduce((sum, m) => sum + m.monto, 0);
    const egresos = caja.movimientos.filter((m) => m.tipo === 'EGRESO').reduce((sum, m) => sum + m.monto, 0);
    
    // Desglose de ingresos
    const ingresosEfectivo = caja.movimientos.filter((m) => m.tipo === 'INGRESO' && m.metodoPago === 'EFECTIVO').reduce((sum, m) => sum + m.monto, 0);
    const ingresosTarjeta = caja.movimientos.filter((m) => m.tipo === 'INGRESO' && m.metodoPago === 'TARJETA').reduce((sum, m) => sum + m.monto, 0);

    const esperado = caja.fondoInicial + ingresos - egresos;
    const declarado = caja.montoFinal || 0;
    const descuadre = declarado - esperado;

    const html = `
    <!DOCTYPE html>
    <html lang="es">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Corte Z - Turno #${caja.id}</title>
      <style>
        body {
          font-family: 'Courier New', Courier, monospace;
          font-size: 12px;
          margin: 0;
          padding: 10px;
          color: #000;
          background: #fff;
          width: 80mm;
        }
        .text-center { text-align: center; }
        .text-right { text-align: right; }
        .bold { font-weight: bold; }
        .divider { border-bottom: 1px dashed #000; margin: 5px 0; }
        table { width: 100%; border-collapse: collapse; margin: 10px 0; }
        th, td { padding: 3px 0; text-align: left; }
        .amount { text-align: right; }
        @media print {
          @page { margin: 0; width: 80mm; }
          body { width: 80mm; padding: 5px; }
          .no-print { display: none; }
        }
        .btn-print {
          display: block; width: 100%; padding: 10px; background: #000; color: #fff;
          text-align: center; font-size: 14px; font-weight: bold; border: none;
          cursor: pointer; margin-bottom: 15px; border-radius: 4px;
        }
      </style>
    </head>
    <body>
      <button class="no-print btn-print" onclick="window.print()">🖨️ IMPRIMIR CORTE</button>
      
      <div class="text-center">
        <h2 style="margin:5px 0">${nombreEmpresa}</h2>
        <div><b>TICKET DE CIERRE (CORTE Z/X)</b></div>
        <div>Turno ID: #${caja.id}</div>
        <div class="divider"></div>
        <div>Apertura: ${new Date(caja.createdAt).toLocaleString()}</div>
        <div>Cierre: ${new Date(caja.updatedAt).toLocaleString()}</div>
        <div class="divider"></div>
      </div>

      <table>
        <tr><td class="bold">Fondo Inicial:</td><td class="amount bold">S/ ${caja.fondoInicial.toFixed(2)}</td></tr>
        <tr><td colspan="2"><div class="divider"></div></td></tr>
        <tr><td>+ Ingresos Efectivo:</td><td class="amount">S/ ${ingresosEfectivo.toFixed(2)}</td></tr>
        <tr><td>+ Ingresos Tarjeta/App:</td><td class="amount">S/ ${ingresosTarjeta.toFixed(2)}</td></tr>
        <tr><td class="bold">Total Ingresos:</td><td class="amount bold">S/ ${ingresos.toFixed(2)}</td></tr>
        <tr><td>- Total Egresos/Gastos:</td><td class="amount">S/ ${egresos.toFixed(2)}</td></tr>
        <tr><td colspan="2"><div class="divider"></div></td></tr>
        <tr><td class="bold" style="font-size: 14px;">TOTAL ESPERADO:</td><td class="amount bold" style="font-size: 14px;">S/ ${esperado.toFixed(2)}</td></tr>
        <tr><td class="bold">Total Declarado:</td><td class="amount bold">S/ ${declarado.toFixed(2)}</td></tr>
      </table>

      <div class="divider"></div>
      <div style="font-size: 14px; margin-top: 5px;" class="bold text-center">
        ${descuadre === 0 ? 'CAJA CUADRADA ✅' : (descuadre > 0 ? `SOBRANTE: S/ ${descuadre.toFixed(2)}` : `FALTANTE: S/ ${Math.abs(descuadre).toFixed(2)}`)}
      </div>
      <div class="divider"></div>

      <div style="margin-top: 10px;">
        <b>Observaciones:</b><br/>
        ${caja.observaciones || 'Sin observaciones'}
      </div>

      <div style="margin-top: 30px; text-align: center;">
        <div>________________________</div>
        <div>Firma Cajero/Admin</div>
      </div>

      <div class="text-center" style="margin-top: 15px; font-size: 10px;">
        Cierre generado el ${new Date().toLocaleString()}
      </div>

      <script>
        // Imprimir automáticamente al cargar
        window.onload = function() {
          setTimeout(() => {
            window.print();
          }, 500);
        }
      </script>
    </body>
    </html>
    `;

    return new NextResponse(html, {
      headers: { 'Content-Type': 'text/html; charset=utf-8' },
    });
  } catch (error) {
    console.error('Error generando ticket de cierre:', error);
    return new NextResponse('Error generando el ticket', { status: 500 });
  }
}
