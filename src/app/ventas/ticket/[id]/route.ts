import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  // En Next.js 15+ los params deben ser asíncronos
  const { id } = await params;
  const ordenId = parseInt(id);
  
  if (isNaN(ordenId)) {
    return new NextResponse('Ticket inválido', { status: 400 });
  }

  const orden = await prisma.orden.findUnique({
    where: { id: ordenId },
    include: {
      items: {
        include: { producto: true }
      },
      cliente: true
    }
  });

  if (!orden) {
    return new NextResponse('Ticket no encontrado', { status: 404 });
  }

  const config = await prisma.configuracion.findFirst();
  
  const total = orden.total;
  const descuento = orden.descuento || 0;
  const subtotalProductos = total + descuento;
  
  const tasaImpuesto = config?.tasaImpuesto || 18;
  const subtotalNeto = total / (1 + (tasaImpuesto / 100));
  const impuesto = total - subtotalNeto;
  
  const empresaNombre = config?.nombreEmpresa || 'Mi Negocio';

  // Generar filas de productos
  const itemsHtml = orden.items.map(item => `
    <tr>
      <td>${item.cantidad}</td>
      <td>${item.producto.nombre.substring(0, 18)}</td>
      <td class="right">S/ ${(item.precio * item.cantidad).toFixed(2)}</td>
    </tr>
  `).join('');

  const clienteHtml = orden.cliente ? `
    <div class="divider"></div>
    <div class="cliente-info">
      <div><span class="bold">Cliente:</span> ${orden.cliente.nombre}</div>
      ${orden.cliente.documento ? `<div><span class="bold">DNI/RUC:</span> ${orden.cliente.documento}</div>` : ''}
      ${orden.cliente.direccion ? `<div><span class="bold">Dir:</span> ${orden.cliente.direccion}</div>` : ''}
    </div>
  ` : '';

  const html = `
    <!DOCTYPE html>
    <html lang="es">
    <head>
      <meta charset="UTF-8">
      <title>Ticket T001-${orden.id.toString().padStart(6, '0')}</title>
      <style>
        body {
          margin: 0;
          padding: 0;
          background: white;
          color: black;
          font-family: 'Courier New', Courier, monospace;
          font-size: 12px;
          line-height: 1.4;
          width: 80mm;
        }
        .ticket-container {
          padding: 5mm;
          margin: 0 auto;
        }
        .text-center { text-align: center; }
        .text-right { text-align: right; }
        .bold { font-weight: bold; }
        .divider { border-top: 1px dashed black; margin: 5px 0; }
        .table { width: 100%; border-collapse: collapse; margin-top: 10px; }
        .table th, .table td { padding: 4px 0; text-align: left; }
        .table th.right, .table td.right { text-align: right; }
        .table th { border-bottom: 1px dashed black; }

        @media print {
          @page { margin: 0; }
          body { -webkit-print-color-adjust: exact; print-color-adjust: exact; width: 100%; }
          .ticket-container { padding: 2mm; width: 100%; box-sizing: border-box; }
        }
      </style>
    </head>
    <body>
      <div class="ticket-container">
        <div class="text-center">
          <h2 class="bold" style="font-size: 18px; margin: 0 0 5px 0">${empresaNombre}</h2>
          <div>RUC: 20000000001</div>
          <div>Av. Principal 123, Ciudad</div>
          <div>Tel: 999 999 999</div>
        </div>

        <div class="divider"></div>

        <div>
          <div><span class="bold">${orden.esCotizacion ? 'COTIZACIÓN:' : 'TICKET:'}</span> T001-${orden.id.toString().padStart(6, '0')}</div>
          <div><span class="bold">Fecha:</span> ${new Date(orden.createdAt).toLocaleString('es-PE')}</div>
          ${orden.estadoCredito === 'PENDIENTE' ? '<div class="bold" style="color: #ef4444; font-size: 14px; margin-top: 5px;">VENTA A CRÉDITO (PENDIENTE)</div>' : ''}
          ${orden.esCotizacion ? '<div class="bold text-center" style="margin: 10px 0; padding: 5px; border: 1px solid black;">PROFORMA<br/>NO VÁLIDA COMO COMPROBANTE DE PAGO</div>' : ''}
          ${clienteHtml}
        </div>

        <table class="table">
          <thead>
            <tr>
              <th>CANT</th>
              <th>DESCRIP</th>
              <th class="right">IMP</th>
            </tr>
          </thead>
          <tbody>
            ${itemsHtml}
          </tbody>
        </table>

        <div class="divider"></div>

        <div style="display: flex; justify-content: space-between;">
          <span>SUBTOTAL:</span>
          <span>S/ ${subtotalNeto.toFixed(2)}</span>
        </div>
        <div style="display: flex; justify-content: space-between;">
          <span>IGV (${tasaImpuesto}%):</span>
          <span>S/ ${impuesto.toFixed(2)}</span>
        </div>
        ${descuento > 0 ? `
        <div style="display: flex; justify-content: space-between; color: #ef4444;">
          <span>DESCUENTO:</span>
          <span>- S/ ${descuento.toFixed(2)}</span>
        </div>
        ` : ''}
        
        <div class="divider"></div>
        
        <div class="bold" style="display: flex; justify-content: space-between; font-size: 16px;">
          <span>TOTAL:</span>
          <span>S/ ${total.toFixed(2)}</span>
        </div>

        <div class="divider"></div>

        <div class="text-center" style="margin-top: 10px;">
          <div>¡Gracias por su compra!</div>
          <div>Vuelva pronto</div>
        </div>
      </div>
      
      <script>
        window.onload = function() {
          setTimeout(function() {
            window.print();
          }, 300);
        };
      </script>
    </body>
    </html>
  `;

  return new NextResponse(html, {
    headers: { 'Content-Type': 'text/html; charset=utf-8' }
  });
}
