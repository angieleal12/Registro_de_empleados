const ExcelJS = require('exceljs');
const db = require('./db');

// Traer los empleados de MySQL (todos o filtrados por país) y armar el Excel para descargarlo

// Generar y descargar el Excel de empleados (todos o por país)
async function exportarEmpleadosExcel(res, pais) {
    let sql = 'SELECT nombre, edad, pais, cargo, anios FROM empleados';
    const params = [];

    if (pais && pais.trim() !== '' && pais !== 'TODOS') {
        sql += ' WHERE pais = ?';
        params.push(pais.trim());
    }

    const [rows] = await db.query(sql, params);

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Empleados');

    worksheet.columns = [
        { header: 'NOMBRE', key: 'nombre', width: 28 },
        { header: 'EDAD', key: 'edad', width: 10 },
        { header: 'PAÍS', key: 'pais', width: 18 },
        { header: 'CARGO', key: 'cargo', width: 28 },
        { header: 'AÑOS DE EXPERIENCIA', key: 'anios', width: 22 }
    ];

    worksheet.getRow(1).font = { bold: true };
    worksheet.addRows(rows);

    const sufijo = pais && pais !== 'TODOS'
        ? `_${pais.trim().toLowerCase().replace(/\s+/g, '_')}`
        : '_todos';

    res.setHeader(
        'Content-Type',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.setHeader(
        'Content-Disposition',
        `attachment; filename="empleados${sufijo}.xlsx"`
    );

    await workbook.xlsx.write(res);
    res.end();
}

module.exports = { exportarEmpleadosExcel };