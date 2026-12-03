export const wait = (ms = 350) => new Promise((resolve) => setTimeout(resolve, ms));

export const db = {
  products: [
    { id: 1, nombre: 'Laptop ASUS VivoBook 15', sku: 'NV-001', categoria: 'Electrónica', precio: 1250.0, stock: 8, min: 5 },
    { id: 2, nombre: 'Mouse Inalámbrico Logitech M185', sku: 'NV-002', categoria: 'Accesorios', precio: 89.9, stock: 4, min: 5 },
    { id: 3, nombre: 'Teclado Mecánico Redragon K552', sku: 'NV-003', categoria: 'Accesorios', precio: 320.0, stock: 12, min: 5 },
    { id: 4, nombre: 'Monitor LG 24" IPS', sku: 'NV-004', categoria: 'Electrónica', precio: 780.0, stock: 3, min: 5 },
    { id: 5, nombre: 'Auriculares HyperX Cloud II', sku: 'NV-005', categoria: 'Audio', precio: 450.0, stock: 0, min: 5 },
    { id: 6, nombre: 'Webcam Logitech C920', sku: 'NV-006', categoria: 'Accesorios', precio: 520.0, stock: 15, min: 5 },
    { id: 7, nombre: 'Impresora Epson L3250', sku: 'NV-007', categoria: 'Impresión', precio: 1350.0, stock: 2, min: 5 },
    { id: 8, nombre: 'Cable HDMI 2.0 (2 m)', sku: 'NV-008', categoria: 'Accesorios', precio: 45.0, stock: 30, min: 8 },
    { id: 9, nombre: 'Silla Gamer Ergonómica', sku: 'NV-009', categoria: 'Mobiliario', precio: 980.0, stock: 6, min: 3 },
    { id: 10, nombre: 'Disco SSD Kingston 480GB', sku: 'NV-010', categoria: 'Componentes', precio: 280.0, stock: 1, min: 5 },
    { id: 11, nombre: 'Memoria RAM 16GB DDR4', sku: 'NV-011', categoria: 'Componentes', precio: 310.0, stock: 9, min: 4 },
    { id: 12, nombre: 'Hub USB-C 7 en 1', sku: 'NV-012', categoria: 'Accesorios', precio: 150.0, stock: 0, min: 5 }
  ],
  sales: [
    { id: 'V-1048', fecha: 'Hoy, 10:24', cliente: 'Ana Gutiérrez', articulos: 3, metodo: 'Tarjeta', total: 1890.0, estado: 'Pagada', esHoy: true },
    { id: 'V-1047', fecha: 'Hoy, 09:12', cliente: 'Carlos Mendoza', articulos: 1, metodo: 'Efectivo', total: 1350.0, estado: 'Pagada', esHoy: true },
    { id: 'V-1046', fecha: 'Ayer, 18:40', cliente: 'Lucía Fernández', articulos: 4, metodo: 'QR', total: 620.5, estado: 'Pagada', esHoy: false },
    { id: 'V-1045', fecha: 'Ayer, 16:05', cliente: 'Consumidor final', articulos: 2, metodo: 'Efectivo', total: 760.0, estado: 'Anulada', esHoy: false },
    { id: 'V-1044', fecha: '25/11/2026, 11:30', cliente: 'Pedro Rojas', articulos: 5, metodo: 'Tarjeta', total: 2340.0, estado: 'Pagada', esHoy: false },
    { id: 'V-1043', fecha: '25/11/2026, 09:05', cliente: 'María Castillo', articulos: 2, metodo: 'Transferencia', total: 980.0, estado: 'Pagada', esHoy: false }
  ]
};
